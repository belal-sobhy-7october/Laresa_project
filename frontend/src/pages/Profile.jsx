import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { endpoints } from '../api/axios';
import ProtectedRoute from '../components/ProtectedRoute';

function ProfileContent() {
  const { user, refreshUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    setName(user?.name || '');
    setEmail(user?.email || '');
    setPhone(user?.phone || '');
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      await endpoints.users.updateMe({ name, email, phone });
      await refreshUser();
      setMessage('تم تحديث البيانات');
    } catch (err) {
      setMessage(err.response?.data?.message || 'فشل التحديث');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <h1 className="font-display text-3xl font-semibold text-laresa-cocoa mb-6">الملف الشخصي</h1>
      <form onSubmit={handleSubmit} className="p-6 rounded-2xl bg-white border border-laresa-sand shadow-card space-y-4">
        <div>
          <label className="block text-sm font-medium text-laresa-cocoa mb-1">الاسم</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-lg border border-laresa-sand px-3 py-2"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-laresa-cocoa mb-1">البريد</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-lg border border-laresa-sand px-3 py-2"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-laresa-cocoa mb-1">الهاتف</label>
          <input
            type="text"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full rounded-lg border border-laresa-sand px-3 py-2"
          />
        </div>
        {message && <p className={message.includes('فشل') ? 'text-red-600' : 'text-green-600'}>{message}</p>}
        <button type="submit" disabled={saving} className="px-6 py-2.5 rounded-xl bg-laresa-brown text-white font-medium hover:bg-laresa-cocoa disabled:opacity-50">
          {saving ? 'جاري الحفظ...' : 'حفظ'}
        </button>
      </form>
      <div className="mt-6 flex gap-3">
        <Link to="/profile/addresses" className="px-4 py-2 rounded-xl border border-laresa-sand hover:bg-laresa-sand/30">
          العناوين
        </Link>
        <Link to="/profile/change-password" className="px-4 py-2 rounded-xl border border-laresa-sand hover:bg-laresa-sand/30">
          تغيير كلمة المرور
        </Link>
      </div>
    </div>
  );
}

export default function Profile() {
  return (
    <ProtectedRoute>
      <ProfileContent />
    </ProtectedRoute>
  );
}
