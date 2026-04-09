import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { Heart } from 'lucide-react';
import { endpoints } from '../api/axios';
import { useLanguage } from '../context/LanguageContext';
import usePageTitle from '../hooks/usePageTitle';
import ProtectedRoute from '../components/ProtectedRoute';
import LoadingSpinner from '../components/LoadingSpinner';
import ProductCard from '../components/ProductCard';

function WishlistContent() {
  const { t } = useLanguage();
  usePageTitle(t('wishlist.title'));

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    endpoints.wishlist
      .list()
      .then((res) => setProducts(res.data.data || []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, []);

  const remove = async (productId) => {
    try {
      await endpoints.wishlist.remove(productId);
      setProducts((prev) => prev.filter((p) => p._id !== productId));
    } catch (_) {}
  };

  if (loading) return <LoadingSpinner className="min-h-[40vh]" />;

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="font-display text-3xl font-semibold text-laresa-cocoa mb-6">{t('wishlist.title')}</h1>
      {products.length === 0 ? (
        <div className="text-center py-16">
          <Heart className="w-16 h-16 mx-auto text-laresa-sand mb-4" aria-hidden />
          <p className="text-laresa-cocoa/70">{t('wishlist.empty')}</p>
          <Link
            to="/products"
            className="inline-block mt-4 text-laresa-brown font-medium hover:underline focus-visible:ring-2 focus-visible:ring-laresa-brown focus-visible:ring-offset-2 rounded"
          >
            {t('wishlist.browseProducts')}
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {products.map((p) => (
            <div key={p._id} className="relative group">
              <button
                type="button"
                onClick={() => remove(p._id)}
                className="absolute top-2 left-2 z-10 p-2 rounded-full bg-white/90 text-red-500 hover:bg-red-50 shadow-card transition-colors focus-visible:ring-2 focus-visible:ring-red-400 focus-visible:ring-offset-2"
                aria-label={t('wishlist.remove')}
              >
                <Heart className="w-5 h-5 fill-current" />
              </button>
              <div className="pt-10">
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
