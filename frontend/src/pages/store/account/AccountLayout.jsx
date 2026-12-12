import { NavLink, Outlet } from 'react-router-dom';
import { LayoutGrid, Package, MapPin, Heart, UserRound, KeyRound, LogOut, LayoutDashboard } from 'lucide-react';
import { useLanguage } from '../../../context/LanguageContext';
import { useAuth, useSignOut } from '../../../context/AuthContext';
import { formatDate } from '../../../lib/format';

export const ACCOUNT_NAV = [
  { to: '/account', end: true, icon: LayoutGrid, key: 'account.overview' },
  { to: '/account/orders', icon: Package, key: 'account.orders' },
  { to: '/account/wishlist', icon: Heart, key: 'account.wishlist' },
  { to: '/account/addresses', icon: MapPin, key: 'account.addresses' },
  { to: '/account/profile', icon: UserRound, key: 'account.profile' },
  { to: '/account/password', icon: KeyRound, key: 'account.password' },
];

export default function AccountLayout() {
  const { t, locale } = useLanguage();
  const { user } = useAuth();
  const signOut = useSignOut();
  const isAdmin = user?.role === 'admin' || user?.role === 'manager';
  const initial = (user?.name || '·').trim()[0]?.toUpperCase();

  return (
    <div className="shell pb-10 pt-6 md:pt-10">
      <div className="lg:grid lg:grid-cols-[272px_minmax(0,1fr)] lg:gap-12 xl:gap-16">
        <aside className="hidden lg:block">
          <div className="sticky top-[104px] space-y-4">
            <div className="relative overflow-hidden rounded-[28px] bg-ink p-6 text-cream-50 grain">
              <span className="pointer-events-none absolute -end-10 -top-10 h-36 w-36 rounded-full bg-gold-500/25 blur-2xl" aria-hidden="true" />
              <span className="relative inline-flex h-14 w-14 items-center justify-center rounded-full bg-gold-500/20 font-display text-xl text-gold-200 ring-1 ring-gold-300/40">
                {initial}
              </span>
              <p className="relative mt-4 truncate text-lg text-cream-50">{user?.name}</p>
              <p className="relative truncate text-xs text-cream-50/60" dir="ltr">{user?.email}</p>
              {user?.createdAt && (
                <p className="relative mt-3 text-xs text-gold-300/90">{t('account.memberSince', { date: formatDate(user.createdAt, locale, { day: undefined }) })}</p>
              )}
            </div>
            <nav aria-label={t('account.title')} className="rounded-[28px] border border-line bg-white p-2">
              {ACCOUNT_NAV.map(({ to, end, icon: Icon, key }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-2xl px-4 py-3 text-[15px] transition-colors ${
                      isActive ? 'bg-cream-200 font-medium text-ink' : 'text-ink-500 hover:bg-cream-100 hover:text-ink'
                    }`
                  }
                >
                  <Icon className="h-[18px] w-[18px]" strokeWidth={1.7} aria-hidden="true" />
                  {t(key)}
                </NavLink>
              ))}
              <div className="my-1 h-px bg-line-soft" />
              {isAdmin && (
                <NavLink to="/admin" className="flex items-center gap-3 rounded-2xl px-4 py-3 text-[15px] text-ink-500 transition-colors hover:bg-cream-100 hover:text-ink">
                  <LayoutDashboard className="h-[18px] w-[18px]" strokeWidth={1.7} aria-hidden="true" />
                  {t('nav.admin')}
                </NavLink>
              )}
              <button type="button" onClick={signOut} className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-[15px] text-berry-600 transition-colors hover:bg-berry-50">
                <LogOut className="flip-rtl h-[18px] w-[18px]" strokeWidth={1.7} aria-hidden="true" />
                {t('account.logout')}
              </button>
            </nav>
          </div>
        </aside>

        <div className="min-w-0">
          <nav aria-label={t('account.title')} className="no-scrollbar -mx-4 mb-8 flex gap-2 overflow-x-auto px-4 sm:-mx-6 sm:px-6 lg:hidden">
            {ACCOUNT_NAV.map(({ to, end, icon: Icon, key }) => (
              <NavLink key={to} to={to} end={end} className={({ isActive }) => `chip shrink-0 gap-2 ${isActive ? 'chip-active' : ''}`}>
                <Icon className="h-4 w-4" aria-hidden="true" />
                {t(key)}
              </NavLink>
            ))}
          </nav>
          <Outlet />
        </div>
      </div>
    </div>
  );
}

export function AccountHeading({ title, body, action }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-display-md">{title}</h1>
        {body ? <p className="mt-2 text-[15px] text-ink-500">{body}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
