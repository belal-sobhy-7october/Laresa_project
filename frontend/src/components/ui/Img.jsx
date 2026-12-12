import { useState } from 'react';
import { assetUrl } from '../../utils/imageUrls';

/**
 * Image with a soft placeholder and fade-in.
 *  - fallback (string): image used when the URL is missing or fails (brand placeholder by default)
 *  - fallback={false}: decorative image — just show the background colour on failure
 */
export default function Img({ src, alt = '', className = '', imgClassName = '', fallback, loading = 'lazy', sizes, fetchPriority, bg = 'bg-cream-200', ...rest }) {
  const [loadedSrc, setLoadedSrc] = useState(null);
  const [failedSrc, setFailedSrc] = useState(null);
  const failed = !src || failedSrc === src;
  const decorative = fallback === false;
  const useFallback = failed && !decorative;
  const finalSrc = useFallback ? fallback || assetUrl('images/product-fallback.svg') : src;
  const loaded = useFallback || loadedSrc === src;
  // Callers may position the wrapper themselves (e.g. "absolute inset-0").
  const positioned = /(^|\s)(absolute|fixed|sticky)(\s|$)/.test(className);

  return (
    <span className={`${positioned ? '' : 'relative'} block overflow-hidden ${bg} ${className}`}>
      {failed && decorative ? null : (
        <img
          {...rest}
          src={finalSrc}
          alt={alt}
          sizes={sizes}
          loading={loading}
          decoding="async"
          fetchPriority={fetchPriority}
          onLoad={() => setLoadedSrc(src)}
          onError={() => src && setFailedSrc(src)}
          className={`h-full w-full object-cover transition-[opacity,transform] duration-700 ease-out-expo ${
            loaded ? 'opacity-100' : 'opacity-0'
          } ${useFallback ? 'object-contain p-[18%] opacity-60' : ''} ${imgClassName}`}
        />
      )}
    </span>
  );
}
