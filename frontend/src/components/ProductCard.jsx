import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Star } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import SafeImage from './SafeImage';

/** Product card using only real backend data. */
export default function ProductCard({ product, className = '' }) {
  const {
    _id, title, imageCover, price, priceAfterDiscount,
    quantity, colors, category, ratingsAverage, ratingsQuantity,
  } = product;

  const { isLoggedIn } = useAuth();
  const { addToCart } = useCart();
  const { t } = useLanguage();
  const toast = useToast();
  const navigate = useNavigate();
  const [adding, setAdding] = useState(false);

  const displayPrice = priceAfterDiscount ?? price;
  const hasDiscount = priceAfterDiscount != null && priceAfterDiscount < price;
  const inStock = Number(quantity) > 0;
  const isLowStock = inStock && Number(quantity) < 10;
  const catName = typeof category === 'object'
    ? (category?.nameAr || category?.name)
    : (category || '');

  const handleAdd = async () => {
    if (!inStock) return;
    if (!isLoggedIn) {
      navigate('/login', { state: { from: { pathname: `/products/${_id}` } } });
      return;
    }
    setAdding(true);
    try {
      await addToCart(_id, colors?.[0] || '', 1);
      toast.show(t('common.addToCartSuccess'));
    } catch (err) {
      toast.show(err.response?.data?.message || t('common.addToCartError'), 'error');
    } finally {
      setAdding(false);
    }
  };

  return (
    <article
      className={`group relative flex flex-col rounded-xl bg-surface-container-lowest border border-outline-variant/20 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 ${className}`}
    >
      <Link to={`/products/${_id}`} className="block" aria-label={title}>
        <div className="relative aspect-square w-full overflow-hidden bg-surface-container">
          <SafeImage
            src={imageCover}
            alt={title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          {catName && (
            <span className="absolute top-2 right-2 bg-secondary text-on-secondary font-label-sm text-label-sm font-bold px-2.5 py-1 rounded-full shadow-sm">
              {catName}
            </span>
          )}
          {!inStock && (
            <span className="absolute top-2 left-2 bg-error text-on-error font-label-sm text-label-sm font-bold px-2.5 py-1 rounded-full shadow-sm">
              {t('productDetail.outOfStock')}
            </span>
          )}
        </div>
      </Link>

      <div className="p-4 flex-1 flex flex-col gap-2 text-right">
        <Link to={`/products/${_id}`} className="block">
          <h3 className="font-headline-sm text-headline-sm text-primary font-bold leading-snug line-clamp-2 group-hover:text-secondary transition-colors">
            {title}
          </h3>
        </Link>

        {ratingsQuantity > 0 && (
          <div className="flex items-center gap-1 text-[#d97706]" aria-label={`${ratingsAverage} / 5 (${ratingsQuantity})`}>
            <Star className="w-3.5 h-3.5 fill-current" />
            <span className="font-label-sm text-label-sm text-on-surface-variant">
              {Number(ratingsAverage).toFixed(1)} ({ratingsQuantity})
            </span>
          </div>
        )}

        <div className="mt-auto pt-3 flex items-end justify-between gap-2 border-t border-outline-variant/20">
          <div className="flex flex-col">
            <span className="font-headline-sm text-headline-sm font-bold text-primary">
              {displayPrice} <span className="font-label-md text-label-md text-secondary">{t('products.egp')}</span>
            </span>
            {hasDiscount && (
              <span className="font-label-sm text-label-sm text-outline line-through">{price} {t('products.egp')}</span>
            )}
            <span className={`font-label-sm text-label-sm font-bold ${inStock ? (isLowStock ? 'text-amber-700' : 'text-emerald-700') : 'text-error'}`}>
              {inStock ? `${quantity}` : t('productDetail.outOfStock')}
            </span>
          </div>
          <button
            type="button"
            onClick={handleAdd}
            disabled={adding || !inStock}
            className="w-10 h-10 rounded-lg bg-primary hover:bg-primary-container text-on-primary hover:text-on-primary-container flex items-center justify-center shadow-md transition-colors disabled:opacity-50"
            title={t('productDetail.addToCart')}
            aria-label={`${t('productDetail.addToCart')}: ${title}`}
          >
            {adding ? <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" /> : <Plus className="w-5 h-5" />}
          </button>
        </div>
      </div>
    </article>
  );
}
