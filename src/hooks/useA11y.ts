import { useEffect } from 'react';

/**
 * Hook to handle reduced motion preference
 */
export const useReducedMotion = () => {
  const prefersReducedMotion = 
    typeof window !== 'undefined' 
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches 
      : false;

  useEffect(() => {
    if (prefersReducedMotion) {
      document.documentElement.classList.add('reduce-motion');
    }
  }, [prefersReducedMotion]);

  return prefersReducedMotion;
};
