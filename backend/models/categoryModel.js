const { query } = require('../db/pool');
const { createCrud, isUuid, assertId } = require('../db/crud');
const { mapCategory } = require('../db/serializers');

/**
 * Category model — PostgreSQL.
 */
const crud = createCrud({
  table: 'categories',
  columns: {
    name: 'name',
    nameAr: 'name_ar',
    slug: 'slug',
    image: 'image',
  },
  searchColumns: ['name', 'name_ar'],
  sortColumns: ['name', 'nameAr', 'createdAt'],
});

const Category = {
  count: crud.count.bind(crud),

  async findAll(opts) {
    const rows = await crud.findAll.call(crud, opts);
    return rows.map(mapCategory);
  },

  async findById(id) {
    return mapCategory(await crud.findById.call(crud, id));
  },

  async create(data) {
    return mapCategory(await crud.create.call(crud, data));
  },

  async updateById(id, data) {
    return mapCategory(await crud.updateById.call(crud, id, data));
  },

  async deleteById(id) {
    return crud.deleteById.call(crud, id);
  },
};

module.exports = Category;
