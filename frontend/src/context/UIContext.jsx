import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useScrollLock } from '../hooks/useUtils';

const UIContext = createContext(null);

/** Global overlays: cart drawer, search, mobile menu. Only one is open at a time. */
export function UIProvider({ children }) {
  const [overlay, setOverlay] = useState(null); // 'cart' | 'search' | 'menu' | null
  const location = useLocation();

  // Close overlays on navigation.
  const navKey = location.pathname + location.search;
  const [lastNav, setLastNav] = useState(navKey);
  if (lastNav !== navKey) {
    setLastNav(navKey);
    setOverlay(null);
  }

  // Lock page scroll while an overlay is open.
  useScrollLock(!!overlay);

  const open = useCallback((name) => setOverlay(name), []);
  const close = useCallback(() => setOverlay(null), []);

  const value = useMemo(
    () => ({
      overlay,
      open,
      close,
      openCart: () => setOverlay('cart'),
      openSearch: () => setOverlay('search'),
      openMenu: () => setOverlay('menu'),
    }),
    [overlay, open, close]
  );

  return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
}

export function useUI() {
  const ctx = useContext(UIContext);
  if (!ctx) throw new Error('useUI must be used within UIProvider');
  return ctx;
}
