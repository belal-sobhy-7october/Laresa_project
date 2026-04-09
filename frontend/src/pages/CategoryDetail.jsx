import { Link, useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { endpoints } from '../api/axios';
import { ProductGridSkeleton } from '../components/ProductCardSkeleton';
import ProductCard from '../components/ProductCard';
import { useLanguage } from '../context/LanguageContext';
import usePageTitle from '../hooks/usePageTitle';

export default function CategoryDetail() {
  const { id } = useParams();
  const { t } = useLanguage();
  const [category, setCategory] = useState(null);
  const [subcategories, setSubcategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const [catRes, subRes, prodRes] = await Promise.all([
          endpoints.categories.get(id),
          endpoints.categories.subcategories(id),
          endpoints.products.list({ category: id, limit: 24 }),
        ]);
        setCategory(catRes.data.data);
        setSubcategories(subRes.data.data || []);
        setProducts(prodRes.data.data || []);
      } catch (err) {
        setError(err.response?.data?.message || t('common.error'));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, t]);

  usePageTitle(category?.nameAr || category?.name || t('categories.title'));

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <div className="h-6 w-64 bg-laresa-sand/50 rounded animate-pulse mb-6" />
        <div className="h-4 w-48 bg-laresa-sand/40 rounded animate-pulse mb-8" />
        <ProductGridSkeleton count={8} />
      </div>
    );
  }
  if (error || !category) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12 text-center">
        <p className="text-red-600">{error || t('categories.notFound')}</p>
        <Link to="/categories" className="text-laresa-brown mt-4 inline-block hover:underline focus-visible:ring-2 focus-visible:ring-laresa-brown focus-visible:ring-offset-2 rounded">
          ← {t('categories.backToCategories')}
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <nav className="text-sm text-laresa-cocoa/70 mb-4" aria-label="Breadcrumb">
        <Link to="/" className="hover:underline">{t('productDetail.home')}</Link>
        <span className="mx-2">/</span>
        <Link to="/categories" className="hover:underline">{t('categories.title')}</Link>
        <span className="mx-2">/</span>
        <span className="text-laresa-cocoa">{category.nameAr || category.name}</span>
      </nav>
      <h1 className="font-display text-3xl font-semibold text-laresa-cocoa mb-6">
        {category.nameAr || category.name}
      </h1>

      {subcategories.length > 0 && (
        <div className="mb-10">
          <h2 className="font-medium text-laresa-cocoa mb-3">{t('categories.subcategories')}</h2>
          <div className="flex flex-wrap gap-2">
            {subcategories.map((sub) => (
              <Link
                key={sub._id}
                to={`/products?subcategory=${sub._id}`}
                className="px-4 py-2 rounded-full bg-laresa-sand/50 text-laresa-cocoa text-sm hover:bg-laresa-warm/20 hover:shadow-glow transition-all duration-200 focus-visible:ring-2 focus-visible:ring-laresa-brown focus-visible:ring-offset-2"
              >
                {sub.nameAr || sub.name}
              </Link>
            ))}
          </div>
        </div>
      )}

      <h2 className="font-medium text-laresa-cocoa mb-4">{t('categories.products')}</h2>
      {products.length === 0 ? (
        <p className="text-laresa-cocoa/70">{t('categories.noProductsInCategory')}</p>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {products.map((p) => (
            <ProductCard key={p._id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
