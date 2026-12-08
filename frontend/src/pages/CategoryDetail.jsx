import { Link, useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { endpoints } from '../api/axios';
import ProductCard from '../components/ProductCard';
import { ProductGridSkeleton } from '../components/ProductCardSkeleton';
import BrandFallbackImage from '../components/BrandFallbackImage';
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
      <div className="max-w-7xl mx-auto px-margin py-10">
        <div className="h-6 w-64 bg-surface-container rounded animate-pulse mb-6" />
        <div className="h-4 w-48 bg-surface-container-low rounded animate-pulse mb-8" />
        <ProductGridSkeleton count={8} />
      </div>
    );
  }
  if (error || !category) {
    return (
      <div className="max-w-7xl mx-auto px-margin py-12 text-center">
        <p className="text-red-600 font-body-sm">{error || t('categories.notFound')}</p>
        <Link
          to="/categories"
          className="mt-4 inline-block text-laresa-brown font-medium hover:underline focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 rounded"
        >
          ← {t('categories.backToCategories')}
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-margin py-10">
      <nav className="text-sm text-on-surface-variant/70 mb-4" aria-label="Breadcrumb">
        <Link to="/" className="hover:underline">
          {t('productDetail.home')}
        </Link>
        <span className="mx-2">/</span>
        <Link to="/categories" className="hover:underline">
          {t('categories.title')}
        </Link>
        <span className="mx-2">/</span>
        <span className="text-on-surface font-label-lg">{category.nameAr || category.name}</span>
      </nav>
      <h1 className="font-headline-lg text-headline-lg text-primary tracking-tight font-bold mb-6">
        {category.nameAr || category.name}
      </h1>

      {subcategories.length > 0 && (
        <div className="mb-10">
          <h2 className="font-label-lg text-label-lg text-secondary font-bold text-sm mb-3">
            {t('categories.subcategories')}
          </h2>
          <div className="flex flex-wrap gap-2">
            {subcategories.map((sub) => (
              <Link
                key={sub._id}
                to={`/products?subcategory=${sub._id}`}
                className="px-4 py-2 rounded-full bg-surface-container-low text-on-surface-variant text-sm font-label-md hover:bg-surface-container-low hover:text-on-surface hover:shadow-glow transition-all duration-200 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
              >
                {sub.nameAr || sub.name}
              </Link>
            ))}
          </div>
        </div>
      )}

      <h2 className="font-label-lg text-label-lg text-secondary font-bold text-sm mb-4">
        {t('categories.products')}
      </h2>
      {products.length === 0 ? (
        <p className="font-body-sm text-body-sm text-on-surface-variant">
          {t('categories.noProductsInCategory')}
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map((p) => (
            <ProductCard key={p._id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
