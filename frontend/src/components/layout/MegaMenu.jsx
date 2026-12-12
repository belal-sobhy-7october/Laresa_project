import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronDown, ArrowRight } from 'lucide-react';
import Img from '../ui/Img';
import { useLanguage } from '../../context/LanguageContext';
import { useCategories } from '../../hooks/useCatalog';
import { uploadImageUrl } from '../../utils/imageUrls';

/** "Categories" dropdown for the desktop header. Hover or click; Esc / outside click closes. */
export default function MegaMenu() {
  const { t, locale } = useLanguage();
  const { categories } = useCategories();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const wrap = useRef(null);
  const timer = useRef(null);
  const location = useLocation();

  const navKey = location.pathname + location.search;
  const [lastNav, setLastNav] = useState(navKey);
  if (lastNav !== navKey) {
    setLastNav(navKey);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return undefined;
    const onDoc = (e) => {
      if (wrap.current && !wrap.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const enter = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(true), 80);
  };
  const leave = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(false), 160);
  };

  const name = (c) => (locale === 'en' ? c.name : c.nameAr || c.name);
  const featured = categories[active] || categories[0];

  return (
    <div ref={wrap} className="relative" onMouseEnter={enter} onMouseLeave={leave}>
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((v) => !v)}
        className={`inline-flex h-10 items-center gap-1 rounded-full px-4 text-[15px] transition-colors ${open ? 'bg-ink/5 text-ink' : 'text-ink-600 hover:text-ink'}`}
      >
        {t('nav.categories')}
        <ChevronDown className={`h-4 w-4 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>

      <div
        className={`absolute start-1/2 top-full z-50 w-[min(860px,calc(100vw-4rem))] pt-4 transition-all duration-300 ease-out-expo ltr:-translate-x-1/2 rtl:translate-x-1/2 ${
          open ? 'visible translate-y-0 opacity-100' : 'invisible translate-y-2 opacity-0'
        }`}
      >
        <div className="grid grid-cols-[1.1fr_1fr] gap-2 overflow-hidden rounded-[28px] border border-line-soft bg-cream-50 p-2 shadow-drawer">
          <ul className="grid content-start gap-0.5 p-3">
            {categories.map((c, i) => (
              <li key={c._id}>
                <Link
                  to={`/products?category=${c._id}`}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  className={`group flex items-center justify-between rounded-2xl px-4 py-3 transition-colors ${
                    i === active ? 'bg-white shadow-card' : 'hover:bg-white/60'
                  }`}
                >
                  <span>
                    <span className="block text-[15px] font-medium text-ink">{name(c)}</span>
                    <span className="block font-serif text-[13px] italic text-ink-400">{locale === 'en' ? c.nameAr : c.name}</span>
                  </span>
                  <ArrowRight
                    className={`flip-rtl h-4 w-4 text-gold-500 transition-all duration-300 ${i === active ? 'translate-x-0 opacity-100' : 'opacity-0'}`}
                    aria-hidden="true"
                  />
                </Link>
              </li>
            ))}
            <li className="mt-2 border-t border-line-soft px-4 pt-4">
              <Link to="/products" className="link-underline text-sm">
                {t('nav.allProducts')}
                <ArrowRight className="flip-rtl h-4 w-4" aria-hidden="true" />
              </Link>
            </li>
          </ul>
          {featured && (
            <Link to={`/products?category=${featured._id}`} className="group relative block min-h-[360px] overflow-hidden rounded-[22px] bg-ink">
              <Img
                key={featured._id}
                src={uploadImageUrl(featured.image, 'categories')}
                alt=""
                loading="eager"
                className="absolute inset-0 h-full w-full animate-fade-in"
                imgClassName="group-hover:scale-105 duration-[1200ms]"
              />
              <span className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/10 to-transparent" />
              <span className="absolute inset-x-0 bottom-0 p-6 text-white">
                <span className="font-serif text-sm italic text-gold-200">{t('nav.featuredCategory')}</span>
                <span className="mt-1 block font-display text-2xl">{name(featured)}</span>
                <span className="mt-3 inline-flex items-center gap-1.5 text-sm text-white/80 group-hover:text-white">
                  {t('nav.browseCategory', { name: name(featured) })}
                  <ArrowRight className="flip-rtl h-4 w-4" aria-hidden="true" />
                </span>
              </span>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
