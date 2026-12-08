import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { endpoints } from '../api/axios';
import SafeImage from '../components/SafeImage';
import { useLanguage } from '../context/LanguageContext';
import usePageTitle from '../hooks/usePageTitle';
import LoadingSpinner from '../components/LoadingSpinner';

export default function Categories() {
  const { t } = useLanguage();
  usePageTitle(t('categories.title'));

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    endpoints.categories
      .list({ limit: 50 })
      .then((res) => setCategories(res.data.data || []))
      .catch((err) => setError(err.response?.data?.message || t('common.error')))
      .finally(() => setLoading(false));
  }, [t]);

  if (loading) return <LoadingSpinner className="min-h-[50vh]" />;
  if (error) return (
    <div className="max-w-7xl mx-auto px-margin py-12 text-center text-red-600">
      <p className="font-body-sm">{error}</p>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-margin py-10">
      <h1 className="font-headline-lg text-headline-lg text-primary tracking-tight font-bold mb-2">
        {t('categories.title')}
      </h1>
      <p className="font-body-lg text-body-lg text-on-surface-variant mb-10">
        {t('categories.subtitle')}
      </p>
      {categories.length === 0 ? (
        <p className="font-body-sm text-body-sm text-on-surface-variant">{t('products.noProducts')}</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
          {categories.map((cat) => (
            <Link
              key={cat._id}
              to={`/categories/${cat._id}`}
              className="group block p-6 rounded-xl bg-surface-container-lowest border border-outline-variant/20 shadow-sm hover:shadow-xl hover:border-secondary/40 transition-all duration-300 hover:scale-[1.02] focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 text-center"
            >
              <div className="w-20 h-20 rounded-xl bg-surface-container-low flex items-center justify-center mb-3 overflow-hidden mx-auto">
                <SafeImage src={cat.image} alt={cat.nameAr || cat.name} className="w-full h-full rounded-xl object-cover" />
              </div>
              <span className="font-label-lg text-label-lg text-primary font-bold text-center block">
                {cat.nameAr || cat.name}
              </span>
              <span className="font-body-sm text-body-sm text-on-surface-variant mt-1 text-center block">
                {cat.name}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
