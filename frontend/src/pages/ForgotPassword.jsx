import { useState } from 'react';
import { Link } from 'react-router-dom';
import { endpoints } from '../api/axios';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await endpoints.auth.forgotPassword({ email });
      setSent(true);
    } catch (err) {
      setError(err.response?.data?.message || 'حدث خطأ في الإرسال');
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center">
        <p className="text-laresa-cocoa mb-4">تم إرسال رمز إعادة تعيين كلمة المرور إلى بريدك الإلكتروني.</p>
        <Link to="/login" className="text-laresa-brown font-medium hover:underline">العودة لتسجيل الدخول</Link>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="p-8 rounded-2xl bg-white border border-laresa-sand shadow-soft">
        <h1 className="font-display text-2xl font-semibold text-laresa-cocoa mb-2">نسيت كلمة المرور</h1>
        <p className="text-laresa-cocoa/70 text-sm mb-6">أدخل بريدك الإلكتروني وسنرسل لك رمز إعادة التعيين.</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-laresa-cocoa mb-1">البريد الإلكتروني</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full rounded-lg border border-laresa-sand px-3 py-2.5 focus:ring-2 focus:ring-laresa-warm/50"
            />
          </div>
          {error && <p className="text-red-600 text-sm">{error}</p>}
          <button type="submit" disabled={loading} className="w-full py-3 rounded-xl bg-laresa-brown text-white font-medium hover:bg-laresa-cocoa disabled:opacity-50">
            {loading ? 'جاري الإرسال...' : 'إرسال الرمز'}
          </button>
        </form>
        <p className="mt-4 text-center text-sm text-laresa-cocoa/70">
          <Link to="/login" className="text-laresa-brown hover:underline">تسجيل الدخول</Link>
        </p>
      </div>
    </div>
  );
}
