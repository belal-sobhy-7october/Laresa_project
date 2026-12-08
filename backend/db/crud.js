/**
 * Generic, SQL-safe CRUD for simple tables.
 * - Every value goes through parameterized queries (no injection).
 * - Every column name is validated against a whitelist (no injection via keys).
 * - Sort fields are whitelisted; search uses ILIKE on whitelisted columns.
 *
 * config = {
 *   table: 'categories',
 *   columns: { name: 'name', nameAr: 'name_ar', image: 'image', slug: 'slug' },
 *   searchColumns: ['name'],          // columns searched by ?keyword=
 *   sortColumns: ['createdAt', 'name'],
 *   filterOperators: true,            // allow price[gte]=... style filters
 * }
 */
const { query } = require('./pool');
const ApiError = require('../utils/apiError');

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const isUuid = (v) => typeof v === 'string' && UUID_RE.test(v);

const assertId = (id) => {
  if (!isUuid(id)) throw new ApiError(`Invalid id format: ${id}`, 400);
  return id;
};

const col = (config, key) => {
  const snake = config.columns[key];
  if (!snake) throw new ApiError(`Unknown field "${key}"`, 400);
  return snake;
};

/** Build WHERE clause from { field: value | { gte, gt, lte, lt } }. */
const buildWhere = (config, filters = {}) => {
  const clauses = [];
  const params = [];

  for (const [key, raw] of Object.entries(filters)) {
    if (raw === undefined || raw === null || raw === '') continue;

    if (typeof raw === 'object' && !Array.isArray(raw)) {
      // operators: gte, gt, lte, lt, ne
      for (const [op, val] of Object.entries(raw)) {
        if (val === undefined || val === null || val === '') continue;
        const opMap = { gte: '>=', gt: '>', lte: '<=', lt: '<', ne: '<>' };
        if (!(op in opMap)) throw new ApiError(`Unknown operator "${op}"`, 400);
        params.push(val);
        clauses.push(`${col(config, key)} ${opMap[op]} $${params.length}`);
      }
    } else {
      params.push(raw);
      clauses.push(`${col(config, key)} = $${params.length}`);
    }
  }

  const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
  return { where, params };
};

/** Build ORDER BY from "price,-createdAt" (whitelisted). */
const buildOrder = (config, sortParam) => {
  if (!sortParam) return `ORDER BY created_at DESC`;
  const parts = String(sortParam)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .map((part) => {
      const desc = part.startsWith('-');
      const key = desc ? part.slice(1) : part;
      const TIMESTAMPS = { createdAt: 'created_at', updatedAt: 'updated_at' };
      const snake = config.sortColumns?.includes(key) ? (config.columns[key] || TIMESTAMPS[key]) : null;
      if (!snake) throw new ApiError(`Cannot sort by "${key}"`, 400);
      return `${snake} ${desc ? 'DESC' : 'ASC'}`;
    });
  return parts.length ? `ORDER BY ${parts.join(', ')}` : `ORDER BY created_at DESC`;
};

/** Build search clause for ?keyword= */
const buildSearch = (config, keyword) => {
  if (!keyword) return { clause: '', params: [] };
  const clauses = config.searchColumns.map((c) => `${c} ILIKE $1`);
  return { clause: `(${clauses.join(' OR ')})`, params: [`%${keyword}%`] };
};

const createCrud = (config) => ({
  config,

  async count(filters = {}, keyword) {
    if (keyword) return this.searchCount(filters, keyword);
    const { where, params } = buildWhere(config, filters);
    const { rows } = await query(`SELECT COUNT(*)::int AS count FROM ${config.table} ${where}`, params);
    return rows[0].count;
  },

  async searchCount(filters = {}, keyword) {
    const { where, params } = buildWhere(config, filters);
    const { clause, params: searchParams } = buildSearch(config, keyword);
    const fullWhere = [where, clause].filter(Boolean).join(where && clause ? ' AND ' : '');
    const allParams = [...params, ...searchParams];
    const { rows } = await query(
      `SELECT COUNT(*)::int AS count FROM ${config.table} ${fullWhere}`,
      allParams
    );
    return rows[0].count;
  },

  /** opts: { filters, keyword, sort, page, limit, select } */
  async findAll(opts = {}) {
    const { filters = {}, keyword, sort, page = 1, limit = 50 } = opts;
    const { where, params } = buildWhere(config, filters);
    const { clause, params: searchParams } = buildSearch(config, keyword);
    const fullWhere = [where, clause].filter(Boolean).join(where && clause ? ' AND ' : '');
    const allParams = [...params, ...searchParams];
    const offset = (page - 1) * limit;

    const sql = `SELECT * FROM ${config.table} ${fullWhere} ${buildOrder(config, sort)} LIMIT $${allParams.length + 1} OFFSET $${allParams.length + 2}`;
    const { rows } = await query(sql, [...allParams, limit, offset]);
    return rows;
  },

  async findById(id) {
    assertId(id);
    const { rows } = await query(`SELECT * FROM ${config.table} WHERE id = $1`, [id]);
    return rows[0] || null;
  },

  /** Whitelisted insert. */
  async create(data) {
    const keys = Object.keys(data).filter((k) => config.columns[k] !== undefined);
    if (!keys.length) throw new ApiError('No valid fields to create', 400);
    const cols = keys.map((k) => config.columns[k]);
    const params = keys.map((k) => data[k]);
    const placeholders = params.map((_, i) => `$${i + 1}`);
    const sql = `INSERT INTO ${config.table} (${cols.join(', ')}) VALUES (${placeholders.join(', ')}) RETURNING *`;
    const { rows } = await query(sql, params);
    return rows[0];
  },

  /** Whitelisted partial update. */
  async updateById(id, data) {
    assertId(id);
    const keys = Object.keys(data).filter(
      (k) => config.columns[k] !== undefined && data[k] !== undefined
    );
    if (!keys.length) return this.findById(id);
    const sets = keys.map((k, i) => `${config.columns[k]} = $${i + 1}`);
    const params = keys.map((k) => data[k]);
    params.push(id);
    const sql = `UPDATE ${config.table} SET ${sets.join(', ')}, updated_at = NOW() WHERE id = $${params.length} RETURNING *`;
    const { rows } = await query(sql, params);
    return rows[0] || null;
  },

  async deleteById(id) {
    assertId(id);
    const { rows } = await query(`DELETE FROM ${config.table} WHERE id = $1 RETURNING *`, [id]);
    return rows[0] || null;
  },
});

module.exports = { createCrud, buildWhere, buildOrder, buildSearch, isUuid, assertId };
