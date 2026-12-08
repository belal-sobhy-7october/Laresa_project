import { useParams, Link, useNavigate } from 'react-router-dom';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Heart, ShoppingBag, Share2, ChevronLeft, X, Star } from 'lucide-react';
import { endpoints } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { useLanguage } from '../context/LanguageContext';
import usePageTitle from '../hooks/usePageTitle';
import LoadingSpinner from '../components/LoadingSpinner';
import SafeImage from '../components/SafeImage';
import ProductCard from '../components/ProductCard';

// Same real business number used by the Contact page; env can override it.
const WHATSAPP_PHONE = import.meta.env.VITE_WHATSAPP_PHONE || '201065132120';

function renderStars(rating) {
  const value = Number(rating) || 0;
  return (
    <span className="inline-flex items-center gap-0.5 text-[#d97706]" aria-label={`${value} / 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={`w-4 h-4 ${i <= Math.round(value) ? 'fill-current' : 'text-outline-variant/50'}`}
          aria-hidden
        />
      ))}
    </span>
  );
}

/** Dynamic product detail page rendered entirely from real backend data. */
export default function ProductDetail() {
  const { id } = useParams();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();
  const {
    cart, cartTotal, addToCart, fetchCart, removeItem, updateQuantity, applyCoupon,
  } = useCart();
  const toast = useToast();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [related, setRelated] = useState([]);
  const [allSubcategories, setAllSubcategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selectedColor, setSelectedColor] = useState('');
  const [wishlistIds, setWishlistIds] = useState(new Set());
  const [addingToCart, setAddingToCart] = useState(false);
  const [openTab, setOpenTab] = useState(0);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const [couponInput, setCouponInput] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [reviewForm, setReviewForm] = useState({ ratings: 5, title: '' });
  const [reviewSubmitting, setReviewSubmitting] = useState(false);

  usePageTitle(product?.title || t('products.title'));

  const loadProduct = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      // Core product + reviews load together; a reviews failure must not hide the product.
      const [prodRes, revRes] = await Promise.all([
        endpoints.products.get(id),
        endpoints.products.reviews(id).catch(() => ({ data: { data: [] } })),
      ]);
      const loaded = prodRes.data.data;
      setProduct(loaded);
      setReviews(revRes.data.data || []);
      setSelectedImage(0);
      setQuantity(1);
      setSelectedColor(loaded?.colors?.[0] || '');

      const catId = typeof loaded?.category === 'object' ? loaded.category?._id : loaded?.category;
      if (catId) {
        try {
          const relRes = await endpoints.products.list({ category: catId, limit: 8, sort: '-createdAt' });
          setRelated((relRes.data.data || []).filter((p) => p._id !== id));
        } catch {
          setRelated([]);
        }
      } else {
        setRelated([]);
      }
    } catch (err) {
      setError(err.response?.data?.message || t('productDetail.productNotFound'));
    } finally {
      setLoading(false);
    }
  }, [id, t]);

  useEffect(() => { loadProduct(); }, [loadProduct]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const { data } = await endpoints.subcategories.list({ limit: 200 });
        if (active) setAllSubcategories(data.data || []);
      } catch {
        if (active) setAllSubcategories([]);
      }
    };
    load();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!isLoggedIn) {
      setWishlistIds(new Set());
      return;
    }
    let active = true;
    endpoints.wishlist
      .list()
      .then((res) => {
        if (active) {
          setWishlistIds(new Set((res.data.data || []).map((p) => (typeof p === 'object' ? p._id : p))));
        }
      })
      .catch(() => { if (active) setWishlistIds(new Set()); });
    return () => { active = false; };
  }, [isLoggedIn]);

  const inStock = product ? Number(product.quantity) > 0 : false;
  const isLowStock = inStock && Number(product.quantity) < 10;
  const displayPrice = product ? (product.priceAfterDiscount ?? product.price) : 0;
  const hasDiscount = product
    && product.priceAfterDiscount !== null
    && product.priceAfterDiscount !== undefined
    && product.priceAfterDiscount < product.price;
  const catName = product
    ? (typeof product.category === 'object'
      ? (product.category?.nameAr || product.category?.name)
      : product.category)
    : '';
  const catIdVal = product
    ? (typeof product.category === 'object' ? product.category?._id : product.category)
    : null;
  const brandName = product
    ? (typeof product.brand === 'object'
      ? (product.brand?.nameAr || product.brand?.name)
      : product.brand)
    : '';
  const images = product
    ? [
        ...(product.imageCover ? [product.imageCover] : []),
        ...(product.images || []),
      ]
    : [];
  const subcategoryNames = useMemo(() => {
    if (!product?.subcategories?.length) return [];
    return product.subcategories.map((subId) => {
      const found = allSubcategories.find((s) => s._id === subId || s.id === subId);
      return found ? (found.nameAr || found.name) : null;
    }).filter(Boolean);
  }, [product, allSubcategories]);

  const handleQuantityChange = useCallback((delta) => {
    if (!product) return;
    setQuantity((prev) => {
      let next = prev + delta;
      if (next < 1) next = 1;
      if (next > Number(product.quantity)) next = Number(product.quantity);
      return next;
    });
  }, [product]);

  const handleAddToCart = async () => {
    if (!product) return;
    if (!isLoggedIn) {
      navigate('/login', { state: { from: { pathname: `/products/${id}` } } });
      return;
    }
    if (!inStock) {
      toast.show(t('productDetail.outOfStock'), 'error');
      return;
    }
    setAddingToCart(true);
    try {
      await addToCart(product._id, selectedColor || '', quantity);
      toast.show(t('common.addToCartSuccess'));
      setIsDrawerOpen(true);
    } catch (err) {
      toast.show(err.response?.data?.message || t('common.addToCartError'), 'error');
    } finally {
      setAddingToCart(false);
    }
  };

  const handleWishlist = async () => {
    if (!product) return;
    if (!isLoggedIn) {
      navigate('/login', { state: { from: { pathname: `/products/${id}` } } });
      return;
    }
    const inList = wishlistIds.has(product._id);
    try {
      if (inList) {
        await endpoints.wishlist.remove(product._id);
        setWishlistIds((prev) => { const next = new Set(prev); next.delete(product._id); return next; });
        toast.show(t('wishlist.remove'));
      } else {
        await endpoints.wishlist.add(product._id);
        setWishlistIds((prev) => new Set([...prev, product._id]));
        toast.show(t('common.addToWishlistSuccess') || t('common.addToCartSuccess'));
      }
    } catch (err) {
      toast.show(err.response?.data?.message || t('common.error'), 'error');
    }
  };

  const handleShare = async () => {
    if (!product) return;
    const url = `${window.location.origin}/products/${product._id}`;
    if (navigator.share) {
      try { await navigator.share({ title: product.title, url }); return; } catch { /* user cancelled */ }
    }
    try {
      await navigator.clipboard.writeText(url);
      toast.show(t('common.linkCopied') || 'تم نسخ رابط المنتج');
    } catch {
      toast.show(t('common.error'), 'error');
    }
  };

  const whatsappHref = useMemo(() => {
    if (!product || !WHATSAPP_PHONE) return null;
    const text = encodeURIComponent(
      `أريد طلب منتج: ${product.title} - السعر: ${displayPrice} ${t('products.egp')} - الرابط: ${window.location.origin}/products/${product._id}`,
    );
    return `https://wa.me/${WHATSAPP_PHONE}?text=${text}`;
  }, [product, displayPrice, t]);

  const handleRemoveCartItem = async (itemId) => {
    try {
      await removeItem(itemId);
      await fetchCart();
    } catch (err) {
      toast.show(err.response?.data?.message || t('common.error'), 'error');
    }
  };

  const handleUpdateCartQty = async (itemId, delta) => {
    const item = cart?.cartItems?.find((i) => (i.id || i._id) === itemId);
    if (!item) return;
    const nextQty = (item.quantity || 1) + delta;
    if (nextQty < 1) return;
    try {
      await updateQuantity(itemId, nextQty);
      await fetchCart();
    } catch (err) {
      toast.show(err.response?.data?.message || t('common.error'), 'error');
    }
  };

  const handleApplyCoupon = async (event) => {
    event.preventDefault();
    const code = couponInput.trim();
    if (!code) return;
    setCouponLoading(true);
    try {
      await applyCoupon(code);
      toast.show(t('common.couponApplied'));
      setCouponInput('');
    } catch (err) {
      toast.show(err.response?.data?.message || t('common.couponInvalid'), 'error');
    } finally {
      setCouponLoading(false);
    }
  };

  const handleSubmitReview = async (event) => {
    event.preventDefault();
    if (!isLoggedIn) {
      navigate('/login', { state: { from: { pathname: `/products/${id}` } } });
      return;
    }
    const title = reviewForm.title.trim();
    if (!title) return;
    setReviewSubmitting(true);
    try {
      await endpoints.products.addReview(id, { ratings: Number(reviewForm.ratings), title });
      toast.show(t('productDetail.reviewSubmitted'));
      setReviewForm({ ratings: 5, title: '' });
      setReviewOpen(false);
      await loadProduct();
    } catch (err) {
      toast.show(err.response?.data?.message || t('common.error'), 'error');
    } finally {
      setReviewSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner className="min-h-[60vh]" />;
  }
  if (error || !product) {
    return (
      <div className="max-w-7xl mx-auto px-margin py-20 text-center">
        <h2 className="font-headline-lg text-headline-lg text-primary font-bold mb-6">
          {error || t('productDetail.productNotFound')}
        </h2>
        <Link
          to="/products"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-on-primary font-label-lg font-bold hover:bg-primary-container hover:text-on-primary-container"
        >
          <ChevronLeft className="w-5 h-5" /> {t('productDetail.backToProducts')}
        </Link>
      </div>
    );
  }

  const cartItems = cart?.cartItems || [];
  const hasReviews = reviews.length > 0;
  const showSpecs = Boolean(brandName || subcategoryNames.length > 0 || catName);
  const tabs = [
    ...(hasReviews || isLoggedIn ? [{ key: 'reviews', label: `${t('productDetail.reviews')} (${product.ratingsQuantity || 0})` }] : []),
    ...(showSpecs ? [{ key: 'specs', label: t('productDetail.specifications') }] : []),
  ];
  const activeTab = tabs.some((tab) => tab.key === (openTab === 0 ? 'reviews' : 'specs')) ? openTab : 0;

  return (
    <div className="w-full bg-surface font-body-md text-on-surface">
      {/* Breadcrumb */}
      <nav className="w-full bg-surface-container-low/60 py-3.5 border-b border-outline-variant/15" aria-label="Breadcrumb">
        <div className="max-w-7xl mx-auto px-margin flex flex-wrap items-center gap-2 text-label-sm font-label-sm text-on-surface-variant">
          <Link to="/" className="hover:text-primary transition-colors">{t('productDetail.home')}</Link>
          <span className="text-outline-variant/60">/</span>
          <Link to="/products" className="hover:text-primary transition-colors">{t('productDetail.backToProducts')}</Link>
          {catName && (
            <>
              <span className="text-outline-variant/60">/</span>
              <Link to={`/products?category=${catIdVal}`} className="hover:text-primary transition-colors">{catName}</Link>
            </>
          )}
          <span className="text-outline-variant/60">/</span>
          <span className="text-primary font-bold line-clamp-1">{product.title}</span>
        </div>
      </nav>

      {/* Product overview */}
      <section className="w-full py-10 md:py-16">
        <div className="max-w-7xl mx-auto px-margin grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-6 flex flex-col gap-4">
            <div className="relative bg-surface-container-lowest rounded-2xl p-4 md:p-6 shadow-sm border border-outline-variant/20 overflow-hidden">
              {catName && (
                <span className="absolute top-6 right-6 z-10 bg-primary text-on-primary font-label-sm px-3 py-1 rounded-full font-bold shadow-sm">
                  {catName}
                </span>
              )}
              <div className="w-full aspect-square max-h-[520px] rounded-xl overflow-hidden bg-surface-container-low flex items-center justify-center">
                <SafeImage
                  key={images[selectedImage] || 'fallback'}
                  src={images[selectedImage]}
                  alt={product.title}
                  className="w-full h-full object-contain"
                  loading="eager"
                />
              </div>
              {images.length > 1 && (
                <div className="mt-4 flex gap-2 overflow-x-auto">
                  {images.map((img, idx) => (
                    <button
                      key={`${img}-${idx}`}
                      type="button"
                      onClick={() => setSelectedImage(idx)}
                      className={`w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden border-2 shrink-0 transition-all ${
                        selectedImage === idx ? 'border-primary' : 'border-outline-variant/20 hover:border-primary/60'
                      }`}
                      aria-label={`${t('productDetail.color')} ${idx + 1}`}
                      aria-pressed={selectedImage === idx}
                    >
                      <SafeImage src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>
            {Number(product.sold) > 0 && (
              <div className="bg-surface-container-low rounded-xl p-4 flex items-center justify-between gap-3 border border-outline-variant/15 text-body-sm">
                <span className="font-label-md font-bold text-primary">{t('products.sold')}</span>
                <span className="text-on-surface-variant">{product.sold}</span>
              </div>
            )}
          </div>

          <div className="lg:col-span-6 flex flex-col gap-5">
            <div className="flex flex-wrap items-center gap-2">
              {catName && (
                <span className="bg-secondary-fixed text-on-secondary-fixed px-3 py-1 rounded-full font-label-sm font-bold">
                  {catName}
                </span>
              )}
              {brandName && (
                <span className="inline-flex items-center gap-1 text-secondary font-label-md font-bold">
                  <Star className="w-4 h-4" /> {brandName}
                </span>
              )}
            </div>

            <h1 className="font-headline-lg text-headline-lg text-primary leading-tight font-bold">{product.title}</h1>

            {(product.ratingsQuantity || 0) > 0 && (
              <div className="flex flex-wrap items-center gap-3 pb-3 border-b border-outline-variant/20">
                <div className="flex items-center gap-2 bg-surface-container-lowest px-3 py-1.5 rounded-full shadow-sm border border-outline-variant/20">
                  {renderStars(product.ratingsAverage)}
                  <span className="font-label-md font-bold text-primary">
                    {Number(product.ratingsAverage || 0).toFixed(1)}
                  </span>
                  <span className="text-outline text-label-sm">({product.ratingsQuantity} {t('productDetail.ratingCount')})</span>
                </div>
              </div>
            )}

            <div className="bg-surface-container-low rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm border border-outline-variant/20">
              <div className="space-y-1">
                <div className="flex items-baseline gap-2">
                  <span className="font-display-lg text-display-lg text-primary font-bold">{displayPrice}</span>
                  <span className="font-headline-sm text-headline-sm text-secondary font-bold">{t('products.egp')}</span>
                  {hasDiscount && (
                    <span className="text-outline text-body-lg line-through">{product.price} {t('products.egp')}</span>
                  )}
                </div>
              </div>
              <div className={`inline-flex items-center gap-2 bg-surface-container-lowest px-4 py-2.5 rounded-xl self-start md:self-center shadow-sm border font-label-md font-bold ${
                inStock ? 'border-emerald-500/30 text-emerald-700' : 'border-error/30 text-error'
              }`}>
                <span className={`w-2.5 h-2.5 rounded-full ${inStock ? 'bg-emerald-500' : 'bg-error'}`} />
                {inStock ? `${product.quantity} ${t('products.egp') === 'ج.م' ? 'قطعة متوفرة' : 'in stock'}` : t('productDetail.outOfStock')}
              </div>
            </div>

            {product.description && (
              <div className="bg-surface-container-lowest p-5 rounded-2xl border border-outline-variant/20 shadow-sm">
                <h3 className="font-label-lg font-bold text-primary mb-2">{t('productDetail.description')}</h3>
                <p className="font-body-md text-on-surface-variant leading-relaxed whitespace-pre-line">{product.description}</p>
              </div>
            )}

            {Array.isArray(product.colors) && product.colors.length > 0 && (
              <div>
                <p className="font-label-lg text-secondary font-bold mb-2">{t('productDetail.color')}</p>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setSelectedColor(c)}
                      className={`w-10 h-10 rounded-full border-2 transition-all ${
                        selectedColor === c ? 'border-primary ring-2 ring-primary/30' : 'border-outline-variant hover:border-primary/60'
                      }`}
                      style={{ backgroundColor: c }}
                      title={c}
                      aria-label={c}
                      aria-pressed={selectedColor === c}
                    />
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-4 bg-surface-container-lowest p-6 rounded-2xl shadow-sm border border-outline-variant/20">
              {inStock && (
                <div className="flex items-center justify-between">
                  <span className="font-label-lg font-bold text-primary">{t('productDetail.quantity')}</span>
                  <div className="flex items-center gap-2 bg-surface-container-low rounded-xl p-1 border border-outline-variant/20">
                    <button
                      type="button"
                      onClick={() => handleQuantityChange(-1)}
                      disabled={quantity <= 1}
                      className="w-9 h-9 rounded-lg bg-surface-container-lowest text-primary hover:bg-primary hover:text-on-primary font-bold disabled:opacity-40"
                      aria-label={t('cart.decrease')}
                    >−</button>
                    <span className="w-10 text-center font-headline-sm font-bold text-primary" aria-live="polite">{quantity}</span>
                    <button
                      type="button"
                      onClick={() => handleQuantityChange(1)}
                      disabled={quantity >= Number(product.quantity)}
                      className="w-9 h-9 rounded-lg bg-surface-container-lowest text-primary hover:bg-primary hover:text-on-primary font-bold disabled:opacity-40"
                      aria-label={t('cart.increase')}
                    >+</button>
                  </div>
                </div>
              )}
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={handleAddToCart}
                  disabled={addingToCart || !inStock}
                  className="flex-1 py-3.5 px-6 rounded-xl bg-primary text-on-primary font-label-lg font-bold flex items-center justify-center gap-2.5 shadow-md hover:bg-primary-container hover:text-on-primary-container disabled:opacity-50"
                >
                  <ShoppingBag className="w-5 h-5" />
                  {addingToCart ? t('productDetail.adding') : t('productDetail.addToCart')}
                </button>
                <div className="flex items-center gap-2 justify-center">
                  <button
                    type="button"
                    onClick={handleWishlist}
                    className={`w-12 h-12 rounded-xl border-2 flex items-center justify-center transition-all ${
                      wishlistIds.has(product._id)
                        ? 'border-error bg-error/10 text-error'
                        : 'border-outline-variant text-on-surface hover:border-primary'
                    }`}
                    aria-label={t('nav.wishlist')}
                    aria-pressed={wishlistIds.has(product._id)}
                  >
                    <Heart className={`w-5 h-5 ${wishlistIds.has(product._id) ? 'fill-current' : ''}`} />
                  </button>
                  <button
                    type="button"
                    onClick={handleShare}
                    className="w-12 h-12 rounded-xl bg-surface-container-low hover:bg-surface-container text-primary flex items-center justify-center border border-outline-variant/20"
                    aria-label={t('common.share') || 'مشاركة'}
                  >
                    <Share2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
              {!inStock && <p className="text-error text-body-sm font-label-md">{t('productDetail.outOfStock')}</p>}
              {inStock && isLowStock && (
                <p className="text-amber-600 text-body-sm font-label-md">
                  {t('productDetail.lowStock')} ({product.quantity})
                </p>
              )}
            </div>

            {whatsappHref && (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 px-4 rounded-xl bg-[#25D366]/10 hover:bg-[#25D366]/20 text-[#128C7E] font-label-md font-bold flex items-center justify-center gap-2 border border-[#25D366]/20"
              >
                {t('footer.whatsappContact')}
              </a>
            )}
          </div>
        </div>
      </section>

      {/* Tabs */}
      {tabs.length > 0 && (
        <section className="w-full py-10 bg-surface-container-low/50 border-t border-outline-variant/15">
          <div className="max-w-7xl mx-auto px-margin">
            <div className="flex items-center gap-1 overflow-x-auto border-b border-outline-variant/15" role="tablist">
              {tabs.map((tab, idx) => (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === idx}
                  onClick={() => setOpenTab(idx === 0 ? 0 : 1)}
                  className={`px-6 py-3 rounded-t-xl font-label-lg font-bold whitespace-nowrap transition-colors ${
                    activeTab === idx
                      ? 'bg-surface text-primary shadow-sm'
                      : 'bg-surface-container-high/60 text-on-surface-variant hover:text-primary'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="bg-surface rounded-b-2xl rounded-tl-2xl p-6 md:p-10 shadow-sm border border-outline-variant/20" role="tabpanel">
              {tabs[activeTab]?.key === 'reviews' && (
                <div className="space-y-6">
                  <div className="flex flex-col md:flex-row items-center justify-between gap-4 pb-6 border-b border-surface-container-highest">
                    <div className="flex items-center gap-4">
                      <div className="text-center">
                        <span className="font-display-lg text-display-lg text-primary font-bold">
                          {Number(product.ratingsAverage || 0).toFixed(1)}
                        </span>
                        <div className="flex justify-center">{renderStars(product.ratingsAverage)}</div>
                        <span className="text-label-sm text-outline font-label-sm block mt-1">
                          {product.ratingsQuantity || 0} {t('productDetail.ratingCount')}
                        </span>
                      </div>
                    </div>
                  </div>

                  {hasReviews ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {reviews.map((r) => (
                        <div key={r._id} className="bg-surface-container-lowest p-5 rounded-2xl border border-outline-variant/20 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-label-md font-bold text-primary">{r.user?.name || t('common.user')}</span>
                            <span className="text-outline text-label-sm">
                              {r.createdAt ? new Date(r.createdAt).toLocaleDateString() : ''}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">{renderStars(r.ratings)}</div>
                          <p className="font-body-md text-on-surface-variant">{r.title}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-center font-body-md text-on-surface-variant py-8">{t('productDetail.noReviews')}</p>
                  )}

                  {isLoggedIn && (
                    <div className="pt-4 border-t border-outline-variant/20">
                      {!reviewOpen ? (
                        <button
                          type="button"
                          onClick={() => setReviewOpen(true)}
                          className="px-5 py-2.5 bg-primary text-on-primary rounded-xl font-label-md font-bold hover:bg-primary-container hover:text-on-primary-container"
                        >
                          {t('productDetail.addReview')}
                        </button>
                      ) : (
                        <form onSubmit={handleSubmitReview} className="max-w-lg space-y-3 bg-surface-container-low p-5 rounded-xl">
                          <label className="block font-label-md font-bold text-primary">
                            {t('productDetail.reviewTitle')}
                            <input
                              type="text"
                              value={reviewForm.title}
                              onChange={(e) => setReviewForm((f) => ({ ...f, title: e.target.value }))}
                              required
                              maxLength={200}
                              className="mt-1 w-full rounded-lg border border-outline-variant/40 bg-surface-container-lowest px-3 py-2 font-body-sm focus:outline-none focus:ring-2 focus:ring-secondary/50"
                            />
                          </label>
                          <label className="block font-label-md font-bold text-primary">
                            {t('productDetail.reviewRating')}
                            <select
                              value={reviewForm.ratings}
                              onChange={(e) => setReviewForm((f) => ({ ...f, ratings: Number(e.target.value) }))}
                              className="mt-1 w-full rounded-lg border border-outline-variant/40 bg-surface-container-lowest px-3 py-2 font-body-sm focus:outline-none focus:ring-2 focus:ring-secondary/50"
                            >
                              {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n} / 5</option>)}
                            </select>
                          </label>
                          <div className="flex gap-2 pt-1">
                            <button
                              type="submit"
                              disabled={reviewSubmitting}
                              className="px-5 py-2 rounded-lg bg-primary text-on-primary font-label-md font-bold disabled:opacity-50"
                            >
                              {reviewSubmitting ? t('common.loading') : t('productDetail.submitReview')}
                            </button>
                            <button
                              type="button"
                              onClick={() => setReviewOpen(false)}
                              className="px-5 py-2 rounded-lg bg-surface-container text-on-surface-variant font-label-md font-bold"
                            >
                              {t('common.cancel')}
                            </button>
                          </div>
                        </form>
                      )}
                    </div>
                  )}
                </div>
              )}

              {tabs[activeTab]?.key === 'specs' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-body-sm">
                  <div className="space-y-3">
                    {brandName && (
                      <div className="flex justify-between p-3 bg-surface-container-low rounded-lg">
                        <span className="text-outline">{t('products.brand')}</span>
                        <span className="font-bold text-primary">{brandName}</span>
                      </div>
                    )}
                    {catName && (
                      <div className="flex justify-between p-3 bg-surface-container-low rounded-lg">
                        <span className="text-outline">{t('products.category')}</span>
                        <span className="font-bold text-primary">{catName}</span>
                      </div>
                    )}
                    {subcategoryNames.length > 0 && (
                      <div className="p-3 bg-surface-container-low rounded-lg">
                        <span className="text-outline block mb-2">{t('categories.subcategories')}</span>
                        <div className="flex flex-wrap gap-2">
                          {subcategoryNames.map((name, i) => (
                            <span key={`${name}-${i}`} className="px-2.5 py-1 rounded-full bg-surface-container text-on-surface-variant font-label-sm">
                              {name}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between p-3 bg-surface-container-low rounded-lg">
                      <span className="text-outline">{t('products.price')}</span>
                      <span className="font-bold text-primary">{product.price} {t('products.egp')}</span>
                    </div>
                    {hasDiscount && (
                      <div className="flex justify-between p-3 bg-surface-container-low rounded-lg">
                        <span className="text-outline">{t('products.discount')}</span>
                        <span className="font-bold text-emerald-600">{displayPrice} {t('products.egp')}</span>
                      </div>
                    )}
                    <div className="flex justify-between p-3 bg-surface-container-low rounded-lg">
                      <span className="text-outline">{t('products.stock')}</span>
                      <span className="font-bold text-primary">{product.quantity}</span>
                    </div>
                    {product.createdAt && (
                      <div className="flex justify-between p-3 bg-surface-container-low rounded-lg">
                        <span className="text-outline">{t('products.addedOn')}</span>
                        <span className="font-bold text-primary">{new Date(product.createdAt).toLocaleDateString()}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="w-full py-14">
          <div className="max-w-7xl mx-auto px-margin space-y-6">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-headline-md text-headline-md text-primary font-bold">
                {t('productDetail.relatedProducts') || 'منتجات ذات صلة'}
              </h2>
              {catIdVal && (
                <Link to={`/products?category=${catIdVal}`} className="font-label-md text-secondary hover:text-primary font-bold shrink-0">
                  {t('home.viewAllProducts')}
                </Link>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {related.map((p) => <ProductCard key={p._id} product={p} />)}
            </div>
          </div>
        </section>
      )}

      {/* Mobile sticky add-to-cart */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 bg-surface-bright/95 backdrop-blur-md border-t border-outline-variant/20 p-3 z-30 flex items-center justify-between gap-3">
        <div className="flex flex-col">
          <span className="font-label-sm text-outline">{t('cart.total')}</span>
          <span className="font-headline-sm font-bold text-primary">{displayPrice} {t('products.egp')}</span>
        </div>
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={addingToCart || !inStock}
          className="flex-1 max-w-xs py-3 px-4 rounded-xl bg-primary text-on-primary font-label-md font-bold flex items-center justify-center gap-2 disabled:opacity-50"
        >
          <ShoppingBag className="w-5 h-5" />
          {addingToCart ? t('productDetail.adding') : t('productDetail.addToCart')}
        </button>
      </div>

      {/* Cart drawer */}
      <div
        className={`fixed inset-0 z-50 transition-opacity ${isDrawerOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
        role="dialog"
        aria-modal="true"
        aria-label={t('cart.title')}
      >
        <div className="absolute inset-0 bg-primary/40 backdrop-blur-sm" onClick={() => setIsDrawerOpen(false)} />
        <div className={`absolute top-0 bottom-0 end-0 w-full max-w-md bg-surface shadow-2xl transition-transform ${
          isDrawerOpen ? 'translate-x-0' : 'translate-x-full'
        } flex flex-col justify-between`}>
          <div className="p-5 border-b border-outline-variant/20 flex items-center justify-between bg-surface-container-lowest">
            <h3 className="font-headline-sm font-bold text-primary">
              {t('cart.title')} ({cartItems.length})
            </h3>
            <button
              type="button"
              onClick={() => setIsDrawerOpen(false)}
              className="w-8 h-8 rounded-full hover:bg-surface-container flex items-center justify-center text-on-surface-variant"
              aria-label={t('common.cancel')}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {cartItems.length === 0 ? (
            <div className="flex-1 p-10 text-center space-y-4">
              <ShoppingBag className="w-12 h-12 mx-auto text-outline-variant" />
              <p className="font-body-md text-on-surface-variant">{t('cart.empty')}</p>
              <Link
                to="/products"
                onClick={() => setIsDrawerOpen(false)}
                className="inline-block px-6 py-3 rounded-xl bg-primary text-on-primary font-label-lg font-bold"
              >
                {t('cart.browseProducts')}
              </Link>
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {cartItems.map((item) => {
                const itemId = item.id || item._id;
                const itemPrice = item.price ?? 0;
                const itemQty = item.quantity ?? 1;
                return (
                  <div key={itemId} className="p-3.5 bg-surface-container-lowest rounded-xl border border-outline-variant/20 flex gap-3">
                    <div className="w-16 h-16 rounded-lg overflow-hidden bg-surface-container-low shrink-0">
                      <SafeImage src={item.product?.imageCover} alt={item.product?.title || ''} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 text-right min-w-0">
                      <h4 className="font-label-md font-bold text-primary line-clamp-1">{item.product?.title || t('products.title')}</h4>
                      <div className="flex items-center justify-between mt-2 gap-2">
                        <span className="text-secondary font-label-md font-bold">{itemPrice * itemQty} {t('products.egp')}</span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleUpdateCartQty(itemId, -1)}
                            className="w-7 h-7 rounded-lg border border-outline-variant/30 flex items-center justify-center text-on-surface hover:bg-primary hover:text-on-primary"
                            aria-label={t('cart.decrease')}
                          >−</button>
                          <span className="font-label-md font-bold min-w-5 text-center">{itemQty}</span>
                          <button
                            type="button"
                            onClick={() => handleUpdateCartQty(itemId, 1)}
                            className="w-7 h-7 rounded-lg border border-outline-variant/30 flex items-center justify-center text-on-surface hover:bg-primary hover:text-on-primary"
                            aria-label={t('cart.increase')}
                          >+</button>
                          <button
                            type="button"
                            onClick={() => handleRemoveCartItem(itemId)}
                            className="w-7 h-7 rounded-lg text-error hover:bg-error/10 flex items-center justify-center"
                            aria-label={t('cart.remove')}
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}

              <form onSubmit={handleApplyCoupon} className="p-4 bg-surface-container-low rounded-xl space-y-2">
                <label className="font-label-sm font-bold text-primary block">{t('cart.coupon')}</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder={t('productDetail.couponPlaceholder')}
                    className="flex-1 min-w-0 bg-surface-container-lowest border border-outline-variant/30 rounded-lg px-3 py-1.5 text-body-sm focus:outline-none focus:ring-2 focus:ring-secondary/50"
                  />
                  <button
                    type="submit"
                    disabled={couponLoading || !couponInput.trim()}
                    className="bg-primary text-on-primary px-3.5 py-1.5 rounded-lg text-label-sm font-bold disabled:opacity-50"
                  >
                    {couponLoading ? '…' : t('cart.apply')}
                  </button>
                </div>
              </form>
            </div>
          )}

          {cartItems.length > 0 && (
            <div className="p-5 border-t border-outline-variant/20 bg-surface-container-lowest space-y-3">
              <div className="flex justify-between font-headline-sm font-bold text-primary">
                <span>{t('cart.total')}</span>
                <span className="text-secondary">{cartTotal} {t('products.egp')}</span>
              </div>
              <button
                type="button"
                onClick={() => { navigate('/checkout'); setIsDrawerOpen(false); }}
                className="w-full py-3.5 px-4 bg-primary text-on-primary rounded-xl font-label-lg font-bold hover:bg-primary-container hover:text-on-primary-container"
              >
                {t('cart.checkout')}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
