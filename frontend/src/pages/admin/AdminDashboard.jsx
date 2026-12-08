import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle, Banknote, FolderTree, Layers, Package, ShoppingBag, Tag, Ticket, Truck, Users,
} from 'lucide-react';
import { endpoints } from '../../api/axios';
import LoadingSpinner from '../../components/LoadingSpinner';
import { apiErrorMessage, cardClass, fetchAllPages, formatDate, formatPrice, shortId } from '../../utils/admin';

const LOW_STOCK = 5;

/** With limit=1 the API's numberOfPages equals the total row count. */
const countOf = (res) => res.data.paginationResult?.numberOfPages ?? (res.data.data || []).length;

function Stat({ icon: Icon, label, value, to, tone = 'default' }) {
  const toneClass = tone === 'warn' ? 'bg-amber-100 text-amber-700' : 'bg-laresa-sand/30 text-laresa-brown';
  const body = (
    <>
      <div className={`p-3 rounded-full ${toneClass}`}><Icon className="w-6 h-6" aria-hidden="true" /></div>
      <div>
        <p className="text-sm text-laresa-cocoa/70">{label}</p>
        <p className="text-xl font-semibold text-laresa-cocoa">{value}</p>
      </div>
    </>
  );
  const cls = `${cardClass} p-5 flex items-center gap-4`;
  return to ? <Link to={to} className={`${cls} hover:shadow-soft`}>{body}</Link> : <div className={cls}>{body}</div>;
}

const SECTIONS = [
  { to: '/admin/orders', icon: ShoppingBag, label: 'الطلبات' },
  { to: '/admin/products', icon: Package, label: 'المنتجات' },
  { to: '/admin/categories', icon: FolderTree, label: 'التصنيفات' },
  { to: '/admin/subcategories', icon: Layers, label: 'التصنيفات الفرعية' },
  { to: '/admin/brands', icon: Tag, label: 'البراندات' },
  { to: '/admin/coupons', icon: Ticket, label: 'الكوبونات' },
  { to: '/admin/users', icon: Users, label: 'المستخدمين' },
];

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetchAllPages(endpoints.products.list),
      endpoints.categories.list({ limit: 1 }),
      endpoints.adminUsers.list({ limit: 1 }),
      fetchAllPages(endpoints.orders.list, { sort: '-createdAt' }),
    ])
      .then(([products, catRes, userRes, orders]) => {
        if (cancelled) return;
        setStats({
          products: products.length,
          lowStock: products.filter((p) => Number(p.quantity) <= LOW_STOCK).sort((a, b) => a.quantity - b.quantity),
          categories: countOf(catRes),
          users: countOf(userRes),
          orders: orders.length,
          unpaid: orders.filter((o) => !o.isPaid).length,
          undelivered: orders.filter((o) => !o.isDelivered).length,
          revenue: orders.filter((o) => o.isPaid).reduce((sum, o) => sum + Number(o.totalOrderPrice || 0), 0),
          latest: orders.slice(0, 5),
        });
      })
      .catch((err) => !cancelled && setError(apiErrorMessage(err, 'فشل تحميل الإحصائيات')))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const load = () => {
    setLoading(true);
    setError('');
    setReloadKey((k) => k + 1);
  };

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold text-laresa-cocoa mb-6">لوحة التحكم</h1>

      {loading ? (
        <LoadingSpinner className="min-h-[200px]" />
      ) : error ? (
        <div className={`${cardClass} p-6 text-red-700 mb-6`} role="alert">
          {error} <button type="button" onClick={load} className="underline">إعادة المحاولة</button>
        </div>
      ) : (
        <>
          <section aria-label="إحصائيات" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
            <Stat icon={Banknote} label="إيرادات الطلبات المدفوعة" value={formatPrice(stats.revenue)} />
            <Stat icon={ShoppingBag} label="كل الطلبات" value={stats.orders} to="/admin/orders" />
            <Stat icon={AlertTriangle} label="طلبات غير مدفوعة" value={stats.unpaid} to="/admin/orders" tone={stats.unpaid ? 'warn' : 'default'} />
            <Stat icon={Truck} label="طلبات لم تُوصَّل" value={stats.undelivered} to="/admin/orders" tone={stats.undelivered ? 'warn' : 'default'} />
            <Stat icon={Package} label="المنتجات" value={stats.products} to="/admin/products" />
            <Stat icon={FolderTree} label="التصنيفات" value={stats.categories} to="/admin/categories" />
            <Stat icon={Users} label="المستخدمين" value={stats.users} to="/admin/users" />
            <Stat icon={AlertTriangle} label={`منتجات مخزونها ${LOW_STOCK} أو أقل`} value={stats.lowStock.length} tone={stats.lowStock.length ? 'warn' : 'default'} />
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <section className={`${cardClass} p-5`} aria-labelledby="latest-orders">
              <div className="flex justify-between items-center mb-3">
                <h2 id="latest-orders" className="font-medium text-laresa-cocoa">آخر الطلبات</h2>
                <Link to="/admin/orders" className="text-sm text-laresa-brown hover:underline">عرض الكل</Link>
              </div>
              {stats.latest.length === 0 ? (
                <p className="text-sm text-laresa-cocoa/70">مفيش طلبات لسه.</p>
              ) : (
                <ul className="divide-y divide-laresa-sand text-sm">
                  {stats.latest.map((o) => (
                    <li key={o._id} className="py-2 flex justify-between gap-3">
                      <span>
                        <span className="font-mono">#{shortId(o._id)}</span> — {o.user?.name || '—'}
                        <span className="block text-xs text-laresa-cocoa/60">{formatDate(o.createdAt, true)}</span>
                      </span>
                      <span className="text-left shrink-0">
                        {formatPrice(o.totalOrderPrice)}
                        <span className={`block text-xs ${o.isPaid ? 'text-green-700' : 'text-amber-700'}`}>{o.isPaid ? 'مدفوع' : 'غير مدفوع'}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className={`${cardClass} p-5`} aria-labelledby="low-stock">
              <div className="flex justify-between items-center mb-3">
                <h2 id="low-stock" className="font-medium text-laresa-cocoa">مخزون قليل</h2>
                <Link to="/admin/products" className="text-sm text-laresa-brown hover:underline">إدارة المنتجات</Link>
              </div>
              {stats.lowStock.length === 0 ? (
                <p className="text-sm text-laresa-cocoa/70">كل المنتجات مخزونها كويس.</p>
              ) : (
                <ul className="divide-y divide-laresa-sand text-sm">
                  {stats.lowStock.slice(0, 8).map((p) => (
                    <li key={p._id} className="py-2 flex justify-between gap-3">
                      <Link to={`/products/${p._id}`} className="hover:underline">{p.title}</Link>
                      <span className={Number(p.quantity) === 0 ? 'text-red-600 font-medium' : 'text-amber-700'}>
                        {Number(p.quantity) === 0 ? 'نفد' : `${p.quantity} قطعة`}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </>
      )}

      <h2 className="font-medium text-laresa-cocoa mb-3">الأقسام</h2>
      <nav aria-label="أقسام لوحة التحكم" className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {SECTIONS.map(({ to, icon: Icon, label }) => (
          <Link key={to} to={to} className={`${cardClass} p-4 flex items-center gap-3 hover:shadow-soft`}>
            <Icon className="w-5 h-5 text-laresa-brown" aria-hidden="true" />
            <span className="text-laresa-cocoa">{label}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
