/** Formatting helpers shared by the storefront (Latin digits in both languages). */

const numberFmt = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });

export function formatMoney(value, locale = 'ar') {
  const n = Number(value);
  if (!Number.isFinite(n)) return '';
  const s = numberFmt.format(n);
  return locale === 'en' ? `EGP ${s}` : `${s} ج.م`;
}

export function formatNumber(value) {
  const n = Number(value);
  return Number.isFinite(n) ? numberFmt.format(n) : '';
}

export function formatDate(value, locale = 'ar', opts = {}) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString(locale === 'en' ? 'en-GB' : 'ar-EG-u-nu-latn', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    ...opts,
  });
}

export function shortOrderId(id) {
  return id ? `#${String(id).replace(/-/g, '').slice(0, 8).toUpperCase()}` : '';
}

/** Effective selling price + discount info for a product. */
export function priceInfo(product) {
  if (!product) return { price: 0, compareAt: null, discountPct: 0 };
  const price = Number(product.price) || 0;
  const after = product.priceAfterDiscount;
  const hasDiscount = after !== null && after !== undefined && after !== '' && Number(after) < price;
  return {
    price: hasDiscount ? Number(after) : price,
    compareAt: hasDiscount ? price : null,
    discountPct: hasDiscount ? Math.round((1 - Number(after) / price) * 100) : 0,
  };
}

export const LOW_STOCK_THRESHOLD = 10;

export function stockState(product) {
  const q = Number(product?.quantity);
  if (!Number.isFinite(q) || q <= 0) return 'out';
  if (q < LOW_STOCK_THRESHOLD) return 'low';
  return 'in';
}

export function categoryId(product) {
  const c = product?.category;
  return c && typeof c === 'object' ? c._id : c || null;
}
