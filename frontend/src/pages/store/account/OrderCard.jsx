import { Link } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import Img from '../../../components/ui/Img';
import { useLanguage } from '../../../context/LanguageContext';
import { formatDate, formatMoney, shortOrderId } from '../../../lib/format';
import { orderItemCount, orderStatus, STATUS_STYLES } from '../../../lib/orders';
import { uploadImageUrl } from '../../../utils/imageUrls';

export function StatusBadge({ order }) {
  const { t } = useLanguage();
  const status = orderStatus(order);
  return (
    <span className={`inline-flex h-7 items-center gap-1.5 rounded-full px-3 text-xs font-medium ring-1 ring-inset ${STATUS_STYLES[status]}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
      {t(`orders.status.${status}`)}
    </span>
  );
}

export default function OrderCard({ order }) {
  const { t, locale } = useLanguage();
  const items = order.cartItems || [];
  const thumbs = items.slice(0, 4);
  return (
    <Link
      to={`/account/orders/${order._id}`}
      className="group block rounded-[24px] border border-line bg-white p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-ink-200 hover:shadow-card sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="num font-display text-lg font-medium" dir="ltr">{shortOrderId(order._id)}</span>
          <StatusBadge order={order} />
        </div>
        <span className="num text-sm text-ink-400">{formatDate(order.createdAt, locale)}</span>
      </div>
      <div className="mt-5 flex items-center justify-between gap-4">
        <div className="flex -space-x-3 rtl:space-x-reverse">
          {thumbs.map((it) => (
            <Img key={it._id} src={uploadImageUrl(it.product?.imageCover, 'products')} alt="" className="h-14 w-14 rounded-2xl ring-[3px] ring-white" />
          ))}
          {items.length > 4 && (
            <span className="num inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-cream-200 text-sm text-ink-500 ring-[3px] ring-white">
              +{items.length - 4}
            </span>
          )}
        </div>
        <div className="text-end">
          <p className="num text-xs text-ink-400">{t('orders.itemsCount', { n: orderItemCount(order) })}</p>
          <p className="num font-display text-lg font-medium">{formatMoney(order.totalOrderPrice, locale)}</p>
        </div>
      </div>
      <div className="mt-5 flex items-center justify-end gap-1 border-t border-line-soft pt-4 text-sm text-ink-500 transition-colors group-hover:text-ink">
        {t('orders.view')}
        <ChevronLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5 ltr:rotate-180 ltr:group-hover:translate-x-0.5" aria-hidden="true" />
      </div>
    </Link>
  );
}
