import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, MailCheck } from 'lucide-react';
import AuthShell from './AuthShell';
import Field, { FormAlert } from '../../../components/ui/Field';
import Spinner from '../../../components/ui/Spinner';
import { useLanguage } from '../../../context/LanguageContext';
import usePageTitle from '../../../hooks/usePageTitle';
import { endpoints } from '../../../api/axios';
import { apiMessage } from '../../../lib/errors';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function StepDots({ step }) {
  const { t } = useLanguage();
  return (
    <div className="mb-6 flex items-center gap-3">
      <div className="flex gap-1.5" aria-hidden="true">
        {[1, 2, 3].map((i) => (
          <span key={i} className={`h-1.5 rounded-full transition-all duration-500 ${i === step ? 'w-8 bg-ink' : i < step ? 'w-4 bg-gold-500' : 'w-4 bg-ink/15'}`} />
        ))}
      </div>
      <span className="num text-xs text-ink-400">{t('auth.step', { n: step })}</span>
    </div>
  );
}

export default function ForgotPassword() {
  const { t } = useLanguage();
  usePageTitle(t('auth.forgotTitle'));
  const navigate = useNavigate();
  const location = useLocation();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState(location.state?.email || '');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const run = async (fn) => {
    setBusy(true);
    setError('');
    try {
      await fn();
    } catch (err) {
      setError(apiMessage(err, t));
    } finally {
      setBusy(false);
    }
  };

  const sendCode = (e) => {
    e?.preventDefault();
    if (!EMAIL_RE.test(email.trim())) {
      setErrors({ email: t('validation.email') });
      return;
    }
    setErrors({});
    run(async () => {
      await endpoints.auth.forgotPassword({ email: email.trim() });
      setStep(2);
    });
  };

  const verify = (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(code.trim())) {
      setErrors({ code: t('auth.codeHint') });
      return;
    }
    setErrors({});
    run(async () => {
      await endpoints.auth.verifyResetCode({ resetCode: code.trim() });
      setStep(3);
    });
  };

  const reset = (e) => {
    e.preventDefault();
    const next = {};
    if (password.length < 6) next.password = t('validation.passwordMin');
    if (confirm !== password) next.confirm = t('validation.mismatch');
    setErrors(next);
    if (Object.keys(next).length) return;
    run(async () => {
      await endpoints.auth.resetPassword({ email: email.trim(), newPassword: password });
      navigate('/login', { replace: true, state: { email: email.trim(), reset: true } });
    });
  };

  const titles = {
    1: [t('auth.forgotTitle'), t('auth.forgotBody')],
    2: [t('auth.checkEmail'), t('auth.codeSent', { email: email.trim() })],
    3: [t('auth.newPassword'), t('auth.newPasswordBody')],
  };

  return (
    <AuthShell
      title={titles[step][0]}
      body={titles[step][1]}
      footer={
        <Link to="/login" state={{ email }} className="font-medium text-ink underline underline-offset-4 hover:text-gold-700">
          {t('auth.backToLogin')}
        </Link>
      }
    >
      <StepDots step={step} />
      {error && <div className="mb-5"><FormAlert>{error}</FormAlert></div>}

      {step === 1 && (
        <form onSubmit={sendCode} noValidate className="space-y-5">
          <Field label={t('auth.email')} type="email" autoComplete="email" inputMode="email" dir="ltr" inputClassName="text-start" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} autoFocus />
          <button type="submit" disabled={busy} className="btn btn-lg btn-primary w-full">
            {busy ? <Spinner className="h-5 w-5" /> : (
              <>
                {t('auth.sendCode')}
                <ArrowRight className="flip-rtl h-5 w-5" aria-hidden="true" />
              </>
            )}
          </button>
        </form>
      )}

      {step === 2 && (
        <form onSubmit={verify} noValidate className="space-y-5">
          <div className="flex items-center gap-3 rounded-2xl bg-cream-200/70 px-4 py-3 text-sm text-ink-600">
            <MailCheck className="h-5 w-5 shrink-0 text-gold-600" aria-hidden="true" />
            <span className="num break-all" dir="ltr">{email.trim()}</span>
          </div>
          <Field
            label={t('auth.code')}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
            error={errors.code}
            inputMode="numeric"
            autoComplete="one-time-code"
            dir="ltr"
            inputClassName="num text-center text-2xl tracking-[0.6em]"
            placeholder="••••••"
            autoFocus
          />
          <button type="submit" disabled={busy} className="btn btn-lg btn-primary w-full">
            {busy ? <Spinner className="h-5 w-5" /> : t('auth.verifyCode')}
          </button>
          <button type="button" onClick={() => sendCode()} disabled={busy} className="w-full text-sm text-ink-500 underline-offset-4 hover:text-ink hover:underline">
            {t('auth.resend')}
          </button>
        </form>
      )}

      {step === 3 && (
        <form onSubmit={reset} noValidate className="space-y-5">
          <Field label={t('auth.newPassword')} type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} error={errors.password} hint={t('auth.passwordHint')} autoFocus />
          <Field label={t('auth.confirmPassword')} type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} error={errors.confirm} />
          <button type="submit" disabled={busy} className="btn btn-lg btn-primary w-full">
            {busy ? <Spinner className="h-5 w-5" /> : t('auth.resetCta')}
          </button>
        </form>
      )}
    </AuthShell>
  );
}
