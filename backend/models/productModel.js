const { query } = require('../db/pool');
const { isUuid, assertId } = require('../db/crud');
const { mapProduct, mapProductFull, attachProductRelations } = require('../db/serializers');
const ApiError = require('../utils/apiError');

const TABLE = 'products';

const COLUMN_MAP = {
  title: 'title',
  slug: 'slug',
  description: 'description',
  quantity: 'quantity',
  sold: 'sold',
  price: 'price',
  priceAfterDiscount: 'price_after_discount',
  imageCover: 'image_cover',
  category: 'category_id',
  brand: 'brand_id',
  ratingsAverage: 'ratings_average',
  ratingsQuantity: 'ratings_quantity',
};

const SORT_MAP = {
  title: 'title',
  price: 'price',
  sold: 'sold',
  quantity: 'quantity',
  ratingsAverage: 'ratings_average',
  ratingsQuantity: 'ratings_quantity',
  createdAt: 'created_at',
};

/** WHERE builder for product filters (whitelisted only). */
const buildProductWhere = (filters = {}, keyword) => {
  const clauses = [];
  const params = [];

  const addOp = (snake, op, val) => {
    const opMap = { gte: '>=', gt: '>', lte: '<=', lt: '<', ne: '<>' };
    if (!(op in opMap)) throw new ApiError(`Unknown operator "${op}"`, 400);
    params.push(val);
    clauses.push(`p.${snake} ${opMap[op]} $${params.length}`);
  };

  for (const [key, raw] of Object.entries(filters)) {
    if (raw === undefined || raw === null || raw === '') continue;

    if (key === 'subcategory') {
      if (!isUuid(raw)) throw new ApiError(`Invalid subcategory id`, 400);
      params.push(raw);
      clauses.push(
        `EXISTS (SELECT 1 FROM product_subcategories ps WHERE ps.product_id = p.id AND ps.subcategory_id = $${params.length})`
      );
      continue;
    }

    const snake = COLUMN_MAP[key];
    if (!snake) throw new ApiError(`Unknown field "${key}"`, 400);

    if (key === 'category' || key === 'brand') {
      if (!isUuid(raw)) throw new ApiError(`Invalid ${key} id`, 400);
      params.push(raw);
      clauses.push(`p.${snake} = $${params.length}`);
    } else if (typeof raw === 'object') {
      for (const [op, val] of Object.entries(raw)) {
        if (val === undefined || val === null || val === '') continue;
        addOp(snake, op, val);
      }
    } else {
      params.push(raw);
      clauses.push(`p.${snake} = $${params.length}`);
    }
  }

  if (keyword) {
    params.push(`%${keyword}%`);
    const n = params.length;
    clauses.push(`(p.title ILIKE $${n} OR p.description ILIKE $${n})`);
  }

  return { where: clauses.length ? `WHERE ${clauses.join(' AND ')}` : '', params };
};

const ORDER_BY = (sort) => {
  const parts = String(sort || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .map((part) => {
      const desc = part.startsWith('-');
      const snake = SORT_MAP[desc ? part.slice(1) : part];
      if (!snake) throw new ApiError(`Cannot sort by "${part}"`, 400);
      return `p.${snake} ${desc ? 'DESC' : 'ASC'}`;
    });
  return parts.length ? `ORDER BY ${parts.join(', ')}` : `ORDER BY p.created_at DESC`;
};

const Product = {
  async count(filters = {}, keyword) {
    const { where, params } = buildProductWhere(filters, keyword);
    const { rows } = await query(`SELECT COUNT(*)::int AS count FROM ${TABLE} p ${where}`, params);
    return rows[0].count;
  },

  /** opts: { filters, keyword, sort, page, limit } — returns serialized products. */
  async findAll(opts = {}) {
    const { filters = {}, keyword, sort, page = 1, limit = 50 } = opts;
    const { where, params } = buildProductWhere(filters, keyword);
    const offset = (page - 1) * limit;

    const { rows } = await query(
      `SELECT p.* FROM ${TABLE} p ${where} ${ORDER_BY(sort)} LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, limit, offset]
    );

    const serialized = rows.map(mapProduct);
    return attachProductRelations(serialized);
  },

  /** Single product with populated category + brand. */
  async findById(id) {
    assertId(id);
    const { rows } = await query(
      `SELECT p.*, c.name AS category_name, c.name_ar AS category_name_ar, c.slug AS category_slug,
              b.name AS brand_name, b.slug AS brand_slug
       FROM ${TABLE} p
       LEFT JOIN categories c ON c.id = p.category_id
       LEFT JOIN brands b ON b.id = p.brand_id
       WHERE p.id = $1`,
      [id]
    );
    if (!rows[0]) return null;
    const [product] = await attachProductRelations([mapProductFull(rows[0])]);
    return product;
  },

  /** Whitelisted insert (subcategories handled separately). */
  async create(data) {
    const keys = Object.keys(data).filter((k) => COLUMN_MAP[k] !== undefined);
    if (!keys.length) throw new ApiError('No valid product fields', 400);
    const cols = keys.map((k) => COLUMN_MAP[k]);
    const params = keys.map((k) => data[k]);
    const { rows } = await query(
      `INSERT INTO ${TABLE} (${cols.join(', ')}) VALUES (${params.map((_, i) => `$${i + 1}`).join(', ')}) RETURNING *`,
      params
    );
    const product = rows[0];

    if (Array.isArray(data.subcategories) && data.subcategories.length) {
      await query(
        `INSERT INTO product_subcategories (product_id, subcategory_id)
         SELECT $1, x FROM UNNEST($2::uuid[]) x
         ON CONFLICT DO NOTHING`,
        [product.id, data.subcategories]
      );
    }
    const [created] = await attachProductRelations([mapProduct(product)]);
    return created;
  },

  async updateById(id, data) {
    assertId(id);
    const keys = Object.keys(data).filter(
      (k) => COLUMN_MAP[k] !== undefined && data[k] !== undefined
    );
    if (keys.length) {
      const sets = keys.map((k, i) => `${COLUMN_MAP[k]} = $${i + 1}`);
      const params = keys.map((k) => data[k]);
      params.push(id);
      const { rows } = await query(
        `UPDATE ${TABLE} SET ${sets.join(', ')}, updated_at = NOW() WHERE id = $${params.length} RETURNING *`,
        params
      );
      if (!rows[0]) return null;
    }
    if (Array.isArray(data.subcategories)) {
      await query(`DELETE FROM product_subcategories WHERE product_id = $1`, [id]);
      if (data.subcategories.length) {
        await query(
          `INSERT INTO product_subcategories (product_id, subcategory_id)
           SELECT $1, x FROM UNNEST($2::uuid[]) x ON CONFLICT DO NOTHING`,
          [id, data.subcategories]
        );
      }
    }
    return this.findById(id);
  },

  async deleteById(id) {
    assertId(id);
    const { rows } = await query(`DELETE FROM ${TABLE} WHERE id = $1 RETURNING id`, [id]);
    return rows[0] || null;
  },

  /** Atomic stock decrement + sold increment (used by order flows). */
  async decrementStock(client, items) {
    // items: [{ productId, quantity }]
    for (const { productId, quantity } of items) {
      const { rows } = await client.query(
        `UPDATE ${TABLE}
         SET quantity = quantity - $1, sold = sold + $1, updated_at = NOW()
         WHERE id = $2 AND quantity >= $1
         RETURNING id`,
        [quantity, productId]
      );
      if (!rows[0]) {
        const { rows: p } = await client.query(`SELECT title FROM ${TABLE} WHERE id = $1`, [productId]);
        throw new ApiError(
          `Insufficient stock for product: ${p[0]?.title || productId}`,
          400
        );
      }
    }
  },
};

module.exports = Product;
