import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Signup() {
  const navigate = useNavigate();
  const { signup } = useAuth();
  const { fetchCart } = useCart();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (password !== passwordConfirm) {
      setError('كلمة المرور غير متطابقة');
      return;
    }
    setLoading(true);
    try {
      await signup(name, email, password, passwordConfirm);
      await fetchCart();
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || 'فشل إنشاء الحساب');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="p-8 rounded-2xl bg-white border border-laresa-sand shadow-soft">
        <h1 className="font-display text-2xl font-semibold text-laresa-cocoa mb-2">إنشاء حساب</h1>
        <p className="text-laresa-cocoa/70 text-sm mb-6">أدخل بياناتك للتسجيل في لاريسا</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-laresa-cocoa mb-1">الاسم</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              minLength={3}
              className="w-full rounded-lg border border-laresa-sand px-3 py-2.5 focus:ring-2 focus:ring-laresa-warm/50 focus:border-laresa-warm"
              placeholder="اسمك الكامل"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-laresa-cocoa mb-1">البريد الإلكتروني</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full rounded-lg border border-laresa-sand px-3 py-2.5 focus:ring-2 focus:ring-laresa-warm/50 focus:border-laresa-warm"
              placeholder="example@email.com"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-laresa-cocoa mb-1">كلمة المرور</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              className="w-full rounded-lg border border-laresa-sand px-3 py-2.5 focus:ring-2 focus:ring-laresa-warm/50 focus:border-laresa-warm"
              placeholder="6 أحرف على الأقل"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-laresa-cocoa mb-1">تأكيد كلمة المرور</label>
            <input
              type="password"
              value={passwordConfirm}
              onChange={(e) => setPasswordConfirm(e.target.value)}
              required
              className="w-full rounded-lg border border-laresa-sand px-3 py-2.5 focus:ring-2 focus:ring-laresa-warm/50 focus:border-laresa-warm"
            />
          </div>
          {error && <p className="text-red-600 text-sm">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-laresa-brown text-white font-medium hover:bg-laresa-cocoa disabled:opacity-50 transition"
          >
            {loading ? 'جاري التسجيل...' : 'تسجيل'}
          </button>
        </form>
        <p className="mt-4 text-center text-sm text-laresa-cocoa/70">
          لديك حساب؟ <Link to="/login" className="text-laresa-brown font-medium hover:underline">تسجيل الدخول</Link>
        </p>
      </div>
    </div>
  );
}
