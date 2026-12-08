import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Heart,
  ShoppingBag,
  Search,
  Menu,
  X,
  LogOut,
  UserRound,
  ClipboardList,
  LayoutDashboard,
} from 'lucide-react';
import { endpoints } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import BrandLogo from './BrandLogo';
import UserAvatar from './UserAvatar';

const defaultNav = [
  { to: '/', key: 'nav.home' },
  { to: '/categories', key: 'nav.categories' },
  { to: '/products', key: 'nav.products' },
  { to: '/contact', key: 'nav.contact' },
];

function SearchControls({ categories, initialKeyword, initialCategory, onSubmit, compact = false }) {
  const { t } = useLanguage();
  const [keyword, setKeyword] = useState(initialKeyword);
  const [category, setCategory] = useState(initialCategory);

  return (
    <form
      onSubmit={(event) => onSubmit(event, keyword, category)}
      className={`flex items-center bg-surface-container-lowest rounded-full shadow-sm ${
        compact ? 'p-1' : 'p-1 flex-1 max-w-2xl'
      }`}
      role="search"
    >
      <select
        value={category}
        onChange={(event) => setCategory(event.target.value)}
        className="max-w-[42%] bg-surface-container-low text-on-surface-variant font-label-md text-label-md rounded-full px-3 py-2 outline-none cursor-pointer"
        aria-label={t('products.category')}
      >
        <option value="">{t('products.all')}</option>
        {categories.map((cat) => (
          <option key={cat._id} value={cat._id}>
            {cat.nameAr || cat.name}
          </option>
        ))}
      </select>
      <input
        type="search"
        value={keyword}
        onChange={(event) => setKeyword(event.target.value)}
        placeholder={t('products.searchPlaceholder')}
        className="min-w-0 flex-1 px-4 py-1.5 bg-transparent font-body-sm text-body-sm text-on-surface placeholder:text-outline focus:outline-none"
        aria-label={t('products.search')}
      />
      <button
        type="submit"
        className="bg-primary hover:bg-primary-container text-on-primary p-2.5 rounded-full shrink-0"
        aria-label={t('products.search')}
      >
        <Search className="w-5 h-5" />
      </button>
    </form>
  );
}

export default function Header() {
  const { user, isLoggedIn, logout } = useAuth();
  const { cartCount } = useCart();
  const { t, locale, setLocale } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const menuRef = useRef(null);

  const [categories, setCategories] = useState([]);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [accountOpen, setAccountOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const searchParams = new URLSearchParams(location.search);
  const initialKeyword = location.pathname.startsWith('/products') ? searchParams.get('keyword') || '' : '';
  const initialCategory = location.pathname.startsWith('/products') ? searchParams.get('category') || '' : '';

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

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (!isLoggedIn) {
        if (active) setWishlistCount(0);
        return;
      }
      try {
        const { data } = await endpoints.wishlist.list();
        if (active) setWishlistCount((data.data || []).length);
      } catch {
        if (active) setWishlistCount(0);
      }
    };
    load();
    return () => { active = false; };
  }, [isLoggedIn]);

  useEffect(() => {
    const closeOnOutsideClick = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) setAccountOpen(false);
    };
    document.addEventListener('mousedown', closeOnOutsideClick);
    return () => document.removeEventListener('mousedown', closeOnOutsideClick);
  }, []);

  const handleSearch = (event, keyword, category) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (keyword.trim()) params.set('keyword', keyword.trim());
    if (category) params.set('category', category);
    const query = params.toString();
    navigate(query ? `/products?${query}` : '/products');
    setMobileOpen(false);
  };

  const handleLogout = () => {
    logout();
    setAccountOpen(false);
    setMobileOpen(false);
    navigate('/');
  };

  const accountLinks = [
    { to: '/profile', label: t('auth.profileMenu'), icon: UserRound },
    { to: '/orders', label: t('nav.myOrders'), icon: ClipboardList },
    ...(user?.role === 'admin' || user?.role === 'manager'
      ? [{ to: '/admin', label: t('nav.dashboard'), icon: LayoutDashboard }]
      : []),
  ];

  const navLinks = [
    ...defaultNav,
    ...(isLoggedIn
      ? [
          { to: '/profile', key: 'nav.profile' },
          { to: '/orders', key: 'nav.myOrders' },
          { to: '/wishlist', key: 'nav.wishlist' },
        ]
      : []),
  ];

  return (
    <header className="bg-surface-bright/95 backdrop-blur-md sticky top-0 z-50 border-b border-outline-variant/30">
      <div className="h-20 max-w-7xl mx-auto px-margin flex items-center justify-between gap-4">
        <Link to="/" className="shrink-0" aria-label={`${t('nav.home')} — لاريسا LARESA PATISSERIE`}>
          <BrandLogo />
        </Link>

        <div className="hidden md:flex flex-1 justify-center">
          <SearchControls
            key={`desktop-${initialKeyword}-${initialCategory}`}
            categories={categories}
            initialKeyword={initialKeyword}
            initialCategory={initialCategory}
            onSubmit={handleSearch}
          />
        </div>

        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          <div className="hidden lg:flex rounded-full border border-outline-variant/60 p-0.5">
            <button
              type="button"
              onClick={() => setLocale('ar')}
              className={`px-2.5 py-1 rounded-full text-xs font-bold transition-colors ${
                locale === 'ar' ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:bg-surface-container'
              }`}
              aria-label="العربية (ع)"
              aria-pressed={locale === 'ar'}
            >
              ع
            </button>
            <button
              type="button"
              onClick={() => setLocale('en')}
              className={`px-2.5 py-1 rounded-full text-xs font-bold transition-colors ${
                locale === 'en' ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:bg-surface-container'
              }`}
              aria-label="English (En)"
              aria-pressed={locale === 'en'}
            >
              En
            </button>
          </div>

          <Link
            to="/wishlist"
            className="relative p-2 rounded-full text-on-surface-variant hover:bg-surface-container transition-colors"
            aria-label={t('nav.wishlist')}
          >
            <Heart className="w-6 h-6" />
            {wishlistCount > 0 && (
              <span className="absolute -top-0.5 -end-0.5 min-w-4 h-4 px-1 rounded-full bg-secondary text-on-secondary text-[11px] flex items-center justify-center font-bold">
                {wishlistCount}
              </span>
            )}
          </Link>

          <Link
            to="/cart"
            className="relative flex items-center gap-2 bg-surface-container-low hover:bg-surface-container px-3 py-1.5 rounded-full transition-colors"
            aria-label={`${t('nav.cart')} (${cartCount}) — ${cartCount > 0 ? cartCount : t('cart.empty')}`}
          >
            <ShoppingBag className="w-6 h-6 text-primary" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -end-1 min-w-4 h-4 px-1 rounded-full bg-secondary text-on-secondary text-[11px] flex items-center justify-center font-bold">
                {cartCount > 9 ? '9+' : cartCount}
              </span>
            )}
            <span className="hidden sm:block font-label-md text-label-md font-bold text-primary">
              {cartCount > 0 ? `${cartCount}` : t('cart.empty')}
            </span>
          </Link>

          {isLoggedIn ? (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setAccountOpen((open) => !open)}
                className="flex items-center gap-2 p-1 rounded-full hover:bg-surface-container transition-colors"
                aria-expanded={accountOpen}
                aria-haspopup="true"
                aria-label={t('nav.myAccount')}
              >
                <UserAvatar user={user} className="w-9 h-9" alt={user?.name || t('nav.myAccount')} />
                <span className="hidden xl:block font-label-md text-label-md font-bold text-primary max-w-24 truncate">
                  {user?.name}
                </span>
              </button>
              {accountOpen && (
                <div className="absolute end-0 top-full mt-2 w-56 p-2 bg-surface-container-lowest rounded-xl shadow-xl border border-outline-variant/30 z-50 animate-fade-in-up">
                  <div className="px-3 py-2 border-b border-outline-variant/20 mb-1">
                    <p className="font-label-md text-label-md font-bold text-primary truncate">{user?.name}</p>
                    <p className="font-body-sm text-body-sm text-outline truncate" dir="ltr">{user?.email}</p>
                  </div>
                  {accountLinks.map(({ to, label, icon: Icon }) => (
                    <Link
                      key={to}
                      to={to}
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-surface-container text-on-surface font-label-md text-label-md"
                    >
                      <Icon className="w-4 h-4" /> {label}
                    </Link>
                  ))}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-error-container text-error font-label-md text-label-md text-start"
                  >
                    <LogOut className="w-4 h-4" /> {t('nav.logout')}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/login"
              className="px-4 py-2 rounded-full bg-primary text-on-primary hover:bg-primary-container font-label-md text-label-md font-bold transition-colors"
            >
              {t('nav.login')}
            </Link>
          )}

          <button
            type="button"
            className="md:hidden p-2 rounded-lg text-on-surface-variant hover:bg-surface-container"
            onClick={() => setMobileOpen((open) => !open)}
            aria-expanded={mobileOpen}
            aria-label={t('nav.menu')}
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-outline-variant/20 bg-surface px-margin py-4 space-y-4">
          <SearchControls
            compact
            key={`mobile-${initialKeyword}-${initialCategory}`}
            categories={categories}
            initialKeyword={initialKeyword}
            initialCategory={initialCategory}
            onSubmit={handleSearch}
          />
          <nav className="flex flex-col gap-1" aria-label={t('nav.menu')}>
            {navLinks.map(({ to, key }) => (
              <Link
                key={to}
                to={to}
                onClick={() => setMobileOpen(false)}
                className="py-2 px-3 rounded-lg hover:bg-surface-container text-on-surface font-label-md text-label-md"
              >
                {t(key)}
              </Link>
            ))}
          </nav>
          <div className="flex gap-2 lg:hidden">
            <button
              type="button"
              onClick={() => setLocale('ar')}
              className={`flex-1 py-2 rounded-lg font-label-md ${locale === 'ar' ? 'bg-primary text-on-primary' : 'bg-surface-container text-on-surface-variant'}`}
            >
              العربية
            </button>
            <button
              type="button"
              onClick={() => setLocale('en')}
              className={`flex-1 py-2 rounded-lg font-label-md ${locale === 'en' ? 'bg-primary text-on-primary' : 'bg-surface-container text-on-surface-variant'}`}
            >
              English
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
