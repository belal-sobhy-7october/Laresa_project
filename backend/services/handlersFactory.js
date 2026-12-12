const asyncHandler = require('express-async-handler');
const ApiError = require('../utils/apiError');

/**
 * Generic CRUD handlers bound to the new PostgreSQL model interface:
 *   count(filters, keyword), findAll({ filters, keyword, sort, page, limit }),
 *   findById, create, updateById, deleteById — all return serialized data.
 */
exports.deleteOne = (Model) =>
  asyncHandler(async (req, res, next) => {
    const document = await Model.deleteById(req.params.id);
    if (!document) {
      return next(new ApiError(`No document for this id ${req.params.id}`, 404));
    }
    res.status(204).send();
  });

exports.updateOne = (Model) =>
  asyncHandler(async (req, res, next) => {
    const document = await Model.updateById(req.params.id, req.body);
    if (!document) {
      return next(new ApiError(`No document for this id ${req.params.id}`, 404));
    }
    res.status(200).json({ data: document });
  });

exports.createOne = (Model) =>
  asyncHandler(async (req, res) => {
    const newDoc = await Model.create(req.body);
    res.status(201).json({ data: newDoc });
  });

exports.getOne = (Model) =>
  asyncHandler(async (req, res, next) => {
    const document = await Model.findById(req.params.id);
    if (!document) {
      return next(new ApiError(`No document for this id ${req.params.id}`, 404));
    }
    res.status(200).json({ data: document });
  });

exports.getAll = (Model, modelName = '') =>
  asyncHandler(async (req, res) => {
    const page = Number(req.query.page) || 1;
    const limit = Math.min(Number(req.query.limit) || 50, 100); // hard cap
    const keyword = req.query.keyword;
    const sort = req.query.sort;

    // Query-param filters (e.g. ?category=x&price[gte]=50) merged with
    // route-level filters (req.filterObj). Column whitelisting inside the
    // model rejects unknown fields, so this is injection-safe.
    const EXCLUDED = new Set(['page', 'sort', 'limit', 'fields', 'keyword']);
    const queryFilters = {};
    for (const [k, v] of Object.entries(req.query)) {
      if (!EXCLUDED.has(k)) queryFilters[k] = v;
    }
    const filters = { ...queryFilters, ...(req.filterObj || {}) };

    const documentsCount = await Model.count(filters, keyword);
    const data = await Model.findAll({ filters, keyword, sort, page, limit });

    const endIndex = page * limit;
    const pagination = {
      currentPage: page,
      limit,
      numberOfPages: Math.max(Math.ceil(documentsCount / limit), documentsCount > 0 ? 1 : 0),
    };
    if (endIndex < documentsCount) pagination.next = page + 1;
    if (page > 1) pagination.prev = page - 1;

    res.status(200).json({ results: data.length, totalResults: documentsCount, paginationResult: pagination, data });
  });
