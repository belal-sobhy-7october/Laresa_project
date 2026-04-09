import { Link } from 'react-router-dom';

/**
 * Reusable product card with hover glow, scale, and smooth transitions.
 * Used on Home and Products pages.
 */
export default function ProductCard({ product, className = '' }) {
  const { _id, title, imageCover, price, priceAfterDiscount } = product;
  const displayPrice = priceAfterDiscount ?? price;
  const hasDiscount = !!priceAfterDiscount;

  return (
    <Link
      to={`/products/${_id}`}
      className={`group block rounded-2xl bg-white border border-laresa-sand overflow-hidden
        shadow-card hover:shadow-card-hover hover:border-laresa-warm/40
        transition-all duration-300 ease-out-expo hover:scale-[1.02] active:scale-[0.99]
        focus-visible:ring-2 focus-visible:ring-laresa-brown focus-visible:ring-offset-2
        ${className}`}
      aria-label={title}
    >
      <div className="aspect-square bg-laresa-sand/30 overflow-hidden flex items-center justify-center relative">
        {imageCover ? (
          <img
            src={imageCover}
            alt={title}
            className="w-full h-full object-cover transition-transform duration-300 ease-out-expo group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <span className="text-4xl text-laresa-cocoa/40" aria-hidden>📦</span>
        )}
      </div>
      <div className="p-4">
        <h3 className="font-medium text-laresa-cocoa line-clamp-2 text-sm leading-snug group-hover:text-laresa-brown transition-colors duration-200">
          {title}
        </h3>
        <p className="mt-2 flex items-baseline gap-2 flex-wrap">
          {hasDiscount && (
            <span className="text-laresa-cocoa/60 line-through text-xs">{price} ج.م</span>
          )}
          <span className="text-laresa-brown font-semibold">
            {displayPrice} ج.م
          </span>
        </p>
      </div>
    </Link>
  );
}
