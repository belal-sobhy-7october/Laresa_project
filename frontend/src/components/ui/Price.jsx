import { useLanguage } from '../../context/LanguageContext';
import { formatMoney, priceInfo } from '../../lib/format';

/** Selling price, with the original price struck through when discounted. */
export default function Price({ product, value, compareAt, size = 'md', className = '' }) {
  const { locale } = useLanguage();
  const info = product ? priceInfo(product) : { price: value, compareAt };
  const sizes = {
    sm: 'text-[15px]',
    md: 'text-base',
    lg: 'text-2xl md:text-[28px]',
  };
  return (
    <span className={`inline-flex flex-wrap items-baseline gap-x-2 ${className}`}>
      <span className={`num font-display font-medium text-ink ${sizes[size]}`}>{formatMoney(info.price, locale)}</span>
      {info.compareAt ? (
        <span className="num text-sm text-ink-300 line-through decoration-1">{formatMoney(info.compareAt, locale)}</span>
      ) : null}
    </span>
  );
}
