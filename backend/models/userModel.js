const { query } = require('../db/pool');
const { isUuid, assertId } = require('../db/crud');
const { mapUser } = require('../db/serializers');
const ApiError = require('../utils/apiError');

/** User model — PostgreSQL. */
const User = {
  async findByEmail(email) {
    const { rows } = await query(`SELECT * FROM users WHERE LOWER(email) = LOWER($1)`, [email]);
    return rows[0] || null;
  },

  async findById(id) {
    assertId(id);
    const { rows } = await query(`SELECT * FROM users WHERE id = $1`, [id]);
    if (!rows[0]) return null;
    return mapUser(await this.attachLists(rows[0]));
  },

  /** Raw row (includes password hash) — only for password verification. */
  async findRawById(id) {
    assertId(id);
    const { rows } = await query(`SELECT * FROM users WHERE id = $1`, [id]);
    return rows[0] || null;
  },

  /** Attach wishlist ids + addresses to a raw row. */
  async attachLists(row) {
    const [wish, addrs] = await Promise.all([
      query(`SELECT product_id FROM wishlist WHERE user_id = $1`, [row.id]),
      query(`SELECT * FROM addresses WHERE user_id = $1 ORDER BY created_at ASC`, [row.id]),
    ]);
    return {
      ...row,
      wishlist: wish.rows.map((w) => w.product_id),
      addresses: addrs.rows.map((a) => ({
        _id: a.id,
        id: a.id,
        alias: a.alias,
        details: a.details,
        phone: a.phone,
        city: a.city,
        postalCode: a.postal_code,
      })),
    };
  },

  async count(filters = {}) {
    const { rows } = await query(`SELECT COUNT(*)::int AS count FROM users`);
    return rows[0].count;
  },

  /** opts: { page, limit, sort, keyword } */
  async findAll(opts = {}) {
    const { page = 1, limit = 50, sort, keyword } = opts;
    const params = [];
    let where = '';
    if (keyword) {
      params.push(`%${keyword}%`);
      where = `WHERE (name ILIKE $${params.length} OR email ILIKE $${params.length})`;
    }
    const orderBy = (() => {
      if (!sort) return 'ORDER BY created_at DESC';
      const parts = String(sort)
        .split(',')
        .filter(Boolean)
        .map((part) => {
          const desc = part.startsWith('-');
          const map = { name: 'name', email: 'email', createdAt: 'created_at', role: 'role' };
          const col = map[desc ? part.slice(1) : part];
          if (!col) throw new ApiError(`Cannot sort by "${part}"`, 400);
          return `${col} ${desc ? 'DESC' : 'ASC'}`;
        });
      return parts.length ? `ORDER BY ${parts.join(', ')}` : 'ORDER BY created_at DESC';
    })();

    const offset = (page - 1) * limit;
    const { rows } = await query(
      `SELECT * FROM users ${where} ${orderBy} LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, limit, offset]
    );
    return Promise.all(rows.map(async (r) => mapUser(await this.attachLists(r))));
  },

  /**
   * Create user — ALWAYS hashes the password here (no middleware magic,
   * explicit and auditable).
   */
  async create(data, hashedPassword) {
    const { rows } = await query(
      `INSERT INTO users (name, slug, email, phone, profile_img, password, role, active)
       VALUES ($1, $2, LOWER($3), $4, $5, $6, $7, TRUE)
       RETURNING *`,
      [
        data.name,
        data.slug || null,
        data.email,
        data.phone || null,
        data.profileImg || null,
        hashedPassword,
        data.role || 'user',
      ]
    );
    return mapUser(await this.attachLists(rows[0]));
  },

  /** Whitelisted admin update (name, slug, phone, email, profileImg, role). */
  async updateById(id, data) {
    assertId(id);
    const sets = [];
    const params = [];
    const map = {
      name: 'name',
      slug: 'slug',
      phone: 'phone',
      email: (v) => ['email', v ? String(v).toLowerCase() : v],
      profileImg: 'profile_img',
      role: 'role',
    };
    for (const [key, val] of Object.entries(data)) {
      if (val === undefined) continue;
      const m = map[key];
      if (!m) continue;
      const [col, value] = typeof m === 'function' ? m(val) : [m, val];
      params.push(value);
      sets.push(`${col} = $${params.length}`);
    }
    if (!sets.length) return this.findById(id);
    params.push(id);
    const { rows } = await query(
      `UPDATE users SET ${sets.join(', ')}, updated_at = NOW() WHERE id = $${params.length} RETURNING *`,
      params
    );
    if (!rows[0]) return null;
    return mapUser(await this.attachLists(rows[0]));
  },

  /** Internal update (password, reset fields, active...) — no serialization. */
  async rawUpdate(id, sets) {
    assertId(id);
    const keys = Object.keys(sets);
    if (!keys.length) return this.findById(id);
    const params = keys.map((k) => sets[k]);
    params.push(id);
    const { rows } = await query(
      `UPDATE users SET ${keys.map((k, i) => `${k} = $${i + 1}`).join(', ')}, updated_at = NOW()
       WHERE id = $${params.length} RETURNING *`,
      params
    );
    if (!rows[0]) return null;
    return mapUser(await this.attachLists(rows[0]));
  },

  /** Internal single-field update without full hydration (used for reset flow). */
  async updateColumnsByResetCode(code, sets) {
    const keys = Object.keys(sets);
    const params = keys.map((k) => sets[k]);
    params.push(code);
    await query(
      `UPDATE users SET ${keys.map((k, i) => `${k} = $${i + 1}`).join(', ')} WHERE password_reset_code = $${params.length}`,
      params
    );
  },

  async deleteById(id) {
    assertId(id);
    const { rows } = await query(`DELETE FROM users WHERE id = $1 RETURNING id`, [id]);
    return rows[0] || null;
  },
};

module.exports = User;
