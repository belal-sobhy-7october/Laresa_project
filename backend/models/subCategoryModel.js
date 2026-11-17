const { query } = require('../db/pool');
const { createCrud, assertId } = require('../db/crud');
const { mapSubCategory } = require('../db/serializers');

/** SubCategory model — PostgreSQL. */
const crud = createCrud({
  table: 'subcategories',
  columns: {
    name: 'name',
    nameAr: 'name_ar',
    slug: 'slug',
    category: 'category_id',
  },
  searchColumns: ['name', 'name_ar'],
  sortColumns: ['name', 'nameAr', 'createdAt'],
});

const SubCategory = {
  count: crud.count.bind(crud),

  async findAll(opts) {
    const rows = await crud.findAll.call(crud, opts);
    return rows.map(mapSubCategory);
  },

  async findById(id) {
    return mapSubCategory(await crud.findById.call(crud, id));
  },

  async create(data) {
    return mapSubCategory(await crud.create.call(crud, data));
  },

  async updateById(id, data) {
    return mapSubCategory(await crud.updateById.call(crud, id, data));
  },

  async deleteById(id) {
    return crud.deleteById.call(crud, id);
  },

  /** Validate a list of subcategory ids (all must exist). */
  async findByIds(ids) {
    if (!Array.isArray(ids) || !ids.length) return [];
    for (const id of ids) assertId(id);
    const { rows } = await query(
      `SELECT * FROM subcategories WHERE id = ANY($1::uuid[])`,
      [ids]
    );
    return rows.map(mapSubCategory);
  },
};

module.exports = SubCategory;
