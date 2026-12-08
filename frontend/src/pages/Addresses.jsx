import { useState, useEffect } from 'react';
import { endpoints } from '../api/axios';
import { useToast } from '../context/ToastContext';
import { useLanguage } from '../context/LanguageContext';
import ProtectedRoute from '../components/ProtectedRoute';
import LoadingSpinner from '../components/LoadingSpinner';

function AddressesContent() {
  const toast = useToast();
  const { t } = useLanguage();
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ alias: '', details: '', phone: '', city: '', postalCode: '' });
  const [saving, setSaving] = useState(false);

  const load = () => {
    endpoints.addresses
      .list()
      .then((res) => {
        const data = res.data.data;
        setAddresses(Array.isArray(data) ? data : []);
      })
      .catch(() => setAddresses([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.details || !form.phone) return;
    setSaving(true);
    try {
      await endpoints.addresses.add(form);
      setForm({ alias: '', details: '', phone: '', city: '', postalCode: '' });
      toast.show(t('common.save'));
      load();
    } catch (err) {
      toast.show(err.response?.data?.message || t('common.error'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleRemove = async (id) => {
    try {
      await endpoints.addresses.remove(id);
      toast.show(t('cart.remove'));
      load();
    } catch (err) {
      toast.show(err.response?.data?.message || t('common.error'), 'error');
    }
  };

  if (loading) return <LoadingSpinner className="min-h-[40vh]" />;

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <h1 className="font-display text-3xl font-semibold text-laresa-cocoa mb-6">{t('profile.addresses')}</h1>
      <form onSubmit={handleAdd} className="p-6 rounded-2xl bg-white border border-laresa-sand shadow-card space-y-3 mb-8">
        <input value={form.details} onChange={(e) => setForm((f) => ({ ...f, details: e.target.value }))} placeholder={t('checkout.addressPlaceholder')} required className="w-full rounded-lg border border-laresa-sand px-3 py-2" />
        <input value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} placeholder={t('checkout.phonePlaceholder')} required className="w-full rounded-lg border border-laresa-sand px-3 py-2" />
        <input value={form.city} onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))} placeholder={t('checkout.cityPlaceholder')} className="w-full rounded-lg border border-laresa-sand px-3 py-2" />
        <button type="submit" disabled={saving} className="px-4 py-2 rounded-xl bg-laresa-brown text-white text-sm hover:bg-laresa-cocoa disabled:opacity-50">
          {saving ? t('common.loading') : t('common.save')}
        </button>
      </form>
      <ul className="space-y-3">
        {addresses.map((a) => (
          <li key={a._id} className="flex justify-between items-start gap-3 p-4 rounded-xl bg-laresa-sand/20">
            <div>
              <p className="font-medium text-laresa-cocoa">{a.details}</p>
              <p className="text-sm text-laresa-cocoa/70">{a.phone} {a.city && `— ${a.city}`}</p>
            </div>
            <button type="button" onClick={() => handleRemove(a._id)} className="text-red-600 text-sm hover:underline shrink-0">
              {t('cart.remove')}
            </button>
          </li>
        ))}
      </ul>
      {addresses.length === 0 && <p className="text-laresa-cocoa/70">{t('profile.noAddresses')}</p>}
    </div>
  );
}

export default function Addresses() {
  return <ProtectedRoute><AddressesContent /></ProtectedRoute>;
}
