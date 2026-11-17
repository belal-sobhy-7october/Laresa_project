import { useState } from 'react';
import { endpoints } from '../api/axios';
import ProtectedRoute from '../components/ProtectedRoute';

function ChangePasswordContent() {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    if (newPassword !== confirmPassword) {
      setMessage('كلمة المرور الجديدة غير متطابقة');
      return;
    }
    setLoading(true);
    try {
      // Backend requires currentPassword to verify identity, and returns a
      // NEW token (old one is revoked) — persist it to stay logged in.
      const { data } = await endpoints.users.changePassword({ currentPassword, password: newPassword });
      if (data?.token) {
        localStorage.setItem('laresa_token', data.token);
        window.dispatchEvent(new Event('laresa-auth-changed'));
      }
      if (data?.data) {
        localStorage.setItem('laresa_user', JSON.stringify(data.data));
      }
      setMessage('تم تغيير كلمة المرور');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setMessage(err.response?.data?.message || 'فشل تغيير كلمة المرور');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-10">
      <h1 className="font-display text-2xl font-semibold text-laresa-cocoa mb-6">تغيير كلمة المرور</h1>
      <form onSubmit={handleSubmit} className="p-6 rounded-2xl bg-white border border-laresa-sand shadow-card space-y-4">
        <div>
          <label className="block text-sm font-medium text-laresa-cocoa mb-1">كلمة المرور الحالية</label>
          <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required className="w-full rounded-lg border border-laresa-sand px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm font-medium text-laresa-cocoa mb-1">كلمة المرور الجديدة</label>
          <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required minLength={6} className="w-full rounded-lg border border-laresa-sand px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm font-medium text-laresa-cocoa mb-1">تأكيد كلمة المرور الجديدة</label>
          <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required className="w-full rounded-lg border border-laresa-sand px-3 py-2" />
        </div>
        {message && <p className={message.includes('فشل') ? 'text-red-600' : 'text-green-600'}>{message}</p>}
        <button type="submit" disabled={loading} className="w-full py-3 rounded-xl bg-laresa-brown text-white font-medium hover:bg-laresa-cocoa disabled:opacity-50">حفظ</button>
      </form>
    </div>
  );
}

export default function ChangePassword() {
  return <ProtectedRoute><ChangePasswordContent /></ProtectedRoute>;
}
