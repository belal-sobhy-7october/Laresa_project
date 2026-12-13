import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Trash2, ArrowRight, ShieldCheck } from 'lucide-react';
import Sheet from '../ui/Sheet';
import Img from '../ui/Img';
import QtyStepper from '../ui/QtyStepper';
import EmptyState from '../ui/EmptyState';
import { useLanguage } from '../../context/LanguageContext';
import { useCart } from '../../context/CartContext';
import { useUI } from '../../context/UIContext';
import { useToast } from '../../context/ToastContext';
import { formatMoney } from '../../lib/format';
import { apiMessage } from '../../lib/errors';

export function CartLine({ item, compact = false }) {
  const { t, locale } = useLanguage();
  const { updateQuantity, removeItem } = useCart();
  const toast = useToast();

  const change = async (qty) => {
    try {
      await updateQuantity(item, qty);
    } catch (err) {
      toast.show(apiMessage(err, t), 'error');
    }
  };
  const remove = async () => {
    try {
      await removeItem(item);
      toast.show(t('cart.removed'), 'info', { duration: 2000 });
    } catch (err) {
      toast.show(apiMessage(err, t), 'error');
    }
  };

  return (
    <div className="flex gap-4 py-5">
      <Link to={`/products/${item.productId}`} className="shrink-0">
        <Img src={item.image} alt="" className={`${compact ? 'h-20 w-20' : 'h-24 w-24 md:h-28 md:w-28'} rounded-2xl`} />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <Link to={`/products/${item.productId}`} className="line-clamp-2 text-[15px] leading-6 text-ink hover:text-gold-700">
            {item.title || t('cart.unavailable')}
          </Link>
          <button
            type="button"
            onClick={remove}
            className="-me-2 -mt-1 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-ink-300 transition hover:bg-berry-50 hover:text-berry-500"
            aria-label={`${t('cart.remove')}: ${item.title}`}
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <p className="num mt-0.5 text-xs text-ink-400">
          {formatMoney(item.price, locale)} {t('cart.each')}
        </p>
        <div className="mt-auto flex items-end justify-between gap-3 pt-3">
          <QtyStepper size="sm" value={item.quantity} max={item.maxQty} onChange={change} />
          <span className="num font-display text-[15px] font-medium">{formatMoney(item.price * item.quantity, locale)}</span>
        </div>
      </div>
    </div>
  );
}

export default function CartDrawer() {
  const { t, locale } = useLanguage();
  const { overlay, close } = useUI();
  const { items, count, subtotal, discount, total, isGuest } = useCart();
  const navigate = useNavigate();
  const open = overlay === 'cart';

  const footer = items.length ? (
    <div className="space-y-4">
      <dl className="space-y-2 text-sm">
        <div className="flex justify-between text-ink-500">
          <dt>{t('cart.subtotal')}</dt>
          <dd className="num">{formatMoney(subtotal, locale)}</dd>
        </div>
        {discount > 0 && (
          <div className="flex justify-between text-pistachio-600">
            <dt>{t('cart.discount')}</dt>
            <dd className="num">−{formatMoney(discount, locale)}</dd>
          </div>
        )}
        <div className="flex items-baseline justify-between pt-1 text-base">
          <dt className="font-medium">{t('cart.total')}</dt>
          <dd className="num font-display text-xl font-medium">{formatMoney(total, locale)}</dd>
        </div>
      </dl>
      <button
        type="button"
        onClick={() => {
          close();
          navigate('/checkout');
        }}
        className="btn btn-lg btn-primary w-full"
      >
        {t('cart.checkout')}
        <ArrowRight className="flip-rtl h-4 w-4" aria-hidden="true" />
      </button>
      <div className="flex items-center justify-between text-sm">
        <Link to="/cart" onClick={close} className="link-underline">
          {t('cart.viewCart')}
        </Link>
        <span className="inline-flex items-center gap-1.5 text-xs text-ink-400">
          <ShieldCheck className="h-4 w-4 text-pistachio-500" aria-hidden="true" />
          {t('cart.secure')}
        </span>
      </div>
      {isGuest && <p className="rounded-2xl bg-cream-200 px-4 py-3 text-xs leading-5 text-ink-500">{t('cart.guestNote')}</p>}
    </div>
  ) : null;

  return (
    <Sheet open={open} onClose={close} side="end" title={`${t('cart.drawerTitle')}${count ? ` · ${count}` : ''}`} footer={footer}>
      {items.length ? (
        <div className="divide-y divide-line-soft px-5 sm:px-6">
          {items.map((item) => (
            <CartLine key={item.key} item={item} compact />
          ))}
        </div>
      ) : (
        <EmptyState icon={ShoppingBag} title={t('cart.emptyTitle')} body={t('cart.emptyBody')}>
          <Link to="/products" onClick={close} className="btn btn-md btn-primary">
            {t('cart.startShopping')}
          </Link>
        </EmptyState>
      )}
    </Sheet>
  );
}
