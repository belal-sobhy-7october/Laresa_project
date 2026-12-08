import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { endpoints } from '../api/axios';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { useLanguage } from '../context/LanguageContext';
import usePageTitle from '../hooks/usePageTitle';
import ProtectedRoute from '../components/ProtectedRoute';
import LoadingSpinner from '../components/LoadingSpinner';

const PHONE_REGEX = /^[\d\s\-+]{8,20}$/;

function CheckoutContent() {
  const { t } = useLanguage();
  usePageTitle(t('checkout.title'));

  const navigate = useNavigate();
  const { cart, cartTotal, clearCart, loading: cartLoading } = useCart();
  const toast = useToast();
  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [customAddress, setCustomAddress] = useState({ details: '', phone: '', city: '', postalCode: '' });
  const [useCustom, setUseCustom] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    endpoints.addresses.list().then((res) => {
      const list = res.data.data || [];
      setAddresses(Array.isArray(list) ? list : []);
      if (list.length && !useCustom) setSelectedAddress(list[0]._id);
    }).catch(() => setAddresses([]));
  }, [useCustom]);

  useEffect(() => {
    if (cartLoading) return;
    if (!cart?.cartItems?.length) {
      navigate('/cart', { replace: true });
    }
  }, [cart, cartLoading, navigate]);

  const validate = () => {
    const err = {};
    if (useCustom) {
      if (!customAddress.details?.trim()) err.details = t('validation.addressRequired');
      if (!customAddress.phone?.trim()) err.phone = t('validation.phoneRequired');
      else if (!PHONE_REGEX.test(customAddress.phone.trim())) err.phone = t('validation.phoneInvalid');
    } else {
      if (!selectedAddress && addresses.length > 0) err.address = t('checkout.selectAddress');
      if (addresses.length === 0) err.address = t('checkout.addAddress');
    }
    setFieldErrors(err);
    return Object.keys(err).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});
    if (!validate()) return;

    const shippingAddress = useCustom
      ? { ...customAddress, details: customAddress.details.trim(), phone: customAddress.phone.trim() }
      : addresses.find((a) => String(a._id) === String(selectedAddress));
    if (!shippingAddress?.details || !shippingAddress?.phone) {
      setError(t('validation.shippingRequired'));
      return;
    }
    setSubmitting(true);
    try {
      await endpoints.orders.create(cart._id, { shippingAddress });
      await clearCart();
      toast.show(t('common.orderSuccess'));
      navigate('/orders', { state: { message: t('orders.orderSuccess') } });
    } catch (err) {
      const msg = err.response?.data?.message || t('common.orderError');
      setError(msg);
      toast.show(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (cartLoading) return <LoadingSpinner className="min-h-[60vh]" />;
  if (!cart?.cartItems?.length) return null;

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 md:py-10">
      <h1 className="font-display text-2xl md:text-3xl font-semibold text-laresa-cocoa mb-6">{t('checkout.title')}</h1>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <h2 className="font-medium text-laresa-cocoa mb-3">{t('checkout.shippingAddress')}</h2>
          <label className="flex items-center gap-2 mb-3 cursor-pointer">
            <input type="checkbox" checked={useCustom} onChange={(e) => setUseCustom(e.target.checked)} className="rounded border-laresa-sand" />
            <span>{t('checkout.newAddress')}</span>
          </label>
          {useCustom ? (
            <div className="space-y-3 p-4 rounded-2xl bg-white border border-laresa-sand shadow-card">
              <div>
                <input
                  required
                  value={customAddress.details}
                  onChange={(e) => { setCustomAddress((a) => ({ ...a, details: e.target.value })); setFieldErrors((prev) => ({ ...prev, details: '' })); }}
                  placeholder={t('checkout.addressPlaceholder')}
                  className={`w-full rounded-xl border px-3 py-2.5 transition-shadow ${fieldErrors.details ? 'border-red-500' : 'border-laresa-sand'} focus:ring-2 focus:ring-laresa-warm/50`}
                />
                {fieldErrors.details && <p className="text-red-600 text-sm mt-1">{fieldErrors.details}</p>}
              </div>
              <div>
                <input
                  required
                  type="tel"
                  value={customAddress.phone}
                  onChange={(e) => { setCustomAddress((a) => ({ ...a, phone: e.target.value })); setFieldErrors((prev) => ({ ...prev, phone: '' })); }}
                  placeholder={t('checkout.phonePlaceholder')}
                  className={`w-full rounded-xl border px-3 py-2.5 transition-shadow ${fieldErrors.phone ? 'border-red-500' : 'border-laresa-sand'} focus:ring-2 focus:ring-laresa-warm/50`}
                />
                {fieldErrors.phone && <p className="text-red-600 text-sm mt-1">{fieldErrors.phone}</p>}
              </div>
              <input
                value={customAddress.city}
                onChange={(e) => setCustomAddress((a) => ({ ...a, city: e.target.value }))}
                placeholder={t('checkout.cityPlaceholder')}
                className="w-full rounded-xl border border-laresa-sand px-3 py-2.5 focus:ring-2 focus:ring-laresa-warm/50"
              />
              <input
                value={customAddress.postalCode}
                onChange={(e) => setCustomAddress((a) => ({ ...a, postalCode: e.target.value }))}
                placeholder={t('checkout.postalPlaceholder')}
                className="w-full rounded-xl border border-laresa-sand px-3 py-2.5 focus:ring-2 focus:ring-laresa-warm/50"
              />
            </div>
          ) : (
            <div className="space-y-2">
              {addresses.length === 0 ? (
                <p className="text-laresa-cocoa/70">{t('checkout.noAddresses')}</p>
              ) : (
                addresses.map((a) => (
                  <label key={a._id} className="flex items-start gap-2 p-3 rounded-xl border border-laresa-sand cursor-pointer hover:bg-laresa-sand/20 transition-colors">
                    <input
                      type="radio"
                      name="address"
                      checked={selectedAddress === a._id}
                      onChange={() => { setSelectedAddress(a._id); setFieldErrors((prev) => ({ ...prev, address: '' })); }}
                    />
                    <span className="text-sm text-laresa-cocoa">{a.details} — {a.phone}</span>
                  </label>
                ))
              )}
              {fieldErrors.address && <p className="text-red-600 text-sm">{fieldErrors.address}</p>}
            </div>
          )}
        </div>
        <div className="p-4 rounded-2xl bg-laresa-sand/20">
          <p className="text-laresa-cocoa">{t('cart.total')}: <strong className="text-laresa-brown">{cartTotal} {t('products.egp')}</strong></p>
          <p className="text-sm text-laresa-cocoa/70 mt-1">{t('checkout.payOnDelivery')}</p>
        </div>
        {error && <p className="text-red-600 text-sm" role="alert">{error}</p>}
        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3 rounded-xl bg-laresa-brown text-white font-medium hover:bg-laresa-cocoa hover:shadow-glow disabled:opacity-50 transition-all duration-200 focus-visible:ring-2 focus-visible:ring-laresa-brown focus-visible:ring-offset-2"
        >
          {submitting ? t('checkout.submitting') : t('checkout.confirmOrder')}
        </button>
      </form>
    </div>
  );
}

export default function Checkout() {
  return (
    <ProtectedRoute>
      <CheckoutContent />
    </ProtectedRoute>
  );
}
