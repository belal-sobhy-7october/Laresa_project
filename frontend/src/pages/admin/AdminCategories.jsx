import { useState, useEffect } from 'react';
import { endpoints } from '../../api/axios';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', nameAr: '' });
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ name: '', nameAr: '' });

  const load = () => {
    setLoading(true);
    endpoints.categories.list({ limit: 100 })
      .then((res) => setCategories(res.data.data || []))
      .catch(() => setCategories([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => load(), []);

  const getErrorMessage = (err) => {
    if (!err.response) {
      return 'تحقق من الاتصال بالسيرفر (شغّل الباك اند على البورت 8000) أو حاول لاحقاً.';
    }
    const data = err.response.data;
    if (data?.errors?.length) {
      const ar = {
        'Too short category name': 'الاسم قصير جداً (3 أحرف على الأقل)',
        'Too long category name': 'الاسم طويل جداً (64 حرفاً كحد أقصى)',
        'Category required': 'الاسم مطلوب',
        'Too long category name (Arabic)': 'الاسم العربي طويل جداً',
      };
      const messages = data.errors.map((e) => ar[e.msg] || ar[e.message] || e.msg || e.message);
      return messages.join('؛ ');
    }
    const msg = data?.message || data?.error?.message;
    if (msg) {
      if (msg.includes('Duplicate') || msg.includes('duplicate')) return 'هذا الاسم مستخدم مسبقاً. اختر اسماً آخر.';
      return msg;
    }
    return 'فشل الحفظ. جرّب مرة أخرى.';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setIsError(false);
    setSubmitting(true);
    try {
      await endpoints.categories.create(form);
      setForm({ name: '', nameAr: '' });
      setShowForm(false);
      load();
      setMessage('تمت الإضافة بنجاح');
      setTimeout(() => setMessage(''), 4000);
    } catch (err) {
      setIsError(true);
      setMessage(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (c) => {
    setEditingId(c._id);
    setEditForm({ name: c.name || '', nameAr: c.nameAr || '' });
    setMessage('');
  };

  const handleUpdate = async (id) => {
    setMessage('');
    setIsError(false);
    setSubmitting(true);
    try {
      await endpoints.categories.update(id, editForm);
      setEditingId(null);
      load();
      setMessage('تم التحديث بنجاح');
      setTimeout(() => setMessage(''), 4000);
    } catch (err) {
      setIsError(true);
      setMessage(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('حذف هذا التصنيف؟')) return;
    try {
      await endpoints.categories.delete(id);
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'فشل الحذف');
    }
  };

  if (loading) return <LoadingSpinner className="min-h-[200px]" />;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="font-display text-2xl font-semibold text-laresa-cocoa">التصنيفات</h1>
        <button
          type="button"
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 rounded-xl bg-laresa-brown text-white text-sm hover:bg-laresa-cocoa"
        >
          {showForm ? 'إلغاء' : 'إضافة تصنيف'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="p-6 rounded-xl bg-white border border-laresa-sand shadow-card mb-6">
          <h2 className="font-medium text-laresa-cocoa mb-4">تصنيف جديد</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-laresa-cocoa mb-1">الاسم (إنجليزي) — 3 أحرف على الأقل</label>
              <input
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                required
                minLength={3}
                className="w-full rounded-lg border border-laresa-sand px-3 py-2"
                placeholder="Baking Ingredients"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-laresa-cocoa mb-1">الاسم (عربي)</label>
              <input
                value={form.nameAr}
                onChange={(e) => setForm((f) => ({ ...f, nameAr: e.target.value }))}
                className="w-full rounded-lg border border-laresa-sand px-3 py-2"
                placeholder="خامات الحلويات"
              />
            </div>
          </div>
          {message && (
            <p className={`mt-2 text-sm ${isError ? 'text-red-600' : 'text-green-600'}`} role="alert">
              {message}
            </p>
          )}
          <button type="submit" disabled={submitting} className="mt-4 px-4 py-2 rounded-xl bg-laresa-brown text-white text-sm hover:bg-laresa-cocoa disabled:opacity-50">
            {submitting ? 'جاري الحفظ...' : 'حفظ'}
          </button>
        </form>
      )}

      {message && !showForm && (
        <p className={`mb-4 text-sm ${isError ? 'text-red-600' : 'text-green-600'}`} role="alert">{message}</p>
      )}

      <div className="rounded-xl bg-white border border-laresa-sand shadow-card overflow-hidden">
        <table className="w-full text-right">
          <thead className="bg-laresa-sand/30">
            <tr>
              <th className="p-3 text-laresa-cocoa font-medium">الاسم</th>
              <th className="p-3 text-laresa-cocoa font-medium">الاسم العربي</th>
              <th className="p-3 text-laresa-cocoa font-medium">إجراء</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((c) =>
              editingId === c._id ? (
                <tr key={c._id} className="border-t border-laresa-sand bg-laresa-sand/10">
                  <td className="p-3">
                    <input
                      value={editForm.name}
                      onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
                      required
                      minLength={3}
                      className="w-full rounded-lg border border-laresa-sand px-2 py-1.5"
                    />
                  </td>
                  <td className="p-3">
                    <input
                      value={editForm.nameAr}
                      onChange={(e) => setEditForm((f) => ({ ...f, nameAr: e.target.value }))}
                      className="w-full rounded-lg border border-laresa-sand px-2 py-1.5"
                    />
                  </td>
                  <td className="p-3">
                    <div className="flex gap-3">
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => handleUpdate(c._id)}
                        className="text-green-700 text-sm hover:underline disabled:opacity-50"
                      >
                        {submitting ? 'جاري الحفظ...' : 'حفظ'}
                      </button>
                      <button type="button" onClick={() => setEditingId(null)} className="text-laresa-cocoa/70 text-sm hover:underline">
                        إلغاء
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                <tr key={c._id} className="border-t border-laresa-sand">
                  <td className="p-3">{c.name}</td>
                  <td className="p-3">{c.nameAr || '—'}</td>
                  <td className="p-3">
                    <div className="flex gap-3">
                      <button type="button" onClick={() => startEdit(c)} className="text-laresa-brown text-sm hover:underline">
                        تعديل
                      </button>
                      <button type="button" onClick={() => handleDelete(c._id)} className="text-red-600 text-sm hover:underline">
                        حذف
                      </button>
                    </div>
                  </td>
                </tr>
              )
            )}
          </tbody>
        </table>
        {categories.length === 0 && <p className="p-6 text-laresa-cocoa/70">لا توجد تصنيفات. أضف تصنيفاً جديداً.</p>}
      </div>
    </div>
  );
}
