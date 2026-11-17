const { query } = require('../db/pool');
const { isUuid, assertId } = require('../db/crud');
const { mapReview } = require('../db/serializers');
const ApiError = require('../utils/apiError');

/** Review model — PostgreSQL (product ratings are kept in sync by a DB trigger). */
const Review = {
  /** opts: { filters: { product, user }, page, limit, sort } */
  async findAll(opts = {}) {
    const { filters = {}, page = 1, limit = 50, sort } = opts;
    const clauses = [];
    const params = [];

    if (filters.product) {
      if (!isUuid(filters.product)) throw new ApiError(`Invalid product id`, 400);
      params.push(filters.product);
      clauses.push(`r.product_id = $${params.length}`);
    }
    if (filters.user) {
      params.push(filters.user);
      clauses.push(`r.user_id = $${params.length}`);
    }
    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';

    const orderBy = (() => {
      if (!sort) return 'ORDER BY r.created_at DESC';
      const parts = String(sort)
        .split(',')
        .filter(Boolean)
        .map((part) => {
          const desc = part.startsWith('-');
          const colMap = { ratings: 'r.ratings', createdAt: 'r.created_at' };
          const col = colMap[desc ? part.slice(1) : part];
          if (!col) throw new ApiError(`Cannot sort by "${part}"`, 400);
          return `${col} ${desc ? 'DESC' : 'ASC'}`;
        });
      return parts.length ? `ORDER BY ${parts.join(', ')}` : 'ORDER BY r.created_at DESC';
    })();

    const offset = (page - 1) * limit;
    const { rows } = await query(
      `SELECT r.*, u.name AS user_name
       FROM reviews r
       LEFT JOIN users u ON u.id = r.user_id
       ${where} ${orderBy} LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, limit, offset]
    );
    return rows.map(mapReview);
  },

  async count(filters = {}) {
    const clauses = [];
    const params = [];
    if (filters.product) {
      params.push(filters.product);
      clauses.push(`product_id = $${params.length}`);
    }
    if (filters.user) {
      params.push(filters.user);
      clauses.push(`user_id = $${params.length}`);
    }
    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    const { rows } = await query(`SELECT COUNT(*)::int AS count FROM reviews ${where}`, params);
    return rows[0].count;
  },

  async findById(id) {
    assertId(id);
    const { rows } = await query(
      `SELECT r.*, u.name AS user_name
       FROM reviews r LEFT JOIN users u ON u.id = r.user_id
       WHERE r.id = $1`,
      [id]
    );
    return rows[0] ? mapReview(rows[0]) : null;
  },

  /** Find one review by user+product (for "already reviewed" checks). */
  async findOneByUserProduct(userId, productId) {
    assertId(productId);
    const { rows } = await query(
      `SELECT r.*, u.name AS user_name
       FROM reviews r LEFT JOIN users u ON u.id = r.user_id
       WHERE r.user_id = $1 AND r.product_id = $2`,
      [userId, productId]
    );
    return rows[0] ? mapReview(rows[0]) : null;
  },

  async create(data) {
    const { rows } = await query(
      `INSERT INTO reviews (title, ratings, user_id, product_id)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [data.title || null, data.ratings, data.user, data.product]
    );
    const review = rows[0];
    return this.findById(review.id);
  },

  async updateById(id, data) {
    assertId(id);
    const sets = [];
    const params = [];
    if (data.title !== undefined) {
      params.push(data.title);
      sets.push(`title = $${params.length}`);
    }
    if (data.ratings !== undefined) {
      params.push(data.ratings);
      sets.push(`ratings = $${params.length}`);
    }
    if (!sets.length) return this.findById(id);
    params.push(id);
    const { rows } = await query(
      `UPDATE reviews SET ${sets.join(', ')}, updated_at = NOW() WHERE id = $${params.length} RETURNING id`,
      params
    );
    if (!rows[0]) return null;
    // Trigger already recalculated ratings; return hydrated review.
    return this.findById(id);
  },

  async deleteById(id) {
    assertId(id);
    const { rows } = await query(`DELETE FROM reviews WHERE id = $1 RETURNING id`, [id]);
    return rows[0] || null;
  },
};

module.exports = Review;
