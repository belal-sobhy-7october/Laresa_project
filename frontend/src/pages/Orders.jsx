import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { endpoints } from '../api/axios';
import ProtectedRoute from '../components/ProtectedRoute';
import LoadingSpinner from '../components/LoadingSpinner';
import { useLocation } from 'react-router-dom';

function OrdersContent() {
  const location = useLocation();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    endpoints.orders
      .list()
      .then((res) => setOrders(res.data.data || []))
      .catch((err) => setError(err.response?.data?.message || 'حدث خطأ'))
      .finally(() => setLoading(false));
  }, []);

  const successMessage = location.state?.message;

  if (loading) return <LoadingSpinner className="min-h-[40vh]" />;
  if (error) return <div className="max-w-6xl mx-auto px-4 py-12 text-center text-red-600">{error}</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="font-display text-3xl font-semibold text-laresa-cocoa mb-6">طلباتي</h1>
      {successMessage && (
        <p className="mb-4 p-3 rounded-lg bg-green-50 text-green-700 border border-green-200">{successMessage}</p>
      )}
      {orders.length === 0 ? (
        <p className="text-laresa-cocoa/70">لا توجد طلبات بعد. <Link to="/products" className="text-laresa-brown hover:underline">تصفح المنتجات</Link></p>
      ) : (
        <ul className="space-y-4">
          {orders.map((order) => (
            <li key={order._id} className="p-6 rounded-xl bg-white border border-laresa-sand shadow-card">
              <div className="flex flex-wrap justify-between gap-2 mb-3">
                <span className="font-medium text-laresa-cocoa">طلب #{order._id.slice(-6)}</span>
                <span className="text-sm text-laresa-cocoa/70">
                  {new Date(order.createdAt).toLocaleDateString('ar-EG')}
                </span>
              </div>
              <p className="text-laresa-brown font-semibold">{order.totalOrderPrice} ج.م</p>
              <p className="text-sm text-laresa-cocoa/70 mt-1">
                {order.isPaid ? 'تم الدفع' : 'لم يُدفع بعد'} — {order.isDelivered ? 'تم التوصيل' : 'قيد التوصيل'}
              </p>
              <Link to={`/orders/${order._id}`} className="inline-block mt-3 text-sm text-laresa-brown hover:underline">
                تفاصيل الطلب
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function Orders() {
  return (
    <ProtectedRoute>
      <OrdersContent />
    </ProtectedRoute>
  );
}
