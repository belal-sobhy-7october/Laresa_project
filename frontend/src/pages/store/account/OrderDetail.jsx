import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowRight, Check, MapPin, Banknote, MessageCircle, PackageCheck, Package, CircleDollarSign, Truck, PackageX } from 'lucide-react';
import { StatusBadge } from './OrderCard';
import Img from '../../../components/ui/Img';
import EmptyState from '../../../components/ui/EmptyState';
import { useLanguage } from '../../../context/LanguageContext';
import usePageTitle from '../../../hooks/usePageTitle';
import useRequest from '../../../hooks/useRequest';
import { endpoints } from '../../../api/axios';
import { formatDate, formatMoney, shortOrderId } from '../../../lib/format';
import { orderItemCount } from '../../../lib/orders';
import { whatsappLink } from '../../../lib/site';
import { uploadImageUrl } from '../../../utils/imageUrls';

function Timeline({ order }) {
  const { t, locale } = useLanguage();
  const steps = [
    { key: 'placed', icon: Package, done: true, date: order.createdAt },
    { key: 'paid', icon: CircleDollarSign, done: !!order.isPaid, date: order.paidAt },
    { key: 'delivered', icon: Truck, done: !!order.isDelivered, date: order.deliveredAt },
  ];
  return (
    <ol className="grid gap-0 sm:grid-cols-3">
      {steps.map((s, i) => {
        const Icon = s.icon;
        const next = steps[i + 1];
        return (
          <li key={s.key} className="relative flex gap-4 pb-6 sm:flex-col sm:gap-3 sm:pb-0">
            {next && (
              <span
                className={`absolute start-[19px] top-10 h-[calc(100%-2.5rem)] w-px sm:start-10 sm:top-[19px] sm:h-px sm:w-[calc(100%-2.5rem)] ${next.done ? 'bg-ink' : 'bg-line-strong'}`}
                aria-hidden="true"
              />
            )}
            <span className={`relative z-10 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${s.done ? 'bg-ink text-gold-200' : 'border border-dashed border-line-strong bg-cream-50 text-ink-300'}`}>
              {s.done ? <Icon className="h-[18px] w-[18px]" strokeWidth={1.7} aria-hidden="true" /> : <span className="num text-sm">{i + 1}</span>}
            </span>
            <span>
              <span className={`block text-[15px] ${s.done ? 'font-medium text-ink' : 'text-ink-400'}`}>{t(`orders.timeline.${s.key}`)}</span>
              <span className="num block text-xs text-ink-400">{s.done && s.date ? formatDate(s.date, locale) : t('orders.pending')}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function Placed({ order }) {
  const { t } = useLanguage();
  return (
    <div className="relative mb-8 overflow-hidden rounded-[32px] bg-ink p-8 text-cream-50 grain md:p-12">
      <span className="pointer-events-none absolute -end-20 -top-24 h-72 w-72 rounded-full bg-gold-500/25 blur-3xl" aria-hidden="true" />
      <span className="relative inline-flex h-16 w-16 animate-scale-in items-center justify-center rounded-full bg-gold-400 text-ink shadow-gold">
        <Check className="h-8 w-8" strokeWidth={2.4} aria-hidden="true" />
      </span>
      <h1 className="relative mt-6 text-display-md text-cream-50">{t('checkout.successTitle')}</h1>
      <p className="relative mt-3 max-w-xl text-[15px] leading-8 text-cream-50/75">
        {t('checkout.successBody', { id: shortOrderId(order._id) })}
      </p>
      <div className="relative mt-8 flex flex-wrap gap-3">
        <Link to="/products" className="btn btn-md btn-gold">
          {t('cart.continueShopping')}
          <ArrowRight className="flip-rtl h-4 w-4" aria-hidden="true" />
        </Link>
        <a href={whatsappLink(t('orders.whatsappMessage', { id: shortOrderId(order._id) }))} target="_blank" rel="noopener noreferrer" className="btn btn-md btn-glass">
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          {t('orders.whatsapp')}
        </a>
      </div>
    </div>
  );
}

export default function OrderDetail() {
  const { id } = useParams();
  const [sp] = useSearchParams();
  const { t, locale } = useLanguage();
  const placed = sp.get('placed') === '1';
  const req = useRequest(`order:${id}`, () => endpoints.orders.get(id).then((res) => res.data.data));
  const state = { order: req.data || null, loading: req.loading };

  const order = state.order;
  usePageTitle(order ? `${t('orders.order')} ${shortOrderId(order._id)}` : t('orders.title'));

  if (state.loading) {
    return (
      <div className="space-y-4" aria-busy="true">
        <div className="skeleton h-10 w-56" />
        <div className="skeleton h-40 rounded-[24px]" />
        <div className="skeleton h-64 rounded-[24px]" />
      </div>
    );
  }

  if (!order) {
    return (
      <EmptyState icon={PackageX} title={t('orders.notFound')}>
        <Link to="/account/orders" className="btn btn-md btn-primary">{t('orders.back')}</Link>
      </EmptyState>
    );
  }

  const addr = order.shippingAddress || {};
  const subtotal = (order.cartItems || []).reduce((s, it) => s + Number(it.price) * Number(it.quantity), 0);
  const discount = Math.max(0, subtotal - Number(order.totalOrderPrice) + Number(order.shippingPrice || 0) + Number(order.taxPrice || 0));

  return (
    <div>
      {placed && <Placed order={order} />}

      <Link to="/account/orders" className="inline-flex items-center gap-2 text-sm text-ink-500 hover:text-ink">
        <ArrowRight className="h-4 w-4 ltr:rotate-180" aria-hidden="true" />
        {t('orders.back')}
      </Link>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-display-md">
            {t('orders.order')} <span className="num" dir="ltr">{shortOrderId(order._id)}</span>
          </h2>
          <StatusBadge order={order} />
        </div>
        <p className="num text-sm text-ink-400">{t('orders.placedOn', { date: formatDate(order.createdAt, locale) })}</p>
      </div>

      <section className="mt-8 rounded-[24px] border border-line bg-white p-6 md:p-8" aria-label={t('orders.timelineTitle')}>
        <Timeline order={order} />
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section className="rounded-[24px] border border-line bg-white p-6 md:p-7">
          <h3 className="flex items-center justify-between text-lg">
            {t('orders.items')}
            <span className="num text-sm font-normal text-ink-400">{t('orders.itemsCount', { n: orderItemCount(order) })}</span>
          </h3>
          <ul className="mt-4 divide-y divide-line-soft">
            {(order.cartItems || []).map((it) => {
              const p = it.product;
              const body = (
                <>
                  <Img src={uploadImageUrl(p?.imageCover, 'products')} alt="" className="h-16 w-16 shrink-0 rounded-2xl" />
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-2 text-[15px] leading-6">{p?.title || t('cart.unavailable')}</span>
                    <span className="num mt-0.5 block text-xs text-ink-400">
                      {it.quantity} × {formatMoney(it.price, locale)}
                    </span>
                  </span>
                  <span className="num shrink-0 text-[15px] font-medium">{formatMoney(Number(it.price) * Number(it.quantity), locale)}</span>
                </>
              );
              return (
                <li key={it._id}>
                  {p?._id ? (
                    <Link to={`/products/${p._id}`} className="flex items-center gap-4 py-4 transition-colors hover:text-gold-700">{body}</Link>
                  ) : (
                    <div className="flex items-center gap-4 py-4">{body}</div>
                  )}
                </li>
              );
            })}
          </ul>
          <dl className="mt-4 space-y-2.5 border-t border-line pt-5 text-[15px]">
            <div className="flex justify-between text-ink-500">
              <dt>{t('cart.subtotal')}</dt>
              <dd className="num text-ink">{formatMoney(subtotal, locale)}</dd>
            </div>
            {discount > 0.009 && (
              <div className="flex justify-between text-pistachio-600">
                <dt>{t('cart.discount')}</dt>
                <dd className="num">−{formatMoney(discount, locale)}</dd>
              </div>
            )}
            {Number(order.shippingPrice) > 0 && (
              <div className="flex justify-between text-ink-500">
                <dt>{t('cart.shipping')}</dt>
                <dd className="num text-ink">{formatMoney(order.shippingPrice, locale)}</dd>
              </div>
            )}
            <div className="flex items-baseline justify-between pt-2">
              <dt className="font-medium">{t('cart.total')}</dt>
              <dd className="num font-display text-2xl font-medium">{formatMoney(order.totalOrderPrice, locale)}</dd>
            </div>
          </dl>
        </section>

        <div className="space-y-6">
          <section className="rounded-[24px] border border-line bg-white p-6">
            <h3 className="flex items-center gap-2 text-[15px] font-medium">
              <MapPin className="h-4 w-4 text-gold-600" aria-hidden="true" />
              {t('orders.shippingTo')}
            </h3>
            <p className="mt-3 text-sm leading-7 text-ink-600">{[addr.details, addr.city].filter(Boolean).join('، ') || '—'}</p>
            {addr.postalCode && <p className="num text-sm text-ink-400">{addr.postalCode}</p>}
            {addr.phone && <p className="num mt-1 text-sm text-ink-500" dir="ltr">{addr.phone}</p>}
          </section>
          <section className="rounded-[24px] border border-line bg-white p-6">
            <h3 className="flex items-center gap-2 text-[15px] font-medium">
              <Banknote className="h-4 w-4 text-gold-600" aria-hidden="true" />
              {t('orders.payment')}
            </h3>
            <p className="mt-3 text-sm text-ink-600">{order.paymentMethodType === 'card' ? t('orders.paymentCard') : t('orders.paymentCash')}</p>
            <p className={`mt-1 inline-flex items-center gap-1.5 text-xs ${order.isPaid ? 'text-pistachio-600' : 'text-ink-400'}`}>
              {order.isPaid ? <PackageCheck className="h-3.5 w-3.5" aria-hidden="true" /> : null}
              {order.isPaid ? t('orders.status.paid') : t('orders.payOnDelivery')}
            </p>
          </section>
          <a
            href={whatsappLink(t('orders.whatsappMessage', { id: shortOrderId(order._id) }))}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-4 rounded-[24px] bg-ink p-6 text-cream-50 transition-transform hover:-translate-y-0.5"
          >
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-pistachio-500/20 text-pistachio-100">
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
            </span>
            <span>
              <span className="block text-[15px] font-medium">{t('orders.help')}</span>
              <span className="block text-xs text-cream-50/60">{t('orders.whatsapp')}</span>
            </span>
          </a>
        </div>
      </div>
    </div>
  );
}
