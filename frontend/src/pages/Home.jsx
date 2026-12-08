import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BadgeCheck, Truck, Scale, Boxes, ArrowLeft, LayoutGrid } from 'lucide-react';
import { endpoints } from '../api/axios';
import ProductCard from '../components/ProductCard';
import { ProductGridSkeleton } from '../components/ProductCardSkeleton';
import SafeImage from '../components/SafeImage';
import { assetUrl } from '../utils/imageUrls';
import { useLanguage } from '../context/LanguageContext';
import usePageTitle from '../hooks/usePageTitle';

/** Home page built only from real API data; decorative imagery is local. */
export default function Home() {
  const { t } = useLanguage();
  usePageTitle(t('nav.home'));

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [catRes, prodRes] = await Promise.all([
        endpoints.categories.list({ limit: 50 }),
        endpoints.products.list({ limit: 12, sort: '-createdAt' }),
      ]);
      setCategories(catRes.data.data || []);
      setProducts(prodRes.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || t('common.error'));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => { load(); }, [load]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-margin py-8">
        <div className="h-8 w-64 bg-surface-container rounded animate-pulse mb-8" />
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6 mb-12">
          {Array.from({ length: 7 }, (_, i) => (
            <div key={i} className="rounded-xl bg-surface-container p-4 animate-pulse">
              <div className="w-16 h-16 rounded-full bg-surface-container-low mx-auto mb-2" />
              <div className="h-4 bg-surface-container-low rounded w-3/4 mx-auto" />
            </div>
          ))}
        </div>
        <ProductGridSkeleton count={12} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-margin py-16 text-center">
        <p className="font-body-lg text-error mb-6">{error}</p>
        <button
          type="button"
          onClick={load}
          className="px-6 py-3 rounded-xl bg-primary text-on-primary font-label-lg font-bold hover:bg-primary-container hover:text-on-primary-container"
        >
          {t('common.back')}
        </button>
      </div>
    );
  }

  const trustItems = [
    { icon: BadgeCheck, title: t('trust.pureIngredients'), desc: t('trust.pureIngredientsDesc') },
    { icon: Truck, title: t('trust.safeShipping'), desc: t('trust.safeShippingDesc') },
    { icon: Scale, title: t('trust.proEquipment'), desc: t('trust.proEquipmentDesc') },
    { icon: Boxes, title: t('trust.inventoryTransparency'), desc: t('trust.inventoryTransparencyDesc') },
  ];

  return (
    <div className="flex flex-col w-full font-body-md text-on-surface">
      <section className="relative w-full overflow-hidden bg-surface-container-low">
        <img
          src={assetUrl('images/hero-desserts.svg')}
          alt={t('hero.headline')}
          className="absolute inset-0 w-full h-full object-cover opacity-30"
          aria-hidden
        />
        <div className="relative max-w-7xl mx-auto px-margin py-12 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6 text-right">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-md font-bold">
              <BadgeCheck className="w-4 h-4" />
              {t('hero.verifiedBadge')}
            </span>
            <h1 className="font-headline-lg text-headline-lg lg:text-display-lg text-primary tracking-tight leading-[1.2]">
              {t('hero.headline')}
              <span className="text-secondary italic block font-headline-lg">{t('hero.headlineHighlight')}</span>
            </h1>
            <p className="font-body-lg text-body-lg text-on-surface-variant max-w-xl leading-relaxed">
              {t('hero.subheadline')}
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                to="/products"
                className="px-8 py-3.5 rounded-lg bg-primary text-on-primary hover:bg-primary-container hover:text-on-primary-container font-label-lg font-bold inline-flex items-center gap-3 shadow-md hover:shadow-xl transition-all"
              >
                {t('hero.browseProducts')}
                <ArrowLeft className="w-5 h-5" />
              </Link>
              <Link
                to="/categories"
                className="px-8 py-3.5 rounded-lg bg-surface-container hover:bg-surface-container-high text-primary font-label-lg font-bold inline-flex items-center gap-2 transition-colors"
              >
                <LayoutGrid className="w-5 h-5 text-secondary" />
                {t('hero.viewCategories')}
              </Link>
            </div>
            <div className="pt-4 flex flex-wrap gap-x-6 gap-y-2 font-label-md text-label-md text-on-surface-variant">
              <span>✦ {t('hero.pureIngredients')}</span>
              <span>✦ {t('hero.stockTransparency')}</span>
              <span>✦ {t('hero.shipping')}</span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative max-w-md mx-auto">
              <div className="rounded-2xl overflow-hidden shadow-2xl border border-outline-variant/30 bg-surface-container-lowest">
                <img
                  src={assetUrl('images/hero-desserts.svg')}
                  alt={t('hero.headlineHighlight')}
                  className="w-full aspect-square object-cover"
                />
              </div>
              <div className="absolute -bottom-5 -right-4 bg-surface-container-lowest rounded-xl px-4 py-3 shadow-xl border border-outline-variant/20">
                <p className="font-label-lg font-bold text-primary">{products.length} {t('home.latestProducts')}</p>
                <p className="font-body-sm text-body-sm text-on-surface-variant">{t('hero.stockTransparency')}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="w-full bg-surface-container-lowest py-8 shadow-sm">
        <div className="max-w-7xl mx-auto px-margin grid grid-cols-2 md:grid-cols-4 gap-6">
          {trustItems.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex items-center gap-4 p-3 rounded-lg">
              <div className="w-12 h-12 rounded-full bg-secondary-fixed text-on-secondary-fixed flex items-center justify-center shrink-0">
                <Icon className="w-6 h-6" />
              </div>
              <div className="flex flex-col">
                <span className="font-label-lg font-bold text-primary">{title}</span>
                <span className="font-body-sm text-body-sm text-on-surface-variant">{desc}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="w-full py-16 bg-surface" id="categories">
        <div className="max-w-7xl mx-auto px-margin space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="font-label-sm text-label-sm text-secondary uppercase tracking-widest font-bold">
                {t('home.categories')}
              </span>
              <h2 className="font-headline-lg text-headline-lg text-primary tracking-tight font-bold">
                {t('footer.categories')} ({categories.length})
              </h2>
            </div>
            <Link to="/categories" className="font-label-md text-label-md text-secondary hover:text-primary font-bold">
              {t('home.viewAllCategories')}
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {categories.map((cat) => (
              <Link
                key={cat._id}
                to={`/categories/${cat._id}`}
                className="group bg-surface-container-lowest rounded-xl overflow-hidden shadow-sm hover:shadow-xl transition-all border border-outline-variant/30"
              >
                <div className="h-44 w-full overflow-hidden bg-surface-container">
                  <SafeImage
                    src={cat.image}
                    alt={cat.nameAr || cat.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-5 flex items-center justify-between gap-3">
                  <div>
                    <h3 className="font-headline-sm font-bold text-primary group-hover:text-secondary transition-colors">
                      {cat.nameAr || cat.name}
                    </h3>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">{cat.name}</p>
                  </div>
                  <ArrowLeft className="w-5 h-5 text-secondary shrink-0" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {products.length > 0 && (
        <section className="w-full py-16 bg-surface-container-low" id="catalog">
          <div className="max-w-7xl mx-auto px-margin space-y-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <span className="font-label-sm text-label-sm text-secondary uppercase tracking-widest font-bold">
                  {t('home.latestProducts')}
                </span>
                <h2 className="font-headline-lg text-headline-lg text-primary tracking-tight font-bold">
                  {t('home.latestProducts')} ({products.length})
                </h2>
              </div>
              <Link to="/products" className="font-label-md text-label-md text-secondary hover:text-primary font-bold">
                {t('home.viewAllProducts')}
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {products.map((p) => <ProductCard key={p._id} product={p} />)}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
