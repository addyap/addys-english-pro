import React, { useEffect, useRef, useState } from 'react';

/*
 * The 3D Formations roundel (rendered in Blender, video/blender/) turning in
 * once and landing. It ships as an animated WebP because that is the one
 * format that keeps transparency and plays in every browser, Safari on iPhone
 * included (VP9-alpha video doesn't).
 *
 * The prerendered HTML is the landed still (14 KB), so the page loads no
 * slower. Once the page is idle, the animation is fetched as a blob, and it
 * is swapped in when the badge is on screen: a fresh object URL makes the browser start it from frame
 * one (it plays once and ends on the same pose as the still). Visitors who ask
 * for reduced motion, or who are saving data, keep the still.
 */
const STILL = '/brand/antony-addy-formations-roundel-3d-still.webp';
const ANIMATED = '/brand/antony-addy-formations-roundel-3d.webp';

export const RoundelBadge3D: React.FC<{ className?: string; alt?: string }> = ({ className = '', alt = 'Antony Addy Formations' }) => {
  const [src, setSrc] = useState(STILL);
  const ref = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const img = ref.current;
    if (!img) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (conn?.saveData) return;

    // Fetch once the page is idle; play once the badge is on screen (on a
    // phone it sits below the first screen, so it waits for the scroll).
    let url: string | undefined;
    let visible = false;
    let done = false;
    let cancelled = false;
    const play = () => {
      if (!done && url && visible) {
        done = true;
        setSrc(url);
      }
    };
    const seen = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      play();
    }, { threshold: 0.6 });
    seen.observe(img);
    const start = () => {
      fetch(ANIMATED)
        .then((r) => (r.ok ? r.blob() : Promise.reject(r.status)))
        .then((blob) => {
          if (cancelled) return;
          url = URL.createObjectURL(blob);
          play();
        })
        .catch(() => {});
    };
    const idle = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
    const id = idle ? idle(start, { timeout: 2500 }) : window.setTimeout(start, 1200);
    return () => {
      cancelled = true;
      seen.disconnect();
      if (!idle) window.clearTimeout(id);
      if (url) URL.revokeObjectURL(url);
    };
  }, []);

  return (
    <img
      ref={ref}
      src={src}
      alt={alt}
      width={256}
      height={284}
      decoding="async"
      className={className}
    />
  );
};

export default RoundelBadge3D;
