import { useEffect } from 'react';
import { useLocation } from 'react-router';

/**
 * After a navigation to `…#produits`, bring that element into view (React Router leaves hashes
 * alone). Smooth unless the visitor prefers reduced motion.
 */
export function useScrollToHash() {
  const { hash, key } = useLocation();

  useEffect(() => {
    if (!hash) return;
    const target = document.getElementById(decodeURIComponent(hash.slice(1)));
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  }, [hash, key]);
}
