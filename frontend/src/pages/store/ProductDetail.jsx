import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Heart,
  Share2,
  MessageCircle,
  Banknote,
  Truck,
  ShieldCheck,
  ShoppingBag,
  ChevronLeft,
  ChevronRight,
  Expand,
  PackageX,
  Check,
} from 'lucide-react';
import Breadcrumbs from '../../components/ui/Breadcrumbs';
import Img from '../../components/ui/Img';
import Price from '../../components/ui/Price';
import Stars from '../../components/ui/Stars';
import QtyStepper from '../../components/ui/QtyStepper';
import Spinner from '../../components/ui/Spinner';
import Sheet from '../../components/ui/Sheet';
import EmptyState from '../../components/ui/EmptyState';
import SectionHeading from '../../components/ui/SectionHeading';
import ProductRail from '../../components/product/ProductRail';
import Reviews from '../../components/product/Reviews';
import { categoryLabel } from '../../components/product/ProductCard';
import { useLanguage } from '../../context/LanguageContext';
import { useCart } from '../../context/CartContext';
import { useUI } from '../../context/UIContext';
import { useToast } from '../../context/ToastContext';
import { useWishlist } from '../../context/WishlistContext';
import { useProducts, useSubcategories } from '../../hooks/useCatalog';
import { pushRecent, readRecent } from '../../hooks/useUtils';
import usePageTitle from '../../hooks/usePageTitle';
import useRequest from '../../hooks/useRequest';
import { endpoints } from '../../api/axios';
import { apiMessage } from '../../lib/errors';
import { formatMoney, priceInfo, stockState } from '../../lib/format';
import { whatsappLink } from '../../lib/site';
import { uploadImageUrl } from '../../utils/imageUrls';

const ASSURANCE_ICONS = [Banknote, Truck, ShieldCheck];

/* ------------------------------ Gallery ------------------------------ */

function Gallery({ images, title, soldOut }) {
  const { t, isRTL } = useLanguage();
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState(null); // { x, y } while hovering (desktop)
  const [lightbox, setLightbox] = useState(false);
  const track = useRef(null);
  const count = images.length;

  // Keep the mobile carousel and the active index in sync.
  const onScroll = () => {
    const el = track.current;
    if (!el) return;
    const i = Math.round(Math.abs(el.scrollLeft) / el.clientWidth);
    if (i !== index) setIndex(i);
  };
  const goTo = (i) => {
    const next = (i + count) % count;
    setIndex(next);
    const el = track.current;
    if (el) el.scrollTo({ left: (isRTL ? -1 : 1) * next * el.clientWidth, behavior: 'smooth' });
  };

  return (
    <div className="min-w-0">
      {/* Mobile: swipeable */}
      <div className="relative -mx-4 sm:-mx-6 lg:hidden">
        <div ref={track} onScroll={onScroll} className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto" aria-label={t('product.gallery')} role="region">
          {images.map((src, i) => (
            <button
              key={src + i}
              type="button"
              onClick={() => setLightbox(true)}
              className="w-full shrink-0 snap-center px-4 sm:px-6"
              aria-label={t('product.zoom')}
            >
              <Img
                src={src}
                alt={i === 0 ? title : t('product.image', { n: i + 1 })}
                loading={i === 0 ? 'eager' : 'lazy'}
                className={`aspect-square rounded-[26px] ${soldOut ? 'grayscale-[30%]' : ''}`}
              />
            </button>
          ))}
        </div>
        {count > 1 && (
          <div className="mt-4 flex justify-center gap-1.5" aria-hidden="true">
            {images.map((_, i) => (
              <span key={i} className={`h-1.5 rounded-full transition-all duration-300 ${i === index ? 'w-6 bg-ink' : 'w-1.5 bg-ink/20'}`} />
            ))}
          </div>
        )}
      </div>

      {/* Desktop: hover zoom + thumbnails */}
      <div className="hidden lg:block">
        <div className="group relative">
          <button
            type="button"
            onClick={() => setLightbox(true)}
            onMouseMove={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
            }}
            onMouseLeave={() => setZoom(null)}
            className="block w-full cursor-zoom-in overflow-hidden rounded-[30px]"
            aria-label={t('product.zoom')}
          >
            <Img
              src={images[index]}
              alt={title}
              loading="eager"
              className={`aspect-square rounded-[30px] ${soldOut ? 'grayscale-[30%]' : ''}`}
              imgClassName="!duration-300 !ease-out"
              style={zoom ? { transform: 'scale(1.75)', transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined}
            />
          </button>
          <span className="pointer-events-none absolute end-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/85 text-ink shadow-sm backdrop-blur transition-opacity group-hover:opacity-0">
            <Expand className="h-4 w-4" aria-hidden="true" />
          </span>
          {count > 1 && (
            <>
              <button type="button" onClick={() => goTo(index - 1)} className="absolute start-4 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink opacity-0 shadow-sm backdrop-blur transition-opacity group-hover:opacity-100" aria-label={t('common.previous')}>
                <ChevronRight className="h-5 w-5 ltr:rotate-180" aria-hidden="true" />
              </button>
              <button type="button" onClick={() => goTo(index + 1)} className="absolute end-4 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink opacity-0 shadow-sm backdrop-blur transition-opacity group-hover:opacity-100" aria-label={t('common.next')}>
                <ChevronLeft className="h-5 w-5 ltr:rotate-180" aria-hidden="true" />
              </button>
            </>
          )}
        </div>
        {count > 1 && (
          <div className="mt-4 grid grid-cols-5 gap-3">
            {images.map((src, i) => (
              <button
                key={src + i}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={t('product.image', { n: i + 1 })}
                aria-current={i === index}
                className={`overflow-hidden rounded-2xl ring-offset-2 ring-offset-cream-100 transition ${i === index ? 'ring-2 ring-ink' : 'opacity-70 hover:opacity-100'}`}
              >
                <Img src={src} alt="" className="aspect-square" />
              </button>
            ))}
          </div>
        )}
      </div>

      <Sheet open={lightbox} onClose={() => setLightbox(false)} side="center" size="xl" title={title} className="!max-w-4xl">
        <div className="relative p-3 sm:p-5">
          <Img src={images[index]} alt={title} className="aspect-square max-h-[72vh] w-full rounded-[22px] bg-white" imgClassName="!object-contain" />
          {count > 1 && (
            <div className="mt-4 flex items-center justify-center gap-3">
              <button type="button" onClick={() => goTo(index - 1)} className="icon-btn border border-line" aria-label={t('common.previous')}>
                <ChevronRight className="h-5 w-5 ltr:rotate-180" aria-hidden="true" />
              </button>
              <span className="num text-sm text-ink-500">
                {index + 1} / {count}
              </span>
              <button type="button" onClick={() => goTo(index + 1)} className="icon-btn border border-line" aria-label={t('common.next')}>
                <ChevronLeft className="h-5 w-5 ltr:rotate-180" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </Sheet>
    </div>
  );
}

/* ------------------------------ Buy box ------------------------------ */

function StockLine({ product }) {
  const { t } = useLanguage();
  const state = stockState(product);
  const q = Number(product.quantity) || 0;
  if (state === 'out') {
    return (
      <p className="inline-flex items-center gap-2 text-sm font-medium text-berry-600">
        <span className="h-2 w-2 rounded-full bg-berry-500" aria-hidden="true" />
        {t('product.outOfStock')}
      </p>
    );
  }
  if (state === 'low') {
    return (
      <div className="max-w-xs">
        <p className="inline-flex items-center gap-2 text-sm font-medium text-berry-600">
          <span className="relative flex h-2 w-2" aria-hidden="true">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-berry-400 opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-berry-500" />
          </span>
          {t('product.lowStock', { n: q })}
        </p>
        <span className="mt-2 block h-1 overflow-hidden rounded-full bg-ink/10" aria-hidden="true">
          <span className="block h-full rounded-full bg-berry-400" style={{ width: `${Math.max(8, q * 10)}%` }} />
        </span>
      </div>
    );
  }
  return (
    <p className="inline-flex items-center gap-2 text-sm font-medium text-pistachio-600">
      <span className="h-2 w-2 rounded-full bg-pistachio-500" aria-hidden="true" />
      {t('product.inStock')}
    </p>
  );
}

function BuyBox({ product, atcRef, qty, setQty, onAdd, adding, added, onBuyNow, buying }) {
  const { t, locale } = useLanguage();
  const toast = useToast();
  const wishlist = useWishlist();
  const { items } = useCart();
  const liked = wishlist.has(product._id);
  const stock = stockState(product);
  const { discountPct } = priceInfo(product);
  const maxQty = Math.max(1, Math.min(Number(product.quantity) || 1, 100));
  const inCart = items.find((i) => i.productId === product._id)?.quantity || 0;
  const catId = product.category?._id;

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: product.title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      toast.show(t('product.linkCopied'), 'info', { duration: 2200 });
    } catch {
      /* dismissed */
    }
  };

  return (
    <div className="lg:sticky lg:top-[104px] lg:self-start">
      {catId && (
        <Link to={`/products?category=${catId}`} className="text-[12px] font-semibold uppercase tracking-[0.14em] text-gold-600 hover:text-gold-700">
          {categoryLabel(product.category, locale)}
        </Link>
      )}
      <h1 className="mt-2 text-balance text-display-md">{product.title}</h1>

      {Number(product.ratingsQuantity) > 0 && (
        <button
          type="button"
          onClick={() => {
            window.dispatchEvent(new Event('laresa-open-reviews'));
            document.getElementById('details')?.scrollIntoView({ behavior: 'smooth' });
          }}
          className="mt-3 inline-flex items-center gap-2 text-sm text-ink-500 hover:text-ink"
        >
          <Stars value={product.ratingsAverage} size="h-4 w-4" />
          <span className="num">{Number(product.ratingsAverage).toFixed(1)}</span>
          <span className="text-ink-300">·</span>
          <span className="num underline-offset-4 hover:underline">{t('product.reviewsCount', { n: product.ratingsQuantity })}</span>
        </button>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Price product={product} size="lg" />
        {discountPct > 0 && <span className="badge bg-berry-500 text-white">{t('product.discount', { n: discountPct })}</span>}
      </div>

      {product.description && <p className="mt-5 line-clamp-4 text-pretty text-[15px] leading-8 text-ink-500">{product.description}</p>}

      <div className="mt-6">
        <StockLine product={product} />
      </div>

      <div className="mt-8 h-px bg-line" />

      {stock === 'out' ? (
        <div className="mt-8 space-y-3">
          <button type="button" disabled className="btn btn-lg btn-primary w-full opacity-50">
            <PackageX className="h-5 w-5" aria-hidden="true" />
            {t('product.outOfStock')}
          </button>
          <a href={whatsappLink(t('product.whatsappRestock', { title: product.title }))} target="_blank" rel="noopener noreferrer" className="btn btn-lg btn-outline w-full">
            <MessageCircle className="h-5 w-5" aria-hidden="true" />
            {t('product.notifyWhatsapp')}
          </a>
        </div>
      ) : (
        <div className="mt-8">
          <div className="flex items-center justify-between">
            <span className="text-sm text-ink-500">{t('product.quantity')}</span>
            {inCart > 0 && <span className="num text-xs text-ink-400">{t('product.inCart', { n: inCart })}</span>}
          </div>
          <div ref={atcRef} className="mt-3 flex gap-3">
            <QtyStepper value={qty} onChange={setQty} max={maxQty} />
            <button type="button" onClick={onAdd} disabled={adding} className="btn btn-lg btn-primary flex-1">
              {adding ? (
                <Spinner className="h-5 w-5" />
              ) : added ? (
                <>
                  <Check className="h-5 w-5" aria-hidden="true" />
                  {t('product.added')}
                </>
              ) : (
                <>
                  <ShoppingBag className="h-5 w-5" aria-hidden="true" />
                  {t('product.addToCart')}
                  <span className="num hidden opacity-70 sm:inline">· {formatMoney(priceInfo(product).price * qty, locale)}</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => wishlist.toggle(product)}
              aria-pressed={liked}
              aria-label={liked ? t('product.removeWishlist') : t('product.addWishlist')}
              className={`inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-full border transition-colors ${
                liked ? 'border-berry-200 bg-berry-50 text-berry-500' : 'border-line bg-white text-ink-500 hover:border-ink hover:text-ink'
              }`}
            >
              <Heart className={`h-5 w-5 ${liked ? 'animate-pop fill-current' : ''}`} aria-hidden="true" />
            </button>
          </div>
          <button type="button" onClick={onBuyNow} disabled={buying} className="btn btn-lg btn-gold mt-3 w-full">
            {buying ? <Spinner className="h-5 w-5" /> : t('product.buyNow')}
          </button>
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
        <a
          href={whatsappLink(t('product.whatsappMessage', { title: product.title }))}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-ink-600 hover:text-ink"
        >
          <MessageCircle className="h-[18px] w-[18px] text-pistachio-500" aria-hidden="true" />
          {t('product.askWhatsapp')}
        </a>
        <button type="button" onClick={share} className="inline-flex items-center gap-2 text-ink-600 hover:text-ink">
          <Share2 className="h-[18px] w-[18px] text-gold-600" aria-hidden="true" />
          {t('product.share')}
        </button>
      </div>

      <ul className="mt-8 grid gap-px overflow-hidden rounded-[22px] border border-line bg-line sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
        {t('product.assurance').map((text, i) => {
          const Icon = ASSURANCE_ICONS[i] || ShieldCheck;
          return (
            <li key={text} className="flex items-center gap-3 bg-cream-50 px-4 py-3.5 text-[13px] leading-5 text-ink-600 xl:flex-col xl:items-start xl:gap-2">
              <Icon className="h-5 w-5 shrink-0 text-gold-600" strokeWidth={1.6} aria-hidden="true" />
              {text}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* ------------------------------ Tabs ------------------------------ */

function DetailsTabs({ product, subs, onReviewed }) {
  const { t, locale } = useLanguage();
  const [tab, setTab] = useState('description');
  const tabs = [
    { id: 'description', label: t('product.description') },
    { id: 'details', label: t('product.details') },
    { id: 'reviews', label: `${t('product.reviews')}${Number(product.ratingsQuantity) ? ` (${product.ratingsQuantity})` : ''}` },
  ];
  const subNames = subs
    .filter((s) => (product.subcategories || []).includes(s._id))
    .map((s) => (locale === 'en' ? s.name : s.nameAr || s.name));

  useEffect(() => {
    const open = () => setTab('reviews');
    window.addEventListener('laresa-open-reviews', open);
    return () => window.removeEventListener('laresa-open-reviews', open);
  }, []);

  const rows = [
    [t('product.category'), product.category?._id ? (
      <Link to={`/products?category=${product.category._id}`} className="link-underline">{categoryLabel(product.category, locale)}</Link>
    ) : null],
    [t('product.subcategories'), subNames.length ? subNames.join('، ') : null],
    [t('product.brand'), product.brand?.name || null],
    [t('product.availability'), Number(product.quantity) > 0 ? t('product.unitsAvailable', { n: product.quantity }) : t('product.outOfStock')],
  ].filter(([, v]) => v);

  return (
    <section id="details" className="shell mt-20 scroll-mt-28 lg:mt-28">
      <div role="tablist" aria-label={t('product.details')} className="no-scrollbar flex gap-1 overflow-x-auto border-b border-line">
        {tabs.map((x) => (
          <button
            key={x.id}
            role="tab"
            type="button"
            id={`tab-${x.id}`}
            aria-selected={tab === x.id}
            aria-controls={`panel-${x.id}`}
            onClick={() => setTab(x.id)}
            className={`relative shrink-0 px-4 pb-4 pt-2 text-[15px] transition-colors md:px-6 md:text-base ${
              tab === x.id ? 'text-ink' : 'text-ink-400 hover:text-ink'
            }`}
          >
            <span className="num">{x.label}</span>
            <span className={`absolute inset-x-3 -bottom-px h-[2px] rounded-full bg-ink transition-transform duration-300 ${tab === x.id ? 'scale-x-100' : 'scale-x-0'}`} />
          </button>
        ))}
      </div>
      <div className="pt-10">
        {tab === 'description' && (
          <div id="panel-description" role="tabpanel" aria-labelledby="tab-description" className="max-w-3xl animate-fade-in">
            <p className="whitespace-pre-line text-pretty text-[16px] leading-9 text-ink-600">{product.description}</p>
          </div>
        )}
        {tab === 'details' && (
          <div id="panel-details" role="tabpanel" aria-labelledby="tab-details" className="max-w-3xl animate-fade-in">
            <dl className="divide-y divide-line overflow-hidden rounded-[22px] border border-line bg-white">
              {rows.map(([k, v]) => (
                <div key={k} className="grid grid-cols-[minmax(0,10rem)_1fr] gap-4 px-5 py-4 text-[15px] md:px-6">
                  <dt className="text-ink-400">{k}</dt>
                  <dd className="num text-ink">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
        {tab === 'reviews' && (
          <div id="panel-reviews" role="tabpanel" aria-labelledby="tab-reviews" className="animate-fade-in">
            <Reviews product={product} onChanged={onReviewed} />
          </div>
        )}
      </div>
    </section>
  );
}

/* ------------------------------ Page ------------------------------ */

function DetailSkeleton() {
  return (
    <div className="shell pt-8" aria-busy="true">
      <div className="skeleton h-4 w-48" />
      <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-16">
        <div className="skeleton aspect-square rounded-[30px]" />
        <div className="space-y-4">
          <div className="skeleton h-3 w-24" />
          <div className="skeleton h-10 w-4/5" />
          <div className="skeleton h-8 w-32" />
          <div className="skeleton h-24 w-full" />
          <div className="skeleton h-14 w-full rounded-full" />
          <div className="skeleton h-14 w-full rounded-full" />
        </div>
      </div>
    </div>
  );
}

export default function ProductDetail() {
  const { id } = useParams();
  const { t } = useLanguage();
  const req = useRequest(`product:${id}`, () => endpoints.products.get(id).then((res) => res.data.data));
  const product = req.data;
  usePageTitle(product?.title || t('shop.title'), product?.description?.slice(0, 155));

  if (req.loading) return <DetailSkeleton />;

  if (!product) {
    const status = req.error?.response?.status;
    const notFound = status === 404 || status === 400;
    return (
      <div className="shell py-10">
        <EmptyState icon={PackageX} title={notFound ? t('product.notFound') : t('errors.loadFailed')} body={notFound ? '' : t('errors.network')}>
          {!notFound && (
            <button type="button" onClick={() => req.reload()} className="btn btn-md btn-primary">
              {t('common.retry')}
            </button>
          )}
          <Link to="/products" className="btn btn-md btn-outline">
            {t('product.backToShop')}
          </Link>
        </EmptyState>
      </div>
    );
  }

  return <ProductView key={product._id} product={product} onReviewed={() => req.reload({ silent: true })} />;
}

function ProductView({ product, onReviewed }) {
  const navigate = useNavigate();
  const { t, locale } = useLanguage();
  const { addToCart } = useCart();
  const { openCart } = useUI();
  const toast = useToast();
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const [buying, setBuying] = useState(false);
  const [barVisible, setBarVisible] = useState(false);
  const [recent] = useState(() => readRecent().filter((p) => p._id !== product._id).slice(0, 8));
  const atcRef = useRef(null);
  const id = product._id;

  useEffect(() => {
    pushRecent(product);
  }, [product]);

  // Mobile sticky bar shows once the main add-to-cart row scrolls away.
  useEffect(() => {
    let frame = 0;
    const check = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const node = atcRef.current;
        setBarVisible(!!node && node.getBoundingClientRect().bottom < 0);
      });
    };
    check();
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', check);
      window.removeEventListener('resize', check);
    };
  }, []);

  const catId = product.category?._id;
  const subs = useSubcategories(catId);
  const related = useProducts({ category: catId, limit: 9, sort: '-sold,-createdAt' }, { enabled: !!catId });
  const relatedList = useMemo(() => related.products.filter((p) => p._id !== id).slice(0, 8), [related.products, id]);

  const images = useMemo(() => {
    const list = [product.imageCover, ...(product.images || [])].map((v) => uploadImageUrl(v, 'products')).filter(Boolean);
    return list.length ? [...new Set(list)] : [null];
  }, [product]);

  const add = async () => {
    if (adding) return;
    setAdding(true);
    try {
      await addToCart(product, qty);
      setAdded(true);
      openCart();
      setTimeout(() => setAdded(false), 1800);
    } catch (err) {
      toast.show(apiMessage(err, t), 'error');
    } finally {
      setAdding(false);
    }
  };

  const buyNow = async () => {
    if (buying) return;
    setBuying(true);
    try {
      await addToCart(product, qty);
      navigate('/checkout');
    } catch (err) {
      toast.show(apiMessage(err, t), 'error');
      setBuying(false);
    }
  };

  const soldOut = stockState(product) === 'out';

  return (
    <div className="pb-28 lg:pb-0">
      <div className="shell pt-5 md:pt-8">
        <Breadcrumbs
          items={[
            { label: t('common.home'), to: '/' },
            { label: t('shop.title'), to: '/products' },
            ...(catId ? [{ label: categoryLabel(product.category, locale), to: `/products?category=${catId}` }] : []),
            { label: product.title },
          ]}
        />
      </div>

      <section className="shell mt-5 grid grid-cols-[minmax(0,1fr)] gap-8 md:mt-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-14 xl:gap-20">
        <Gallery images={images} title={product.title} soldOut={soldOut} />
        <BuyBox
          product={product}
          atcRef={atcRef}
          qty={qty}
          setQty={setQty}
          onAdd={add}
          adding={adding}
          added={added}
          onBuyNow={buyNow}
          buying={buying}
        />
      </section>

      <DetailsTabs product={product} subs={subs} onReviewed={onReviewed} />

      {relatedList.length > 0 && (
        <section className="shell mt-24 lg:mt-32" aria-labelledby="related-title">
          <SectionHeading title={<span id="related-title">{t('product.related')}</span>} className="mb-10" />
          <ProductRail products={relatedList} label={t('product.related')} />
        </section>
      )}

      {recent.length > 1 && (
        <section className="shell mt-20 lg:mt-28" aria-labelledby="recent-title">
          <SectionHeading title={<span id="recent-title">{t('product.recentlyViewed')}</span>} className="mb-10" />
          <ProductRail products={recent} label={t('product.recentlyViewed')} />
        </section>
      )}

      {/* Mobile sticky purchase bar */}
      <div
        className={`fixed inset-x-0 bottom-0 z-40 border-t border-line-soft bg-cream-50/95 px-4 pb-[calc(env(safe-area-inset-bottom)+12px)] pt-3 shadow-[0_-12px_30px_-18px_rgba(30,21,16,0.35)] backdrop-blur-xl transition-transform duration-500 ease-out-expo lg:hidden ${
          barVisible ? 'translate-y-0' : 'translate-y-full'
        }`}
      >
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="line-clamp-1 text-xs text-ink-500">{product.title}</p>
            <Price product={product} size="sm" />
          </div>
          {soldOut ? (
            <span className="badge bg-ink text-cream-50">{t('product.outOfStock')}</span>
          ) : (
            <button type="button" onClick={add} disabled={adding} className="btn btn-md btn-primary min-w-[9.5rem]">
              {adding ? <Spinner className="h-4 w-4" /> : added ? <Check className="h-4 w-4" aria-hidden="true" /> : <ShoppingBag className="h-4 w-4" aria-hidden="true" />}
              {added ? t('product.added') : t('product.addToCart')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
