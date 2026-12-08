import { useCallback, useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { endpoints } from '../../api/axios';
import LoadingSpinner from '../../components/LoadingSpinner';
import { useToast } from '../../context/ToastContext';
import { apiErrorMessage, cardClass, formatDate, formatPrice, shortId } from '../../utils/admin';

const PAGE_SIZE = 20;

const FILTERS = [
  { value: 'all', label: 'الكل' },
  { value: 'unpaid', label: 'غير مدفوع' },
  { value: 'undelivered', label: 'لم يتم التوصيل' },
];

function Badge({ ok, yes, no }) {
  return (
    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${ok ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'}`}>
      {ok ? yes : no}
    </span>
  );
}

function OrderDrawer({ order, onClose }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const addr = order.shippingAddress || {};
  return (
    <div className="fixed inset-0 z-[80] flex justify-start bg-black/40" onClick={onClose} role="presentation">
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="order-drawer-title"
        className="h-full w-full max-w-md overflow-y-auto bg-white p-6 shadow-card-hover"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 id="order-drawer-title" className="font-display text-xl font-semibold text-laresa-cocoa">
            طلب <span className="font-mono">#{shortId(order._id)}</span>
          </h2>
          <button type="button" onClick={onClose} aria-label="إغلاق" className="p-2 rounded-lg hover:bg-laresa-sand/40" autoFocus>
            <X className="w-5 h-5" />
          </button>
        </div>

        <dl className="grid grid-cols-2 gap-y-2 text-sm mb-6">
          <dt className="text-laresa-cocoa/70">العميل</dt>
          <dd>{order.user?.name || '—'}</dd>
          <dt className="text-laresa-cocoa/70">البريد</dt>
          <dd className="break-all">{order.user?.email || '—'}</dd>
          <dt className="text-laresa-cocoa/70">التاريخ</dt>
          <dd>{formatDate(order.createdAt, true)}</dd>
          <dt className="text-laresa-cocoa/70">طريقة الدفع</dt>
          <dd>{order.paymentMethodType === 'card' ? 'بطاقة' : 'كاش'}</dd>
          <dt className="text-laresa-cocoa/70">الدفع</dt>
          <dd><Badge ok={order.isPaid} yes={`مدفوع ${formatDate(order.paidAt)}`} no="غير مدفوع" /></dd>
          <dt className="text-laresa-cocoa/70">التوصيل</dt>
          <dd><Badge ok={order.isDelivered} yes={`تم ${formatDate(order.deliveredAt)}`} no="لم يتم" /></dd>
        </dl>

        <h3 className="font-medium text-laresa-cocoa mb-2">عنوان الشحن</h3>
        <p className="text-sm text-laresa-cocoa/80 mb-6">
          {[addr.details, addr.city, addr.postalCode].filter(Boolean).join('، ') || '—'}
          {addr.phone && <><br />هاتف: <span dir="ltr">{addr.phone}</span></>}
        </p>

        <h3 className="font-medium text-laresa-cocoa mb-2">المنتجات</h3>
        <ul className="divide-y divide-laresa-sand border border-laresa-sand rounded-xl mb-4">
          {(order.cartItems || []).map((item) => (
            <li key={item._id} className="p-3 text-sm flex justify-between gap-3">
              <span>
                {item.product?.title || 'منتج محذوف'}
                {item.color && <span className="text-laresa-cocoa/60"> — {item.color}</span>}
                <span className="text-laresa-cocoa/60"> × {item.quantity}</span>
              </span>
              <span className="shrink-0">{formatPrice(item.price * item.quantity)}</span>
            </li>
          ))}
        </ul>
        <div className="flex justify-between font-semibold text-laresa-cocoa">
          <span>الإجمالي</span>
          <span>{formatPrice(order.totalOrderPrice)}</span>
        </div>
      </aside>
    </div>
  );
}

export default function AdminOrders() {
  const toast = useToast();
  const [orders, setOrders] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [busyId, setBusyId] = useState(null);
  const [selected, setSelected] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    endpoints.orders
      .list({ page, limit: PAGE_SIZE, sort: '-createdAt' })
      .then((res) => {
        setOrders(res.data.data || []);
        setPages(res.data.paginationResult?.numberOfPages || 1);
      })
      .catch((err) => setError(apiErrorMessage(err, 'فشل تحميل الطلبات')))
      .finally(() => setLoading(false));
  }, [page]);

  useEffect(() => {
    load();
  }, [load]);

  const act = async (order, kind) => {
    setBusyId(`${order._id}-${kind}`);
    try {
      const res = kind === 'pay'
        ? await endpoints.orders.markPaid(order._id)
        : await endpoints.orders.markDelivered(order._id);
      const updated = res.data.data;
      setOrders((list) => list.map((o) => (o._id === order._id ? { ...o, ...updated } : o)));
      if (selected?._id === order._id) setSelected((s) => ({ ...s, ...updated }));
      toast.show(kind === 'pay' ? 'تم تأكيد الدفع' : 'تم تأكيد التوصيل');
    } catch (err) {
      toast.show(apiErrorMessage(err), 'error');
    } finally {
      setBusyId(null);
    }
  };

  const visible = orders.filter((o) => {
    if (filter === 'unpaid') return !o.isPaid;
    if (filter === 'undelivered') return !o.isDelivered;
    return true;
  });

  return (
    <div>
      <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
        <h1 className="font-display text-2xl font-semibold text-laresa-cocoa">الطلبات</h1>
        <div className="flex gap-2" role="group" aria-label="تصفية الطلبات">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => setFilter(f.value)}
              aria-pressed={filter === f.value}
              className={`px-3 py-1.5 rounded-full text-sm border ${filter === f.value ? 'bg-laresa-brown text-white border-laresa-brown' : 'border-laresa-sand text-laresa-cocoa hover:bg-laresa-sand/30'}`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <LoadingSpinner className="min-h-[200px]" />
      ) : error ? (
        <div className={`${cardClass} p-6 text-red-700`} role="alert">
          {error}
          <button type="button" onClick={load} className="ms-3 underline">إعادة المحاولة</button>
        </div>
      ) : (
        <div className={`${cardClass} overflow-x-auto`}>
          <table className="w-full text-right text-sm">
            <thead className="bg-laresa-sand/30">
              <tr>
                <th className="p-3 font-medium text-laresa-cocoa">رقم الطلب</th>
                <th className="p-3 font-medium text-laresa-cocoa">العميل</th>
                <th className="p-3 font-medium text-laresa-cocoa">التاريخ</th>
                <th className="p-3 font-medium text-laresa-cocoa">الإجمالي</th>
                <th className="p-3 font-medium text-laresa-cocoa">الدفع</th>
                <th className="p-3 font-medium text-laresa-cocoa">الحالة</th>
                <th className="p-3 font-medium text-laresa-cocoa">إجراء</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((o) => (
                <tr key={o._id} className="border-t border-laresa-sand align-top">
                  <td className="p-3">
                    <button type="button" onClick={() => setSelected(o)} className="text-laresa-brown hover:underline font-mono" aria-label={`تفاصيل الطلب ${shortId(o._id)}`}>
                      #{shortId(o._id)}
                    </button>
                  </td>
                  <td className="p-3">
                    <div>{o.user?.name || '—'}</div>
                    <div className="text-xs text-laresa-cocoa/60 break-all">{o.user?.email}</div>
                  </td>
                  <td className="p-3 whitespace-nowrap">{formatDate(o.createdAt)}</td>
                  <td className="p-3 whitespace-nowrap">{formatPrice(o.totalOrderPrice)}</td>
                  <td className="p-3">{o.paymentMethodType === 'card' ? 'بطاقة' : 'كاش'}</td>
                  <td className="p-3 space-y-1">
                    <div><Badge ok={o.isPaid} yes="مدفوع" no="غير مدفوع" /></div>
                    <div><Badge ok={o.isDelivered} yes="تم التوصيل" no="لم يتم التوصيل" /></div>
                  </td>
                  <td className="p-3">
                    <div className="flex flex-col gap-1.5 items-start">
                      <button
                        type="button"
                        disabled={o.isPaid || busyId === `${o._id}-pay`}
                        onClick={() => act(o, 'pay')}
                        className="text-green-700 hover:underline disabled:opacity-40 disabled:no-underline"
                      >
                        {busyId === `${o._id}-pay` ? 'جاري...' : 'تأكيد الدفع'}
                      </button>
                      <button
                        type="button"
                        disabled={o.isDelivered || busyId === `${o._id}-deliver`}
                        onClick={() => act(o, 'deliver')}
                        className="text-laresa-brown hover:underline disabled:opacity-40 disabled:no-underline"
                      >
                        {busyId === `${o._id}-deliver` ? 'جاري...' : 'تأكيد التوصيل'}
                      </button>
                      <button type="button" onClick={() => setSelected(o)} className="text-laresa-cocoa/70 hover:underline">
                        التفاصيل
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {visible.length === 0 && (
            <p className="p-6 text-laresa-cocoa/70">{orders.length === 0 ? 'مفيش طلبات لسه.' : 'مفيش طلبات بالتصفية دي في الصفحة دي.'}</p>
          )}
        </div>
      )}

      {pages > 1 && (
        <nav className="flex justify-center items-center gap-3 mt-6" aria-label="صفحات الطلبات">
          <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="px-3 py-1.5 rounded-lg border border-laresa-sand disabled:opacity-40">
            السابق
          </button>
          <span className="text-sm text-laresa-cocoa">{page} / {pages}</span>
          <button type="button" disabled={page >= pages} onClick={() => setPage((p) => p + 1)} className="px-3 py-1.5 rounded-lg border border-laresa-sand disabled:opacity-40">
            التالي
          </button>
        </nav>
      )}

      {selected && <OrderDrawer order={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}
