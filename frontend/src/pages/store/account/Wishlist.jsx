import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { AccountHeading } from './AccountLayout';
import ProductGrid from '../../../components/product/ProductGrid';
import EmptyState from '../../../components/ui/EmptyState';
import { useLanguage } from '../../../context/LanguageContext';
import { useWishlist } from '../../../context/WishlistContext';
import usePageTitle from '../../../hooks/usePageTitle';

export default function Wishlist() {
  const { t } = useLanguage();
  usePageTitle(t('wishlist.title'));
  const { products, loading } = useWishlist();

  return (
    <div>
      <AccountHeading title={t('wishlist.title')} body={products.length ? t('wishlist.count', { n: products.length }) : null} />
      {loading && !products.length ? (
        <ProductGrid products={[]} loading skeletons={3} layout="sidebar" />
      ) : products.length ? (
        <ProductGrid products={products} layout="sidebar" />
      ) : (
        <div className="rounded-[28px] border border-line bg-white/60">
          <EmptyState icon={Heart} title={t('wishlist.emptyTitle')} body={t('wishlist.emptyBody')}>
            <Link to="/products" className="btn btn-md btn-primary">{t('cart.startShopping')}</Link>
          </EmptyState>
        </div>
      )}
    </div>
  );
}
