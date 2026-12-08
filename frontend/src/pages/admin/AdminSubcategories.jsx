import { useCallback, useEffect, useMemo, useState } from 'react';
import { endpoints } from '../../api/axios';
import LoadingSpinner from '../../components/LoadingSpinner';
import ConfirmDialog from '../../components/admin/ConfirmDialog';
import { useToast } from '../../context/ToastContext';
import { apiErrorMessage, cardClass, fetchAllPages, inputClass, primaryBtn } from '../../utils/admin';

const EMPTY = { name: '', nameAr: '', category: '' };

export default function AdminSubcategories() {
  const toast = useToast();
  const [categories, setCategories] = useState([]);
  const [subs, setSubs] = useState([]);
  const [filterCat, setFilterCat] = useState('');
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
    Promise.all([
      endpoints.categories.list({ limit: 100 }),
      fetchAllPages(endpoints.subcategories.list, { sort: 'name' }),
    ])
      .then(([catRes, allSubs]) => {
        setCategories(catRes.data.data || []);
        setSubs(allSubs);
      })
      .catch((err) => setError(apiErrorMessage(err, 'فشل تحميل التصنيفات الفرعية')))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const catName = useMemo(() => {
    const map = new Map(categories.map((c) => [c._id, c.nameAr || c.name]));
    return (id) => map.get(typeof id === 'object' ? id?._id : id) || '—';
  }, [categories]);

  const visible = filterCat
    ? subs.filter((s) => (typeof s.category === 'object' ? s.category?._id : s.category) === filterCat)
    : subs;

  const openForm = (sub = null) => {
    setEditingId(sub?._id || null);
    setForm(sub
      ? { name: sub.name || '', nameAr: sub.nameAr || '', category: typeof sub.category === 'object' ? sub.category?._id : sub.category }
      : { ...EMPTY, category: filterCat });
    setFormError('');
    setFormOpen(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSaving(true);
    const body = { name: form.name.trim(), category: form.category };
    if (form.nameAr.trim()) body.nameAr = form.nameAr.trim();
    try {
      if (editingId) {
        await endpoints.subcategories.update(editingId, body);
        toast.show('تم تحديث التصنيف الفرعي');
      } else {
        await endpoints.subcategories.create(body);
        toast.show('تمت إضافة التصنيف الفرعي');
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
      await endpoints.subcategories.delete(toDelete._id);
      toast.show('تم حذف التصنيف الفرعي');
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
      <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
        <h1 className="font-display text-2xl font-semibold text-laresa-cocoa">التصنيفات الفرعية</h1>
        <button type="button" onClick={formOpen ? () => setFormOpen(false) : () => openForm()} className={primaryBtn}>
          {formOpen ? 'إلغاء' : 'إضافة تصنيف فرعي'}
        </button>
      </div>

      {formOpen && (
        <form onSubmit={submit} className={`${cardClass} p-6 mb-6`} aria-labelledby="sub-form-title">
          <h2 id="sub-form-title" className="font-medium text-laresa-cocoa mb-4">{editingId ? 'تعديل تصنيف فرعي' : 'تصنيف فرعي جديد'}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <label className="block text-sm text-laresa-cocoa">
              التصنيف الرئيسي
              <select className={`${inputClass} mt-1`} required value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}>
                <option value="">اختر...</option>
                {categories.map((c) => <option key={c._id} value={c._id}>{c.nameAr || c.name}</option>)}
              </select>
            </label>
            <label className="block text-sm text-laresa-cocoa">
              الاسم (إنجليزي)
              <input dir="ltr" className={`${inputClass} mt-1`} required minLength={2} maxLength={64} value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
            </label>
            <label className="block text-sm text-laresa-cocoa">
              الاسم (عربي)
              <input className={`${inputClass} mt-1`} maxLength={64} value={form.nameAr} onChange={(e) => setForm((f) => ({ ...f, nameAr: e.target.value }))} />
            </label>
          </div>
          {formError && <p className="mt-3 text-sm text-red-600" role="alert">{formError}</p>}
          <button type="submit" disabled={saving} className={`${primaryBtn} mt-4`}>{saving ? 'جاري الحفظ...' : 'حفظ'}</button>
        </form>
      )}

      <div className="mb-4 max-w-xs">
        <label htmlFor="sub-filter" className="block text-sm text-laresa-cocoa mb-1">عرض تصنيف</label>
        <select id="sub-filter" className={inputClass} value={filterCat} onChange={(e) => setFilterCat(e.target.value)}>
          <option value="">كل التصنيفات</option>
          {categories.map((c) => <option key={c._id} value={c._id}>{c.nameAr || c.name}</option>)}
        </select>
      </div>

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
                <th className="p-3 font-medium text-laresa-cocoa">الاسم العربي</th>
                <th className="p-3 font-medium text-laresa-cocoa">الاسم الإنجليزي</th>
                <th className="p-3 font-medium text-laresa-cocoa">التصنيف الرئيسي</th>
                <th className="p-3 font-medium text-laresa-cocoa">إجراء</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((s) => (
                <tr key={s._id} className="border-t border-laresa-sand">
                  <td className="p-3">{s.nameAr || '—'}</td>
                  <td className="p-3" dir="ltr">{s.name}</td>
                  <td className="p-3">{catName(s.category)}</td>
                  <td className="p-3">
                    <div className="flex gap-3">
                      <button type="button" onClick={() => openForm(s)} className="text-laresa-brown hover:underline">تعديل</button>
                      <button type="button" onClick={() => setToDelete(s)} className="text-red-600 hover:underline">حذف</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {visible.length === 0 && <p className="p-6 text-laresa-cocoa/70">مفيش تصنيفات فرعية هنا.</p>}
        </div>
      )}

      <ConfirmDialog
        open={!!toDelete}
        title="حذف تصنيف فرعي"
        message={`متأكد إنك عايز تحذف "${toDelete?.nameAr || toDelete?.name}"؟ هيتشال من المنتجات المربوطة بيه.`}
        confirmLabel="حذف"
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
