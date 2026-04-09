import { Link, Outlet, useNavigate } from 'react-router-dom';
import { ShoppingBag, User, Heart, LogOut, Menu, Globe } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';

const linkBase = 'transition-colors duration-200 hover:text-laresa-brown focus-visible:text-laresa-brown py-2';
const btnHover = 'transition-all duration-200 hover:shadow-glow focus-visible:ring-2 focus-visible:ring-laresa-brown focus-visible:ring-offset-2 rounded-full';

export default function Layout() {
  const { user, logout, isLoggedIn } = useAuth();
  const { cartCount } = useCart();
  const { t, locale, setLocale } = useLanguage();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/');
  };

  return (
    <div className="min-h-screen flex flex-col bg-laresa-cream">
      <header className="sticky top-0 z-50 bg-white border-b border-laresa-sand/80 shadow-soft">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between h-14 sm:h-16">
          <Link
            to="/"
            className={`font-display text-2xl font-semibold text-laresa-cocoa ${btnHover} hover:text-laresa-brown`}
            aria-label="Laresa Home"
          >
            Laresa
          </Link>

          <nav className="hidden md:flex items-center gap-5 text-laresa-cocoa/90 text-sm">
            <Link to="/" className={linkBase}>{t('nav.home')}</Link>
            <Link to="/categories" className={linkBase}>{t('nav.categories')}</Link>
            <Link to="/products" className={linkBase}>{t('nav.products')}</Link>
            <Link to="/contact" className={linkBase}>{t('nav.contact')}</Link>
            {isLoggedIn && (
              <>
                {(user?.role === 'admin' || user?.role === 'manager') && (
                  <Link to="/admin" className={`${linkBase} font-medium text-laresa-brown`}>{t('nav.dashboard')}</Link>
                )}
                <Link to="/profile" className={linkBase}>{t('nav.profile')}</Link>
                <Link to="/orders" className={linkBase}>{t('nav.myOrders')}</Link>
                <Link to="/wishlist" className={`${linkBase} flex items-center gap-1`}>
                  <Heart className="w-4 h-4" /> {t('nav.wishlist')}
                </Link>
              </>
            )}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Language switcher */}
            <div className="flex rounded-full border border-laresa-sand bg-laresa-cream/80 p-0.5">
              <button
                type="button"
                onClick={() => setLocale('ar')}
                className={`px-2.5 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${locale === 'ar' ? 'bg-laresa-brown text-white shadow-sm' : 'text-laresa-cocoa hover:bg-laresa-sand/50'}`}
                aria-label="العربية"
                aria-pressed={locale === 'ar'}
              >
                ع
              </button>
              <button
                type="button"
                onClick={() => setLocale('en')}
                className={`px-2.5 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${locale === 'en' ? 'bg-laresa-brown text-white shadow-sm' : 'text-laresa-cocoa hover:bg-laresa-sand/50'}`}
                aria-label="English"
                aria-pressed={locale === 'en'}
              >
                En
              </button>
            </div>

            <Link
              to="/cart"
              className={`relative p-2 rounded-full hover:bg-laresa-sand/50 transition-colors duration-200 text-laresa-cocoa ${btnHover}`}
              aria-label={t('nav.cart')}
            >
              <ShoppingBag className="w-6 h-6" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-5 h-5 rounded-full bg-laresa-gold text-white text-xs flex items-center justify-center font-medium">
                  {cartCount > 9 ? '9+' : cartCount}
                </span>
              )}
            </Link>

            <div className="relative">
              {isLoggedIn ? (
                <>
                  <button
                    onClick={() => setMenuOpen(!menuOpen)}
                    className={`flex items-center gap-2 p-2 rounded-full hover:bg-laresa-sand/50 transition-colors duration-200 text-laresa-cocoa ${btnHover}`}
                    aria-expanded={menuOpen}
                    aria-haspopup="true"
                    aria-label={t('nav.myAccount')}
                  >
                    <User className="w-6 h-6" />
                    <span className="hidden sm:inline text-sm">{user?.name}</span>
                  </button>
                  {menuOpen && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} aria-hidden />
                      <div className="absolute left-0 top-full mt-1 w-48 py-2 bg-white rounded-xl shadow-card-hover border border-laresa-sand z-50 animate-fade-in-up">
                        <Link
                          to="/profile"
                          className="flex items-center gap-2 px-4 py-2.5 hover:bg-laresa-cream text-laresa-cocoa transition-colors"
                          onClick={() => setMenuOpen(false)}
                        >
                          <User className="w-4 h-4" /> {t('auth.profileMenu')}
                        </Link>
                        <Link
                          to="/orders"
                          className="flex items-center gap-2 px-4 py-2.5 hover:bg-laresa-cream text-laresa-cocoa transition-colors"
                          onClick={() => setMenuOpen(false)}
                        >
                          {t('nav.myOrders')}
                        </Link>
                        <button
                          onClick={handleLogout}
                          className="flex items-center gap-2 w-full px-4 py-2.5 hover:bg-laresa-cream text-red-600 transition-colors text-start"
                        >
                          <LogOut className="w-4 h-4" /> {t('nav.logout')}
                        </button>
                      </div>
                    </>
                  )}
                </>
              ) : (
                <Link
                  to="/login"
                  className={`flex items-center gap-2 px-4 py-2 rounded-full bg-laresa-brown text-white hover:bg-laresa-cocoa hover:shadow-glow transition-all duration-200 text-sm ${btnHover}`}
                >
                  <User className="w-4 h-4" /> {t('nav.login')}
                </Link>
              )}
            </div>

            <button
              className={`md:hidden p-2 rounded-lg hover:bg-laresa-sand/50 text-laresa-cocoa transition-colors ${btnHover}`}
              onClick={() => setMobileNavOpen(!mobileNavOpen)}
              aria-label={t('nav.menu')}
              aria-expanded={mobileNavOpen}
            >
              <Menu className="w-6 h-6" />
            </button>
          </div>
        </div>

        {mobileNavOpen && (
          <div className="md:hidden border-t border-laresa-sand bg-white px-4 py-3 flex flex-col gap-1">
            <Link to="/" onClick={() => setMobileNavOpen(false)} className="py-2 text-laresa-cocoa hover:text-laresa-brown">{t('nav.home')}</Link>
            <Link to="/categories" onClick={() => setMobileNavOpen(false)} className="py-2 text-laresa-cocoa hover:text-laresa-brown">{t('nav.categories')}</Link>
            <Link to="/products" onClick={() => setMobileNavOpen(false)} className="py-2 text-laresa-cocoa hover:text-laresa-brown">{t('nav.products')}</Link>
            <Link to="/contact" onClick={() => setMobileNavOpen(false)} className="py-2 text-laresa-cocoa hover:text-laresa-brown">{t('nav.contact')}</Link>
            {isLoggedIn && (
              <>
                {(user?.role === 'admin' || user?.role === 'manager') && (
                  <Link to="/admin" onClick={() => setMobileNavOpen(false)} className="py-2 font-medium text-laresa-brown">{t('nav.dashboard')}</Link>
                )}
                <Link to="/profile" onClick={() => setMobileNavOpen(false)} className="py-2 text-laresa-cocoa hover:text-laresa-brown">{t('nav.profile')}</Link>
                <Link to="/orders" onClick={() => setMobileNavOpen(false)} className="py-2 text-laresa-cocoa hover:text-laresa-brown">{t('nav.myOrders')}</Link>
                <Link to="/wishlist" onClick={() => setMobileNavOpen(false)} className="py-2 text-laresa-cocoa hover:text-laresa-brown">{t('nav.wishlist')}</Link>
              </>
            )}
          </div>
        )}
      </header>

      <main className="flex-1 min-h-[60vh]">
        <Outlet />
      </main>

      <footer className="bg-laresa-cocoa text-laresa-cream mt-auto">
        <div className="max-w-6xl mx-auto px-4 py-8 md:py-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="font-display text-xl font-semibold mb-3">Laresa</h3>
              <p className="text-laresa-cream/90 text-sm">
                {t('footer.tagline')}
              </p>
            </div>
            <div>
              <h3 className="font-display text-lg font-semibold mb-3">{t('nav.quickLinks')}</h3>
              <ul className="space-y-2 text-sm text-laresa-cream/90">
                <li><Link to="/" className="hover:text-white transition-colors">{t('nav.home')}</Link></li>
                <li><Link to="/categories" className="hover:text-white transition-colors">{t('nav.categories')}</Link></li>
                <li><Link to="/products" className="hover:text-white transition-colors">{t('nav.products')}</Link></li>
                <li><Link to="/cart" className="hover:text-white transition-colors">{t('nav.cart')}</Link></li>
                <li><Link to="/contact" className="hover:text-white transition-colors">{t('nav.contact')}</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="font-display text-lg font-semibold mb-3">{t('nav.contact')}</h3>
              <p className="text-sm text-laresa-cream/90">
                {t('footer.contactDesc')}
              </p>
            </div>
          </div>
          <div className="border-t border-laresa-cream/20 mt-8 pt-6 text-center text-sm text-laresa-cream/80">
            © {new Date().getFullYear()} Laresa. {t('footer.rights')}
          </div>
        </div>
      </footer>
    </div>
  );
}
