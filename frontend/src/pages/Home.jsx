import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { endpoints } from '../api/axios';
import { ProductGridSkeleton } from '../components/ProductCardSkeleton';
import ProductCard from '../components/ProductCard';
import { useLanguage } from '../context/LanguageContext';
import usePageTitle from '../hooks/usePageTitle';

export default function Home() {
  const { t } = useLanguage();
  usePageTitle(t('nav.home'));

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const [catRes, prodRes] = await Promise.all([
          endpoints.categories.list({ limit: 7 }),
          endpoints.products.list({ limit: 8, sort: '-createdAt' }),
        ]);
        setCategories(catRes.data.data || []);
        setProducts(prodRes.data.data || []);
      } catch (err) {
        setError(err.response?.data?.message || t('common.error'));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [t]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <div className="h-8 w-48 bg-laresa-sand/50 rounded animate-pulse mb-8" />
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mb-12">
          {Array.from({ length: 5 }, (_, i) => (
            <div key={i} className="rounded-2xl bg-white border border-laresa-sand p-4 animate-pulse">
              <div className="w-14 h-14 rounded-full bg-laresa-sand/60 mx-auto mb-2" />
              <div className="h-4 bg-laresa-sand/50 rounded w-3/4 mx-auto" />
            </div>
          ))}
        </div>
        <div className="h-6 w-40 bg-laresa-sand/50 rounded animate-pulse mb-6" />
        <ProductGridSkeleton count={8} />
      </div>
    );
  }
  if (error) return <div className="max-w-6xl mx-auto px-4 py-12 text-center text-red-600">{error}</div>;

  return (
    <div>
      <section className="bg-gradient-to-b from-laresa-sand/40 to-laresa-cream py-12 md:py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 text-center">
          <h1 className="font-display text-4xl md:text-5xl font-semibold text-laresa-cocoa mb-4">
            {t('home.welcome')}
          </h1>
          <p className="text-lg text-laresa-cocoa/80 max-w-2xl mx-auto mb-8">
            {t('home.tagline')}
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              to="/products"
              className="px-6 py-3 rounded-full bg-laresa-brown text-white font-medium hover:bg-laresa-cocoa hover:shadow-glow transition-all duration-200 focus-visible:ring-2 focus-visible:ring-laresa-brown focus-visible:ring-offset-2"
            >
              {t('home.browseProducts')}
            </Link>
            <Link
              to="/categories"
              className="px-6 py-3 rounded-full border-2 border-laresa-brown text-laresa-brown font-medium hover:bg-laresa-brown/5 hover:shadow-glow transition-all duration-200 focus-visible:ring-2 focus-visible:ring-laresa-brown focus-visible:ring-offset-2"
            >
              {t('home.categories')}
            </Link>
          </div>
        </div>
      </section>

      {categories.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10 md:py-12">
          <h2 className="font-display text-2xl font-semibold text-laresa-cocoa mb-6">{t('home.categories')}</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {categories.map((cat) => (
              <Link
                key={cat._id}
                to={`/categories/${cat._id}`}
                className="group block p-4 rounded-2xl bg-white border border-laresa-sand shadow-card hover:shadow-card-hover hover:border-laresa-warm/40 transition-all duration-300 hover:scale-[1.02] focus-visible:ring-2 focus-visible:ring-laresa-brown focus-visible:ring-offset-2 text-center"
              >
                <div className="w-14 h-14 mx-auto mb-2 rounded-full bg-laresa-sand flex items-center justify-center text-2xl overflow-hidden">
                  {cat.image ? (
                    <img src={cat.image} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-laresa-warm" aria-hidden>🍰</span>
                  )}
                </div>
                <span className="font-medium text-laresa-cocoa group-hover:text-laresa-brown transition-colors block">{cat.nameAr || cat.name}</span>
              </Link>
            ))}
          </div>
          <div className="text-center mt-6">
            <Link to="/categories" className="text-laresa-brown font-medium hover:underline focus-visible:ring-2 focus-visible:ring-laresa-brown focus-visible:ring-offset-2 rounded">
              {t('home.viewAllCategories')} ←
            </Link>
          </div>
        </section>
      )}

      {products.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10 md:py-12">
          <h2 className="font-display text-2xl font-semibold text-laresa-cocoa mb-6">{t('home.latestProducts')}</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {products.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
          <div className="text-center mt-6">
            <Link to="/products" className="text-laresa-brown font-medium hover:underline focus-visible:ring-2 focus-visible:ring-laresa-brown focus-visible:ring-offset-2 rounded">
              {t('home.viewAllProducts')} ←
            </Link>
          </div>
        </section>
      )}

      <section className="bg-laresa-warm/15 py-12">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <p className="text-laresa-cocoa/90 mb-4">{t('home.ctaQuestion')}</p>
          <Link
            to="/contact"
            className="inline-block px-6 py-3 rounded-full bg-laresa-brown text-white font-medium hover:bg-laresa-cocoa hover:shadow-glow transition-all duration-200 focus-visible:ring-2 focus-visible:ring-laresa-brown focus-visible:ring-offset-2"
          >
            {t('home.contactUs')}
          </Link>
        </div>
      </section>
    </div>
  );
}
