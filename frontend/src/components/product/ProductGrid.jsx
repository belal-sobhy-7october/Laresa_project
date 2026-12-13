import ProductCard, { ProductCardSkeleton } from './ProductCard';

const LAYOUTS = {
  full: 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4',
  sidebar: 'grid-cols-2 md:grid-cols-3 lg:grid-cols-3',
};

export default function ProductGrid({ products, loading, skeletons = 8, layout = 'full', className = '' }) {
  const cols = `grid gap-x-3 gap-y-9 sm:gap-x-5 lg:gap-x-7 lg:gap-y-12 ${LAYOUTS[layout] || LAYOUTS.full} ${className}`;
  if (loading && !products?.length) {
    return (
      <div className={cols}>
        {Array.from({ length: skeletons }).map((_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    );
  }
  return (
    <div className={cols}>
      {products.map((p, i) => (
        <ProductCard key={p._id} product={p} priority={i < 4} />
      ))}
    </div>
  );
}
