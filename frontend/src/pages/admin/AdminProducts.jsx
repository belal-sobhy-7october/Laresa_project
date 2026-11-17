import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { endpoints } from '../../api/axios';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    price: '',
    quantity: '',
    category: '',
    imageCover: null,
  });
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const getErrorMessage = (err) => {
    const data = err.response?.data;
    if (data?.errors?.length) {
      const ar = {
        'Product required': 'اسم المنتج مطلوب',
        'must be at least 3 chars': 'اسم المنتج 3 أحرف على الأقل',
        'Product description is required': 'الوصف مطلوب',
        'Too short description': 'الوصف قصير (20 حرفاً على الأقل)',
        'Too short product description': 'الوصف قصير (20 حرفاً على الأقل)',
        'Too long description': 'الوصف طويل جداً',
        'Product quantity is required': 'الكمية مطلوبة',
        'Product quantity must be a number': 'الكمية يجب أن تكون رقماً',
        'Product price is required': 'السعر مطلوب',
        'Product price must be a number': 'السعر يجب أن يكون رقماً',
        'Product must be belong to a category': 'اختر التصنيف',
        'Invalid ID formate': 'تصنيف غير صالح',
      };
      return (data.errors.map((e) => ar[e.msg] || e.msg)).join('؛ ');
    }
    return data?.message || 'فشل الحفظ';
  };

  const loadProducts = () => {
    endpoints.products.list({ limit: 100 })
      .then((res) => setProducts(res.data.data || []))
      .catch(() => setProducts([]));
  };

  useEffect(() => {
    setLoading(true);
    Promise.all([
      endpoints.products.list({ limit: 100 }),
      endpoints.categories.list({ limit: 100 }),
    ])
      .then(([pRes, cRes]) => {
        setProducts(pRes.data.data || []);
        setCategories(cRes.data.data || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const startEdit = (p) => {
    setEditingId(p._id);
    setShowForm(true);
    setMessage('');
    setIsError(false);
    setForm({
      title: p.title || '',
      description: p.description || '',
      price: p.price ?? '',
      quantity: p.quantity ?? '',
      category: p.category?._id || p.category || '',
      imageCover: null, // keep the existing image unless a new file is chosen
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setIsError(false);
    if (!form.category) {
      setIsError(true);
      setMessage('اختر التصنيف');
      return;
    }
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('title', form.title);
      fd.append('description', form.description);
      fd.append('price', String(form.price));
      fd.append('quantity', String(form.quantity));
      fd.append('category', form.category);
      if (form.imageCover && form.imageCover instanceof File) {
        fd.append('imageCover', form.imageCover);
      }
      if (editingId) {
        await endpoints.products.update(editingId, fd);
        setMessage('تم تحديث المنتج بنجاح');
      } else {
        await endpoints.products.create(fd);
        setMessage('تمت إضافة المنتج بنجاح');
      }
      setEditingId(null);
      setForm({ title: '', description: '', price: '', quantity: '', category: '', imageCover: null });
      setShowForm(false);
      loadProducts();
      setTimeout(() => setMessage(''), 4000);
    } catch (err) {
      setIsError(true);
      setMessage(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('حذف هذا المنتج؟')) return;
    try {
      await endpoints.products.delete(id);
      loadProducts();
    } catch (err) {
      alert(err.response?.data?.message || 'فشل الحذف');
    }
  };

  if (loading) return <LoadingSpinner className="min-h-[200px]" />;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="font-display text-2xl font-semibold text-laresa-cocoa">المنتجات</h1>
        <button
          type="button"
          onClick={() => { setShowForm(!showForm); setEditingId(null); setForm({ title: '', description: '', price: '', quantity: '', category: '', imageCover: null }); }}
          className="px-4 py-2 rounded-xl bg-laresa-brown text-white text-sm hover:bg-laresa-cocoa"
        >
          {showForm ? 'إلغاء' : 'إضافة منتج'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="p-6 rounded-xl bg-white border border-laresa-sand shadow-card mb-6">
          <h2 className="font-medium text-laresa-cocoa mb-4">{editingId ? 'تعديل منتج' : 'منتج جديد'}</h2>
          {categories.length === 0 && (
            <p className="mb-4 p-3 rounded-lg bg-amber-50 text-amber-800 text-sm">أضف تصنيفاً واحداً على الأقل من صفحة التصنيفات قبل إضافة منتج.</p>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-laresa-cocoa mb-1">اسم المنتج *</label>
              <input
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                required
                className="w-full rounded-lg border border-laresa-sand px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-laresa-cocoa mb-1">التصنيف *</label>
              <select
                value={form.category}
                onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                required
                className="w-full rounded-lg border border-laresa-sand px-3 py-2"
              >
                <option value="">اختر التصنيف</option>
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>{c.nameAr || c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-laresa-cocoa mb-1">الوصف * (20 حرفاً على الأقل)</label>
              <textarea
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                required
                minLength={20}
                rows={3}
                className="w-full rounded-lg border border-laresa-sand px-3 py-2"
              />
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-laresa-cocoa mb-1">السعر *</label>
                <input
                  type="number"
                  value={form.price}
                  onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                  required
                  min={0}
                  className="w-full rounded-lg border border-laresa-sand px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-laresa-cocoa mb-1">الكمية *</label>
                <input
                  type="number"
                  value={form.quantity}
                  onChange={(e) => setForm((f) => ({ ...f, quantity: e.target.value }))}
                  required
                  min={0}
                  className="w-full rounded-lg border border-laresa-sand px-3 py-2"
                />
              </div>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-laresa-cocoa mb-1">صورة الغلاف (اختياري)</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setForm((f) => ({ ...f, imageCover: e.target.files?.[0] || null }))}
                className="w-full rounded-lg border border-laresa-sand px-3 py-2"
              />
            </div>
          </div>
          {message && (
            <p className={`mt-2 text-sm ${isError ? 'text-red-600' : 'text-green-600'}`} role="alert">{message}</p>
          )}
          <button type="submit" disabled={submitting} className="mt-4 px-4 py-2 rounded-xl bg-laresa-brown text-white text-sm hover:bg-laresa-cocoa disabled:opacity-50">
            {submitting ? 'جاري الحفظ...' : 'حفظ المنتج'}
          </button>
        </form>
      )}

      {message && !showForm && (
        <p className={`mb-4 text-sm ${isError ? 'text-red-600' : 'text-green-600'}`} role="alert">{message}</p>
      )}

      <div className="rounded-xl bg-white border border-laresa-sand shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right min-w-[500px]">
            <thead className="bg-laresa-sand/30">
              <tr>
                <th className="p-3 text-laresa-cocoa font-medium">الصورة</th>
                <th className="p-3 text-laresa-cocoa font-medium">الاسم</th>
                <th className="p-3 text-laresa-cocoa font-medium">السعر</th>
                <th className="p-3 text-laresa-cocoa font-medium">الكمية</th>
                <th className="p-3 text-laresa-cocoa font-medium">إجراء</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p._id} className="border-t border-laresa-sand">
                  <td className="p-3">
                    {p.imageCover ? (
                      <img src={p.imageCover} alt="" className="w-12 h-12 object-cover rounded" />
                    ) : (
                      <span className="w-12 h-12 flex items-center justify-center rounded bg-laresa-sand/50 text-laresa-cocoa/60 text-xs">بدون صورة</span>
                    )}
                  </td>
                  <td className="p-3">{p.title}</td>
                  <td className="p-3">{p.price} ج.م</td>
                  <td className="p-3">{p.quantity}</td>
                  <td className="p-3">
                    <Link to={`/products/${p._id}`} className="text-laresa-brown text-sm hover:underline ml-2">عرض</Link>
                    <button type="button" onClick={() => startEdit(p)} className="text-laresa-brown text-sm hover:underline ml-2">تعديل</button>
                    <button type="button" onClick={() => handleDelete(p._id)} className="text-red-600 text-sm hover:underline">حذف</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {products.length === 0 && <p className="p-6 text-laresa-cocoa/70">لا توجد منتجات. أضف منتجاً جديداً.</p>}
      </div>
    </div>
  );
}
