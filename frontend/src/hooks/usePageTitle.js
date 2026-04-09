import { useEffect } from 'react';

/**
 * Set document title and optional meta description for SEO.
 * @param {string} title - Page title (e.g. "Products | Laresa")
 * @param {string} [description] - Optional meta description
 */
export default function usePageTitle(title, description) {
  useEffect(() => {
    const siteName = 'Laresa';
    document.title = title ? `${title} | ${siteName}` : siteName;

    if (description && typeof document !== 'undefined') {
      let meta = document.querySelector('meta[name="description"]');
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute('name', 'description');
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', description);
    }
  }, [title, description]);
}
