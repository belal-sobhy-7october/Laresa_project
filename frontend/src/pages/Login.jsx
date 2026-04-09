import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import usePageTitle from '../hooks/usePageTitle';

export default function Login() {
  const { t } = useLanguage();
  usePageTitle(t('auth.login'));

  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const { fetchCart } = useCart();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const from = location.state?.from?.pathname || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      await fetchCart();
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || t('common.loginError'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="p-8 rounded-2xl bg-white border border-laresa-sand shadow-soft">
        <h1 className="font-display text-2xl font-semibold text-laresa-cocoa mb-2">{t('auth.login')}</h1>
        <p className="text-laresa-cocoa/70 text-sm mb-6">{t('auth.loginDesc')}</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-sm font-medium text-laresa-cocoa mb-1">{t('auth.email')}</label>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              className="w-full rounded-xl border border-laresa-sand px-3 py-2.5 focus:ring-2 focus:ring-laresa-warm/50 focus:border-laresa-warm transition-shadow"
              placeholder="example@email.com"
            />
          </div>
          <div>
            <label htmlFor="login-password" className="block text-sm font-medium text-laresa-cocoa mb-1">{t('auth.password')}</label>
            <input
              id="login-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              className="w-full rounded-xl border border-laresa-sand px-3 py-2.5 focus:ring-2 focus:ring-laresa-warm/50 focus:border-laresa-warm transition-shadow"
            />
          </div>
          {error && <p className="text-red-600 text-sm" role="alert">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-laresa-brown text-white font-medium hover:bg-laresa-cocoa hover:shadow-glow disabled:opacity-50 transition-all duration-200 focus-visible:ring-2 focus-visible:ring-laresa-brown focus-visible:ring-offset-2"
          >
            {loading ? t('auth.submittingLogin') : t('auth.submitLogin')}
          </button>
        </form>
        <p className="mt-4 text-center text-sm text-laresa-cocoa/70">
          <Link to="/forgot-password" className="text-laresa-brown hover:underline">{t('auth.forgotPassword')}</Link>
        </p>
        <p className="mt-2 text-center text-sm text-laresa-cocoa/70">
          {t('auth.noAccount')} <Link to="/signup" className="text-laresa-brown font-medium hover:underline">{t('auth.signupLink')}</Link>
        </p>
      </div>
    </div>
  );
}
