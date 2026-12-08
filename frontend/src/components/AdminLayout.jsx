import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, FolderTree, Layers, Package, Tag, ShoppingBag, Ticket, Users, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navClass = ({ isActive }) =>
    `flex items-center gap-2 px-3 py-2 rounded-lg transition ${isActive ? 'bg-white/20 font-medium' : 'hover:bg-white/10'}`;

  return (
    <div className="min-h-screen flex bg-laresa-cream">
      <aside className="w-56 bg-laresa-cocoa text-white flex flex-col shrink-0">
        <div className="p-4 border-b border-white/10">
          <Link to="/admin" className="font-display text-xl font-semibold">لوحة الأدمن</Link>
        </div>
        <nav className="p-3 flex-1 space-y-1" aria-label="قائمة لوحة التحكم">
          <NavLink to="/admin" end className={navClass}>
            <LayoutDashboard className="w-5 h-5" /> الرئيسية
          </NavLink>
          <NavLink to="/admin/categories" className={navClass}>
            <FolderTree className="w-5 h-5" /> التصنيفات
          </NavLink>
          <NavLink to="/admin/orders" className={navClass}>
            <ShoppingBag className="w-5 h-5" aria-hidden="true" /> الطلبات
          </NavLink>
          <NavLink to="/admin/products" className={navClass}>
            <Package className="w-5 h-5" aria-hidden="true" /> المنتجات
          </NavLink>
          <NavLink to="/admin/subcategories" className={navClass}>
            <Layers className="w-5 h-5" aria-hidden="true" /> التصنيفات الفرعية
          </NavLink>
          <NavLink to="/admin/brands" className={navClass}>
            <Tag className="w-5 h-5" aria-hidden="true" /> البراندات
          </NavLink>
          <NavLink to="/admin/coupons" className={navClass}>
            <Ticket className="w-5 h-5" aria-hidden="true" /> الكوبونات
          </NavLink>
          <NavLink to="/admin/users" className={navClass}>
            <Users className="w-5 h-5" aria-hidden="true" /> المستخدمين
          </NavLink>
        </nav>
        <div className="p-3 border-t border-white/10">
          <Link to="/" className="block px-3 py-2 rounded-lg hover:bg-white/10 text-sm">← العودة للمتجر</Link>
          <button onClick={handleLogout} className="flex items-center gap-2 w-full px-3 py-2 rounded-lg hover:bg-white/10 text-sm mt-1">
            <LogOut className="w-4 h-4" /> خروج
          </button>
        </div>
      </aside>
      <main className="flex-1 p-6 overflow-auto">
        <div className="mb-4 text-sm text-laresa-cocoa/70">مرحباً، {user?.name}</div>
        <Outlet />
      </main>
    </div>
  );
}
