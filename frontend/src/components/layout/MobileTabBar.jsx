import { Link, NavLink, useLocation } from 'react-router-dom';
import { Home, LayoutGrid, Search, Heart, User } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useUI } from '../../context/UIContext';
import { useWishlist } from '../../context/WishlistContext';

/** App-style bottom navigation on phones. Hidden where a page has its own sticky action bar. */
export default function MobileTabBar() {
  const { t } = useLanguage();
  const { openSearch, overlay } = useUI();
  const wishlist = useWishlist();
  const { pathname } = useLocation();
  const hidden = /^\/(products\/[^/]+|checkout)/.test(pathname);
  if (hidden) return null;

  const tab = ({ isActive }) =>
    `relative flex flex-1 flex-col items-center justify-center gap-1 text-[10.5px] transition-colors ${
      isActive ? 'text-ink' : 'text-ink-400'
    }`;
  const dot = (active) => (active ? <span className="absolute top-0 h-0.5 w-6 rounded-full bg-gold-500" /> : null);

  return (
    <nav
      aria-label="mobile"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line-soft bg-cream-50/90 backdrop-blur-xl safe-bottom lg:hidden"
    >
      <div className="flex h-16 items-stretch">
        <NavLink to="/" end className={tab}>
          {({ isActive }) => (
            <>
              {dot(isActive)}
              <Home className="h-[21px] w-[21px]" strokeWidth={isActive ? 2 : 1.6} aria-hidden="true" />
              {t('common.home')}
            </>
          )}
        </NavLink>
        <NavLink to="/categories" className={tab}>
          {({ isActive }) => (
            <>
              {dot(isActive)}
              <LayoutGrid className="h-[21px] w-[21px]" strokeWidth={isActive ? 2 : 1.6} aria-hidden="true" />
              {t('nav.categories')}
            </>
          )}
        </NavLink>
        <button type="button" onClick={openSearch} className={tab({ isActive: overlay === 'search' })}>
          <Search className="h-[21px] w-[21px]" strokeWidth={1.6} aria-hidden="true" />
          {t('nav.search')}
        </button>
        <NavLink to="/account/wishlist" className={tab}>
          {({ isActive }) => (
            <>
              {dot(isActive)}
              <span className="relative">
                <Heart className="h-[21px] w-[21px]" strokeWidth={isActive ? 2 : 1.6} aria-hidden="true" />
                {wishlist.count > 0 && <span className="absolute -end-1 -top-0.5 h-2 w-2 rounded-full bg-berry-500 ring-2 ring-cream-50" />}
              </span>
              {t('nav.wishlist')}
            </>
          )}
        </NavLink>
        {(() => {
          const isActive = pathname.startsWith('/account') && !pathname.startsWith('/account/wishlist');
          return (
            <Link to="/account" className={tab({ isActive })} aria-current={isActive ? 'page' : undefined}>
              {dot(isActive)}
              <User className="h-[21px] w-[21px]" strokeWidth={isActive ? 2 : 1.6} aria-hidden="true" />
              {t('nav.account')}
            </Link>
          );
        })()}
      </div>
    </nav>
  );
}
