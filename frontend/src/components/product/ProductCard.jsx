import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Check } from 'lucide-react';
import Img from '../ui/Img';
import Price from '../ui/Price';
import Stars from '../ui/Stars';
import Spinner from '../ui/Spinner';
import { useLanguage } from '../../context/LanguageContext';
import { useCart } from '../../context/CartContext';
import { useUI } from '../../context/UIContext';
import { useToast } from '../../context/ToastContext';
import { useWishlist } from '../../context/WishlistContext';
import { priceInfo, stockState } from '../../lib/format';
import { apiMessage } from '../../lib/errors';
import { uploadImageUrl } from '../../utils/imageUrls';

export function categoryLabel(category, locale) {
  if (!category || typeof category !== 'object') return '';
  return locale === 'en' ? category.name || category.nameAr : category.nameAr || category.name;
}

export default function ProductCard({ product, priority = false, className = '' }) {
  const { t, locale } = useLanguage();
  const { addToCart } = useCart();
  const { openCart } = useUI();
  const toast = useToast();
  const wishlist = useWishlist();
  const [state, setState] = useState('idle'); // idle | adding | added

  const stock = stockState(product);
  const { discountPct } = priceInfo(product);
  const liked = wishlist.has(product._id);
  const href = `/products/${product._id}`;

  const quickAdd = async () => {
    if (stock === 'out' || state === 'adding') return;
    setState('adding');
    try {
      await addToCart(product, 1);
      setState('added');
      openCart();
      setTimeout(() => setState('idle'), 1600);
    } catch (err) {
      setState('idle');
      toast.show(apiMessage(err, t), 'error');
    }
  };

  return (
    <article className={`group relative flex flex-col ${className}`}>
      <div className="relative">
        <Link to={href} className="block overflow-hidden rounded-[22px]" tabIndex={-1} aria-hidden="true">
          <Img
            src={uploadImageUrl(product.imageCover, 'products')}
            alt=""
            loading={priority ? 'eager' : 'lazy'}
            className={`aspect-square rounded-[22px] ${stock === 'out' ? 'opacity-70 grayscale-[35%]' : ''}`}
            imgClassName="group-hover:scale-[1.045]"
          />
          <span className="pointer-events-none absolute inset-0 rounded-[22px] ring-1 ring-inset ring-ink/5" />
        </Link>

        <div className="pointer-events-none absolute start-3 top-3 flex flex-col items-start gap-1.5">
          {stock === 'out' ? (
            <span className="badge bg-ink text-cream-50">{t('product.outOfStock')}</span>
          ) : discountPct > 0 ? (
            <span className="badge bg-berry-500 text-white">{t('product.discount', { n: discountPct })}</span>
          ) : stock === 'low' ? (
            <span className="badge bg-white/90 text-berry-600 shadow-sm backdrop-blur">{t('product.lowStock', { n: product.quantity })}</span>
          ) : null}
        </div>

        <button
          type="button"
          onClick={() => wishlist.toggle(product)}
          aria-pressed={liked}
          aria-label={liked ? t('product.removeWishlist') : t('product.addWishlist')}
          className={`absolute end-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/85 shadow-sm backdrop-blur transition-all duration-300 hover:bg-white ${
            liked ? 'text-berry-500' : 'text-ink-500 md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100'
          }`}
        >
          <Heart className={`h-[18px] w-[18px] ${liked ? 'animate-pop fill-current' : ''}`} aria-hidden="true" />
        </button>

        {stock !== 'out' && (
          <button
            type="button"
            onClick={quickAdd}
            disabled={state === 'adding'}
            aria-label={`${t('product.addToCart')}: ${product.title}`}
            className="absolute bottom-3 end-3 inline-flex h-10 w-10 items-center justify-center gap-2 rounded-full bg-ink text-cream-50 shadow-lift transition-all duration-500 ease-out-expo hover:bg-ink-700
              md:inset-x-3 md:bottom-3 md:h-11 md:w-auto md:translate-y-3 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 md:focus-visible:translate-y-0 md:focus-visible:opacity-100"
          >
            {state === 'adding' ? (
              <Spinner className="h-4 w-4" />
            ) : state === 'added' ? (
              <Check className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ShoppingBag className="h-[18px] w-[18px]" aria-hidden="true" />
            )}
            <span className="hidden text-sm font-medium md:inline">
              {state === 'added' ? t('product.added') : t('product.quickAdd')}
            </span>
          </button>
        )}
      </div>

      <Link to={href} className="mt-3.5 flex flex-1 flex-col px-0.5">
        <span className="text-[11px] font-semibold tracking-[0.08em] text-gold-600">{categoryLabel(product.category, locale)}</span>
        <h3 className="mt-1 line-clamp-2 min-h-[3rem] text-[15px] font-normal leading-6 text-ink transition-colors group-hover:text-ink-600">
          {product.title}
        </h3>
        <div className="mt-2 flex items-center justify-between gap-2">
          <Price product={product} size="sm" />
          {Number(product.ratingsQuantity) > 0 && <Stars value={product.ratingsAverage} />}
        </div>
      </Link>
    </article>
  );
}

export function ProductCardSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="skeleton aspect-square rounded-[22px]" />
      <div className="skeleton mt-4 h-3 w-16" />
      <div className="skeleton mt-2 h-4 w-11/12" />
      <div className="skeleton mt-2 h-4 w-20" />
    </div>
  );
}
