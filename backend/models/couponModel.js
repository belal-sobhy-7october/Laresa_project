const { query } = require('../db/pool');
const { createCrud } = require('../db/crud');
const { mapCoupon } = require('../db/serializers');

/** Coupon model — PostgreSQL. */
const crud = createCrud({
  table: 'coupons',
  columns: {
    name: 'name',
    expire: 'expire',
    discount: 'discount',
  },
  searchColumns: ['name'],
  sortColumns: ['name', 'createdAt'],
});

const Coupon = {
  count: crud.count.bind(crud),

  async findAll(opts) {
    const rows = await crud.findAll.call(crud, opts);
    return rows.map(mapCoupon);
  },

  async findById(id) {
    return mapCoupon(await crud.findById.call(crud, id));
  },

  async create(data) {
    return mapCoupon(await crud.create.call(crud, data));
  },

  async updateById(id, data) {
    return mapCoupon(await crud.updateById.call(crud, id, data));
  },

  async deleteById(id) {
    return crud.deleteById.call(crud, id);
  },

  /** Valid (non-expired) coupon by name (case-insensitive, so "ramadan25" matches "RAMADAN25"). */
  async findValidByName(name) {
    const { rows } = await query(
      `SELECT * FROM coupons WHERE UPPER(name) = UPPER($1) AND expire > NOW() ORDER BY created_at DESC LIMIT 1`,
      [name]
    );
    return rows[0] ? mapCoupon(rows[0]) : null;
  },
};

module.exports = Coupon;
