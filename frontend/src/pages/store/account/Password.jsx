import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { AccountHeading } from './AccountLayout';
import Field, { FormAlert } from '../../../components/ui/Field';
import Spinner from '../../../components/ui/Spinner';
import { useLanguage } from '../../../context/LanguageContext';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import usePageTitle from '../../../hooks/usePageTitle';
import { endpoints } from '../../../api/axios';
import { apiMessage } from '../../../lib/errors';

const EMPTY = { currentPassword: '', password: '', passwordConfirm: '' };

export default function Password() {
  const { t } = useLanguage();
  usePageTitle(t('password.title'));
  const { user, updateUser } = useAuth();
  const toast = useToast();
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
    const next = {};
    if (!form.currentPassword) next.currentPassword = t('validation.required');
    if (form.password.length < 6) next.password = t('validation.passwordMin');
    if (form.passwordConfirm !== form.password) next.passwordConfirm = t('validation.mismatch');
    setErrors(next);
    if (Object.keys(next).length) return;
    setBusy(true);
    setError('');
    try {
      const { data } = await endpoints.users.changePassword(form);
      // The old session token is no longer valid after a password change.
      updateUser(data.data ? { ...user, ...data.data } : user, data.token);
      setForm(EMPTY);
      toast.show(t('password.saved'));
    } catch (err) {
      setError(apiMessage(err, t));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <AccountHeading title={t('password.title')} body={t('password.subtitle')} />
      <form onSubmit={submit} noValidate className="max-w-xl space-y-5 rounded-[28px] border border-line bg-white p-6 md:p-8">
        {error && <FormAlert>{error}</FormAlert>}
        <Field label={t('password.current')} type="password" autoComplete="current-password" value={form.currentPassword} onChange={set('currentPassword')} error={errors.currentPassword} />
        <Field label={t('password.next')} type="password" autoComplete="new-password" value={form.password} onChange={set('password')} error={errors.password} hint={t('auth.passwordHint')} />
        <Field label={t('password.confirm')} type="password" autoComplete="new-password" value={form.passwordConfirm} onChange={set('passwordConfirm')} error={errors.passwordConfirm} />
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <button type="submit" disabled={busy} className="btn btn-md btn-primary min-w-[9rem]">
            {busy ? <Spinner className="h-4 w-4" /> : t('common.save')}
          </button>
          <p className="inline-flex items-center gap-2 text-xs text-ink-400">
            <ShieldCheck className="h-4 w-4 text-pistachio-500" aria-hidden="true" />
            {t('password.note')}
          </p>
        </div>
      </form>
    </div>
  );
}
