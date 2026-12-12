import { Link } from 'react-router-dom';
import Img from '../../../components/ui/Img';
import Logo, { BrandMark } from '../../../components/ui/Logo';
import { useLanguage } from '../../../context/LanguageContext';
import { assetUrl } from '../../../utils/imageUrls';

/** Split-screen frame shared by sign-in, sign-up and password reset. */
export default function AuthShell({ title, body, children, footer, eyebrow }) {
  const { t } = useLanguage();
  return (
    <div className="shell py-6 md:py-10 lg:py-14">
      <div className="grid overflow-hidden rounded-[32px] border border-line bg-white shadow-soft lg:min-h-[680px] lg:grid-cols-[1.05fr_1fr]">
        <div className="relative isolate hidden overflow-hidden bg-ink lg:block">
          <Img src={assetUrl('images/hero/hero-2.jpg')} alt="" loading="eager" fallback={false} bg="bg-ink" className="absolute inset-0 h-full w-full" imgClassName="animate-ken-burns" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/45 to-ink/10" aria-hidden="true" />
          <div className="grain absolute inset-0" aria-hidden="true" />
          <Link to="/" className="absolute start-10 top-10" aria-label={t('brand.name')}>
            <Logo tone="light" />
          </Link>
          <div className="absolute inset-x-0 bottom-0 p-10 text-cream-50 xl:p-14">
            <BrandMark className="h-12 w-12" tone="light" />
            <p className="mt-6 max-w-md text-balance font-serif text-[32px] italic leading-tight text-cream-50 xl:text-[38px]">{t('auth.sideQuote')}</p>
            <p className="mt-4 max-w-sm text-[15px] leading-7 text-cream-50/70">{t('auth.sideBody')}</p>
          </div>
        </div>

        <div className="flex flex-col justify-center px-5 py-10 sm:px-10 lg:px-14 xl:px-20">
          <div className="mx-auto w-full max-w-[400px]">
            {eyebrow ? <p className="eyebrow mb-3 font-serif text-sm normal-case italic tracking-[0.08em]">{eyebrow}</p> : null}
            <h1 className="text-balance text-display-md">{title}</h1>
            {body ? <p className="mt-3 text-pretty text-[15px] leading-7 text-ink-500">{body}</p> : null}
            <div className="mt-8">{children}</div>
            {footer ? <div className="mt-8 border-t border-line-soft pt-6 text-center text-sm text-ink-500">{footer}</div> : null}
          </div>
        </div>
      </div>
    </div>
  );
}
