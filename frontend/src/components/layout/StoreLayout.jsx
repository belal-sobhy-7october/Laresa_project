import { Suspense, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import AnnouncementBar from './AnnouncementBar';
import Header from './Header';
import Footer from './Footer';
import CartDrawer from './CartDrawer';
import SearchOverlay from './SearchOverlay';
import MobileMenu from './MobileMenu';
import MobileTabBar from './MobileTabBar';
import { PageLoader } from '../ui/Spinner';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { useLanguage } from '../../context/LanguageContext';

function CartSyncNotice() {
  const { justSynced, ackSynced, count } = useCart();
  const toast = useToast();
  const { t } = useLanguage();
  useEffect(() => {
    if (justSynced) {
      if (count > 0) toast.show(t('cart.synced'));
      ackSynced();
    }
  }, [justSynced, ackSynced, count, toast, t]);
  return null;
}

export default function StoreLayout() {
  const { t } = useLanguage();
  const { pathname } = useLocation();
  const bare = pathname === '/checkout';
  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-ink focus:px-5 focus:py-3 focus:text-cream-50">
        {t('common.skip')}
      </a>
      {!bare && <AnnouncementBar />}
      <Header />
      <main id="main" className="flex-1 overflow-x-clip">
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </main>
      {!bare && <Footer />}
      <CartDrawer />
      <SearchOverlay />
      <MobileMenu />
      <MobileTabBar />
      <CartSyncNotice />
    </div>
  );
}
