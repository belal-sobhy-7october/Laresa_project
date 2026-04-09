import { Link } from 'react-router-dom';
import { FolderTree, Package } from 'lucide-react';

export default function AdminDashboard() {
  return (
    <div>
      <h1 className="font-display text-2xl font-semibold text-laresa-cocoa mb-6">لوحة التحكم</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Link to="/admin/categories" className="p-6 rounded-xl bg-white border border-laresa-sand shadow-card hover:shadow-soft flex items-center gap-4">
          <div className="p-3 rounded-full bg-laresa-sand/30 text-laresa-brown">
            <FolderTree className="w-8 h-8" />
          </div>
          <div>
            <h2 className="font-medium text-laresa-cocoa">التصنيفات</h2>
            <p className="text-sm text-laresa-cocoa/70">إضافة وتعديل التصنيفات</p>
          </div>
        </Link>
        <Link to="/admin/products" className="p-6 rounded-xl bg-white border border-laresa-sand shadow-card hover:shadow-soft flex items-center gap-4">
          <div className="p-3 rounded-full bg-laresa-sand/30 text-laresa-brown">
            <Package className="w-8 h-8" />
          </div>
          <div>
            <h2 className="font-medium text-laresa-cocoa">المنتجات</h2>
            <p className="text-sm text-laresa-cocoa/70">إضافة وتعديل المنتجات</p>
          </div>
        </Link>
      </div>
    </div>
  );
}
