import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import usePageTitle from '../hooks/usePageTitle';
import { assetUrl } from '../utils/imageUrls';

export default function NotFound() {
  const { t } = useLanguage();
  usePageTitle(t('notFound.title'));

  return (
    <section className="max-w-xl mx-auto px-4 py-16 text-center" aria-labelledby="not-found-title">
      <img src={assetUrl('images/logo-mark.svg')} alt="" aria-hidden="true" className="w-20 h-20 mx-auto mb-6 opacity-80" />
      <p className="font-display text-6xl font-semibold text-laresa-warm" aria-hidden="true">404</p>
      <h1 id="not-found-title" className="mt-4 font-display text-2xl font-semibold text-laresa-cocoa">{t('notFound.title')}</h1>
      <p className="mt-2 text-laresa-cocoa/70">{t('notFound.message')}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/" className="px-5 py-2.5 rounded-xl bg-laresa-brown text-white hover:bg-laresa-cocoa focus:outline-none focus-visible:ring-2 focus-visible:ring-laresa-warm">
          {t('notFound.backHome')}
        </Link>
        <Link to="/products" className="px-5 py-2.5 rounded-xl border border-laresa-sand text-laresa-cocoa hover:bg-laresa-sand/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-laresa-warm">
          {t('notFound.browseProducts')}
        </Link>
      </div>
    </section>
  );
}
