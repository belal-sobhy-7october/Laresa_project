import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import CategoryTile from '../../components/product/CategoryTile';
import Breadcrumbs from '../../components/ui/Breadcrumbs';
import Reveal from '../../components/ui/Reveal';
import EmptyState from '../../components/ui/EmptyState';
import { useLanguage } from '../../context/LanguageContext';
import { useCategories, useCategoryCounts } from '../../hooks/useCatalog';
import usePageTitle from '../../hooks/usePageTitle';

export default function Categories() {
  const { t } = useLanguage();
  usePageTitle(t('categories.title'), t('brand.description'));
  const { categories, loading, error } = useCategories();
  const counts = useCategoryCounts(categories);

  return (
    <div className="pb-8">
      <div className="shell pt-6 md:pt-8">
        <Breadcrumbs items={[{ label: t('common.home'), to: '/' }, { label: t('categories.title') }]} />
        <div className="mt-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow mb-3 font-serif text-sm normal-case italic tracking-[0.08em]">{t('home.categoriesEyebrow')}</p>
            <h1 className="text-display-xl">{t('categories.title')}</h1>
            <p className="mt-3 max-w-xl text-pretty text-[15px] leading-7 text-ink-500 md:text-base">{t('home.categoriesBody')}</p>
          </div>
          <Link to="/products" className="link-underline self-start text-[15px] md:self-auto">
            {t('nav.allProducts')}
            <ArrowRight className="flip-rtl h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <div className="shell mt-10">
        {error ? (
          <EmptyState title={t('errors.loadFailed')} body={t('errors.network')}>
            <button type="button" onClick={() => window.location.reload()} className="btn btn-md btn-primary">
              {t('common.retry')}
            </button>
          </EmptyState>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 lg:gap-6">
            {loading
              ? Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton aspect-[4/5] rounded-[26px]" />)
              : categories.map((c, i) => {
                  const n = categories.length;
                  const last = i === n - 1 && i > 0;
                  // Keep the grid free of holes: the last tile stretches to fill its row.
                  const mobileWide = last && (n - 1) % 2 === 1;
                  const lgRest = (n + 3) % 3; // cells left in the final desktop row
                  const lgSpan = last ? (lgRest === 1 ? 'lg:col-span-3' : lgRest === 2 ? 'lg:col-span-2' : '') : '';
                  const wide = mobileWide || !!lgSpan;
                  return (
                    <Reveal
                      key={c._id}
                      delay={(i % 3) * 70}
                      className={i === 0 ? 'col-span-2 lg:col-span-2 lg:row-span-2' : `${mobileWide ? 'col-span-2' : ''} ${lgSpan}`}
                    >
                      <CategoryTile
                        category={c}
                        count={counts[c._id]}
                        size={i === 0 || wide ? 'lg' : 'md'}
                        aspect={
                          i === 0
                            ? 'aspect-[16/11] lg:aspect-auto lg:h-full'
                            : wide
                              ? `${mobileWide ? 'aspect-[16/9]' : 'aspect-[4/5]'} ${lgSpan === 'lg:col-span-3' ? 'lg:aspect-[21/7]' : lgSpan ? 'lg:aspect-[16/9]' : 'lg:aspect-[4/5]'}`
                              : 'aspect-[4/5]'
                        }
                        className={i === 0 ? 'h-full' : ''}
                      />
                    </Reveal>
                  );
                })}
          </div>
        )}
      </div>
    </div>
  );
}
