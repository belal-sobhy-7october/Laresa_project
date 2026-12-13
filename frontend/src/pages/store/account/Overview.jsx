import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, Heart, MapPin, UserRound, KeyRound, MessageCircle, ArrowUpRight, ArrowRight } from 'lucide-react';
import OrderCard from './OrderCard';
import { useMyOrders } from './Orders';
import { useLanguage } from '../../../context/LanguageContext';
import { useAuth } from '../../../context/AuthContext';
import { useWishlist } from '../../../context/WishlistContext';
import usePageTitle from '../../../hooks/usePageTitle';
import { endpoints } from '../../../api/axios';
import { whatsappLink } from '../../../lib/site';

export default function Overview() {
  const { t } = useLanguage();
  usePageTitle(t('account.title'));
  const { user } = useAuth();
  const wishlist = useWishlist();
  const { orders, loading } = useMyOrders(20);
  const [addressCount, setAddressCount] = useState(null);
  const first = (user?.name || '').trim().split(/\s+/)[0];

  useEffect(() => {
    endpoints.addresses
      .list()
      .then((res) => setAddressCount((res.data.data || []).length))
      .catch(() => setAddressCount(0));
  }, []);

  const stats = [
    { to: '/account/orders', icon: Package, value: loading ? '—' : orders.length, label: t('account.statOrders') },
    { to: '/account/wishlist', icon: Heart, value: wishlist.count, label: t('account.statWishlist') },
    { to: '/account/addresses', icon: MapPin, value: addressCount ?? '—', label: t('account.statAddresses') },
  ];
  const links = [
    { to: '/account/profile', icon: UserRound, label: t('account.profile'), body: t('profile.subtitle') },
    { to: '/account/password', icon: KeyRound, label: t('account.password'), body: t('password.subtitle') },
  ];

  return (
    <div>
      <div className="mb-8">
        <p className="eyebrow mb-3 font-serif text-sm normal-case italic tracking-[0.08em]">{t('account.title')}</p>
        <h1 className="text-display-md">{t('account.hello', { name: first })}</h1>
        <p className="mt-2 text-[15px] text-ink-500">{t('account.overviewBody')}</p>
      </div>

      <div className="grid grid-cols-3 gap-3 md:gap-5">
        {stats.map(({ to, icon: Icon, value, label }) => (
          <Link key={to} to={to} className="group rounded-[24px] border border-line bg-white p-4 transition-all hover:-translate-y-0.5 hover:shadow-card md:p-6">
            <div className="flex items-center justify-between">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-gold-50 text-gold-600 ring-1 ring-gold-200/60">
                <Icon className="h-[18px] w-[18px]" strokeWidth={1.7} aria-hidden="true" />
              </span>
              <ArrowUpRight className="flip-rtl hidden h-4 w-4 text-ink-300 transition-colors group-hover:text-ink sm:block" aria-hidden="true" />
            </div>
            <p className="num mt-4 font-display text-3xl font-medium md:text-4xl">{value}</p>
            <p className="mt-1 text-xs text-ink-500 md:text-sm">{label}</p>
          </Link>
        ))}
      </div>

      <section className="mt-12" aria-labelledby="recent-orders">
        <div className="mb-5 flex items-center justify-between">
          <h2 id="recent-orders" className="text-xl">{t('account.recentOrders')}</h2>
          {orders.length > 0 && (
            <Link to="/account/orders" className="link-underline text-sm">
              {t('common.viewAll')}
              <ArrowRight className="flip-rtl h-4 w-4" aria-hidden="true" />
            </Link>
          )}
        </div>
        {loading ? (
          <div className="skeleton h-44 rounded-[24px]" />
        ) : orders.length ? (
          <div className="space-y-4">
            {orders.slice(0, 2).map((o) => (
              <OrderCard key={o._id} order={o} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-start gap-4 rounded-[24px] border border-dashed border-line-strong p-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[15px] text-ink-500">{t('orders.emptyBody')}</p>
            <Link to="/products" className="btn btn-md btn-primary shrink-0">{t('cart.startShopping')}</Link>
          </div>
        )}
      </section>

      <section className="mt-12 grid gap-4 md:grid-cols-3" aria-label={t('account.quickLinks')}>
        {links.map(({ to, icon: Icon, label, body }) => (
          <Link key={to} to={to} className="group flex items-start gap-4 rounded-[24px] border border-line bg-white p-5 transition-all hover:-translate-y-0.5 hover:shadow-card">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cream-200 text-ink">
              <Icon className="h-[18px] w-[18px]" strokeWidth={1.7} aria-hidden="true" />
            </span>
            <span>
              <span className="block font-medium">{label}</span>
              <span className="mt-1 block text-xs leading-5 text-ink-500">{body}</span>
            </span>
          </Link>
        ))}
        <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="group flex items-start gap-4 rounded-[24px] bg-ink p-5 text-cream-50 transition-all hover:-translate-y-0.5">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-pistachio-500/20 text-pistachio-100">
            <MessageCircle className="h-[18px] w-[18px]" aria-hidden="true" />
          </span>
          <span>
            <span className="block font-medium">{t('nav.helpTitle')}</span>
            <span className="mt-1 block text-xs leading-5 text-cream-50/60">{t('nav.helpBody')}</span>
          </span>
        </a>
      </section>
    </div>
  );
}
