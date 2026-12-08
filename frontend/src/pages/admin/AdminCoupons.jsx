import { useCallback, useEffect, useState } from 'react';
import { endpoints } from '../../api/axios';
import LoadingSpinner from '../../components/LoadingSpinner';
import ConfirmDialog from '../../components/admin/ConfirmDialog';
import { useToast } from '../../context/ToastContext';
import { apiErrorMessage, cardClass, fetchAllPages, formatDate, inputClass, primaryBtn } from '../../utils/admin';

const EMPTY = { name: '', discount: '', expire: '' };
const toDateInput = (value) => (value ? new Date(value).toISOString().slice(0, 10) : '');
const isExpired = (value) => new Date(value).getTime() < Date.now();

export default function AdminCoupons() {
  const toast = useToast();
  const [coupons, setCoupons] = useState([]);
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
    fetchAllPages(endpoints.coupons.list, { sort: '-createdAt' })
      .then(setCoupons)
      .catch((err) => setError(apiErrorMessage(err, 'فشل تحميل الكوبونات')))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY);
    setFormError('');
    setFormOpen(true);
  };

  const openEdit = (c) => {
    setEditingId(c._id);
    setForm({ name: c.name, discount: String(c.discount), expire: toDateInput(c.expire) });
    setFormError('');
    setFormOpen(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    const discount = Number(form.discount);
    if (!Number.isFinite(discount) || discount <= 0 || discount > 100) {
      setFormError('نسبة الخصم لازم تكون بين 1 و 100');
      return;
    }
    if (!form.expire) {
      setFormError('تاريخ الانتهاء مطلوب');
      return;
    }
    setFormError('');
    setSaving(true);
    // End of the chosen day, so a coupon stays valid through its last date.
    const expire = new Date(`${form.expire}T23:59:59`).toISOString();
    const body = { name: form.name.trim().toUpperCase(), discount, expire };
    try {
      if (editingId) {
        await endpoints.coupons.update(editingId, body);
        toast.show('تم تحديث الكوبون');
      } else {
        await endpoints.coupons.create(body);
        toast.show('تمت إضافة الكوبون');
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
      await endpoints.coupons.delete(toDelete._id);
      toast.show('تم حذف الكوبون');
      setToDelete(null);
      load();
    } catch (err) {
      toast.show(apiErrorMessage(err, 'فشل الحذف'), 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="font-display text-2xl font-semibold text-laresa-cocoa">الكوبونات</h1>
        <button type="button" onClick={formOpen ? () => setFormOpen(false) : openCreate} className={primaryBtn}>
          {formOpen ? 'إلغاء' : 'إضافة كوبون'}
        </button>
      </div>

      {formOpen && (
        <form onSubmit={submit} className={`${cardClass} p-6 mb-6`} aria-labelledby="coupon-form-title">
          <h2 id="coupon-form-title" className="font-medium text-laresa-cocoa mb-4">{editingId ? 'تعديل كوبون' : 'كوبون جديد'}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <label className="block text-sm text-laresa-cocoa">
              الكود
              <input dir="ltr" className={`${inputClass} mt-1 uppercase`} required minLength={3} placeholder="RAMADAN25" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
            </label>
            <label className="block text-sm text-laresa-cocoa">
              نسبة الخصم %
              <input type="number" min="1" max="100" step="0.5" className={`${inputClass} mt-1`} required value={form.discount} onChange={(e) => setForm((f) => ({ ...f, discount: e.target.value }))} />
            </label>
            <label className="block text-sm text-laresa-cocoa">
              ينتهي في
              <input type="date" className={`${inputClass} mt-1`} required value={form.expire} onChange={(e) => setForm((f) => ({ ...f, expire: e.target.value }))} />
            </label>
          </div>
          {formError && <p className="mt-3 text-sm text-red-600" role="alert">{formError}</p>}
          <button type="submit" disabled={saving} className={`${primaryBtn} mt-4`}>{saving ? 'جاري الحفظ...' : 'حفظ'}</button>
        </form>
      )}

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
                <th className="p-3 font-medium text-laresa-cocoa">الكود</th>
                <th className="p-3 font-medium text-laresa-cocoa">الخصم</th>
                <th className="p-3 font-medium text-laresa-cocoa">ينتهي في</th>
                <th className="p-3 font-medium text-laresa-cocoa">الحالة</th>
                <th className="p-3 font-medium text-laresa-cocoa">إجراء</th>
              </tr>
            </thead>
            <tbody>
              {coupons.map((c) => (
                <tr key={c._id} className="border-t border-laresa-sand">
                  <td className="p-3 font-mono" dir="ltr">{c.name}</td>
                  <td className="p-3">{Number(c.discount)}%</td>
                  <td className="p-3 whitespace-nowrap">{formatDate(c.expire)}</td>
                  <td className="p-3">
                    {isExpired(c.expire)
                      ? <span className="px-2 py-0.5 rounded-full text-xs bg-red-100 text-red-700">منتهي</span>
                      : <span className="px-2 py-0.5 rounded-full text-xs bg-green-100 text-green-800">فعّال</span>}
                  </td>
                  <td className="p-3">
                    <div className="flex gap-3">
                      <button type="button" onClick={() => openEdit(c)} className="text-laresa-brown hover:underline">تعديل</button>
                      <button type="button" onClick={() => setToDelete(c)} className="text-red-600 hover:underline">حذف</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {coupons.length === 0 && <p className="p-6 text-laresa-cocoa/70">مفيش كوبونات. أضف كوبون جديد.</p>}
        </div>
      )}

      <ConfirmDialog
        open={!!toDelete}
        title="حذف كوبون"
        message={`متأكد إنك عايز تحذف الكوبون "${toDelete?.name}"؟`}
        confirmLabel="حذف"
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
