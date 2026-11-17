const { createCrud } = require('../db/crud');
const { mapBrand } = require('../db/serializers');

/** Brand model — PostgreSQL. */
const crud = createCrud({
  table: 'brands',
  columns: {
    name: 'name',
    slug: 'slug',
    image: 'image',
  },
  searchColumns: ['name'],
  sortColumns: ['name', 'createdAt'],
});

const Brand = {
  count: crud.count.bind(crud),

  async findAll(opts) {
    const rows = await crud.findAll.call(crud, opts);
    return rows.map(mapBrand);
  },

  async findById(id) {
    return mapBrand(await crud.findById.call(crud, id));
  },

  async create(data) {
    return mapBrand(await crud.create.call(crud, data));
  },

  async updateById(id, data) {
    return mapBrand(await crud.updateById.call(crud, id, data));
  },

  async deleteById(id) {
    return crud.deleteById.call(crud, id);
  },
};

module.exports = Brand;
