import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { endpoints } from '../api/axios';

/**
 * Three-step password reset:
 * 1) enter email  →  2) verify the 6-digit code  →  3) set the new password.
 * On success the API returns a fresh token — we log the user in directly.
 */
export default function ForgotPassword() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1=email, 2=code, 3=newPassword
  const [email, setEmail] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const btnClass =
    'w-full py-3 rounded-xl bg-laresa-brown text-white font-medium hover:bg-laresa-cocoa disabled:opacity-50';

  // Step 1 — request the code
  const handleSendCode = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await endpoints.auth.forgotPassword({ email });
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.message || 'حدث خطأ في الإرسال');
    } finally {
      setLoading(false);
    }
  };

  // Step 2 — verify the 6-digit code
  const handleVerifyCode = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await endpoints.auth.verifyResetCode({ resetCode });
      setStep(3);
    } catch (err) {
      setError(err.response?.data?.message || 'الرمز غير صحيح أو منتهي الصلاحية');
    } finally {
      setLoading(false);
    }
  };

  // Step 3 — set the new password
  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');
    if (newPassword !== confirmPassword) {
      setError('كلمة المرور غير متطابقة');
      return;
    }
    setLoading(true);
    try {
      const { data } = await endpoints.auth.resetPassword({ email, newPassword });
      // Auto-login with the fresh token
      if (data?.token) {
        localStorage.setItem('laresa_token', data.token);
        window.dispatchEvent(new Event('laresa-auth-changed'));
      }
      if (data?.data) {
        localStorage.setItem('laresa_user', JSON.stringify(data.data));
      }
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'فشل إعادة تعيين كلمة المرور');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="p-8 rounded-2xl bg-white border border-laresa-sand shadow-soft">
        <h1 className="font-display text-2xl font-semibold text-laresa-cocoa mb-2">نسيت كلمة المرور</h1>

        {step === 1 && (
          <>
            <p className="text-laresa-cocoa/70 text-sm mb-6">أدخل بريدك الإلكتروني وسنرسل لك رمز إعادة التعيين.</p>
            <form onSubmit={handleSendCode} className="space-y-4">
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
              <button type="submit" disabled={loading} className={btnClass}>
                {loading ? 'جاري الإرسال...' : 'إرسال الرمز'}
              </button>
            </form>
          </>
        )}

        {step === 2 && (
          <>
            <p className="text-laresa-cocoa/70 text-sm mb-6">
              أدخل الرمز المكوّن من 6 أرقام المرسل إلى <span className="font-medium">{email}</span>.
            </p>
            <form onSubmit={handleVerifyCode} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-laresa-cocoa mb-1">رمز إعادة التعيين</label>
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="\d{6}"
                  maxLength={6}
                  value={resetCode}
                  onChange={(e) => setResetCode(e.target.value.replace(/\D/g, ''))}
                  required
                  className="w-full rounded-lg border border-laresa-sand px-3 py-2.5 text-center text-lg tracking-[0.4em] focus:ring-2 focus:ring-laresa-warm/50"
                />
              </div>
              {error && <p className="text-red-600 text-sm">{error}</p>}
              <button type="submit" disabled={loading} className={btnClass}>
                {loading ? 'جاري التحقق...' : 'تحقق من الرمز'}
              </button>
            </form>
          </>
        )}

        {step === 3 && (
          <>
            <p className="text-laresa-cocoa/70 text-sm mb-6">تم التحقق من الرمز. اختر كلمة مرور جديدة.</p>
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-laresa-cocoa mb-1">كلمة المرور الجديدة</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  minLength={6}
                  className="w-full rounded-lg border border-laresa-sand px-3 py-2.5 focus:ring-2 focus:ring-laresa-warm/50"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-laresa-cocoa mb-1">تأكيد كلمة المرور</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  minLength={6}
                  className="w-full rounded-lg border border-laresa-sand px-3 py-2.5 focus:ring-2 focus:ring-laresa-warm/50"
                />
              </div>
              {error && <p className="text-red-600 text-sm">{error}</p>}
              <button type="submit" disabled={loading} className={btnClass}>
                {loading ? 'جاري الحفظ...' : 'تعيين كلمة المرور'}
              </button>
            </form>
          </>
        )}

        <p className="mt-4 text-center text-sm text-laresa-cocoa/70">
          <Link to="/login" className="text-laresa-brown hover:underline">تسجيل الدخول</Link>
        </p>
      </div>
    </div>
  );
}
