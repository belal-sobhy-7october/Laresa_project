import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { useLanguage } from '../context/LanguageContext';
import usePageTitle from '../hooks/usePageTitle';
import LoadingSpinner from '../components/LoadingSpinner';
import SafeImage from '../components/SafeImage';

const btnIcon = 'p-2 rounded-xl border border-laresa-sand hover:bg-laresa-sand/30 transition-all duration-200 focus-visible:ring-2 focus-visible:ring-laresa-brown focus-visible:ring-offset-2 disabled:opacity-40';

export default function Cart() {
  const { t } = useLanguage();
  usePageTitle(t('cart.title'));

  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();
  const { cart, loading, updateQuantity, removeItem, applyCoupon, cartTotal } = useCart();
  const toast = useToast();
  const [couponInput, setCouponInput] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponError, setCouponError] = useState('');
  const [busyItems, setBusyItems] = useState(new Set());

  const setItemBusy = (id, value) => {
    setBusyItems((prev) => {
      const next = new Set(prev);
      if (value) next.add(id);
      else next.delete(id);
      return next;
    });
  };

  const handleUpdateQuantity = async (item, delta) => {
    const nextQty = (item.quantity || 1) + delta;
    if (nextQty < 1) return;
    setItemBusy(item._id, true);
    try {
      await updateQuantity(item._id, nextQty);
    } catch (err) {
      toast.show(err.response?.data?.message || t('common.error'), 'error');
    } finally {
      setItemBusy(item._id, false);
    }
  };

  const handleRemove = async (itemId) => {
    setItemBusy(itemId, true);
    try {
      await removeItem(itemId);
      toast.show(t('cart.remove'));
    } catch (err) {
      toast.show(err.response?.data?.message || t('common.error'), 'error');
    } finally {
      setItemBusy(itemId, false);
    }
  };

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setCouponLoading(true);
    setCouponError('');
    try {
      await applyCoupon(couponInput.trim());
      toast.show(t('common.couponApplied'));
    } catch (err) {
      const msg = err.response?.data?.message || t('common.couponInvalid');
      setCouponError(msg);
      toast.show(msg, 'error');
    } finally {
      setCouponLoading(false);
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12 text-center">
        <p className="text-laresa-cocoa mb-4">{t('cart.loginRequired')}</p>
        <Link to="/login" className="text-laresa-brown font-medium hover:underline rounded-lg">{t('cart.login')}</Link>
      </div>
    );
  }

  if (loading && !cart) return <LoadingSpinner className="min-h-[40vh]" />;
  if (!cart || !cart.cartItems?.length) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-16 text-center">
        <p className="text-laresa-cocoa text-lg mb-4">{t('cart.empty')}</p>
        <Link
          to="/products"
          className="inline-block px-6 py-3 rounded-full bg-laresa-brown text-white font-medium hover:bg-laresa-cocoa hover:shadow-glow transition-all"
        >
          {t('cart.browseProducts')}
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="font-display text-3xl font-semibold text-laresa-cocoa mb-8">{t('cart.title')}</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {cart.cartItems.map((item) => {
            const itemId = item._id || item.id;
            const busy = busyItems.has(itemId);
            return (
              <div
                key={itemId}
                className={`flex gap-4 p-4 rounded-2xl bg-white border border-laresa-sand shadow-card transition-opacity ${busy ? 'opacity-60' : ''}`}
              >
                <div className="w-24 h-24 rounded-xl overflow-hidden bg-laresa-sand/30 flex-shrink-0">
                  <SafeImage src={item.product?.imageCover} alt={item.product?.title || ''} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <Link to={`/products/${item.product?._id}`} className="font-medium text-laresa-cocoa hover:text-laresa-brown hover:underline line-clamp-2 transition-colors">
                    {item.product?.title || t('products.title')}
                  </Link>
                  <p className="text-laresa-brown font-semibold mt-1">{item.price} {t('products.egp')}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <button
                      type="button"
                      onClick={() => handleUpdateQuantity(item, -1)}
                      disabled={busy || (item.quantity || 1) <= 1}
                      className={btnIcon}
                      aria-label={t('cart.decrease')}
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-8 text-center text-sm" aria-live="polite">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => handleUpdateQuantity(item, 1)}
                      disabled={busy}
                      className={btnIcon}
                      aria-label={t('cart.increase')}
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemove(itemId)}
                      disabled={busy}
                      className="mr-auto p-2 rounded-xl text-red-600 hover:bg-red-50 transition-colors disabled:opacity-40"
                      aria-label={t('cart.remove')}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <div>
          <div className="p-6 rounded-2xl bg-white border border-laresa-sand shadow-card sticky top-24">
            <form onSubmit={handleApplyCoupon} className="flex gap-2 mb-4">
              <input
                type="text"
                value={couponInput}
                onChange={(e) => { setCouponInput(e.target.value); setCouponError(''); }}
                placeholder={t('cart.coupon')}
                className="flex-1 min-w-0 rounded-xl border border-laresa-sand px-3 py-2.5 text-sm focus:ring-2 focus:ring-laresa-warm/50 focus:border-laresa-warm transition-shadow"
                aria-label={t('cart.coupon')}
              />
              <button
                type="submit"
                disabled={couponLoading || !couponInput.trim()}
                className="px-4 py-2.5 rounded-xl bg-laresa-warm text-white text-sm hover:bg-laresa-brown hover:shadow-glow disabled:opacity-50 transition-all"
              >
                {t('cart.apply')}
              </button>
            </form>
            {couponError && <p className="text-red-600 text-sm mb-2">{couponError}</p>}
            {cart.totalPriceAfterDiscount && (
              <p className="text-green-600 text-sm mb-2">{t('common.couponApplied')}</p>
            )}
            <div className="border-t border-laresa-sand pt-4">
              <div className="flex justify-between text-laresa-cocoa mb-2">
                <span>{t('cart.total')}</span>
                <span className="font-semibold text-laresa-brown">{cartTotal} {t('products.egp')}</span>
              </div>
              <button
                type="button"
                onClick={() => navigate('/checkout')}
                className="w-full mt-4 py-3 rounded-xl bg-laresa-brown text-white font-medium hover:bg-laresa-cocoa hover:shadow-glow transition-all"
              >
                {t('cart.checkout')}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
