import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import ProductCard, { ProductCardSkeleton } from './ProductCard';
import { useLanguage } from '../../context/LanguageContext';

/** Horizontally scrolling product row with snap + arrow controls. */
export default function ProductRail({ products, loading, label }) {
  const { isRTL, t } = useLanguage();
  const ref = useRef(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  const update = () => {
    const el = ref.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const pos = Math.abs(el.scrollLeft);
    setEdges({ start: pos < 8, end: pos > max - 8 });
  };

  useEffect(() => {
    update();
    const el = ref.current;
    if (!el) return undefined;
    el.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      el.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [products?.length]);

  const scroll = (dir) => {
    const el = ref.current;
    if (!el) return;
    const amount = el.clientWidth * 0.85 * dir * (isRTL ? -1 : 1);
    el.scrollBy({ left: amount, behavior: 'smooth' });
  };

  const items = loading && !products?.length ? Array.from({ length: 5 }) : products || [];

  return (
    <div className="relative">
      <div
        ref={ref}
        role="region"
        aria-label={label}
        className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth px-4 pb-2 sm:-mx-6 sm:gap-5 sm:px-6 lg:-mx-10 lg:gap-7 lg:px-10"
      >
        {items.map((p, i) => (
          <div key={p?._id || i} className="w-[68%] shrink-0 snap-start sm:w-[42%] md:w-[30%] lg:w-[calc(25%-1.35rem)]">
            {p ? <ProductCard product={p} /> : <ProductCardSkeleton />}
          </div>
        ))}
      </div>
      <div className="pointer-events-none absolute -top-[4.75rem] end-0 hidden gap-2 md:flex">
        <button
          type="button"
          onClick={() => scroll(-1)}
          disabled={edges.start}
          className="pointer-events-auto inline-flex h-11 w-11 items-center justify-center rounded-full border border-line bg-white text-ink transition hover:border-ink disabled:opacity-30"
          aria-label={t('common.previous')}
        >
          <ChevronLeft className="flip-rtl h-5 w-5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => scroll(1)}
          disabled={edges.end}
          className="pointer-events-auto inline-flex h-11 w-11 items-center justify-center rounded-full border border-line bg-white text-ink transition hover:border-ink disabled:opacity-30"
          aria-label={t('common.next')}
        >
          <ChevronRight className="flip-rtl h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
