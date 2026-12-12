import { useState } from 'react';
import { AccountHeading } from './AccountLayout';
import Field, { FormAlert } from '../../../components/ui/Field';
import Spinner from '../../../components/ui/Spinner';
import { useLanguage } from '../../../context/LanguageContext';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import usePageTitle from '../../../hooks/usePageTitle';
import { endpoints } from '../../../api/axios';
import { apiMessage, fieldErrors } from '../../../lib/errors';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Profile() {
  const { t } = useLanguage();
  usePageTitle(t('profile.title'));
  const { user, updateUser } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({ name: user?.name || '', email: user?.email || '', phone: user?.phone || '' });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const dirty = form.name !== (user?.name || '') || form.email !== (user?.email || '') || form.phone !== (user?.phone || '');

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }));
  };

  const submit = async (e) => {
    e.preventDefault();
    const next = {};
    if (form.name.trim().length < 3) next.name = t('validation.nameMin');
    if (!EMAIL_RE.test(form.email.trim())) next.email = t('validation.email');
    const phone = form.phone.replace(/[\s-]/g, '');
    if (phone && !/^\+?\d{10,15}$/.test(phone)) next.phone = t('validation.phone');
    setErrors(next);
    if (Object.keys(next).length) return;
    setBusy(true);
    setError('');
    try {
      const payload = { name: form.name.trim(), email: form.email.trim() };
      if (phone) payload.phone = phone;
      const { data } = await endpoints.users.updateMe(payload);
      updateUser({ ...user, ...data.data });
      setForm({ name: data.data.name || '', email: data.data.email || '', phone: data.data.phone || '' });
      toast.show(t('profile.saved'));
    } catch (err) {
      const fe = fieldErrors(err, t);
      if (Object.keys(fe).length) setErrors(fe);
      else setError(apiMessage(err, t));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <AccountHeading title={t('profile.title')} body={t('profile.subtitle')} />
      <form onSubmit={submit} noValidate className="max-w-xl space-y-5 rounded-[28px] border border-line bg-white p-6 md:p-8">
        {error && <FormAlert>{error}</FormAlert>}
        <Field label={t('profile.name')} value={form.name} onChange={set('name')} error={errors.name} autoComplete="name" />
        <Field label={t('profile.email')} type="email" value={form.email} onChange={set('email')} error={errors.email} autoComplete="email" dir="ltr" inputClassName="text-start" />
        <Field
          label={`${t('profile.phone')} (${t('common.optional')})`}
          type="tel"
          inputMode="tel"
          value={form.phone}
          onChange={set('phone')}
          error={errors.phone}
          hint={t('profile.phoneHint')}
          autoComplete="tel"
          dir="ltr"
          inputClassName="num text-start"
          placeholder="01xxxxxxxxx"
        />
        <div className="flex items-center gap-3 pt-2">
          <button type="submit" disabled={busy || !dirty} className="btn btn-md btn-primary min-w-[9rem] disabled:opacity-40">
            {busy ? <Spinner className="h-4 w-4" /> : t('common.save')}
          </button>
          {dirty && !busy && (
            <button type="button" onClick={() => setForm({ name: user?.name || '', email: user?.email || '', phone: user?.phone || '' })} className="btn btn-md btn-ghost">
              {t('common.cancel')}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
