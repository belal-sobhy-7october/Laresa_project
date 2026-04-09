import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { endpoints } from '../api/axios';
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
  if (error) return <div className="max-w-6xl mx-auto px-4 py-12 text-center text-red-600">{error}</div>;

  const icons = ['🍰', '🥜', '🍯', '🍩', '🎂', '🎁', '🌙'];
  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="font-display text-3xl font-semibold text-laresa-cocoa mb-2">{t('categories.title')}</h1>
      <p className="text-laresa-cocoa/80 mb-8">{t('categories.subtitle')}</p>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
        {categories.map((cat, i) => (
          <Link
            key={cat._id}
            to={`/categories/${cat._id}`}
            className="flex flex-col items-center p-6 rounded-2xl bg-white border border-laresa-sand shadow-card hover:shadow-card-hover hover:border-laresa-warm/40 transition-all duration-300 hover:scale-[1.02] focus-visible:ring-2 focus-visible:ring-laresa-brown focus-visible:ring-offset-2"
          >
            <div className="w-20 h-20 rounded-2xl bg-laresa-sand/50 flex items-center justify-center text-4xl mb-3 overflow-hidden">
              {cat.image ? (
                <img src={cat.image} alt="" className="w-full h-full rounded-2xl object-cover" />
              ) : (
                <span aria-hidden>{icons[i % icons.length]}</span>
              )}
            </div>
            <span className="font-medium text-laresa-cocoa text-center">{cat.nameAr || cat.name}</span>
            <span className="text-sm text-laresa-cocoa/70 mt-1">{cat.name}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
