import { useCallback, useEffect, useState } from 'react';
import { endpoints } from '../../api/axios';
import LoadingSpinner from '../../components/LoadingSpinner';
import SafeImage from '../../components/SafeImage';
import ConfirmDialog from '../../components/admin/ConfirmDialog';
import { useToast } from '../../context/ToastContext';
import { uploadImageUrl } from '../../utils/imageUrls';
import { apiErrorMessage, cardClass, fetchAllPages, inputClass, primaryBtn } from '../../utils/admin';

export default function AdminBrands() {
  const toast = useToast();
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState('');
  const [image, setImage] = useState(null);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    fetchAllPages(endpoints.brands.list, { sort: 'name' })
      .then(setBrands)
      .catch((err) => setError(apiErrorMessage(err, 'فشل تحميل البراندات')))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openForm = (brand = null) => {
    setEditingId(brand?._id || null);
    setName(brand?.name || '');
    setImage(null);
    setFormError('');
    setFormOpen(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSaving(true);
    const fd = new FormData();
    fd.append('name', name.trim());
    if (image) fd.append('image', image);
    try {
      if (editingId) {
        await endpoints.brands.update(editingId, fd);
        toast.show('تم تحديث البراند');
      } else {
        await endpoints.brands.create(fd);
        toast.show('تمت إضافة البراند');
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
      await endpoints.brands.delete(toDelete._id);
      toast.show('تم حذف البراند');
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
        <h1 className="font-display text-2xl font-semibold text-laresa-cocoa">البراندات</h1>
        <button type="button" onClick={formOpen ? () => setFormOpen(false) : () => openForm()} className={primaryBtn}>
          {formOpen ? 'إلغاء' : 'إضافة براند'}
        </button>
      </div>

      {formOpen && (
        <form onSubmit={submit} className={`${cardClass} p-6 mb-6`} aria-labelledby="brand-form-title">
          <h2 id="brand-form-title" className="font-medium text-laresa-cocoa mb-4">{editingId ? 'تعديل براند' : 'براند جديد'}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="block text-sm text-laresa-cocoa">
              الاسم
              <input className={`${inputClass} mt-1`} required minLength={3} maxLength={32} value={name} onChange={(e) => setName(e.target.value)} />
            </label>
            <label className="block text-sm text-laresa-cocoa">
              اللوجو {editingId && '(اختياري — سيبه فاضي عشان يفضل القديم)'}
              <input type="file" accept="image/*" className={`${inputClass} mt-1`} onChange={(e) => setImage(e.target.files?.[0] || null)} />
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
      ) : brands.length === 0 ? (
        <p className={`${cardClass} p-6 text-laresa-cocoa/70`}>مفيش براندات. أضف براند جديد.</p>
      ) : (
        <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {brands.map((b) => (
            <li key={b._id} className={`${cardClass} p-4 flex flex-col items-center text-center`}>
              <SafeImage src={uploadImageUrl(b.image, 'brands')} alt={b.name} className="w-20 h-20 object-contain rounded-lg bg-laresa-cream" />
              <span className="mt-3 font-medium text-laresa-cocoa">{b.name}</span>
              <div className="mt-2 flex gap-3 text-sm">
                <button type="button" onClick={() => openForm(b)} className="text-laresa-brown hover:underline">تعديل</button>
                <button type="button" onClick={() => setToDelete(b)} className="text-red-600 hover:underline">حذف</button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={!!toDelete}
        title="حذف براند"
        message={`متأكد إنك عايز تحذف "${toDelete?.name}"؟ المنتجات اللي عليه هتفضل موجودة من غير براند.`}
        confirmLabel="حذف"
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
