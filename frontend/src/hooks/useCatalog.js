import { useEffect, useState } from 'react';
import { endpoints } from '../api/axios';
import useRequest from './useRequest';

/* Categories rarely change: fetch once per page load and share. */
let categoriesPromise = null;
let categoriesCache = null;

export function loadCategories() {
  if (categoriesCache) return Promise.resolve(categoriesCache);
  if (!categoriesPromise) {
    categoriesPromise = endpoints.categories
      .list({ limit: 100, sort: 'createdAt' })
      .then((res) => {
        categoriesCache = res.data.data || [];
        return categoriesCache;
      })
      .catch((err) => {
        categoriesPromise = null;
        throw err;
      });
  }
  return categoriesPromise;
}

export function useCategories() {
  const [state, setState] = useState(() => ({
    categories: categoriesCache || [],
    loading: !categoriesCache,
    error: null,
  }));

  useEffect(() => {
    if (categoriesCache) return undefined;
    let active = true;
    loadCategories()
      .then((categories) => active && setState({ categories, loading: false, error: null }))
      .catch((error) => active && setState({ categories: [], loading: false, error }));
    return () => {
      active = false;
    };
  }, []);

  return state;
}

/* Subcategories, cached per category. */
const subCache = new Map();

export function useSubcategories(categoryId) {
  const [, setTick] = useState(0);

  useEffect(() => {
    if (!categoryId || subCache.has(categoryId)) return undefined;
    let active = true;
    endpoints.categories
      .subcategories(categoryId)
      .then((res) => {
        subCache.set(categoryId, res.data.data || []);
      })
      .catch(() => {
        subCache.set(categoryId, []);
      })
      .finally(() => active && setTick((n) => n + 1));
    return () => {
      active = false;
    };
  }, [categoryId]);

  return categoryId ? subCache.get(categoryId) || EMPTY : EMPTY;
}
const EMPTY = [];

/** Product list with total count; refetches when params change. */
export function useProducts(params, { enabled = true } = {}) {
  const key = JSON.stringify(params || {});
  const req = useRequest(
    `products:${key}`,
    () => endpoints.products.list(JSON.parse(key)).then((res) => res.data),
    { enabled }
  );
  const data = req.data || (req.refreshing ? req.previous : undefined);
  return {
    products: data?.data || EMPTY,
    total: data ? data.totalResults ?? (data.data || []).length : 0,
    pagination: data?.paginationResult,
    loading: req.loading,
    error: req.error,
    reload: req.reload,
  };
}

/** Product count per category (cheap: limit=1 requests, cached). */
let countsPromise = null;
export function useCategoryCounts(categories) {
  const [counts, setCounts] = useState({});
  const ids = categories.map((c) => c._id).join(',');

  useEffect(() => {
    if (!ids) return undefined;
    let active = true;
    if (!countsPromise) {
      countsPromise = Promise.all(
        ids.split(',').map((id) =>
          endpoints.products
            .list({ category: id, limit: 1 })
            .then((res) => [id, res.data.totalResults ?? res.data.paginationResult?.numberOfPages ?? 0])
            .catch(() => [id, null])
        )
      ).then((pairs) => Object.fromEntries(pairs));
    }
    countsPromise.then((map) => active && setCounts(map));
    return () => {
      active = false;
    };
  }, [ids]);

  return counts;
}
