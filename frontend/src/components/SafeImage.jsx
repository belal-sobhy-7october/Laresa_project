import { useState } from 'react';
import { assetUrl } from '../utils/imageUrls';

/**
 * Renders a real backend image and swaps to a local branded fallback only if
 * that URL fails. No fake product imagery is ever invented.
 */
export default function SafeImage({
  src,
  fallback = assetUrl('images/product-fallback.svg'),
  alt = '',
  className = '',
  loading = 'lazy',
  ...rest
}) {
  const [failedSrc, setFailedSrc] = useState(null);
  const shouldUseFallback = !src || failedSrc === src;

  return (
    <img
      {...rest}
      src={shouldUseFallback ? fallback : src}
      alt={alt}
      className={className}
      loading={loading}
      onError={() => src && setFailedSrc(src)}
    />
  );
}
