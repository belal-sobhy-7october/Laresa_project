import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { endpoints } from '../api/axios';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';
import { useLanguage } from './LanguageContext';

const WishlistContext = createContext(null);

/** Shared wishlist state so every heart on the page stays in sync. */
export function WishlistProvider({ children }) {
  const { isLoggedIn } = useAuth();
  const toast = useToast();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!localStorage.getItem('laresa_token')) {
      setProducts([]);
      return;
    }
    setLoading(true);
    try {
      const { data } = await endpoints.wishlist.list();
      setProducts((data.data || []).filter((p) => p && typeof p === 'object'));
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isLoggedIn) refresh();
    else setProducts([]);
  }, [isLoggedIn, refresh]);

  const ids = useMemo(() => new Set(products.map((p) => p._id)), [products]);

  const toggle = useCallback(
    async (product) => {
      if (!isLoggedIn) {
        toast.show(t('product.loginForWishlist'), 'info', {
          action: { label: t('nav.signIn'), onClick: () => navigate('/login', { state: { from: location } }) },
        });
        return;
      }
      const inList = ids.has(product._id);
      // Optimistic update
      setProducts((list) => (inList ? list.filter((p) => p._id !== product._id) : [product, ...list]));
      try {
        if (inList) await endpoints.wishlist.remove(product._id);
        else await endpoints.wishlist.add(product._id);
        toast.show(t(inList ? 'product.wishlistRemoved' : 'product.wishlistAdded'), 'success', { duration: 2200 });
      } catch {
        setProducts((list) => (inList ? [product, ...list] : list.filter((p) => p._id !== product._id)));
        toast.show(t('errors.generic'), 'error');
      }
    },
    [isLoggedIn, ids, toast, t, navigate, location]
  );

  const value = useMemo(
    () => ({ products, ids, has: (id) => ids.has(id), toggle, refresh, loading, count: products.length }),
    [products, ids, toggle, refresh, loading]
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider');
  return ctx;
}
