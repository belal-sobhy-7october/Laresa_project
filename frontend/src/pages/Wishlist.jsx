import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { Heart } from 'lucide-react';
import { endpoints } from '../api/axios';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import usePageTitle from '../hooks/usePageTitle';
import ProtectedRoute from '../components/ProtectedRoute';
import LoadingSpinner from '../components/LoadingSpinner';
import ProductCard from '../components/ProductCard';

function WishlistContent() {
  const { t } = useLanguage();
  const toast = useToast();
  usePageTitle(t('wishlist.title'));

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [removing, setRemoving] = useState(new Set());

  useEffect(() => {
    let active = true;
    endpoints.wishlist
      .list()
      .then((res) => { if (active) setProducts(res.data.data || []); })
      .catch((err) => {
        if (active) {
          setError(err.response?.data?.message || t('common.error'));
          setProducts([]);
        }
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [t]);

  const remove = async (productId) => {
    setRemoving((prev) => new Set([...prev, productId]));
    try {
      await endpoints.wishlist.remove(productId);
      setProducts((prev) => prev.filter((p) => p._id !== productId));
      toast.show(t('wishlist.remove'));
    } catch (err) {
      toast.show(err.response?.data?.message || t('common.error'), 'error');
    } finally {
      setRemoving((prev) => { const next = new Set(prev); next.delete(productId); return next; });
    }
  };

  if (loading) return <LoadingSpinner className="min-h-[40vh]" />;

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="font-display text-3xl font-semibold text-laresa-cocoa mb-6">{t('wishlist.title')}</h1>
      {error && <p className="text-red-600 text-sm mb-4">{error}</p>}
      {products.length === 0 ? (
        <div className="text-center py-16">
          <Heart className="w-16 h-16 mx-auto text-laresa-sand mb-4" aria-hidden />
          <p className="text-laresa-cocoa/70">{t('wishlist.empty')}</p>
          <Link
            to="/products"
            className="inline-block mt-4 text-laresa-brown font-medium hover:underline rounded"
          >
            {t('wishlist.browseProducts')}
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {products.map((p) => (
            <div key={p._id} className="relative group">
              <button
                type="button"
                onClick={() => remove(p._id)}
                disabled={removing.has(p._id)}
                className="absolute top-2 left-2 z-10 p-2 rounded-full bg-white/90 text-red-500 hover:bg-red-50 shadow-card transition-colors disabled:opacity-50"
                aria-label={t('wishlist.remove')}
              >
                <Heart className="w-5 h-5 fill-current" />
              </button>
              <div className={`pt-10 ${removing.has(p._id) ? 'opacity-60' : ''}`}>
                <ProductCard product={p} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Wishlist() {
  return (
    <ProtectedRoute>
      <WishlistContent />
    </ProtectedRoute>
  );
}
