import { useEffect, useRef, useState } from 'react';

export function useDebounce(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}

export function useScrolled(threshold = 8) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > threshold);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [threshold]);
  return scrolled;
}

/** Keep focus inside `ref` while active; restore it on close; Esc calls onEscape. */
export function useFocusTrap(ref, active, onEscape) {
  const onEscapeRef = useRef(onEscape);
  useEffect(() => {
    onEscapeRef.current = onEscape;
  }, [onEscape]);

  useEffect(() => {
    if (!active || !ref.current) return undefined;
    const node = ref.current;
    const previous = document.activeElement;
    const selector =
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
    const focusables = () => Array.from(node.querySelectorAll(selector)).filter((el) => el.offsetParent !== null);
    const first = node.querySelector('[data-autofocus]') || focusables()[0];
    requestAnimationFrame(() => first?.focus({ preventScroll: true }));

    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onEscapeRef.current?.();
        return;
      }
      if (e.key !== 'Tab') return;
      const list = focusables();
      if (!list.length) return;
      const firstEl = list[0];
      const lastEl = list[list.length - 1];
      if (e.shiftKey && document.activeElement === firstEl) {
        e.preventDefault();
        lastEl.focus();
      } else if (!e.shiftKey && document.activeElement === lastEl) {
        e.preventDefault();
        firstEl.focus();
      }
    };
    node.addEventListener('keydown', onKey);
    return () => {
      node.removeEventListener('keydown', onKey);
      if (previous && typeof previous.focus === 'function') previous.focus({ preventScroll: true });
    };
  }, [active, ref]);
}

/** Reveal-on-scroll: returns [ref, visible]. */
export function useInView(options = { rootMargin: '0px 0px -10% 0px' }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node || visible) return undefined;
    if (!('IntersectionObserver' in window)) {
      setVisible(true);
      return undefined;
    }
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true);
        io.disconnect();
      }
    }, options);
    io.observe(node);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);
  return [ref, visible];
}

const RECENT_KEY = 'laresa_recent';

export function readRecent() {
  try {
    const list = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function pushRecent(product) {
  if (!product?._id) return;
  const snapshot = {
    _id: product._id,
    title: product.title,
    price: product.price,
    priceAfterDiscount: product.priceAfterDiscount,
    imageCover: product.imageCover,
    quantity: product.quantity,
    category: product.category && typeof product.category === 'object'
      ? { _id: product.category._id, name: product.category.name, nameAr: product.category.nameAr }
      : product.category,
    ratingsAverage: product.ratingsAverage,
    ratingsQuantity: product.ratingsQuantity,
  };
  const next = [snapshot, ...readRecent().filter((p) => p._id !== product._id)].slice(0, 12);
  localStorage.setItem(RECENT_KEY, JSON.stringify(next));
}

/* Page scroll lock shared by every overlay (counted, so nested overlays are safe). */
let lockCount = 0;
let saved = null;

export function useScrollLock(active) {
  useEffect(() => {
    if (!active) return undefined;
    if (lockCount === 0) {
      const scrollbar = window.innerWidth - document.documentElement.clientWidth;
      saved = { overflow: document.body.style.overflow, padding: document.body.style.paddingInlineEnd };
      document.body.style.overflow = 'hidden';
      if (scrollbar > 0) document.body.style.paddingInlineEnd = `${scrollbar}px`;
    }
    lockCount += 1;
    return () => {
      lockCount -= 1;
      if (lockCount === 0 && saved) {
        document.body.style.overflow = saved.overflow;
        document.body.style.paddingInlineEnd = saved.padding;
        saved = null;
      }
    };
  }, [active]);
}
