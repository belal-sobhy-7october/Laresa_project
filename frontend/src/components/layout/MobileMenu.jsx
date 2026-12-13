import { Link } from 'react-router-dom';
import { ArrowRight, User, Package, Heart, MapPin, LogOut, MessageCircle, LayoutDashboard, Globe } from 'lucide-react';
import Sheet from '../ui/Sheet';
import Img from '../ui/Img';
import Logo from '../ui/Logo';
import { useLanguage } from '../../context/LanguageContext';
import { useUI } from '../../context/UIContext';
import { useAuth, useSignOut } from '../../context/AuthContext';
import { useCategories } from '../../hooks/useCatalog';
import { uploadImageUrl } from '../../utils/imageUrls';
import { whatsappLink } from '../../lib/site';

export default function MobileMenu() {
  const { t, locale, setLocale } = useLanguage();
  const { overlay, close } = useUI();
  const { user } = useAuth();
  const signOut = useSignOut();
  const { categories } = useCategories();
  const name = (c) => (locale === 'en' ? c.name : c.nameAr || c.name);
  const row = 'flex items-center gap-3 rounded-2xl px-3 py-3 text-[15px] text-ink transition-colors hover:bg-cream-200';
  const isAdmin = user && (user.role === 'admin' || user.role === 'manager');

  return (
    <Sheet open={overlay === 'menu'} onClose={close} side="start" size="sm" title={t('nav.menu')} hideHeader>
      <div className="flex items-center justify-between border-b border-line-soft px-5 py-4">
        <Logo compact />
        <button type="button" onClick={close} className="btn btn-sm btn-outline" aria-label={t('common.close')}>
          {t('common.close')}
        </button>
      </div>

      <div className="px-3 py-4">
        <Link to="/products" className={`${row} font-medium`}>
          {t('nav.allProducts')}
          <ArrowRight className="flip-rtl ms-auto h-4 w-4 text-ink-300" aria-hidden="true" />
        </Link>
        <p className="px-3 pb-2 pt-5 text-xs font-semibold uppercase tracking-[0.14em] text-ink-400">{t('nav.categories')}</p>
        <ul>
          {categories.map((c) => (
            <li key={c._id}>
              <Link to={`/products?category=${c._id}`} className={row}>
                <Img src={uploadImageUrl(c.image, 'categories')} alt="" className="h-10 w-10 shrink-0 rounded-xl" />
                {name(c)}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div className="mx-5 h-px bg-line-soft" />

      <div className="px-3 py-4">
        {user ? (
          <>
            <p className="px-3 pb-2 text-sm text-ink-400">{t('account.hello', { name: user.name?.split(' ')[0] || '' })}</p>
            {isAdmin && (
              <Link to="/admin" className={row}>
                <LayoutDashboard className="h-5 w-5 text-gold-600" aria-hidden="true" /> {t('nav.admin')}
              </Link>
            )}
            <Link to="/account" className={row}>
              <User className="h-5 w-5 text-gold-600" aria-hidden="true" /> {t('nav.account')}
            </Link>
            <Link to="/account/orders" className={row}>
              <Package className="h-5 w-5 text-gold-600" aria-hidden="true" /> {t('nav.orders')}
            </Link>
            <Link to="/account/wishlist" className={row}>
              <Heart className="h-5 w-5 text-gold-600" aria-hidden="true" /> {t('nav.wishlist')}
            </Link>
            <Link to="/account/addresses" className={row}>
              <MapPin className="h-5 w-5 text-gold-600" aria-hidden="true" /> {t('nav.addresses')}
            </Link>
            <button type="button" onClick={() => { close(); signOut(); }} className={`${row} w-full text-berry-600`}>
              <LogOut className="flip-rtl h-5 w-5" aria-hidden="true" /> {t('nav.signOut')}
            </button>
          </>
        ) : (
          <div className="grid grid-cols-2 gap-2 px-2">
            <Link to="/login" className="btn btn-md btn-primary">{t('nav.signIn')}</Link>
            <Link to="/signup" className="btn btn-md btn-outline">{t('nav.signUp')}</Link>
          </div>
        )}
      </div>

      <div className="mx-5 h-px bg-line-soft" />

      <div className="space-y-1 px-3 py-4">
        <Link to="/contact" className={row}>
          <MessageCircle className="h-5 w-5 text-gold-600" aria-hidden="true" /> {t('nav.contact')}
        </Link>
        <button type="button" onClick={() => setLocale(locale === 'ar' ? 'en' : 'ar')} className={`${row} w-full`}>
          <Globe className="h-5 w-5 text-gold-600" aria-hidden="true" /> {t('common.language')}
        </button>
      </div>

      <div className="m-5 rounded-3xl bg-ink p-5 text-cream-50">
        <p className="font-display text-lg">{t('nav.helpTitle')}</p>
        <p className="mt-1 text-sm text-cream-50/70">{t('nav.helpBody')}</p>
        <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-gold mt-4">
          {t('home.whatsappCta')}
        </a>
      </div>
    </Sheet>
  );
}
