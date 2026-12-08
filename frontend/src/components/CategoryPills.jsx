import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutGrid } from 'lucide-react';
import { endpoints } from '../api/axios';
import { useLanguage } from '../context/LanguageContext';

/** Secondary category navigation driven by the real categories API. */
export default function CategoryPills() {
  const { t } = useLanguage();
  const location = useLocation();
  const [categories, setCategories] = useState([]);
  const activeCategory = new URLSearchParams(location.search).get('category') || '';
  const onProductsPage = location.pathname.startsWith('/products');

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const { data } = await endpoints.categories.list({ limit: 50 });
        if (active) setCategories(data.data || []);
      } catch {
        if (active) setCategories([]);
      }
    };
    load();
    return () => { active = false; };
  }, []);

  const pillClass = (active) =>
    `px-3 py-1.5 rounded-full whitespace-nowrap transition-colors ${
      active
        ? 'bg-primary text-on-primary font-bold'
        : 'hover:bg-surface-container-high hover:text-on-surface'
    }`;

  return (
    <div className="bg-surface-container-low/90 backdrop-blur-md border-b border-outline-variant/20">
      <div className="max-w-7xl mx-auto px-margin flex items-center gap-3 h-12 overflow-x-auto">
        <Link
          to="/products"
          className="bg-primary hover:bg-primary-container text-on-primary px-4 py-2 rounded-full inline-flex items-center gap-2 shrink-0 font-label-md text-label-md transition-colors"
        >
          <LayoutGrid className="w-4 h-4" />
          <span>{t('nav.categories')}</span>
        </Link>
        <nav className="flex items-center gap-1 font-label-md text-label-md text-on-surface-variant whitespace-nowrap" aria-label={t('nav.categories')}>
          <Link to="/products" className={pillClass(onProductsPage && !activeCategory)}>
            {t('products.all')}
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat._id}
              to={`/products?category=${encodeURIComponent(cat._id)}`}
              className={pillClass(onProductsPage && activeCategory === cat._id)}
            >
              {cat.nameAr || cat.name}
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
}
