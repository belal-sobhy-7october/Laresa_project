import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { LayoutDashboard, FolderTree, Layers, Package, Tag, ShoppingBag, Ticket, Users, LogOut, Menu, X, Store } from 'lucide-react';
import { useAuth, useSignOut } from '../context/AuthContext';
import Logo from './ui/Logo';

const NAV = [
  { to: '/admin', end: true, icon: LayoutDashboard, label: 'الرئيسية' },
  { to: '/admin/orders', icon: ShoppingBag, label: 'الطلبات' },
  { to: '/admin/products', icon: Package, label: 'المنتجات' },
  { to: '/admin/categories', icon: FolderTree, label: 'التصنيفات' },
  { to: '/admin/subcategories', icon: Layers, label: 'التصنيفات الفرعية' },
  { to: '/admin/brands', icon: Tag, label: 'البراندات' },
  { to: '/admin/coupons', icon: Ticket, label: 'الكوبونات' },
  { to: '/admin/users', icon: Users, label: 'المستخدمين' },
];

function SideNav({ onLogout }) {
  const navClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-2xl px-4 py-2.5 text-[15px] transition-colors ${
      isActive ? 'bg-cream-50/10 font-medium text-cream-50' : 'text-cream-50/65 hover:bg-cream-50/5 hover:text-cream-50'
    }`;
  return (
    <div className="flex h-full flex-col">
      <div className="px-5 pb-5 pt-6">
        <Link to="/admin" aria-label="لوحة التحكم">
          <Logo tone="light" />
        </Link>
        <p className="mt-3 text-xs text-gold-300/80">لوحة التحكم</p>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3" aria-label="قائمة لوحة التحكم">
        {NAV.map(({ to, end, icon: Icon, label }) => (
          <NavLink key={to} to={to} end={end} className={navClass}>
            <Icon className="h-[18px] w-[18px]" strokeWidth={1.7} aria-hidden="true" />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="space-y-1 border-t border-cream-50/10 p-3">
        <Link to="/" className="flex items-center gap-3 rounded-2xl px-4 py-2.5 text-sm text-cream-50/65 transition-colors hover:bg-cream-50/5 hover:text-cream-50">
          <Store className="h-[18px] w-[18px]" strokeWidth={1.7} aria-hidden="true" />
          العودة للمتجر
        </Link>
        <button type="button" onClick={onLogout} className="flex w-full items-center gap-3 rounded-2xl px-4 py-2.5 text-sm text-cream-50/65 transition-colors hover:bg-cream-50/5 hover:text-cream-50">
          <LogOut className="flip-rtl h-[18px] w-[18px]" strokeWidth={1.7} aria-hidden="true" />
          خروج
        </button>
      </div>
    </div>
  );
}

export default function AdminLayout() {
  const { user } = useAuth();
  const signOut = useSignOut();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [lastPath, setLastPath] = useState(location.pathname);
  if (lastPath !== location.pathname) {
    setLastPath(location.pathname);
    setOpen(false);
  }

  const handleLogout = signOut;

  return (
    <div className="min-h-screen bg-cream-100 lg:flex">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 bg-ink grain lg:block">
        <SideNav onLogout={handleLogout} />
      </aside>

      {/* Mobile drawer */}
      <div className={`fixed inset-0 z-50 lg:hidden ${open ? '' : 'pointer-events-none'}`} aria-hidden={!open}>
        <div className={`absolute inset-0 bg-ink/40 transition-opacity ${open ? 'opacity-100' : 'opacity-0'}`} onClick={() => setOpen(false)} />
        <aside className={`absolute inset-y-0 right-0 w-72 bg-ink shadow-drawer transition-transform duration-300 ${open ? 'translate-x-0' : 'translate-x-full'}`}>
          <button type="button" onClick={() => setOpen(false)} className="absolute end-3 top-5 rounded-full p-2 text-cream-50/70 hover:bg-cream-50/10" aria-label="إغلاق">
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
          <SideNav onLogout={handleLogout} />
        </aside>
      </div>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line-soft bg-cream-50/90 px-4 backdrop-blur-xl md:px-8">
          <button type="button" onClick={() => setOpen(true)} className="icon-btn -ms-2 lg:hidden" aria-label="القائمة">
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
          <p className="text-sm text-ink-500">
            مرحبًا، <span className="font-medium text-ink">{user?.name}</span>
          </p>
          <span className="ms-auto inline-flex h-9 w-9 items-center justify-center rounded-full bg-ink font-display text-sm text-gold-200">
            {(user?.name || '·').trim()[0]?.toUpperCase()}
          </span>
        </header>
        <main className="p-4 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
