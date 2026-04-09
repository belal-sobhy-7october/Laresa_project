import { Link, useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { endpoints } from '../api/axios';
import ProtectedRoute from '../components/ProtectedRoute';
import LoadingSpinner from '../components/LoadingSpinner';

function OrderDetailContent() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    endpoints.orders
      .get(id)
      .then((res) => setOrder(res.data.data))
      .catch((err) => setError(err.response?.data?.message || 'الطلب غير موجود'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingSpinner className="min-h-[40vh]" />;
  if (error || !order) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12 text-center">
        <p className="text-red-600">{error || 'الطلب غير موجود'}</p>
        <Link to="/orders" className="text-laresa-brown mt-4 inline-block">← طلباتي</Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <Link to="/orders" className="text-laresa-brown hover:underline text-sm mb-6 inline-block">← طلباتي</Link>
      <h1 className="font-display text-2xl font-semibold text-laresa-cocoa mb-6">تفاصيل الطلب</h1>
      <div className="p-6 rounded-2xl bg-white border border-laresa-sand shadow-card space-y-4">
        <p><span className="text-laresa-cocoa/70">التاريخ:</span> {new Date(order.createdAt).toLocaleDateString('ar-EG')}</p>
        <p><span className="text-laresa-cocoa/70">المجموع:</span> <strong className="text-laresa-brown">{order.totalOrderPrice} ج.م</strong></p>
        <p><span className="text-laresa-cocoa/70">الحالة:</span> {order.isPaid ? 'تم الدفع' : 'لم يُدفع'} — {order.isDelivered ? 'تم التوصيل' : 'قيد التوصيل'}</p>
        {order.shippingAddress && (
          <div>
            <p className="text-laresa-cocoa/70 mb-1">عنوان التوصيل:</p>
            <p>{order.shippingAddress.details}</p>
            <p>{order.shippingAddress.phone}</p>
            {order.shippingAddress.city && <p>{order.shippingAddress.city}</p>}
          </div>
        )}
        <div className="border-t border-laresa-sand pt-4">
          <p className="font-medium text-laresa-cocoa mb-2">المنتجات:</p>
          <ul className="space-y-2">
            {order.cartItems?.map((item) => (
              <li key={item._id} className="flex justify-between text-sm">
                <span>{item.product?.title} × {item.quantity}</span>
                <span>{item.price * item.quantity} ج.م</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export default function OrderDetail() {
  return (
    <ProtectedRoute>
      <OrderDetailContent />
    </ProtectedRoute>
  );
}
