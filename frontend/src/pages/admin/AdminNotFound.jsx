import { Link } from 'react-router-dom';

export default function AdminNotFound() {
  return (
    <div className="py-16 text-center">
      <p className="font-display text-5xl font-semibold text-laresa-warm" aria-hidden="true">404</p>
      <h1 className="mt-3 font-display text-xl font-semibold text-laresa-cocoa">الصفحة دي مش موجودة في لوحة التحكم</h1>
      <Link to="/admin" className="inline-block mt-6 px-4 py-2 rounded-xl bg-laresa-brown text-white text-sm hover:bg-laresa-cocoa">
        العودة للوحة التحكم
      </Link>
    </div>
  );
}
