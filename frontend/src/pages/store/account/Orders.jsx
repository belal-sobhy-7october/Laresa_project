import { Link } from 'react-router-dom';
import { Package, RotateCcw } from 'lucide-react';
import OrderCard from './OrderCard';
import { AccountHeading } from './AccountLayout';
import EmptyState from '../../../components/ui/EmptyState';
import { useLanguage } from '../../../context/LanguageContext';
import usePageTitle from '../../../hooks/usePageTitle';
import useRequest from '../../../hooks/useRequest';
import { endpoints } from '../../../api/axios';

const NO_ORDERS = [];

export function useMyOrders(limit = 50) {
  const req = useRequest(`orders:${limit}`, () => endpoints.orders.list({ sort: '-createdAt', limit }).then((res) => res.data.data || []));
  return { orders: req.data || NO_ORDERS, loading: req.loading, error: req.error, reload: () => req.reload() };
}

export default function Orders() {
  const { t } = useLanguage();
  usePageTitle(t('orders.title'));
  const { orders, loading, error, reload } = useMyOrders();

  return (
    <div>
      <AccountHeading title={t('orders.title')} body={!loading && orders.length ? t('orders.subtitle', { n: orders.length }) : null} />
      {loading ? (
        <div className="space-y-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className="skeleton h-44 rounded-[24px]" />
          ))}
        </div>
      ) : error ? (
        <EmptyState icon={RotateCcw} title={t('errors.loadFailed')} body={t('errors.network')}>
          <button type="button" onClick={reload} className="btn btn-md btn-primary">{t('common.retry')}</button>
        </EmptyState>
      ) : orders.length ? (
        <div className="space-y-4">
          {orders.map((o) => (
            <OrderCard key={o._id} order={o} />
          ))}
        </div>
      ) : (
        <div className="rounded-[28px] border border-line bg-white/60">
          <EmptyState icon={Package} title={t('orders.emptyTitle')} body={t('orders.emptyBody')}>
            <Link to="/products" className="btn btn-md btn-primary">{t('cart.startShopping')}</Link>
          </EmptyState>
        </div>
      )}
    </div>
  );
}
