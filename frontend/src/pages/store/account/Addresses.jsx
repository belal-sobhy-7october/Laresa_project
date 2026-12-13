import { useEffect, useState } from 'react';
import { MapPin, Plus, Trash2, Phone } from 'lucide-react';
import { AccountHeading } from './AccountLayout';
import Sheet from '../../../components/ui/Sheet';
import Field, { FormAlert } from '../../../components/ui/Field';
import Spinner from '../../../components/ui/Spinner';
import EmptyState from '../../../components/ui/EmptyState';
import { useLanguage } from '../../../context/LanguageContext';
import { useToast } from '../../../context/ToastContext';
import usePageTitle from '../../../hooks/usePageTitle';
import { endpoints } from '../../../api/axios';
import { apiMessage } from '../../../lib/errors';

const PHONE_RE = /^\+?\d{10,15}$/;
const EMPTY = { alias: '', details: '', city: '', phone: '', postalCode: '' };

function AddressForm({ onSaved, onCancel }) {
  const { t } = useLanguage();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }));
  };

  const submit = async (e) => {
    e.preventDefault();
    const phone = form.phone.replace(/[\s-]/g, '');
    const next = {};
    if (form.details.trim().length < 5) next.details = t('validation.required');
    if (!form.city.trim()) next.city = t('validation.required');
    if (!PHONE_RE.test(phone)) next.phone = t('validation.phone');
    setErrors(next);
    if (Object.keys(next).length) return;
    setBusy(true);
    setError('');
    try {
      const { data } = await endpoints.addresses.add({
        alias: form.alias.trim() || t('addresses.defaultAlias'),
        details: form.details.trim(),
        city: form.city.trim(),
        phone,
        postalCode: form.postalCode.trim(),
      });
      onSaved(data.data);
    } catch (err) {
      setError(apiMessage(err, t));
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-4 px-5 py-6 sm:px-6">
      {error && <FormAlert>{error}</FormAlert>}
      <Field label={`${t('checkout.alias')} (${t('common.optional')})`} placeholder={t('checkout.aliasPlaceholder')} value={form.alias} onChange={set('alias')} autoFocus />
      <Field label={t('checkout.details')} placeholder={t('checkout.detailsPlaceholder')} value={form.details} onChange={set('details')} error={errors.details} textarea rows={2} autoComplete="street-address" />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t('checkout.city')} value={form.city} onChange={set('city')} error={errors.city} autoComplete="address-level1" />
        <Field label={t('checkout.phone')} placeholder={t('checkout.phonePlaceholder')} value={form.phone} onChange={set('phone')} error={errors.phone} type="tel" inputMode="tel" dir="ltr" inputClassName="num text-start" autoComplete="tel" />
      </div>
      <Field label={`${t('checkout.postalCode')} (${t('common.optional')})`} value={form.postalCode} onChange={set('postalCode')} inputMode="numeric" dir="ltr" inputClassName="num text-start" />
      <div className="flex gap-3 pt-2">
        <button type="button" onClick={onCancel} className="btn btn-md btn-ghost">{t('common.cancel')}</button>
        <button type="submit" disabled={busy} className="btn btn-md btn-primary flex-1">
          {busy ? <Spinner className="h-4 w-4" /> : t('common.save')}
        </button>
      </div>
    </form>
  );
}

export default function Addresses() {
  const { t } = useLanguage();
  usePageTitle(t('addresses.title'));
  const toast = useToast();
  const [list, setList] = useState(null);
  const [adding, setAdding] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const [removing, setRemoving] = useState(false);

  const load = () =>
    endpoints.addresses
      .list()
      .then((res) => setList(res.data.data || []))
      .catch(() => setList([]));

  useEffect(() => {
    load();
  }, []);

  const remove = async () => {
    if (!confirm) return;
    setRemoving(true);
    try {
      const { data } = await endpoints.addresses.remove(confirm._id);
      setList(data.data || []);
      toast.show(t('addresses.deleted'), 'info');
      setConfirm(null);
    } catch (err) {
      toast.show(apiMessage(err, t), 'error');
    } finally {
      setRemoving(false);
    }
  };

  const addBtn = (
    <button type="button" onClick={() => setAdding(true)} className="btn btn-md btn-primary">
      <Plus className="h-4 w-4" aria-hidden="true" />
      {t('addresses.add')}
    </button>
  );

  return (
    <div>
      <AccountHeading title={t('addresses.title')} body={t('addresses.subtitle')} action={list?.length ? addBtn : null} />
      {list === null ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {[0, 1].map((i) => <div key={i} className="skeleton h-40 rounded-[24px]" />)}
        </div>
      ) : list.length ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {list.map((a) => (
            <article key={a._id} className="flex flex-col rounded-[24px] border border-line bg-white p-6">
              <div className="flex items-start justify-between gap-3">
                <h2 className="flex items-center gap-2 text-[17px] font-medium">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-gold-50 text-gold-600 ring-1 ring-gold-200/60">
                    <MapPin className="h-4 w-4" aria-hidden="true" />
                  </span>
                  {a.alias || t('addresses.defaultAlias')}
                </h2>
                <button
                  type="button"
                  onClick={() => setConfirm(a)}
                  className="-me-2 -mt-1 inline-flex h-9 w-9 items-center justify-center rounded-full text-ink-300 transition hover:bg-berry-50 hover:text-berry-500"
                  aria-label={`${t('common.delete')}: ${a.alias || ''}`}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <p className="mt-4 flex-1 text-[15px] leading-7 text-ink-600">{[a.details, a.city].filter(Boolean).join('، ')}</p>
              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-line-soft pt-4 text-sm text-ink-400">
                {a.phone && (
                  <span className="num inline-flex items-center gap-1.5" dir="ltr">
                    <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                    {a.phone}
                  </span>
                )}
                {a.postalCode && <span className="num">{a.postalCode}</span>}
              </div>
            </article>
          ))}
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="flex min-h-[10rem] flex-col items-center justify-center gap-3 rounded-[24px] border border-dashed border-line-strong text-ink-500 transition-colors hover:border-ink hover:text-ink"
          >
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-cream-200">
              <Plus className="h-5 w-5" aria-hidden="true" />
            </span>
            {t('addresses.add')}
          </button>
        </div>
      ) : (
        <div className="rounded-[28px] border border-line bg-white/60">
          <EmptyState icon={MapPin} title={t('addresses.emptyTitle')} body={t('addresses.emptyBody')}>
            {addBtn}
          </EmptyState>
        </div>
      )}

      <Sheet open={adding} onClose={() => setAdding(false)} side="end" title={t('addresses.add')}>
        {adding && (
          <AddressForm
            onCancel={() => setAdding(false)}
            onSaved={() => {
              setAdding(false);
              toast.show(t('addresses.saved'));
              load();
            }}
          />
        )}
      </Sheet>

      <Sheet open={!!confirm} onClose={() => setConfirm(null)} side="center" size="sm" title={t('addresses.confirmDelete')}>
        <div className="px-6 py-6">
          <p className="text-[15px] leading-7 text-ink-500">{confirm ? [confirm.alias, confirm.details].filter(Boolean).join(' — ') : ''}</p>
          <div className="mt-6 flex gap-3">
            <button type="button" onClick={() => setConfirm(null)} className="btn btn-md btn-outline flex-1">{t('common.cancel')}</button>
            <button type="button" onClick={remove} disabled={removing} className="btn btn-md flex-1 bg-berry-500 text-white hover:bg-berry-600">
              {removing ? <Spinner className="h-4 w-4" /> : t('common.delete')}
            </button>
          </div>
        </div>
      </Sheet>
    </div>
  );
}
