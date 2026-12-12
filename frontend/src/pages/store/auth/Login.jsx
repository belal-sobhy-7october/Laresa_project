import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import AuthShell from './AuthShell';
import Field, { FormAlert } from '../../../components/ui/Field';
import Spinner from '../../../components/ui/Spinner';
import { useLanguage } from '../../../context/LanguageContext';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import usePageTitle from '../../../hooks/usePageTitle';
import { apiMessage } from '../../../lib/errors';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function redirectTarget(location, fallback = '/') {
  const from = location.state?.from;
  if (!from) return fallback;
  const path = typeof from === 'string' ? from : `${from.pathname || '/'}${from.search || ''}`;
  return ['/login', '/signup', '/forgot-password'].includes(path.split('?')[0]) ? fallback : path;
}

export default function Login() {
  const { t } = useLanguage();
  usePageTitle(t('nav.signIn'));
  const { login, isLoggedIn } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState(location.state?.email || '');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const target = redirectTarget(location);

  if (isLoggedIn && !busy) return <Navigate to={target} replace />;

  const submit = async (e) => {
    e.preventDefault();
    const next = {};
    if (!EMAIL_RE.test(email.trim())) next.email = t('validation.email');
    if (!password) next.password = t('validation.required');
    setErrors(next);
    if (Object.keys(next).length) return;
    setBusy(true);
    setError('');
    try {
      const data = await login(email.trim(), password);
      const first = (data?.data?.name || '').trim().split(/\s+/)[0];
      toast.show(t('auth.welcome', { name: first }));
      navigate(target, { replace: true });
    } catch (err) {
      setError(apiMessage(err, t, 'errors.badLogin'));
      setBusy(false);
    }
  };

  return (
    <AuthShell
      eyebrow={t('brand.name')}
      title={t('auth.loginTitle')}
      body={t('auth.loginBody')}
      footer={
        <>
          {t('auth.noAccount')}{' '}
          <Link to="/signup" state={location.state} className="font-medium text-ink underline underline-offset-4 hover:text-gold-700">
            {t('auth.createAccount')}
          </Link>
        </>
      }
    >
      <form onSubmit={submit} noValidate className="space-y-5">
        {location.state?.reset && <FormAlert tone="success">{t('auth.resetDone')}</FormAlert>}
        {error && <FormAlert>{error}</FormAlert>}
        <Field
          label={t('auth.email')}
          type="email"
          autoComplete="email"
          inputMode="email"
          dir="ltr"
          inputClassName="text-start"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setErrors((x) => ({ ...x, email: undefined }));
          }}
          error={errors.email}
          autoFocus
        />
        <div>
          <Field
            label={t('auth.password')}
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setErrors((x) => ({ ...x, password: undefined }));
            }}
            error={errors.password}
          />
          <div className="mt-2 text-end">
            <Link to="/forgot-password" state={{ email }} className="text-sm text-ink-500 underline-offset-4 hover:text-ink hover:underline">
              {t('auth.forgot')}
            </Link>
          </div>
        </div>
        <button type="submit" disabled={busy} className="btn btn-lg btn-primary w-full">
          {busy ? <Spinner className="h-5 w-5" /> : (
            <>
              {t('auth.loginCta')}
              <ArrowRight className="flip-rtl h-5 w-5" aria-hidden="true" />
            </>
          )}
        </button>
      </form>
    </AuthShell>
  );
}
