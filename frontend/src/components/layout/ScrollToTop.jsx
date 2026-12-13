import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/** Scroll to top on page change; honours #hash targets. */
export default function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const id = decodeURIComponent(hash.slice(1));
      const tryScroll = (n = 0) => {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        else if (n < 20) setTimeout(() => tryScroll(n + 1), 100);
      };
      tryScroll();
      return;
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname, hash]);
  return null;
}
