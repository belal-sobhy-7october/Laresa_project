import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import AuthShell from './AuthShell';
import { redirectTarget } from './Login';
import Field, { FormAlert } from '../../../components/ui/Field';
import Spinner from '../../../components/ui/Spinner';
import { useLanguage } from '../../../context/LanguageContext';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import usePageTitle from '../../../hooks/usePageTitle';
import { apiMessage, fieldErrors } from '../../../lib/errors';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Signup() {
  const { t } = useLanguage();
  usePageTitle(t('nav.signUp'));
  const { signup, isLoggedIn } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ name: '', email: '', password: '', passwordConfirm: '' });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const target = redirectTarget(location);

  if (isLoggedIn && !busy) return <Navigate to={target} replace />;

  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    if (errors[key]) setErrors((x) => ({ ...x, [key]: undefined }));
  };

  const submit = async (e) => {
    e.preventDefault();
    const next = {};
    if (form.name.trim().length < 3) next.name = t('validation.nameMin');
    if (!EMAIL_RE.test(form.email.trim())) next.email = t('validation.email');
    if (form.password.length < 6) next.password = t('validation.passwordMin');
    if (form.passwordConfirm !== form.password) next.passwordConfirm = t('validation.mismatch');
    setErrors(next);
    if (Object.keys(next).length) return;
    setBusy(true);
    setError('');
    try {
      await signup(form.name.trim(), form.email.trim(), form.password, form.passwordConfirm);
      toast.show(t('auth.welcomeNew'));
      navigate(target, { replace: true });
    } catch (err) {
      const fe = fieldErrors(err, t);
      if (Object.keys(fe).length) setErrors(fe);
      else setError(apiMessage(err, t));
      setBusy(false);
    }
  };

  const strong = form.password.length >= 6;

  return (
    <AuthShell
      eyebrow={t('brand.name')}
      title={t('auth.signupTitle')}
      body={t('auth.signupBody')}
      footer={
        <>
          {t('auth.haveAccount')}{' '}
          <Link to="/login" state={location.state} className="font-medium text-ink underline underline-offset-4 hover:text-gold-700">
            {t('auth.loginLink')}
          </Link>
        </>
      }
    >
      <form onSubmit={submit} noValidate className="space-y-5">
        {error && <FormAlert>{error}</FormAlert>}
        <Field label={t('auth.name')} autoComplete="name" value={form.name} onChange={set('name')} error={errors.name} autoFocus />
        <Field label={t('auth.email')} type="email" autoComplete="email" inputMode="email" dir="ltr" inputClassName="text-start" value={form.email} onChange={set('email')} error={errors.email} />
        <Field
          label={t('auth.password')}
          type="password"
          autoComplete="new-password"
          value={form.password}
          onChange={set('password')}
          error={errors.password}
          hint={
            <span className={`inline-flex items-center gap-1.5 ${strong ? 'text-pistachio-600' : ''}`}>
              {strong && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
              {t('auth.passwordHint')}
            </span>
          }
        />
        <Field label={t('auth.confirmPassword')} type="password" autoComplete="new-password" value={form.passwordConfirm} onChange={set('passwordConfirm')} error={errors.passwordConfirm} />
        <button type="submit" disabled={busy} className="btn btn-lg btn-primary w-full">
          {busy ? <Spinner className="h-5 w-5" /> : (
            <>
              {t('auth.signupCta')}
              <ArrowRight className="flip-rtl h-5 w-5" aria-hidden="true" />
            </>
          )}
        </button>
      </form>
    </AuthShell>
  );
}
