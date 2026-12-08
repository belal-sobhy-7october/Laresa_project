import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { X } from 'lucide-react';
import { endpoints } from '../api/axios';
import { ProductGridSkeleton } from '../components/ProductCardSkeleton';
import ProductCard from '../components/ProductCard';
import BrandFallbackImage from '../components/BrandFallbackImage';
import { useLanguage } from '../context/LanguageContext';
import usePageTitle from '../hooks/usePageTitle';

function SearchForm({ initialKeyword, onSubmit }) {
  const { t } = useLanguage();
  const [value, setValue] = useState(initialKeyword);
  return (
    <form onSubmit={(event) => onSubmit(event, value)} className="flex gap-2">
      <input
        type="search"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder={t('products.searchPlaceholder')}
        className="flex-1 min-w-0 rounded-xl border border-outline-variant px-4 py-2.5 text-sm font-body-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-secondary/50"
        aria-label={t('products.search')}
      />
      <button
        type="submit"
        className="px-4 py-2.5 rounded-xl bg-primary text-on-primary hover:bg-primary-container hover:text-on-primary-container text-sm font-label-md font-bold transition-colors"
      >
        {t('products.search')}
      </button>
    </form>
  );
}

export default function Products() {
  const { t } = useLanguage();
  usePageTitle(t('products.title'));

  const [searchParams, setSearchParams] = useSearchParams();
  const category = searchParams.get('category') || '';
  const subcategory = searchParams.get('subcategory') || '';
  const keyword = searchParams.get('keyword') || '';
  const page = searchParams.get('page') || '1';
  const sort = searchParams.get('sort') || '';

  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      const params = { page, limit: 12 };
      if (category) params.category = category;
      if (subcategory) params.subcategory = subcategory;
      if (keyword) params.keyword = keyword;
      if (sort) params.sort = sort;
      try {
        const res = await endpoints.products.list(params);
        if (!active) return;
        setProducts(res.data.data || []);
        setPagination(res.data.paginationResult || null);
      } catch (err) {
        if (active) setError(err.response?.data?.message || t('common.error'));
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => { active = false; };
  }, [category, subcategory, keyword, page, sort, t]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const [catRes, subRes] = await Promise.all([
          endpoints.categories.list({ limit: 50 }),
          endpoints.subcategories.list({ limit: 200 }),
        ]);
        if (!active) return;
        setCategories(catRes.data.data || []);
        setSubcategories(subRes.data.data || []);
      } catch {
        if (active) setCategories([]);
      }
    };
    load();
    return () => { active = false; };
  }, []);

  const updateParams = (changes) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(changes).forEach(([key, value]) => {
      if (value) next.set(key, value);
      else next.delete(key);
    });
    if (!('page' in changes)) next.delete('page');
    setSearchParams(next);
  };

  const handleSearch = (event, value) => {
    event.preventDefault();
    updateParams({ keyword: value.trim() });
  };

  const sortOptions = [
    { value: '', label: t('products.sortNewest') },
    { value: 'price', label: t('products.sortPriceAsc') },
    { value: '-price', label: t('products.sortPriceDesc') },
    { value: '-sold', label: t('products.sortBestSelling') },
    { value: '-ratingsAverage', label: t('products.sortRating') },
  ];

  const activeCategory = categories.find((c) => c._id === category);
  const activeSubcategory = subcategories.find((s) => s._id === subcategory);

  return (
    <div className="max-w-7xl mx-auto px-margin py-10 md:py-16">
      <h1 className="font-headline-lg text-headline-lg text-primary tracking-tight font-bold mb-6">{t('products.title')}</h1>

      <div className="flex flex-col md:flex-row gap-10">
        <aside className="md:w-72 flex-shrink-0 space-y-8">
          <SearchForm key={keyword} initialKeyword={keyword} onSubmit={handleSearch} />

          <div>
            <p className="font-label-lg text-label-lg text-secondary font-bold mb-3">{t('products.category')}</p>
            <div className="space-y-1">
              <Link
                to={(() => { const p = new URLSearchParams(searchParams); p.delete('category'); p.delete('subcategory'); p.delete('page'); const q = p.toString(); return q ? `/products?${q}` : '/products'; })()}
                className={`block py-2.5 px-3 rounded-xl text-sm font-label-md transition-colors ${
                  !category && !subcategory ? 'bg-secondary-fixed text-on-secondary-fixed' : 'text-on-surface-variant hover:bg-surface-container-low'
                }`}
              >
                {t('products.all')}
              </Link>
              {categories.map((c) => (
                <Link
                  key={c._id}
                  to={(() => { const p = new URLSearchParams(searchParams); p.set('category', c._id); p.delete('subcategory'); p.delete('page'); return `/products?${p.toString()}`; })()}
                  className={`block py-2.5 px-3 rounded-xl text-sm font-label-md transition-colors ${
                    category === c._id ? 'bg-secondary-fixed text-on-secondary-fixed' : 'text-on-surface-variant hover:bg-surface-container-low'
                  }`}
                >
                  {c.nameAr || c.name}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <p className="font-label-lg text-label-lg text-secondary font-bold mb-3">{t('products.sort')}</p>
            <select
              value={sort}
              onChange={(event) => updateParams({ sort: event.target.value })}
              className="w-full rounded-xl border border-outline-variant px-4 py-2.5 text-sm font-body-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-secondary/50"
              aria-label={t('products.sort')}
            >
              {sortOptions.map((opt) => <option key={opt.value || 'newest'} value={opt.value}>{opt.label}</option>)}
            </select>
          </div>
        </aside>

        <div className="flex-1 min-w-0">
          {(activeCategory || activeSubcategory || keyword) && (
            <div className="flex flex-wrap gap-2 mb-5">
              {activeCategory && (
                <button
                  type="button"
                  onClick={() => updateParams({ category: '', subcategory: '' })}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-sm font-bold"
                >
                  {activeCategory.nameAr || activeCategory.name} <X className="w-3.5 h-3.5" />
                </button>
              )}
              {activeSubcategory && (
                <button
                  type="button"
                  onClick={() => updateParams({ subcategory: '' })}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-container text-on-surface-variant font-label-sm font-bold"
                >
                  {activeSubcategory.nameAr || activeSubcategory.name} <X className="w-3.5 h-3.5" />
                </button>
              )}
              {keyword && (
                <button
                  type="button"
                  onClick={() => updateParams({ keyword: '' })}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-container text-on-surface-variant font-label-sm font-bold"
                >
                  “{keyword}” <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}

          {loading ? (
            <ProductGridSkeleton count={12} />
          ) : error ? (
            <p className="text-error font-body-sm">{error}</p>
          ) : products.length === 0 ? (
            <div className="text-center py-16">
              <BrandFallbackImage className="mx-auto w-24 h-24 mb-4" alt={t('products.noProducts')} />
              <p className="font-body-sm text-body-sm text-on-surface-variant">{t('products.noProducts')}</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {products.map((p) => <ProductCard key={p._id} product={p} />)}
              </div>
              {pagination && pagination.numberOfPages > 1 && (
                <div className="flex justify-center items-center gap-2 mt-8 flex-wrap">
                  {pagination.prev && (
                    <button
                      type="button"
                      onClick={() => updateParams({ page: String(pagination.prev) })}
                      className="px-4 py-2.5 rounded-xl border border-outline-variant hover:bg-surface-container-low"
                    >
                      {t('products.prev')}
                    </button>
                  )}
                  <span className="px-4 py-2 font-label-sm text-on-surface">{pagination.currentPage} / {pagination.numberOfPages}</span>
                  {pagination.next && (
                    <button
                      type="button"
                      onClick={() => updateParams({ page: String(pagination.next) })}
                      className="px-4 py-2.5 rounded-xl border border-outline-variant hover:bg-surface-container-low"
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
