import { useCallback, useEffect, useState } from 'react';
import { endpoints } from '../../api/axios';
import LoadingSpinner from '../../components/LoadingSpinner';
import ConfirmDialog from '../../components/admin/ConfirmDialog';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { apiErrorMessage, cardClass, formatDate, inputClass, primaryBtn } from '../../utils/admin';

const PAGE_SIZE = 20;
const ROLES = [
  { value: 'user', label: 'عميل' },
  { value: 'manager', label: 'مدير' },
  { value: 'admin', label: 'أدمن' },
];
const roleLabel = (r) => ROLES.find((x) => x.value === r)?.label || r;
const EMPTY = { name: '', email: '', phone: '', role: 'user', password: '', passwordConfirm: '' };

export default function AdminUsers() {
  const toast = useToast();
  const { user: me } = useAuth();
  const [users, setUsers] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [keyword, setKeyword] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    const params = { page, limit: PAGE_SIZE, sort: '-createdAt' };
    if (search) params.keyword = search;
    endpoints.adminUsers
      .list(params)
      .then((res) => {
        setUsers(res.data.data || []);
        setPages(res.data.paginationResult?.numberOfPages || 1);
      })
      .catch((err) => setError(apiErrorMessage(err, 'فشل تحميل المستخدمين')))
      .finally(() => setLoading(false));
  }, [page, search]);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY);
    setFormError('');
    setFormOpen(true);
  };

  const openEdit = (u) => {
    setEditingId(u._id);
    setForm({ ...EMPTY, name: u.name || '', email: u.email || '', phone: u.phone || '', role: u.role || 'user' });
    setFormError('');
    setFormOpen(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSaving(true);
    try {
      const body = { name: form.name.trim(), email: form.email.trim(), role: form.role };
      if (form.phone.trim()) body.phone = form.phone.trim();
      if (editingId) {
        await endpoints.adminUsers.update(editingId, body);
        toast.show('تم تحديث المستخدم');
      } else {
        await endpoints.adminUsers.create({ ...body, password: form.password, passwordConfirm: form.passwordConfirm });
        toast.show('تمت إضافة المستخدم');
      }
      setFormOpen(false);
      load();
    } catch (err) {
      setFormError(apiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await endpoints.adminUsers.delete(toDelete._id);
      toast.show('تم حذف المستخدم');
      setToDelete(null);
      load();
    } catch (err) {
      toast.show(apiErrorMessage(err, 'فشل الحذف'), 'error');
    } finally {
      setDeleting(false);
    }
  };

  const onSearch = (e) => {
    e.preventDefault();
    setPage(1);
    setSearch(keyword.trim());
  };

  return (
    <div>
      <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
        <h1 className="font-display text-2xl font-semibold text-laresa-cocoa">المستخدمين</h1>
        <button type="button" onClick={formOpen ? () => setFormOpen(false) : openCreate} className={primaryBtn}>
          {formOpen ? 'إلغاء' : 'إضافة مستخدم'}
        </button>
      </div>

      {formOpen && (
        <form onSubmit={submit} className={`${cardClass} p-6 mb-6`} aria-labelledby="user-form-title">
          <h2 id="user-form-title" className="font-medium text-laresa-cocoa mb-4">{editingId ? 'تعديل مستخدم' : 'مستخدم جديد'}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="block text-sm text-laresa-cocoa">
              الاسم
              <input className={`${inputClass} mt-1`} required minLength={3} value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
            </label>
            <label className="block text-sm text-laresa-cocoa">
              البريد الإلكتروني
              <input type="email" dir="ltr" className={`${inputClass} mt-1`} required value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} />
            </label>
            <label className="block text-sm text-laresa-cocoa">
              الهاتف (اختياري)
              <input type="tel" dir="ltr" className={`${inputClass} mt-1`} placeholder="01xxxxxxxxx" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} />
            </label>
            <label className="block text-sm text-laresa-cocoa">
              الصلاحية
              <select className={`${inputClass} mt-1`} value={form.role} onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}>
                {ROLES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
              </select>
            </label>
            {!editingId && (
              <>
                <label className="block text-sm text-laresa-cocoa">
                  كلمة المرور
                  <input type="password" autoComplete="new-password" className={`${inputClass} mt-1`} required minLength={6} value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} />
                </label>
                <label className="block text-sm text-laresa-cocoa">
                  تأكيد كلمة المرور
                  <input type="password" autoComplete="new-password" className={`${inputClass} mt-1`} required minLength={6} value={form.passwordConfirm} onChange={(e) => setForm((f) => ({ ...f, passwordConfirm: e.target.value }))} />
                </label>
              </>
            )}
          </div>
          {formError && <p className="mt-3 text-sm text-red-600" role="alert">{formError}</p>}
          <button type="submit" disabled={saving} className={`${primaryBtn} mt-4`}>{saving ? 'جاري الحفظ...' : 'حفظ'}</button>
        </form>
      )}

      <form onSubmit={onSearch} className="flex gap-2 mb-4" role="search">
        <label htmlFor="user-search" className="sr-only">بحث بالاسم أو البريد</label>
        <input id="user-search" className={`${inputClass} max-w-sm`} placeholder="بحث بالاسم أو البريد" value={keyword} onChange={(e) => setKeyword(e.target.value)} />
        <button type="submit" className={primaryBtn}>بحث</button>
        {search && (
          <button type="button" onClick={() => { setKeyword(''); setSearch(''); setPage(1); }} className="text-sm text-laresa-cocoa/70 hover:underline">
            مسح
          </button>
        )}
      </form>

      {loading ? (
        <LoadingSpinner className="min-h-[200px]" />
      ) : error ? (
        <div className={`${cardClass} p-6 text-red-700`} role="alert">
          {error} <button type="button" onClick={load} className="underline">إعادة المحاولة</button>
        </div>
      ) : (
        <div className={`${cardClass} overflow-x-auto`}>
          <table className="w-full text-right text-sm">
            <thead className="bg-laresa-sand/30">
              <tr>
                <th className="p-3 font-medium text-laresa-cocoa">الاسم</th>
                <th className="p-3 font-medium text-laresa-cocoa">البريد</th>
                <th className="p-3 font-medium text-laresa-cocoa">الهاتف</th>
                <th className="p-3 font-medium text-laresa-cocoa">الصلاحية</th>
                <th className="p-3 font-medium text-laresa-cocoa">تاريخ التسجيل</th>
                <th className="p-3 font-medium text-laresa-cocoa">إجراء</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id} className="border-t border-laresa-sand">
                  <td className="p-3">{u.name}</td>
                  <td className="p-3 break-all" dir="ltr">{u.email}</td>
                  <td className="p-3" dir="ltr">{u.phone || '—'}</td>
                  <td className="p-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs ${u.role === 'user' ? 'bg-laresa-sand/50' : 'bg-laresa-brown text-white'}`}>{roleLabel(u.role)}</span>
                  </td>
                  <td className="p-3 whitespace-nowrap">{formatDate(u.createdAt)}</td>
                  <td className="p-3">
                    <div className="flex gap-3">
                      <button type="button" onClick={() => openEdit(u)} className="text-laresa-brown hover:underline">تعديل</button>
                      {u._id !== me?._id && (
                        <button type="button" onClick={() => setToDelete(u)} className="text-red-600 hover:underline">حذف</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {users.length === 0 && <p className="p-6 text-laresa-cocoa/70">{search ? 'مفيش نتائج للبحث ده.' : 'مفيش مستخدمين.'}</p>}
        </div>
      )}

      {pages > 1 && (
        <nav className="flex justify-center items-center gap-3 mt-6" aria-label="صفحات المستخدمين">
          <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="px-3 py-1.5 rounded-lg border border-laresa-sand disabled:opacity-40">السابق</button>
          <span className="text-sm text-laresa-cocoa">{page} / {pages}</span>
          <button type="button" disabled={page >= pages} onClick={() => setPage((p) => p + 1)} className="px-3 py-1.5 rounded-lg border border-laresa-sand disabled:opacity-40">التالي</button>
        </nav>
      )}

      <ConfirmDialog
        open={!!toDelete}
        title="حذف مستخدم"
        message={`متأكد إنك عايز تحذف "${toDelete?.name}"؟ هيتحذف معاه السلة والطلبات والعناوين بتاعته.`}
        confirmLabel="حذف"
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
