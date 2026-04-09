import { Link, useSearchParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { endpoints } from '../api/axios';
import { ProductGridSkeleton } from '../components/ProductCardSkeleton';
import ProductCard from '../components/ProductCard';
import { useLanguage } from '../context/LanguageContext';
import usePageTitle from '../hooks/usePageTitle';

export default function Products() {
  const { t } = useLanguage();
  usePageTitle(t('products.title'));

  const [searchParams, setSearchParams] = useSearchParams();
  const category = searchParams.get('category');
  const keyword = searchParams.get('keyword') || '';
  const page = searchParams.get('page') || '1';
  const sort = searchParams.get('sort') || '';

  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchInput, setSearchInput] = useState(keyword);

  useEffect(() => {
    const params = { page, limit: 12 };
    if (category) params.category = category;
    if (keyword) params.keyword = keyword;
    if (sort) params.sort = sort;

    setLoading(true);
    endpoints.products
      .list(params)
      .then((res) => {
        setProducts(res.data.data || []);
        setPagination(res.data.paginationResult || null);
      })
      .catch((err) => setError(err.response?.data?.message || t('common.error')))
      .finally(() => setLoading(false));
  }, [category, keyword, page, sort, t]);

  useEffect(() => {
    endpoints.categories.list({ limit: 20 }).then((res) => setCategories(res.data.data || []));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const next = new URLSearchParams(searchParams);
    if (searchInput.trim()) next.set('keyword', searchInput.trim());
    else next.delete('keyword');
    next.delete('page');
    setSearchParams(next);
  };

  const sortOptions = [
    { value: '', label: t('products.sortNewest') },
    { value: 'price', label: t('products.sortPriceAsc') },
    { value: '-price', label: t('products.sortPriceDesc') },
    { value: '-sold', label: t('products.sortBestSelling') },
    { value: '-ratingsAverage', label: t('products.sortRating') },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 md:py-10">
      <h1 className="font-display text-2xl md:text-3xl font-semibold text-laresa-cocoa mb-6">{t('products.title')}</h1>

      <div className="flex flex-col md:flex-row gap-6">
        <aside className="md:w-52 flex-shrink-0 space-y-4">
          <form onSubmit={handleSearch} className="flex gap-2">
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder={t('products.searchPlaceholder')}
              className="flex-1 rounded-xl border border-laresa-sand px-3 py-2.5 text-sm focus:ring-2 focus:ring-laresa-warm/50 focus:border-laresa-warm transition-shadow"
              aria-label={t('products.search')}
            />
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-laresa-brown text-white text-sm hover:bg-laresa-cocoa hover:shadow-glow transition-all duration-200 focus-visible:ring-2 focus-visible:ring-laresa-brown focus-visible:ring-offset-2"
            >
              {t('products.search')}
            </button>
          </form>
          <div>
            <p className="font-medium text-laresa-cocoa text-sm mb-2">{t('products.category')}</p>
            <div className="space-y-1">
              <Link
                to="/products"
                className={`block py-2 px-3 rounded-xl text-sm transition-all duration-200 ${!category ? 'bg-laresa-warm/20 text-laresa-brown' : 'text-laresa-cocoa hover:bg-laresa-sand/30'}`}
              >
                {t('products.all')}
              </Link>
              {categories.map((c) => (
                <Link
                  key={c._id}
                  to={category === c._id ? '/products' : `/products?category=${c._id}`}
                  className={`block py-2 px-3 rounded-xl text-sm transition-all duration-200 ${category === c._id ? 'bg-laresa-warm/20 text-laresa-brown' : 'text-laresa-cocoa hover:bg-laresa-sand/30'}`}
                >
                  {c.nameAr || c.name}
                </Link>
              ))}
            </div>
          </div>
          <div>
            <p className="font-medium text-laresa-cocoa text-sm mb-2">{t('products.sort')}</p>
            <select
              value={sort}
              onChange={(e) => {
                const next = new URLSearchParams(searchParams);
                if (e.target.value) next.set('sort', e.target.value);
                else next.delete('sort');
                next.delete('page');
                setSearchParams(next);
              }}
              className="w-full rounded-xl border border-laresa-sand px-3 py-2.5 text-sm focus:ring-2 focus:ring-laresa-warm/50 focus:border-laresa-warm transition-shadow"
              aria-label={t('products.sort')}
            >
              {sortOptions.map((opt) => (
                <option key={opt.value || 'newest'} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
        </aside>

        <div className="flex-1">
          {loading ? (
            <ProductGridSkeleton count={12} />
          ) : error ? (
            <p className="text-red-600">{error}</p>
          ) : products.length === 0 ? (
            <p className="text-laresa-cocoa/70">{t('products.noProducts')}</p>
          ) : (
            <>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {products.map((p) => (
                  <ProductCard key={p._id} product={p} />
                ))}
              </div>
              {pagination && pagination.numberOfPages > 1 && (
                <div className="flex justify-center items-center gap-2 mt-8 flex-wrap">
                  {pagination.prev && (
                    <button
                      type="button"
                      onClick={() => {
                        const next = new URLSearchParams(searchParams);
                        next.set('page', String(pagination.prev));
                        setSearchParams(next);
                      }}
                      className="px-4 py-2.5 rounded-xl border border-laresa-sand hover:bg-laresa-sand/30 hover:shadow-glow transition-all duration-200 focus-visible:ring-2 focus-visible:ring-laresa-brown focus-visible:ring-offset-2"
                    >
                      {t('products.prev')}
                    </button>
                  )}
                  <span className="px-4 py-2 text-laresa-cocoa text-sm">
                    {pagination.currentPage} / {pagination.numberOfPages}
                  </span>
                  {pagination.next && (
                    <button
                      type="button"
                      onClick={() => {
                        const next = new URLSearchParams(searchParams);
                        next.set('page', String(pagination.next));
                        setSearchParams(next);
                      }}
                      className="px-4 py-2.5 rounded-xl border border-laresa-sand hover:bg-laresa-sand/30 hover:shadow-glow transition-all duration-200 focus-visible:ring-2 focus-visible:ring-laresa-brown focus-visible:ring-offset-2"
                    >
                      {t('products.next')}
                    </button>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
