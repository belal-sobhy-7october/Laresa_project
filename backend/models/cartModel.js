const { query, withTransaction } = require('../db/pool');
const { isUuid, assertId } = require('../db/crud');
const { mapCart } = require('../db/serializers');
const ApiError = require('../utils/apiError');

/** Cart model — PostgreSQL (carts + cart_items). */
const Cart = {
  /** Get cart rows (cart + items) for a user; returns serialized cart or null. */
  async findByUser(userId) {
    assertId(userId);
    const { rows } = await query(`SELECT * FROM carts WHERE user_id = $1`, [userId]);
    if (!rows[0]) return null;
    const items = await this.getItems(rows[0].id);
    return mapCart(rows[0], items);
  },

  async findById(id) {
    assertId(id);
    const { rows } = await query(`SELECT * FROM carts WHERE id = $1`, [id]);
    if (!rows[0]) return null;
    const items = await this.getItems(id);
    return mapCart(rows[0], items);
  },

  /**
   * Get cart items. Pass a transaction `client` to read the transaction's
   * own uncommitted changes (avoids stale reads).
   */
  async getItems(cartId, client = null) {
    const runner = client || { query };
    const { rows } = await runner.query(
      `SELECT ci.*, p.title AS product_title, p.image_cover AS product_image, p.price AS product_price
       FROM cart_items ci
       LEFT JOIN products p ON p.id = ci.product_id
       WHERE ci.cart_id = $1 ORDER BY ci.created_at ASC`,
      [cartId]
    );
    return rows;
  },

  /**
   * Add product to the user's cart (create cart if needed).
   * Same product+color bumps quantity. Uses a transaction + unique index
   * to stay correct under concurrent requests.
   */
  async addItem(userId, productId, color, productPrice, quantity = 1) {
    assertId(userId);
    assertId(productId);
    const qty = Math.min(Math.max(Number(quantity) || 1, 1), 100);
    return withTransaction(async (client) => {
      // Lock the user's cart (or create it) to avoid lost updates.
      let { rows } = await client.query(
        `SELECT * FROM carts WHERE user_id = $1 FOR UPDATE`,
        [userId]
      );
      if (!rows[0]) {
        const inserted = await client.query(
          `INSERT INTO carts (user_id, total_cart_price) VALUES ($1, 0) RETURNING *`,
          [userId]
        );
        rows = inserted.rows;
      }
      const cart = rows[0];

      // Upsert the item (unique index on cart+product+coalesce(color,''))
      await client.query(
        `INSERT INTO cart_items (cart_id, product_id, quantity, color, price)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (cart_id, product_id, COALESCE(color, ''))
         DO UPDATE SET quantity = LEAST(cart_items.quantity + EXCLUDED.quantity, 100)`,
        [cart.id, productId, qty, color || null, productPrice]
      );

      const updated = await this.recalcTotal(client, cart.id);
      return updated;
    });
  },

  /** Recompute totals from items; returns serialized cart. Uses txn client when given. */
  async recalcTotal(client, cartId) {
    const { rows } = await client.query(
      `UPDATE carts SET
         total_cart_price = (SELECT COALESCE(SUM(quantity * price), 0) FROM cart_items WHERE cart_id = $1),
         total_price_after_discount = NULL,
         updated_at = NOW()
       WHERE id = $1 RETURNING *`,
      [cartId]
    );
    const items = await this.getItems(cartId, client);
    return mapCart(rows[0], items);
  },

  async updateItemQuantity(userId, itemId, quantity) {
    assertId(itemId);
    return withTransaction(async (client) => {
      const { rows } = await client.query(
        `SELECT c.* FROM carts c WHERE c.user_id = $1 FOR UPDATE`,
        [userId]
      );
      if (!rows[0]) throw new ApiError(`there is no cart for user ${userId}`, 404);

      const { rows: item } = await client.query(
        `UPDATE cart_items SET quantity = $1 WHERE id = $2 AND cart_id = $3 RETURNING id`,
        [quantity, itemId, rows[0].id]
      );
      if (!item[0]) throw new ApiError(`there is no item for this id :${itemId}`, 404);

      return this.recalcTotal(client, rows[0].id);
    });
  },
  async removeItem(userId, itemId) {
    assertId(itemId);
    return withTransaction(async (client) => {
      const { rows } = await client.query(
        `SELECT * FROM carts WHERE user_id = $1 FOR UPDATE`,
        [userId]
      );
      if (!rows[0]) return null;
      const { rows: deleted } = await client.query(
        `DELETE FROM cart_items WHERE id = $1 AND cart_id = $2 RETURNING id`,
        [itemId, rows[0].id]
      );
      if (!deleted[0]) return null;
      return this.recalcTotal(client, rows[0].id);
    });
  },

  async clear(userId) {
    assertId(userId);
    await query(`DELETE FROM carts WHERE user_id = $1`, [userId]);
  },

  async deleteById(id) {
    assertId(id);
    const { rows } = await query(`DELETE FROM carts WHERE id = $1 RETURNING id`, [id]);
    return rows[0] || null;
  },

  /** Apply a discount percentage to the cart. */
  async applyDiscount(userId, discountPercent) {
    return withTransaction(async (client) => {
      const { rows } = await client.query(
        `SELECT * FROM carts WHERE user_id = $1 FOR UPDATE`,
        [userId]
      );
      if (!rows[0]) return null;
      const { rows: updated } = await client.query(
        `UPDATE carts SET total_price_after_discount =
           ROUND(total_cart_price * (1 - $2 / 100.0), 2), updated_at = NOW()
         WHERE id = $1 RETURNING *`,
        [rows[0].id, discountPercent]
      );
      const items = await this.getItems(rows[0].id, client);
      return mapCart(updated[0], items);
    });
  },
};

module.exports = Cart;
