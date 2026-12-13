import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes, useParams } from 'react-router-dom';
import StoreLayout from './components/layout/StoreLayout';
import ScrollToTop from './components/layout/ScrollToTop';
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';
import { PageLoader } from './components/ui/Spinner';
import Home from './pages/store/Home';
import Shop from './pages/store/Shop';
import ProductDetail from './pages/store/ProductDetail';

const Categories = lazy(() => import('./pages/store/Categories'));
const Cart = lazy(() => import('./pages/store/Cart'));
const Checkout = lazy(() => import('./pages/store/Checkout'));
const Contact = lazy(() => import('./pages/store/Contact'));
const NotFound = lazy(() => import('./pages/store/NotFound'));
const ImageCredits = lazy(() => import('./pages/store/ImageCredits'));
const Login = lazy(() => import('./pages/store/auth/Login'));
const Signup = lazy(() => import('./pages/store/auth/Signup'));
const ForgotPassword = lazy(() => import('./pages/store/auth/ForgotPassword'));
const AccountLayout = lazy(() => import('./pages/store/account/AccountLayout'));
const Overview = lazy(() => import('./pages/store/account/Overview'));
const Orders = lazy(() => import('./pages/store/account/Orders'));
const OrderDetail = lazy(() => import('./pages/store/account/OrderDetail'));
const Addresses = lazy(() => import('./pages/store/account/Addresses'));
const Wishlist = lazy(() => import('./pages/store/account/Wishlist'));
const Profile = lazy(() => import('./pages/store/account/Profile'));
const Password = lazy(() => import('./pages/store/account/Password'));

const AdminLayout = lazy(() => import('./components/AdminLayout'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const AdminCategories = lazy(() => import('./pages/admin/AdminCategories'));
const AdminProducts = lazy(() => import('./pages/admin/AdminProducts'));
const AdminOrders = lazy(() => import('./pages/admin/AdminOrders'));
const AdminUsers = lazy(() => import('./pages/admin/AdminUsers'));
const AdminCoupons = lazy(() => import('./pages/admin/AdminCoupons'));
const AdminBrands = lazy(() => import('./pages/admin/AdminBrands'));
const AdminSubcategories = lazy(() => import('./pages/admin/AdminSubcategories'));
const AdminNotFound = lazy(() => import('./pages/admin/AdminNotFound'));

/* Old URLs keep working. */
function CategoryRedirect() {
  const { id } = useParams();
  return <Navigate to={`/products?category=${id}`} replace />;
}
function OrderRedirect() {
  const { id } = useParams();
  return <Navigate to={`/account/orders/${id}`} replace />;
}

const guard = (el) => <ProtectedRoute>{el}</ProtectedRoute>;

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route element={<StoreLayout />}>
            <Route index element={<Home />} />
            <Route path="products" element={<Shop />} />
            <Route path="products/:id" element={<ProductDetail />} />
            <Route path="categories" element={<Categories />} />
            <Route path="categories/:id" element={<CategoryRedirect />} />
            <Route path="cart" element={<Cart />} />
            <Route path="checkout" element={guard(<Checkout />)} />
            <Route path="login" element={<Login />} />
            <Route path="signup" element={<Signup />} />
            <Route path="forgot-password" element={<ForgotPassword />} />
            <Route path="account" element={guard(<AccountLayout />)}>
              <Route index element={<Overview />} />
              <Route path="orders" element={<Orders />} />
              <Route path="orders/:id" element={<OrderDetail />} />
              <Route path="addresses" element={<Addresses />} />
              <Route path="wishlist" element={<Wishlist />} />
              <Route path="profile" element={<Profile />} />
              <Route path="password" element={<Password />} />
            </Route>
            <Route path="profile" element={<Navigate to="/account/profile" replace />} />
            <Route path="profile/addresses" element={<Navigate to="/account/addresses" replace />} />
            <Route path="profile/change-password" element={<Navigate to="/account/password" replace />} />
            <Route path="orders" element={<Navigate to="/account/orders" replace />} />
            <Route path="orders/:id" element={<OrderRedirect />} />
            <Route path="wishlist" element={<Navigate to="/account/wishlist" replace />} />
            <Route path="contact" element={<Contact />} />
            <Route path="image-credits" element={<ImageCredits />} />
            <Route path="*" element={<NotFound />} />
          </Route>

          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminLayout />
              </AdminRoute>
            }
          >
            <Route index element={<AdminDashboard />} />
            <Route path="categories" element={<AdminCategories />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="subcategories" element={<AdminSubcategories />} />
            <Route path="brands" element={<AdminBrands />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="coupons" element={<AdminCoupons />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="*" element={<AdminNotFound />} />
          </Route>
        </Routes>
      </Suspense>
    </>
  );
}
