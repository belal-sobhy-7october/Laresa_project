import { assetUrl } from '../utils/imageUrls';

/**
 * Branded fallback for content without an uploaded image.
 * Uses a local SVG asset instead of an emoji or a broken image icon.
 */
export default function BrandFallbackImage({ className = '', alt = 'صورة غير متوفرة' }) {
  return (
    <img
      src={assetUrl('images/product-fallback.svg')}
      alt={alt}
      className={`object-contain bg-surface-container ${className}`}
      loading="lazy"
    />
  );
}
