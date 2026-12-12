import { Link } from 'react-router-dom';
import { Phone, MessageCircle, Facebook, ArrowUpRight, Banknote } from 'lucide-react';
import Logo from '../ui/Logo';
import { useLanguage } from '../../context/LanguageContext';
import { useCategories } from '../../hooks/useCatalog';
import { FACEBOOK_GROUP, PHONE_DISPLAY, PHONE_TEL, whatsappLink } from '../../lib/site';

export default function Footer() {
  const { t, locale, setLocale } = useLanguage();
  const { categories } = useCategories();
  const name = (c) => (locale === 'en' ? c.name : c.nameAr || c.name);
  const link = 'text-[14.5px] text-cream-50/65 transition-colors hover:text-gold-300';

  return (
    <footer className="relative mt-24 overflow-hidden bg-ink text-cream-50 grain lg:mt-32">
      <div className="pointer-events-none absolute -top-40 start-1/2 h-80 w-[60rem] -translate-x-1/2 rounded-full bg-gold-500/10 blur-3xl" aria-hidden="true" />

      <div className="shell relative">
        {/* Community band */}
        <div className="grid gap-6 border-b border-white/10 py-12 md:grid-cols-[1.2fr_1fr] md:items-center md:py-16">
          <div>
            <p className="font-serif text-lg italic text-gold-300">Laresa Community</p>
            <h2 className="mt-2 text-display-md text-cream-50">{t('footer.newsletterTitle')}</h2>
            <p className="mt-3 max-w-lg text-[15px] leading-7 text-cream-50/65">{t('footer.newsletterBody')}</p>
          </div>
          <div className="flex flex-wrap gap-3 md:justify-end">
            <a href={FACEBOOK_GROUP} target="_blank" rel="noopener noreferrer" className="btn btn-lg btn-gold">
              <Facebook className="h-5 w-5" aria-hidden="true" />
              {t('footer.join')}
            </a>
            <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="btn btn-lg btn-glass">
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
              {t('contact.whatsapp')}
            </a>
          </div>
        </div>

        <div className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Logo tone="light" />
            <p className="mt-5 max-w-xs text-[14.5px] leading-7 text-cream-50/60">{t('brand.description')}</p>
            <p className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-xs text-cream-50/70">
              <Banknote className="h-4 w-4 text-gold-300" aria-hidden="true" />
              {t('footer.payment')}
            </p>
          </div>

          <div>
            <h3 className="font-display text-base text-cream-50">{t('footer.shop')}</h3>
            <ul className="mt-5 space-y-3">
              <li><Link to="/products" className={link}>{t('nav.allProducts')}</Link></li>
              {categories.slice(0, 6).map((c) => (
                <li key={c._id}>
                  <Link to={`/products?category=${c._id}`} className={link}>{name(c)}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-display text-base text-cream-50">{t('footer.help')}</h3>
            <ul className="mt-5 space-y-3">
              <li><Link to="/account/orders" className={link}>{t('footer.myOrders')}</Link></li>
              <li><Link to="/account" className={link}>{t('nav.account')}</Link></li>
              <li><Link to="/cart" className={link}>{t('nav.cart')}</Link></li>
              <li><Link to="/#faq" className={link}>{t('footer.faq')}</Link></li>
              <li><Link to="/image-credits" className={link}>{t('footer.credits')}</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-base text-cream-50">{t('footer.contact')}</h3>
            <ul className="mt-5 space-y-3">
              <li>
                <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className={`${link} inline-flex items-center gap-2`}>
                  <MessageCircle className="h-4 w-4 text-gold-300" aria-hidden="true" /> {t('contact.whatsapp')}
                </a>
              </li>
              <li>
                <a href={`tel:${PHONE_TEL}`} className={`${link} inline-flex items-center gap-2`}>
                  <Phone className="h-4 w-4 text-gold-300" aria-hidden="true" /> <span className="num">{PHONE_DISPLAY}</span>
                </a>
              </li>
              <li>
                <a href={FACEBOOK_GROUP} target="_blank" rel="noopener noreferrer" className={`${link} inline-flex items-center gap-2`}>
                  <Facebook className="h-4 w-4 text-gold-300" aria-hidden="true" /> {t('contact.facebook')}
                  <ArrowUpRight className="flip-rtl h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </li>
              <li><Link to="/contact" className={link}>{t('nav.contact')}</Link></li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-4 border-t border-white/10 py-7 text-[13px] text-cream-50/50 md:flex-row">
          <p>
            © {new Date().getFullYear()} Laresa Pâtisserie · {t('footer.rights')}
          </p>
          <button
            type="button"
            onClick={() => setLocale(locale === 'ar' ? 'en' : 'ar')}
            className="rounded-full border border-white/10 px-4 py-1.5 transition-colors hover:border-gold-300 hover:text-gold-300"
          >
            {t('common.language')}
          </button>
        </div>
      </div>
      <div className="h-16 lg:hidden" aria-hidden="true" />
    </footer>
  );
}
