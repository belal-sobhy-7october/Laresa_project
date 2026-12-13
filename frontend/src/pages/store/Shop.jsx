import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X, ChevronDown, Search, PackageSearch, RotateCcw, Check } from 'lucide-react';
import ProductGrid from '../../components/product/ProductGrid';
import Breadcrumbs from '../../components/ui/Breadcrumbs';
import EmptyState from '../../components/ui/EmptyState';
import Img from '../../components/ui/Img';
import Sheet from '../../components/ui/Sheet';
import Spinner from '../../components/ui/Spinner';
import { useLanguage } from '../../context/LanguageContext';
import { useCategories, useSubcategories } from '../../hooks/useCatalog';
import usePageTitle from '../../hooks/usePageTitle';
import { endpoints } from '../../api/axios';
import { formatNumber } from '../../lib/format';
import { uploadImageUrl } from '../../utils/imageUrls';

const SORTS = ['-createdAt', '-sold', 'price', '-price', '-ratingsAverage'];
const PAGE_SIZE = 12;
const PRICE_RANGES = [
  { min: '', max: '100' },
  { min: '100', max: '200' },
  { min: '200', max: '400' },
  { min: '400', max: '' },
];

function readFilters(sp) {
  const sort = sp.get('sort');
  const num = (v) => (v && /^\d+(\.\d+)?$/.test(v) ? v : '');
  return {
    category: sp.get('category') || '',
    sub: sp.get('sub') || '',
    min: num(sp.get('min')),
    max: num(sp.get('max')),
    instock: sp.get('instock') === '1',
    sort: SORTS.includes(sort) ? sort : '-createdAt',
    keyword: (sp.get('keyword') || '').trim(),
  };
}

function toQuery(f, page) {
  const q = { page, limit: PAGE_SIZE, sort: f.sort === '-createdAt' ? '-createdAt' : `${f.sort},-createdAt` };
  if (f.category) q.category = f.category;
  if (f.sub) q.subcategory = f.sub;
  if (f.min) q['price[gte]'] = f.min;
  if (f.max) q['price[lte]'] = f.max;
  if (f.instock) q['quantity[gt]'] = 0;
  if (f.keyword) q.keyword = f.keyword;
  return q;
}

const catName = (c, locale) => (locale === 'en' ? c?.name : c?.nameAr || c?.name) || '';
const subName = (s, locale) => (locale === 'en' ? s?.name : s?.nameAr || s?.name) || '';

/* ------------------------------------------------------------------ */

function PriceFilter({ filters, onApply }) {
  const { t, locale } = useLanguage();
  const [min, setMin] = useState(filters.min);
  const [max, setMax] = useState(filters.max);

  const submit = (e) => {
    e.preventDefault();
    let a = min;
    let b = max;
    if (a && b && Number(a) > Number(b)) [a, b] = [b, a];
    onApply({ min: a, max: b });
  };

  const rangeLabel = (r) => {
    if (!r.min) return t('shop.priceUnder', { n: r.max });
    if (!r.max) return t('shop.priceOver', { n: r.min });
    return `${r.min} – ${r.max}`;
  };
  const currency = locale === 'en' ? 'EGP' : 'ج.م';

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {PRICE_RANGES.map((r) => {
          const active = filters.min === r.min && filters.max === r.max;
          return (
            <button
              key={`${r.min}-${r.max}`}
              type="button"
              aria-pressed={active}
              onClick={() => onApply(active ? { min: '', max: '' } : r)}
              className={`chip num ${active ? 'chip-active' : ''}`}
            >
              {rangeLabel(r)}
            </button>
          );
        })}
      </div>
      <form onSubmit={submit} className="mt-4 flex items-end gap-2">
        <label className="flex-1">
          <span className="mb-1.5 block text-xs text-ink-400">{t('shop.priceMin')}</span>
          <span className="relative block">
            <input
              type="number"
              inputMode="numeric"
              min="0"
              value={min}
              onChange={(e) => setMin(e.target.value)}
              className="field num h-11 pe-12 text-sm"
              placeholder="0"
              dir="ltr"
            />
            <span className="pointer-events-none absolute inset-y-0 end-3 flex items-center text-xs text-ink-300">{currency}</span>
          </span>
        </label>
        <label className="flex-1">
          <span className="mb-1.5 block text-xs text-ink-400">{t('shop.priceMax')}</span>
          <span className="relative block">
            <input
              type="number"
              inputMode="numeric"
              min="0"
              value={max}
              onChange={(e) => setMax(e.target.value)}
              className="field num h-11 pe-12 text-sm"
              placeholder="∞"
              dir="ltr"
            />
            <span className="pointer-events-none absolute inset-y-0 end-3 flex items-center text-xs text-ink-300">{currency}</span>
          </span>
        </label>
        <button type="submit" className="btn btn-sm btn-outline h-11 px-4">
          {t('shop.applyPrice')}
        </button>
      </form>
    </div>
  );
}

function FilterGroup({ title, children, className = '' }) {
  return (
    <section className={`border-b border-line py-6 first:pt-0 last:border-0 ${className}`}>
      <h3 className="mb-4 text-[13px] font-semibold uppercase tracking-[0.08em] text-ink-400">{title}</h3>
      {children}
    </section>
  );
}

function FilterPanel({ filters, categories, subs, update }) {
  const { t, locale } = useLanguage();
  const option = (active) =>
    `group flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-start text-[15px] transition-colors ${
      active ? 'bg-ink text-cream-50' : 'text-ink-600 hover:bg-cream-200 hover:text-ink'
    }`;

  return (
    <div>
      <FilterGroup title={t('shop.category')}>
        <ul className="-mx-3 space-y-0.5">
          <li>
            <button type="button" className={option(!filters.category)} aria-pressed={!filters.category} onClick={() => update({ category: '' })}>
              {t('shop.allCategories')}
              {!filters.category && <Check className="h-4 w-4 text-gold-300" aria-hidden="true" />}
            </button>
          </li>
          {categories.map((c) => {
            const active = filters.category === c._id;
            return (
              <li key={c._id}>
                <button type="button" className={option(active)} aria-pressed={active} onClick={() => update({ category: c._id })}>
                  <span className="flex items-center gap-3">
                    <Img src={uploadImageUrl(c.image, 'categories')} alt="" className="h-8 w-8 shrink-0 rounded-full" />
                    {catName(c, locale)}
                  </span>
                  {active && <Check className="h-4 w-4 text-gold-300" aria-hidden="true" />}
                </button>
              </li>
            );
          })}
        </ul>
      </FilterGroup>

      {filters.category && subs.length > 0 && (
        <FilterGroup title={t('shop.type')}>
          <div className="flex flex-wrap gap-2">
            <button type="button" aria-pressed={!filters.sub} className={`chip ${!filters.sub ? 'chip-active' : ''}`} onClick={() => update({ sub: '' })}>
              {t('shop.allTypes')}
            </button>
            {subs.map((s) => (
              <button
                key={s._id}
                type="button"
                aria-pressed={filters.sub === s._id}
                className={`chip ${filters.sub === s._id ? 'chip-active' : ''}`}
                onClick={() => update({ sub: filters.sub === s._id ? '' : s._id })}
              >
                {subName(s, locale)}
              </button>
            ))}
          </div>
        </FilterGroup>
      )}

      <FilterGroup title={t('shop.price')}>
        <PriceFilter key={`${filters.min}-${filters.max}`} filters={filters} onApply={(r) => update(r)} />
      </FilterGroup>

      <FilterGroup title={t('shop.availability')}>
        <label className="flex cursor-pointer items-center justify-between gap-4">
          <span className="text-[15px] text-ink-600">{t('shop.inStockOnly')}</span>
          <span className="relative inline-flex">
            <input
              type="checkbox"
              className="peer sr-only"
              checked={filters.instock}
              onChange={(e) => update({ instock: e.target.checked })}
            />
            <span className="h-7 w-12 rounded-full bg-line-strong transition-colors peer-checked:bg-ink peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gold" />
            <span className="absolute start-1 top-1 h-5 w-5 rounded-full bg-white shadow transition-transform duration-300 ease-spring peer-checked:translate-x-5 rtl:peer-checked:-translate-x-5" />
          </span>
        </label>
      </FilterGroup>
    </div>
  );
}

function SortSelect({ value, onChange, className = '' }) {
  const { t } = useLanguage();
  const options = t('shop.sortOptions');
  return (
    <label className={`relative inline-flex items-center ${className}`}>
      <span className="sr-only">{t('shop.sort')}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-11 w-full cursor-pointer appearance-none rounded-full border border-line bg-white pe-10 ps-4 text-sm text-ink transition-colors hover:border-ink-300 focus:border-ink focus:outline-none"
      >
        {SORTS.map((s) => (
          <option key={s} value={s}>
            {options[s]}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute end-3.5 h-4 w-4 text-ink-400" aria-hidden="true" />
    </label>
  );
}

function RefineSearch({ keyword, onSearch }) {
  const { t } = useLanguage();
  const [q, setQ] = useState(keyword);
  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        onSearch(q.trim());
      }}
      className="relative"
    >
      <Search className="pointer-events-none absolute start-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-400" aria-hidden="true" />
      <input
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={t('search.placeholder')}
        aria-label={t('search.label')}
        className="field h-12 rounded-full ps-12"
      />
    </form>
  );
}

function ShopHeader({ category, keyword, total, loading, onSearch }) {
  const { t, locale } = useLanguage();

  const crumbs = [
    { label: t('common.home'), to: '/' },
    { label: t('shop.title'), to: '/products' },
  ];
  if (category) crumbs.push({ label: catName(category, locale) });

  const countLine = (
    <p className="num mt-3 text-sm text-ink-400" aria-live="polite">
      {loading ? t('common.loading') : t('shop.results', { n: formatNumber(total) })}
    </p>
  );

  if (category) {
    const other = locale === 'en' ? category.nameAr : category.name;
    return (
      <div className="shell pt-6 md:pt-8">
        <Breadcrumbs items={crumbs} />
        <div className="relative isolate mt-5 overflow-hidden rounded-[28px] bg-ink text-cream-50 md:rounded-[32px]">
          <Img src={uploadImageUrl(category.image, 'categories')} alt="" loading="eager" fallback={false} bg="bg-ink" className="absolute inset-0 h-full w-full" imgClassName="animate-ken-burns" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/50 to-ink/10 md:bg-gradient-to-l md:from-ink/90 md:via-ink/55 md:to-ink/5 ltr:md:bg-gradient-to-r" aria-hidden="true" />
          <div className="grain absolute inset-0" aria-hidden="true" />
          <div className="relative flex min-h-[220px] flex-col justify-end p-6 md:min-h-[300px] md:p-12">
            {other && (
              <p className="font-serif text-lg italic text-gold-300" dir={locale === 'en' ? 'rtl' : 'ltr'}>
                {other}
              </p>
            )}
            <h1 className="mt-1 text-display-xl text-cream-50">{catName(category, locale)}</h1>
            <p className="num mt-3 text-sm text-cream-50/70" aria-live="polite">
              {loading ? t('common.loading') : t('shop.results', { n: formatNumber(total) })}
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (keyword) {
    return (
      <div className="shell pt-6 md:pt-8">
        <Breadcrumbs items={[...crumbs, { label: t('shop.keyword', { q: keyword }) }]} />
        <div className="mt-6 grid gap-6 md:grid-cols-[1fr_minmax(0,420px)] md:items-end">
          <div>
            <p className="eyebrow mb-3 font-serif text-sm normal-case italic tracking-[0.08em]">{t('search.results')}</p>
            <h1 className="text-balance text-display-lg">{t('shop.searchTitle', { q: keyword })}</h1>
            {countLine}
          </div>
<RefineSearch key={keyword} keyword={keyword} onSearch={onSearch} />
        </div>
      </div>
    );
  }

  return (
    <div className="shell pt-6 md:pt-8">
      <Breadcrumbs items={crumbs.slice(0, 2)} />
      <div className="mt-6 flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="eyebrow mb-3 font-serif text-sm normal-case italic tracking-[0.08em]">{t('brand.tagline')}</p>
          <h1 className="text-display-xl">{t('shop.title')}</h1>
          <p className="mt-3 max-w-xl text-pretty text-[15px] leading-7 text-ink-500 md:text-base">{t('shop.subtitle')}</p>
        </div>
        {countLine}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

export default function Shop() {
  const { t, locale } = useLanguage();
  const [sp, setSp] = useSearchParams();
  const filters = useMemo(() => readFilters(sp), [sp]);
  const filterKey = JSON.stringify(filters);
  const { categories } = useCategories();
  const subs = useSubcategories(filters.category);
  const category = categories.find((c) => c._id === filters.category) || null;
  const [sheetOpen, setSheetOpen] = useState(false);
  const [paging, setPaging] = useState({ key: filterKey, page: 1, version: 0 });
  const page = paging.key === filterKey ? paging.page : 1;
  const version = paging.key === filterKey ? paging.version : 0;
  const reqKey = `${filterKey}|${page}|${version}`;
  const [data, setData] = useState({ key: null, filterKey: null, items: [], total: 0, error: null });
  const resultsRef = useRef(null);

  usePageTitle(
    category ? catName(category, locale) : filters.keyword ? t('shop.searchTitle', { q: filters.keyword }) : t('shop.title'),
    t('brand.description')
  );

  useEffect(() => {
    let active = true;
    endpoints.products
      .list(toQuery(JSON.parse(filterKey), page))
      .then(({ data: res }) => {
        if (!active) return;
        const incoming = res.data || [];
        setData((prev) => ({
          key: reqKey,
          filterKey,
          items: page > 1 && prev.filterKey === filterKey ? [...prev.items, ...incoming.filter((p) => !prev.items.some((x) => x._id === p._id))] : incoming,
          total: res.totalResults ?? incoming.length,
          error: null,
        }));
      })
      .catch((error) => active && setData((prev) => ({ ...prev, key: reqKey, error })));
    return () => {
      active = false;
    };
  }, [reqKey, filterKey, page]);

  const busy = data.key !== reqKey;
  const state = {
    items: data.items,
    total: data.filterKey === filterKey ? data.total : busy ? data.total : 0,
    loading: busy && page === 1,
    more: busy && page > 1,
    error: busy ? null : data.error,
  };
  const loadMore = () => setPaging({ key: filterKey, page: page + 1, version });
  const retry = () => setPaging({ key: filterKey, page, version: version + 1 });

  const update = useCallback(
    (patch) => {
      const next = new URLSearchParams(sp);
      for (const [k, v] of Object.entries(patch)) {
        if (v === '' || v === null || v === undefined || v === false) next.delete(k);
        else next.set(k, v === true ? '1' : String(v));
      }
      if ('category' in patch) next.delete('sub');
      setSp(next, { replace: true });
      const top = resultsRef.current ? resultsRef.current.getBoundingClientRect().top + window.scrollY - 140 : 0;
      if (window.scrollY > top + 40) window.scrollTo({ top, behavior: 'smooth' });
    },
    [sp, setSp]
  );

  const clearAll = () => {
    const next = new URLSearchParams();
    if (filters.sort !== '-createdAt') next.set('sort', filters.sort);
    setSp(next, { replace: true });
  };

  const chips = [];
  if (filters.keyword) chips.push({ key: 'keyword', label: t('shop.keyword', { q: filters.keyword }), clear: { keyword: '' } });
  if (category) chips.push({ key: 'category', label: catName(category, locale), clear: { category: '' } });
  if (filters.sub) {
    const s = subs.find((x) => x._id === filters.sub);
    if (s) chips.push({ key: 'sub', label: subName(s, locale), clear: { sub: '' } });
  }
  if (filters.min || filters.max) {
    const label = filters.min && filters.max
      ? `${filters.min} – ${filters.max}`
      : filters.min
        ? t('shop.priceOver', { n: filters.min })
        : t('shop.priceUnder', { n: filters.max });
    chips.push({ key: 'price', label, clear: { min: '', max: '' } });
  }
  if (filters.instock) chips.push({ key: 'instock', label: t('shop.inStockOnly'), clear: { instock: false } });
  const activeCount = chips.filter((c) => c.key !== 'keyword').length;

  const { items, total, loading, more, error } = state;
  const hasMore = items.length < total;
  const progress = total ? Math.min(100, Math.round((items.length / total) * 100)) : 0;

  return (
    <div className="pb-24">
      <ShopHeader
        category={category}
        keyword={filters.keyword}
        total={total}
        loading={loading}
        onSearch={(q) => update({ keyword: q })}
      />

      {/* Category quick-switch (touch screens) */}
      <div className="shell mt-6 lg:hidden">
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:-mx-6 sm:px-6">
          <button type="button" onClick={() => update({ category: '' })} className={`chip shrink-0 ${!filters.category ? 'chip-active' : ''}`} aria-pressed={!filters.category}>
            {t('shop.allCategories')}
          </button>
          {categories.map((c) => (
            <button
              key={c._id}
              type="button"
              onClick={() => update({ category: c._id })}
              aria-pressed={filters.category === c._id}
              className={`chip shrink-0 gap-2 ps-1.5 ${filters.category === c._id ? 'chip-active' : ''}`}
            >
              <Img src={uploadImageUrl(c.image, 'categories')} alt="" className="h-7 w-7 rounded-full" />
              {catName(c, locale)}
            </button>
          ))}
        </div>
      </div>

      <div ref={resultsRef} className="shell mt-6 lg:mt-10 lg:grid lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-12 xl:grid-cols-[280px_minmax(0,1fr)] xl:gap-16">
        {/* Desktop filters */}
        <aside className="hidden lg:block" aria-label={t('shop.filters')}>
          <div className="sticky top-[100px] max-h-[calc(100vh-120px)] overflow-y-auto pb-6 pe-2 no-scrollbar">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="inline-flex items-center gap-2 text-lg">
                <SlidersHorizontal className="h-[18px] w-[18px] text-gold-600" aria-hidden="true" />
                {t('shop.filters')}
              </h2>
              {activeCount > 0 && (
                <button type="button" onClick={clearAll} className="text-sm text-ink-400 underline-offset-4 hover:text-ink hover:underline">
                  {t('shop.clearAll')}
                </button>
              )}
            </div>
            <FilterPanel filters={filters} categories={categories} subs={subs} update={update} />
          </div>
        </aside>

        <div className="min-w-0">
          {/* Toolbar */}
          <div className="sticky top-[68px] z-20 -mx-4 bg-cream-100/90 px-4 py-3 backdrop-blur-md sm:-mx-6 sm:px-6 lg:static lg:mx-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-0">
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => setSheetOpen(true)} className="btn btn-sm btn-outline relative h-11 bg-white lg:hidden">
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                {t('shop.filters')}
                {activeCount > 0 && (
                  <span className="num inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-gold-500 px-1 text-[11px] font-semibold text-white">
                    {activeCount}
                  </span>
                )}
              </button>
              <p className="num hidden text-sm text-ink-400 lg:block" aria-hidden="true">
                {loading ? t('common.loading') : t('shop.results', { n: formatNumber(total) })}
              </p>
              <SortSelect value={filters.sort} onChange={(v) => update({ sort: v === '-createdAt' ? '' : v })} className="ms-auto w-[min(56vw,220px)]" />
            </div>
          </div>

          {chips.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-2 lg:mt-5" aria-label={t('shop.activeFilters')}>
              {chips.map((c) => (
                <button
                  key={c.key}
                  type="button"
                  onClick={() => update(c.clear)}
                  className="group inline-flex h-9 items-center gap-1.5 rounded-full bg-ink/[0.06] pe-2 ps-3.5 text-[13px] text-ink-600 transition-colors hover:bg-ink hover:text-cream-50"
                  aria-label={`${t('common.remove')}: ${c.label}`}
                >
                  <span className="max-w-[14rem] truncate">{c.label}</span>
                  <X className="h-3.5 w-3.5 opacity-60 group-hover:opacity-100" aria-hidden="true" />
                </button>
              ))}
              {chips.length > 1 && (
                <button type="button" onClick={clearAll} className="ms-1 text-[13px] text-ink-400 underline-offset-4 hover:text-ink hover:underline">
                  {t('shop.clearAll')}
                </button>
              )}
            </div>
          )}

          <div className="mt-6 lg:mt-8">
            {error && !items.length ? (
              <EmptyState icon={RotateCcw} title={t('errors.loadFailed')} body={t('errors.network')}>
                <button type="button" onClick={retry} className="btn btn-md btn-primary">
                  {t('common.retry')}
                </button>
              </EmptyState>
            ) : !loading && !items.length ? (
              <EmptyState icon={PackageSearch} title={t('shop.emptyTitle')} body={t('shop.emptyBody')}>
                {(activeCount > 0 || filters.keyword) && (
                  <button type="button" onClick={clearAll} className="btn btn-md btn-primary">
                    {t('shop.resetFilters')}
                  </button>
                )}
                <Link to="/categories" className="btn btn-md btn-outline">
                  {t('home.heroCtaSecondary')}
                </Link>
              </EmptyState>
            ) : (
              <div className={`transition-opacity duration-300 ${loading && items.length ? 'opacity-50' : 'opacity-100'}`} aria-busy={loading}>
                <ProductGrid products={items} loading={loading} skeletons={9} layout="sidebar" />
              </div>
            )}

            {items.length > 0 && (
              <div className="mx-auto mt-16 flex max-w-xs flex-col items-center text-center">
                <p className="num text-sm text-ink-500">{t('shop.shown', { shown: items.length, total })}</p>
                <div className="mt-3 h-[3px] w-full overflow-hidden rounded-full bg-line" aria-hidden="true">
                  <div className="h-full rounded-full bg-gold-500 transition-[width] duration-700 ease-out-expo" style={{ width: `${progress}%` }} />
                </div>
                {hasMore && (
                  <button type="button" onClick={loadMore} disabled={more} className="btn btn-md btn-outline mt-6 min-w-[12rem]">
                    {more ? <Spinner className="h-4 w-4" label={t('common.loading')} /> : t('shop.loadMore')}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile filter sheet */}
      <Sheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        side="bottom"
        title={t('shop.filters')}
        footer={
          <div className="flex items-center gap-3">
            <button type="button" onClick={clearAll} disabled={!activeCount} className="btn btn-md btn-ghost disabled:opacity-40">
              {t('shop.clearAll')}
            </button>
            <button type="button" onClick={() => setSheetOpen(false)} className="btn btn-md btn-primary flex-1">
              {loading ? <Spinner className="h-4 w-4" /> : t('shop.showResults', { n: formatNumber(total) })}
            </button>
          </div>
        }
      >
        <div className="px-5 py-6 sm:px-6">
          <FilterPanel filters={filters} categories={categories} subs={subs} update={update} />
        </div>
      </Sheet>
    </div>
  );
}
