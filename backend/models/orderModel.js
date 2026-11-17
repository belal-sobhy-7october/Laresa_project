const { query, withTransaction } = require('../db/pool');
const { isUuid, assertId } = require('../db/crud');
const { mapOrder } = require('../db/serializers');
const ApiError = require('../utils/apiError');

/** Order model — PostgreSQL (orders + order_items, snapshot product info). */
const Order = {
  /** opts: { filters: { user }, page, limit, sort } */
  async findAll(opts = {}) {
    const { filters = {}, page = 1, limit = 50, sort } = opts;
    const params = [];
    if (filters.user) {
      params.push(filters.user);
    }
    const where = filters.user ? `WHERE o.user_id = $1` : '';

    const orderBy = (() => {
      if (!sort) return 'ORDER BY o.created_at DESC';
      const parts = String(sort)
        .split(',')
        .filter(Boolean)
        .map((part) => {
          const desc = part.startsWith('-');
          const map = { totalOrderPrice: 'o.total_order_price', createdAt: 'o.created_at' };
          const col = map[desc ? part.slice(1) : part];
          if (!col) throw new ApiError(`Cannot sort by "${part}"`, 400);
          return `${col} ${desc ? 'DESC' : 'ASC'}`;
        });
      return parts.length ? `ORDER BY ${parts.join(', ')}` : 'ORDER BY o.created_at DESC';
    })();

    const offset = (page - 1) * limit;
    const { rows } = await query(
      `SELECT o.*, u.name AS user_name, u.profile_img AS user_profile_img,
              u.email AS user_email, u.phone AS user_phone
       FROM orders o
       LEFT JOIN users u ON u.id = o.user_id
       ${where} ${orderBy} LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, limit, offset]
    );

    const orders = await Promise.all(
      rows.map(async (row) => mapOrder(row, await this.getItems(row.id)))
    );
    return orders;
  },

  async count(filters = {}) {
    const params = [];
    if (filters.user) params.push(filters.user);
    const where = filters.user ? `WHERE user_id = $1` : '';
    const { rows } = await query(`SELECT COUNT(*)::int AS count FROM orders ${where}`, params);
    return rows[0].count;
  },

  async findById(id) {
    assertId(id);
    const { rows } = await query(
      `SELECT o.*, u.name AS user_name, u.profile_img AS user_profile_img,
              u.email AS user_email, u.phone AS user_phone
       FROM orders o
       LEFT JOIN users u ON u.id = o.user_id
       WHERE o.id = $1`,
      [id]
    );
    if (!rows[0]) return null;
    return mapOrder(rows[0], await this.getItems(id));
  },

  async getItems(orderId) {
    const { rows } = await query(`SELECT * FROM order_items WHERE order_id = $1`, [orderId]);
    return rows;
  },

  /**
   * Create a cash order from a cart — ONE atomic transaction:
   * lock cart → validate stock → create order + items → decrement stock → clear cart.
   */
  async createFromCart({ userId, cartId, shippingAddress, totalOrderPrice }) {
    assertId(cartId);
    return withTransaction(async (client) => {
      const { rows: cartRows } = await client.query(
        `SELECT * FROM carts WHERE id = $1 AND user_id = $2 FOR UPDATE`,
        [cartId, userId]
      );
      if (!cartRows[0]) throw new ApiError(`There is no such cart with id ${cartId}`, 404);

      const { rows: items } = await client.query(
        `SELECT * FROM cart_items WHERE cart_id = $1`,
        [cartId]
      );
      if (!items.length) throw new ApiError('Cart is empty', 400);

      // Validate stock BEFORE creating anything (aggregate per product)
      const byProduct = new Map();
      for (const item of items) {
        byProduct.set(
          item.product_id,
          (byProduct.get(item.product_id) || 0) + item.quantity
        );
      }
      for (const [productId, qty] of byProduct) {
        const { rows: stock } = await client.query(
          `SELECT quantity, title FROM products WHERE id = $1`,
          [productId]
        );
        if (!stock[0] || stock[0].quantity < qty) {
          throw new ApiError(
            `Insufficient stock for product: ${stock[0]?.title || productId}`,
            400
          );
        }
      }

      const { rows: orderRows } = await client.query(
        `INSERT INTO orders (user_id, shipping_details, shipping_phone, shipping_city,
                             shipping_postal_code, total_order_price)
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
        [
          userId,
          shippingAddress?.details || null,
          shippingAddress?.phone || null,
          shippingAddress?.city || null,
          shippingAddress?.postalCode || null,
          totalOrderPrice,
        ]
      );
      const order = orderRows[0];

      for (const item of items) {
        const { rows: prod } = await client.query(
          `SELECT title, image_cover FROM products WHERE id = $1`,
          [item.product_id]
        );
        await client.query(
          `INSERT INTO order_items (order_id, product_id, product_title, product_image, quantity, color, price)
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [
            order.id,
            item.product_id,
            prod[0]?.title || null,
            prod[0]?.image_cover || null,
            item.quantity,
            item.color,
            item.price,
          ]
        );
      }

      // Decrement stock (safe: validated above, still inside the lock)
      for (const [productId, qty] of byProduct) {
        await client.query(
          `UPDATE products SET quantity = quantity - $1, sold = sold + $1, updated_at = NOW()
           WHERE id = $2`,
          [qty, productId]
        );
      }

      // Clear the cart
      await client.query(`DELETE FROM carts WHERE id = $1`, [cartId]);

      return { order, items };
    });
  },

  /** Decrement stock then delete the cart — step 2 of order creation. */
  async finalizeOrder({ order, items, cartId }) {
    return withTransaction(async (client) => {
      // Aggregate quantities per product to prevent double-decrement.
      const byProduct = new Map();
      for (const item of items) {
        byProduct.set(
          item.product_id,
          (byProduct.get(item.product_id) || 0) + item.quantity
        );
      }
      for (const [productId, qty] of byProduct) {
        const { rows } = await client.query(
          `UPDATE products SET quantity = quantity - $1, sold = sold + $1, updated_at = NOW()
           WHERE id = $2 AND quantity >= $1 RETURNING id`,
          [qty, productId]
        );
        if (!rows[0]) {
          const { rows: p } = await client.query(`SELECT title FROM products WHERE id = $1`, [productId]);
          throw new ApiError(`Insufficient stock for product: ${p[0]?.title || productId}`, 400);
        }
      }
      await client.query(`DELETE FROM carts WHERE id = $1`, [cartId]);
    });
  },

  async updateStatus(id, { isPaid, isDelivered }) {
    assertId(id);
    const sets = [];
    const params = [];
    if (isPaid !== undefined) {
      params.push(isPaid);
      sets.push(`is_paid = $${params.length}`);
      if (isPaid) {
        sets.push(`paid_at = NOW()`);
      }
    }
    if (isDelivered !== undefined) {
      params.push(isDelivered);
      sets.push(`is_delivered = $${params.length}`);
      if (isDelivered) {
        sets.push(`delivered_at = NOW()`);
      }
    }
    if (!sets.length) return this.findById(id);
    params.push(id);
    await query(
      `UPDATE orders SET ${sets.join(', ')}, updated_at = NOW() WHERE id = $${params.length}`,
      params
    );
    return this.findById(id);
  },

  /** Card order from a Stripe webhook (session data) — one atomic transaction. */
  async createFromStripe({ userId, cartId, shippingAddress, totalOrderPrice }) {
    return withTransaction(async (client) => {
      const { rows: cartRows } = await client.query(
        `SELECT * FROM carts WHERE id = $1 FOR UPDATE`,
        [cartId]
      );
      if (!cartRows[0]) throw new ApiError(`Cart not found`, 404);
      const { rows: items } = await client.query(
        `SELECT * FROM cart_items WHERE cart_id = $1`,
        [cartId]
      );

      const { rows: orderRows } = await client.query(
        `INSERT INTO orders (user_id, shipping_details, shipping_phone, shipping_city,
                             shipping_postal_code, total_order_price, is_paid, paid_at,
                             payment_method_type)
         VALUES ($1, $2, $3, $4, $5, $6, TRUE, NOW(), 'card') RETURNING *`,
        [
          userId,
          shippingAddress?.details || null,
          shippingAddress?.phone || null,
          shippingAddress?.city || null,
          shippingAddress?.postalCode || null,
          totalOrderPrice,
        ]
      );
      const order = orderRows[0];

      for (const item of items) {
        const { rows: prod } = await client.query(
          `SELECT title, image_cover FROM products WHERE id = $1`,
          [item.product_id]
        );
        await client.query(
          `INSERT INTO order_items (order_id, product_id, product_title, product_image, quantity, color, price)
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [order.id, item.product_id, prod[0]?.title || null, prod[0]?.image_cover || null, item.quantity, item.color, item.price]
        );

        await client.query(
          `UPDATE products SET quantity = quantity - $1, sold = sold + $1, updated_at = NOW()
           WHERE id = $2 AND quantity >= $1`,
          [item.quantity, item.product_id]
        );
      }

      await client.query(`DELETE FROM carts WHERE id = $1`, [cartId]);

      return { order, items };
    });
  },
};

module.exports = Order;
