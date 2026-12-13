import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Search, ShoppingBag, Heart, User, Menu, LogOut, Package, MapPin, LayoutDashboard, ChevronDown } from 'lucide-react';
import Logo from '../ui/Logo';
import MegaMenu from './MegaMenu';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth, useSignOut } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useUI } from '../../context/UIContext';
import { useScrolled } from '../../hooks/useUtils';

function CountBadge({ n }) {
  if (!n) return null;
  return (
    <span className="num absolute -end-0.5 -top-0.5 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-gold-500 px-1 text-[10px] font-semibold leading-none text-white ring-2 ring-cream-50">
      {n > 99 ? '99+' : n}
    </span>
  );
}

function AccountMenu() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const signOut = useSignOut();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const location = useLocation();

  const [lastPath, setLastPath] = useState(location.pathname);
  if (lastPath !== location.pathname) {
    setLastPath(location.pathname);
    setOpen(false);
  }
  useEffect(() => {
    if (!open) return undefined;
    const onDoc = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  if (!user) {
    return (
      <Link to="/login" state={{ from: location }} className="icon-btn" aria-label={t('nav.signIn')}>
        <User className="h-[21px] w-[21px]" strokeWidth={1.6} aria-hidden="true" />
      </Link>
    );
  }

  const isAdmin = user.role === 'admin' || user.role === 'manager';
  const first = (user.name || '').trim().split(/\s+/)[0];
  const item = 'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-ink-600 transition-colors hover:bg-cream-200 hover:text-ink';

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="inline-flex h-11 items-center gap-2 rounded-full ps-1.5 pe-3 transition-colors hover:bg-ink/5"
      >
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-ink font-display text-sm text-gold-200">
          {first?.[0]?.toUpperCase() || '·'}
        </span>
        <span className="hidden max-w-[7rem] truncate text-sm xl:inline">{first}</span>
        <ChevronDown className="hidden h-4 w-4 text-ink-400 xl:inline" aria-hidden="true" />
      </button>
      <div
        role="menu"
        className={`absolute end-0 top-full z-50 mt-2 w-60 origin-top rounded-3xl border border-line-soft bg-cream-50 p-2 shadow-drawer transition-all duration-200 ${
          open ? 'visible scale-100 opacity-100' : 'invisible scale-95 opacity-0'
        }`}
      >
        <div className="px-3 pb-2 pt-2">
          <p className="truncate font-medium">{user.name}</p>
          <p className="truncate text-xs text-ink-400">{user.email}</p>
        </div>
        <div className="my-1 h-px bg-line-soft" />
        {isAdmin && (
          <Link role="menuitem" to="/admin" className={item}>
            <LayoutDashboard className="h-4 w-4" aria-hidden="true" /> {t('nav.admin')}
          </Link>
        )}
        <Link role="menuitem" to="/account" className={item}>
          <User className="h-4 w-4" aria-hidden="true" /> {t('nav.account')}
        </Link>
        <Link role="menuitem" to="/account/orders" className={item}>
          <Package className="h-4 w-4" aria-hidden="true" /> {t('nav.orders')}
        </Link>
        <Link role="menuitem" to="/account/addresses" className={item}>
          <MapPin className="h-4 w-4" aria-hidden="true" /> {t('nav.addresses')}
        </Link>
        <div className="my-1 h-px bg-line-soft" />
        <button
          role="menuitem"
          type="button"
          onClick={signOut}
          className={`${item} w-full text-berry-600 hover:text-berry-600`}
        >
          <LogOut className="flip-rtl h-4 w-4" aria-hidden="true" /> {t('nav.signOut')}
        </button>
      </div>
    </div>
  );
}

export default function Header() {
  const { t } = useLanguage();
  const { count } = useCart();
  const wishlist = useWishlist();
  const { openCart, openSearch, openMenu } = useUI();
  const scrolled = useScrolled(12);

  const navLink = ({ isActive }) =>
    `relative inline-flex h-10 items-center rounded-full px-4 text-[15px] transition-colors ${
      isActive ? 'text-ink' : 'text-ink-600 hover:text-ink'
    }`;

  return (
    <header
      className={`sticky top-0 z-40 transition-[background-color,box-shadow,backdrop-filter] duration-300 ${
        scrolled ? 'bg-cream-50/85 shadow-[0_1px_0_rgba(30,21,16,0.06),0_10px_30px_-20px_rgba(30,21,16,0.25)] backdrop-blur-xl' : 'bg-cream-100'
      }`}
    >
      <div className="shell flex h-[68px] items-center gap-3 lg:h-[76px]">
        {/* Mobile: menu */}
        <button type="button" onClick={openMenu} className="icon-btn -ms-2 lg:hidden" aria-label={t('nav.menu')}>
          <Menu className="h-[22px] w-[22px]" strokeWidth={1.6} aria-hidden="true" />
        </button>

        <Link to="/" className="shrink-0 max-lg:absolute max-lg:left-1/2 max-lg:-translate-x-1/2" aria-label={t('brand.name')}>
          <Logo compact={false} className="max-sm:[&_span_span:last-child]:hidden" />
        </Link>

        <nav className="ms-6 hidden items-center gap-1 lg:flex" aria-label="primary">
          <NavLink to="/products" end className={navLink}>
            {t('nav.shop')}
          </NavLink>
          <MegaMenu />
          <NavLink to="/contact" className={navLink}>
            {t('nav.contact')}
          </NavLink>
        </nav>

        <div className="ms-auto flex items-center gap-0.5 sm:gap-1">
          <button
            type="button"
            onClick={openSearch}
            className="hidden h-11 w-[15rem] items-center gap-3 rounded-full border border-line bg-white/70 px-4 text-sm text-ink-400 transition hover:border-line-strong hover:bg-white xl:flex"
          >
            <Search className="h-[18px] w-[18px]" aria-hidden="true" />
            <span className="truncate">{t('search.placeholder')}</span>
          </button>
          <button type="button" onClick={openSearch} className="icon-btn xl:hidden" aria-label={t('nav.search')}>
            <Search className="h-[21px] w-[21px]" strokeWidth={1.6} aria-hidden="true" />
          </button>
          <Link to="/account/wishlist" className="icon-btn hidden lg:inline-flex" aria-label={t('nav.wishlist')}>
            <Heart className="h-[21px] w-[21px]" strokeWidth={1.6} aria-hidden="true" />
            <CountBadge n={wishlist.count} />
          </Link>
          <div className="hidden lg:block">
            <AccountMenu />
          </div>
          <button type="button" onClick={openCart} className="icon-btn -me-2 lg:me-0" aria-label={`${t('nav.cart')} (${count})`}>
            <ShoppingBag className="h-[21px] w-[21px]" strokeWidth={1.6} aria-hidden="true" />
            <CountBadge n={count} />
          </button>
        </div>
      </div>
    </header>
  );
}
