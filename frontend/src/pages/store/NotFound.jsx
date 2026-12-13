import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { BrandMark } from '../../components/ui/Logo';
import { useLanguage } from '../../context/LanguageContext';
import usePageTitle from '../../hooks/usePageTitle';

export default function NotFound() {
  const { t } = useLanguage();
  usePageTitle(t('notFound.title'));
  return (
    <div className="shell flex min-h-[70vh] flex-col items-center justify-center py-16 text-center">
      <div className="relative">
        <span className="num select-none font-serif text-[9rem] font-semibold leading-none text-ink/[0.06] md:text-[13rem]" aria-hidden="true">404</span>
        <BrandMark className="absolute left-1/2 top-1/2 h-20 w-20 -translate-x-1/2 -translate-y-1/2 md:h-24 md:w-24" />
      </div>
      <h1 className="mt-4 text-display-md">{t('notFound.title')}</h1>
      <p className="mt-3 max-w-md text-[15px] leading-7 text-ink-500">{t('notFound.body')}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/" className="btn btn-md btn-primary">{t('notFound.home')}</Link>
        <Link to="/products" className="btn btn-md btn-outline">
          {t('notFound.shop')}
          <ArrowRight className="flip-rtl h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
