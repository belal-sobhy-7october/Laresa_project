import { useEffect, useState } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { Mail, MessageCircle } from 'lucide-react';
import { endpoints } from '../api/axios';
import { useLanguage } from '../context/LanguageContext';
import Header from './Header';
import CategoryPills from './CategoryPills';
import BrandLogo from './BrandLogo';

// Same real business number used by the Contact page; env can override it.
const whatsappPhone = import.meta.env.VITE_WHATSAPP_PHONE || '201065132120';

export default function Layout() {
  const { t, locale, setLocale } = useLanguage();
  const [categories, setCategories] = useState([]);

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

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <div className="bg-primary text-on-primary py-2 px-margin">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 font-label-sm text-label-sm">
          <span className="text-center text-primary-fixed">{t('announcement.text')}</span>
          <div className="flex items-center gap-3">
            {whatsappPhone && (
              <a
                href={`https://wa.me/${whatsappPhone}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-primary-fixed transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>{t('footer.whatsappContact')}</span>
              </a>
            )}
            <div className="flex items-center gap-1" role="group" aria-label="Language">
              <button
                type="button"
                onClick={() => setLocale('ar')}
                className={`px-2 py-0.5 rounded-full font-bold transition-colors ${
                  locale === 'ar' ? 'bg-primary-fixed text-primary' : 'hover:text-primary-fixed'
                }`}
                aria-pressed={locale === 'ar'}
              >
                ع
              </button>
              <button
                type="button"
                onClick={() => setLocale('en')}
                className={`px-2 py-0.5 rounded-full font-bold transition-colors ${
                  locale === 'en' ? 'bg-primary-fixed text-primary' : 'hover:text-primary-fixed'
                }`}
                aria-pressed={locale === 'en'}
              >
                En
              </button>
            </div>
          </div>
        </div>
      </div>

      <Header />
      <CategoryPills />

      <main className="flex-1 min-h-[60vh] w-full">
        <Outlet />
      </main>

      <footer className="w-full bg-primary text-inverse-on-surface pt-14 pb-8 mt-auto">
        <div className="max-w-7xl mx-auto px-margin">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-10">
            <div className="lg:col-span-2 space-y-4">
              <Link to="/" className="inline-flex" aria-label={`${t('nav.home')} — لاريسا LARESA PATISSERIE`}>
                <BrandLogo inverted />
              </Link>
              <p className="font-body-md text-body-md text-outline-variant leading-relaxed max-w-md">
                {t('footer.tagline')}
              </p>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-secondary text-on-secondary font-label-md text-label-md font-bold hover:bg-secondary-container hover:text-on-secondary-container transition-colors"
              >
                <Mail className="w-4 h-4" />
                {t('nav.contact')}
              </Link>
            </div>

            <div className="space-y-3">
              <h4 className="font-label-lg text-label-lg text-secondary-fixed uppercase tracking-wider font-bold">
                {t('footer.categories')}
              </h4>
              <ul className="space-y-2 font-body-sm text-body-sm text-outline-variant">
                {categories.length === 0 && <li>{t('common.loading')}</li>}
                {categories.map((cat) => (
                  <li key={cat._id}>
                    <Link
                      to={`/products?category=${encodeURIComponent(cat._id)}`}
                      className="hover:text-secondary-fixed transition-colors"
                    >
                      {cat.nameAr || cat.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <h4 className="font-label-lg text-label-lg text-secondary-fixed uppercase tracking-wider font-bold">
                {t('nav.quickLinks')}
              </h4>
              <ul className="space-y-2 font-body-sm text-body-sm text-outline-variant">
                <li><Link to="/" className="hover:text-secondary-fixed transition-colors">{t('nav.home')}</Link></li>
                <li><Link to="/categories" className="hover:text-secondary-fixed transition-colors">{t('nav.categories')}</Link></li>
                <li><Link to="/products" className="hover:text-secondary-fixed transition-colors">{t('nav.products')}</Link></li>
                <li><Link to="/cart" className="hover:text-secondary-fixed transition-colors">{t('nav.cart')}</Link></li>
                <li><Link to="/wishlist" className="hover:text-secondary-fixed transition-colors">{t('nav.wishlist')}</Link></li>
              </ul>
            </div>
          </div>

          <div className="pt-6 border-t border-outline-variant/20 text-center font-body-sm text-body-sm text-outline-variant">
            © {new Date().getFullYear()} Laresa. {t('footer.rights')}
            {' · '}
            <Link to="/image-credits" className="hover:text-secondary-fixed transition-colors">{locale === 'ar' ? 'حقوق الصور' : 'Image credits'}</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
