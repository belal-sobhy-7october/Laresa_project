import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ShoppingBag, ArrowRight, ShieldCheck, Tag, Truck, Banknote } from 'lucide-react';
import Breadcrumbs from '../../components/ui/Breadcrumbs';
import EmptyState from '../../components/ui/EmptyState';
import Spinner from '../../components/ui/Spinner';
import SectionHeading from '../../components/ui/SectionHeading';
import ProductRail from '../../components/product/ProductRail';
import { CartLine } from '../../components/layout/CartDrawer';
import { useLanguage } from '../../context/LanguageContext';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { useProducts } from '../../hooks/useCatalog';
import usePageTitle from '../../hooks/usePageTitle';
import { apiMessage } from '../../lib/errors';
import { formatMoney } from '../../lib/format';

function CouponForm() {
  const { t } = useLanguage();
  const { applyCoupon, discount } = useCart();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    if (!code.trim()) return;
    setBusy(true);
    setError('');
    try {
      await applyCoupon(code.trim());
      toast.show(t('cart.couponApplied'));
      setCode('');
      setOpen(false);
    } catch (err) {
      setError(apiMessage(err, t, 'errors.badCoupon'));
    } finally {
      setBusy(false);
    }
  };

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-2 text-sm text-ink-600 underline-offset-4 hover:text-ink hover:underline">
        <Tag className="h-4 w-4 text-gold-600" aria-hidden="true" />
        {discount > 0 ? t('cart.couponChange') : t('cart.couponAsk')}
      </button>
    );
  }
  return (
    <form onSubmit={submit} className="animate-fade-in">
      <label className="field-label" htmlFor="coupon">{t('cart.coupon')}</label>
      <div className="flex gap-2">
        <input
          id="coupon"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          placeholder={t('cart.couponPlaceholder')}
          className={`field h-11 flex-1 uppercase tracking-wider ${error ? 'field-error' : ''}`}
          autoFocus
          dir="ltr"
          aria-invalid={error ? 'true' : undefined}
        />
        <button type="submit" disabled={busy || !code.trim()} className="btn btn-sm btn-primary h-11 px-5">
          {busy ? <Spinner className="h-4 w-4" /> : t('cart.couponApply')}
        </button>
      </div>
      {error && <p className="field-msg">{error}</p>}
    </form>
  );
}

export function OrderSummary({ children, compactItems = false }) {
  const { t, locale } = useLanguage();
  const { subtotal, discount, total, count } = useCart();
  return (
    <div className="rounded-[28px] border border-line bg-white p-6 shadow-soft md:p-7">
      <h2 className="text-lg">{t('cart.summary')}</h2>
      {compactItems ? null : <p className="num mt-1 text-sm text-ink-400">{t('cart.count', { n: count })}</p>}
      <dl className="mt-6 space-y-3 text-[15px]">
        <div className="flex justify-between text-ink-500">
          <dt>{t('cart.subtotal')}</dt>
          <dd className="num text-ink">{formatMoney(subtotal, locale)}</dd>
        </div>
        {discount > 0 && (
          <div className="flex justify-between text-pistachio-600">
            <dt>{t('cart.discount')}</dt>
            <dd className="num">−{formatMoney(discount, locale)}</dd>
          </div>
        )}
        <div className="flex justify-between text-ink-500">
          <dt>{t('cart.shipping')}</dt>
          <dd className="text-sm text-ink-400">{t('cart.shippingLater')}</dd>
        </div>
        <div className="flex items-baseline justify-between border-t border-line pt-4">
          <dt className="font-medium">{t('cart.total')}</dt>
          <dd className="num font-display text-2xl font-medium">{formatMoney(total, locale)}</dd>
        </div>
      </dl>
      {children}
    </div>
  );
}

export default function Cart() {
  const { t } = useLanguage();
  usePageTitle(t('cart.title'));
  const { items, count, isGuest, loading } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const suggestions = useProducts({ limit: 10, sort: '-sold,-createdAt' });
  const inCart = new Set(items.map((i) => i.productId));
  const suggested = suggestions.products.filter((p) => !inCart.has(p._id) && Number(p.quantity) > 0).slice(0, 8);

  return (
    <div className="pb-8">
      <div className="shell pt-6 md:pt-8">
        <Breadcrumbs items={[{ label: t('common.home'), to: '/' }, { label: t('cart.title') }]} />
        <div className="mt-6 flex items-end justify-between gap-4">
          <h1 className="text-display-lg">
            {t('cart.title')}
            {count > 0 && <span className="num ms-3 align-middle font-body text-base text-ink-400">({count})</span>}
          </h1>
          {items.length > 0 && (
            <Link to="/products" className="link-underline hidden text-[15px] sm:inline-flex">
              {t('cart.continueShopping')}
            </Link>
          )}
        </div>
      </div>

      <div className="shell mt-8">
        {loading && !items.length ? (
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_400px]">
            <div className="space-y-4">
              {[0, 1, 2].map((i) => (
                <div key={i} className="skeleton h-28 rounded-[22px]" />
              ))}
            </div>
            <div className="skeleton h-80 rounded-[28px]" />
          </div>
        ) : !items.length ? (
          <div className="rounded-[32px] border border-line bg-white/60">
            <EmptyState icon={ShoppingBag} title={t('cart.emptyTitle')} body={t('cart.emptyBody')}>
              <Link to="/products" className="btn btn-md btn-primary">
                {t('cart.startShopping')}
              </Link>
              <Link to="/categories" className="btn btn-md btn-outline">
                {t('home.heroCtaSecondary')}
              </Link>
            </EmptyState>
          </div>
        ) : (
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-14">
            <div>
              <div className="divide-y divide-line border-y border-line">
                {items.map((item) => (
                  <CartLine key={item.key} item={item} />
                ))}
              </div>
              <ul className="mt-8 grid gap-3 sm:grid-cols-3">
                {[
                  [Banknote, t('cart.secure')],
                  [Truck, t('home.values')[2]?.title],
                  [ShieldCheck, t('home.values')[0]?.title],
                ].map(([Icon, label]) => (
                  <li key={label} className="flex items-center gap-3 rounded-2xl bg-cream-200/70 px-4 py-3 text-[13px] text-ink-600">
                    <Icon className="h-5 w-5 shrink-0 text-gold-600" strokeWidth={1.6} aria-hidden="true" />
                    {label}
                  </li>
                ))}
              </ul>
            </div>

            <aside className="lg:sticky lg:top-[104px] lg:self-start">
              <OrderSummary>
                <div className="mt-6 border-t border-line pt-5">
                  {isGuest ? (
                    <p className="text-sm text-ink-500">
                      <Link to="/login" state={{ from: location }} className="font-medium text-ink underline underline-offset-4">
                        {t('nav.signIn')}
                      </Link>{' '}
                      {t('cart.couponLoginSuffix')}
                    </p>
                  ) : (
                    <CouponForm />
                  )}
                </div>
                <button type="button" onClick={() => navigate('/checkout')} className="btn btn-lg btn-primary mt-6 w-full">
                  {t('cart.checkout')}
                  <ArrowRight className="flip-rtl h-5 w-5" aria-hidden="true" />
                </button>
                {isGuest && <p className="mt-4 rounded-2xl bg-cream-200 px-4 py-3 text-xs leading-5 text-ink-500">{t('cart.guestNote')}</p>}
                <p className="mt-4 flex items-center justify-center gap-2 text-xs text-ink-400">
                  <ShieldCheck className="h-4 w-4 text-pistachio-500" aria-hidden="true" />
                  {t('cart.secure')}
                </p>
              </OrderSummary>
            </aside>
          </div>
        )}
      </div>

      {suggested.length > 0 && (
        <section className="shell mt-24" aria-labelledby="suggest-title">
          <SectionHeading eyebrow={t('home.featuredEyebrow')} title={<span id="suggest-title">{t('cart.suggestions')}</span>} className="mb-10" />
          <ProductRail products={suggested} label={t('cart.suggestions')} />
        </section>
      )}
    </div>
  );
}
