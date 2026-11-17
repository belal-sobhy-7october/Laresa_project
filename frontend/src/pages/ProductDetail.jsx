import { useParams, Link, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { Heart, ShoppingBag, Star } from 'lucide-react';
import { endpoints } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { useLanguage } from '../context/LanguageContext';
import usePageTitle from '../hooks/usePageTitle';
import LoadingSpinner from '../components/LoadingSpinner';

export default function ProductDetail() {
  const { id } = useParams();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();
  const { addToCart, fetchCart } = useCart();
  const toast = useToast();
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [adding, setAdding] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [color, setColor] = useState('');
  const [wishlistIds, setWishlistIds] = useState(new Set());

  useEffect(() => {
    const load = async () => {
      try {
        const [prodRes, revRes] = await Promise.all([
          endpoints.products.get(id),
          endpoints.products.reviews(id),
        ]);
        setProduct(prodRes.data.data);
        setReviews(revRes.data.data || []);
      } catch (err) {
        setError(err.response?.data?.message || t('productDetail.productNotFound'));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, t]);

  usePageTitle(product?.title || t('products.title'));

  useEffect(() => {
    if (isLoggedIn) {
      endpoints.wishlist.list().then((res) => {
        const ids = new Set((res.data.data || []).map((p) => (typeof p === 'object' ? p._id : p)));
        setWishlistIds(ids);
      });
    }
  }, [isLoggedIn, id]);

  const handleAddToCart = async () => {
    if (!isLoggedIn) {
      navigate('/login', { state: { from: { pathname: `/products/${id}` } } });
      return;
    }
    setAdding(true);
    try {
      // Single request — the API accepts quantity (no N sequential calls)
      await addToCart(product._id, color, quantity);
      fetchCart();
      toast.show(t('common.addToCartSuccess'));
      navigate('/cart');
    } catch (err) {
      toast.show(err.response?.data?.message || t('common.addToCartError'), 'error');
    } finally {
      setAdding(false);
    }
  };

  const toggleWishlist = async () => {
    if (!isLoggedIn) {
      navigate('/login', { state: { from: { pathname: `/products/${id}` } } });
      return;
    }
    const inList = wishlistIds.has(product._id);
    try {
      if (inList) {
        await endpoints.wishlist.remove(product._id);
        setWishlistIds((s) => {
          const n = new Set(s);
          n.delete(product._id);
          return n;
        });
      } else {
        await endpoints.wishlist.add(product._id);
        setWishlistIds((s) => new Set([...s, product._id]));
      }
    } catch (_) {}
  };

  if (loading) return <LoadingSpinner className="min-h-[50vh]" />;
  if (error || !product) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12 text-center">
        <p className="text-red-600">{error || t('productDetail.productNotFound')}</p>
        <Link to="/products" className="text-laresa-brown mt-4 inline-block hover:underline focus-visible:ring-2 focus-visible:ring-laresa-brown focus-visible:ring-offset-2 rounded">
          ← {t('productDetail.backToProducts')}
        </Link>
      </div>
    );
  }

  const images = [
    ...(product.imageCover ? [product.imageCover] : []),
    ...(product.images || []),
  ];
  const mainImage = images[0];

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <nav className="text-sm text-laresa-cocoa/70 mb-6" aria-label="Breadcrumb">
        <Link to="/" className="hover:underline">{t('productDetail.home')}</Link>
        <span className="mx-2">/</span>
        <Link to="/products" className="hover:underline">{t('productDetail.backToProducts')}</Link>
        <span className="mx-2">/</span>
        <span className="text-laresa-cocoa line-clamp-1">{product.title}</span>
      </nav>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="rounded-2xl overflow-hidden bg-laresa-sand/20 border border-laresa-sand flex items-center justify-center aspect-square min-h-[280px] shadow-card">
          {mainImage ? (
            <img
              src={mainImage}
              alt={product.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="text-6xl text-laresa-cocoa/40" aria-hidden>📦</span>
          )}
        </div>
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-semibold text-laresa-cocoa mb-2">
            {product.title}
          </h1>
          {product.ratingsQuantity > 0 && (
            <div className="flex items-center gap-1 text-laresa-warm mb-3">
              <Star className="w-5 h-5 fill-current" aria-hidden />
              <span>{product.ratingsAverage?.toFixed(1)}</span>
              <span className="text-laresa-cocoa/70 text-sm">({product.ratingsQuantity} {t('productDetail.ratingCount')})</span>
            </div>
          )}
          <p className="text-laresa-cocoa/90 mb-4 leading-relaxed">{product.description}</p>
          <div className="flex items-baseline gap-2 mb-6">
            <span className="text-2xl font-semibold text-laresa-brown">
              {product.priceAfterDiscount ?? product.price} {t('products.egp')}
            </span>
            {product.priceAfterDiscount && (
              <span className="text-laresa-cocoa/60 line-through">{product.price} {t('products.egp')}</span>
            )}
          </div>
          {product.colors?.length > 0 && (
            <div className="mb-4">
              <p className="font-medium text-laresa-cocoa text-sm mb-2">{t('productDetail.color')}</p>
              <div className="flex gap-2">
                {product.colors.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    className={`w-9 h-9 rounded-full border-2 transition-all duration-200 focus-visible:ring-2 focus-visible:ring-laresa-brown focus-visible:ring-offset-2 ${color === c ? 'border-laresa-brown ring-2 ring-laresa-brown/30' : 'border-laresa-sand hover:border-laresa-warm'}`}
                    style={{ backgroundColor: c }}
                    title={c}
                    aria-pressed={color === c}
                  />
                ))}
              </div>
            </div>
          )}
          <div className="flex items-center gap-3 mb-6">
            <label htmlFor="qty" className="text-laresa-cocoa text-sm">{t('productDetail.quantity')}</label>
            <input
              id="qty"
              type="number"
              min={1}
              max={product.quantity}
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value) || 1)}
              className="w-20 rounded-xl border border-laresa-sand px-2 py-2 text-center focus:ring-2 focus:ring-laresa-warm/50"
            />
          </div>
          <div className="flex gap-3">
            <button
              onClick={handleAddToCart}
              disabled={adding || product.quantity < 1}
              className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-laresa-brown text-white font-medium hover:bg-laresa-cocoa hover:shadow-glow disabled:opacity-50 transition-all duration-200 focus-visible:ring-2 focus-visible:ring-laresa-brown focus-visible:ring-offset-2"
            >
              <ShoppingBag className="w-5 h-5" />
              {adding ? t('productDetail.adding') : t('productDetail.addToCart')}
            </button>
            <button
              type="button"
              onClick={toggleWishlist}
              className={`p-3 rounded-xl border-2 transition-all duration-200 focus-visible:ring-2 focus-visible:ring-laresa-brown focus-visible:ring-offset-2 ${
                wishlistIds.has(product._id)
                  ? 'border-red-400 bg-red-50 text-red-600'
                  : 'border-laresa-sand text-laresa-cocoa hover:border-laresa-warm hover:shadow-glow'
              }`}
              aria-label={t('nav.wishlist')}
              aria-pressed={wishlistIds.has(product._id)}
            >
              <Heart className={`w-5 h-5 ${wishlistIds.has(product._id) ? 'fill-current' : ''}`} />
            </button>
          </div>
          {product.quantity < 10 && product.quantity > 0 && (
            <p className="text-amber-600 text-sm mt-3">{t('productDetail.lowStock')} ({product.quantity})</p>
          )}
          {product.quantity === 0 && (
            <p className="text-red-600 text-sm mt-3">{t('productDetail.outOfStock')}</p>
          )}
        </div>
      </div>

      {reviews.length > 0 && (
        <section className="mt-12 pt-8 border-t border-laresa-sand">
          <h2 className="font-display text-xl font-semibold text-laresa-cocoa mb-4">{t('productDetail.reviews')}</h2>
          <ul className="space-y-4">
            {reviews.map((r) => (
              <li key={r._id} className="p-4 rounded-2xl bg-laresa-sand/20">
                <div className="flex items-center gap-2 mb-1">
                  <div className="flex text-laresa-warm" aria-hidden>
                    {[1, 2, 3, 4, 5].map((i) => (
                      <Star key={i} className={`w-4 h-4 ${i <= r.ratings ? 'fill-current' : ''}`} />
                    ))}
                  </div>
                  <span className="text-sm text-laresa-cocoa/70">{r.user?.name}</span>
                </div>
                {r.title && <p className="text-laresa-cocoa/90 text-sm">{r.title}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
