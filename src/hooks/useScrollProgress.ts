import { useEffect, type RefObject } from 'react';

/**
 * Sets the width of `bar` (0–100 %) to how far the page is scrolled.
 *
 * Written straight to the element once per animation frame. Both progress
 * bars used to keep this in React state, so every scrolled frame re-rendered
 * a component. Width rather than a transform on purpose: the Christmas theme
 * draws this bar as a striped candy cane, which scaleX would squash.
 * `onProgress` gets the same percentage, e.g. for aria-valuenow.
 */
export function useScrollProgress(bar: RefObject<HTMLElement>, onProgress?: (percent: number) => void) {
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = bar.current;
      if (!el) return;
      const total = document.documentElement.scrollHeight - window.innerHeight;
      const percent = total > 0 ? Math.min(Math.max((window.scrollY / total) * 100, 0), 100) : 0;
      el.style.width = `${percent}%`;
      onProgress?.(Math.round(percent));
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [bar, onProgress]);
}
