import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate } from 'react-router-dom';
import { Search, X, ArrowRight, TrendingUp } from 'lucide-react';
import Img from '../ui/Img';
import Price from '../ui/Price';
import Spinner from '../ui/Spinner';
import { useLanguage } from '../../context/LanguageContext';
import { useUI } from '../../context/UIContext';
import { useCategories } from '../../hooks/useCatalog';
import { useDebounce, useFocusTrap } from '../../hooks/useUtils';
import { endpoints } from '../../api/axios';
import { uploadImageUrl } from '../../utils/imageUrls';

export default function SearchOverlay() {
  const { overlay, close } = useUI();
  if (overlay !== 'search') return null;
  return <SearchPanel close={close} />;
}

function SearchPanel({ close }) {
  const { t, locale } = useLanguage();
  const navigate = useNavigate();
  const { categories } = useCategories();
  const panel = useRef(null);
  const [q, setQ] = useState('');
  const [result, setResult] = useState({ query: '', items: [], total: 0 });
  const debounced = useDebounce(q.trim(), 250);

  useFocusTrap(panel, true, close);

  useEffect(() => {
    if (debounced.length < 2) return undefined;
    let active = true;
    endpoints.products
      .list({ keyword: debounced, limit: 6 })
      .then((res) => active && setResult({ query: debounced, items: res.data.data || [], total: res.data.totalResults ?? 0 }))
      .catch(() => active && setResult({ query: debounced, items: [], total: 0 }));
    return () => {
      active = false;
    };
  }, [debounced]);

  const showResults = debounced.length >= 2;
  const fresh = result.query === debounced;
  const state = {
    loading: q.trim().length >= 2 && (!fresh || q.trim() !== debounced),
    items: showResults && fresh ? result.items : [],
    total: fresh ? result.total : 0,
  };

  const submit = (e) => {
    e.preventDefault();
    const term = q.trim();
    if (!term) return;
    close();
    navigate(`/products?keyword=${encodeURIComponent(term)}`);
  };

  const name = (c) => (locale === 'en' ? c.name : c.nameAr || c.name);

  return createPortal(
    <div className="fixed inset-0 z-[95]">
      <div className="absolute inset-0 animate-fade-in bg-ink/45 backdrop-blur-sm" onClick={close} aria-hidden="true" />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={t('search.label')}
        className="relative flex max-h-full animate-fade-up flex-col bg-cream-50 shadow-drawer md:mx-auto md:mt-6 md:max-h-[85vh] md:w-[min(760px,calc(100%-3rem))] md:rounded-[32px]"
      >
        <form onSubmit={submit} className="flex items-center gap-3 border-b border-line-soft px-4 py-3 md:px-6 md:py-4">
          <Search className="h-5 w-5 shrink-0 text-gold-600" aria-hidden="true" />
          <input
            data-autofocus
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t('search.placeholder')}
            aria-label={t('search.label')}
            className="h-12 flex-1 bg-transparent text-lg text-ink outline-none placeholder:text-ink-300 md:text-xl"
            enterKeyHint="search"
          />
          {state.loading ? <Spinner className="h-5 w-5 text-gold-500" /> : null}
          <button type="button" onClick={close} className="icon-btn -me-2" aria-label={t('common.close')}>
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </form>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-5 md:px-6 md:py-6">
          {!showResults ? (
            <div className="space-y-8">
              <section>
                <h3 className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-ink-400">
                  <TrendingUp className="h-4 w-4" aria-hidden="true" /> {t('search.popular')}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {t('search.popularTerms').map((term) => (
                    <button key={term} type="button" onClick={() => setQ(term)} className="chip">
                      {term}
                    </button>
                  ))}
                </div>
              </section>
              <section>
                <h3 className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-ink-400">{t('search.categories')}</h3>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {categories.map((c) => (
                    <Link
                      key={c._id}
                      to={`/products?category=${c._id}`}
                      className="group flex items-center gap-3 rounded-2xl border border-line-soft bg-white p-2 pe-3 transition hover:border-line-strong hover:shadow-card"
                    >
                      <Img src={uploadImageUrl(c.image, 'categories')} alt="" className="h-11 w-11 shrink-0 rounded-xl" />
                      <span className="line-clamp-1 text-sm">{name(c)}</span>
                    </Link>
                  ))}
                </div>
              </section>
            </div>
          ) : state.items.length ? (
            <section>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-ink-400">{t('search.results')}</h3>
              <ul className="divide-y divide-line-soft">
                {state.items.map((p) => (
                  <li key={p._id}>
                    <Link to={`/products/${p._id}`} className="group flex items-center gap-4 rounded-2xl py-3 transition-colors">
                      <Img src={uploadImageUrl(p.imageCover, 'products')} alt="" className="h-16 w-16 shrink-0 rounded-2xl" />
                      <span className="min-w-0 flex-1">
                        <span className="line-clamp-1 text-[15px] text-ink group-hover:text-gold-700">{p.title}</span>
                        <span className="mt-1 block text-xs text-ink-400">
                          {p.category && typeof p.category === 'object' ? (locale === 'en' ? p.category.name : p.category.nameAr) : ''}
                        </span>
                      </span>
                      <Price product={p} size="sm" />
                    </Link>
                  </li>
                ))}
              </ul>
              <button type="button" onClick={submit} className="btn btn-md btn-primary mt-5 w-full">
                {t('search.viewAll', { n: state.total })}
                <ArrowRight className="flip-rtl h-4 w-4" aria-hidden="true" />
              </button>
            </section>
          ) : !state.loading ? (
            <div className="py-10 text-center">
              <p className="text-lg">{t('search.noResults', { q: debounced })}</p>
              <p className="mt-1 text-sm text-ink-400">{t('search.noResultsHint')}</p>
            </div>
          ) : null}
        </div>
      </div>
    </div>,
    document.body
  );
}
