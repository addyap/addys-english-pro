import React, { useEffect, useRef, useState } from 'react';

/*
 * The 3D Formations roundel (rendered in Blender, video/blender/) turning in
 * once and landing. It ships as an animated WebP because that is the one
 * format that keeps transparency and plays in every browser, Safari on iPhone
 * included (VP9-alpha video doesn't).
 *
 * The prerendered HTML is the landed still (14 KB), so the page loads no
 * slower. Once the badge is near the screen and the page is idle, the
 * animation is fetched as a blob, and it is swapped in when the badge is on screen: a fresh object URL makes the browser start it from frame
 * one (it plays once and ends on the same pose as the still). Visitors who ask
 * for reduced motion, or who are saving data, keep the still, and so do badges
 * drawn small (see MIN_ANIMATED_WIDTH).
 */
const STILL = '/brand/antony-addy-formations-roundel-3d-still.webp';
const ANIMATED = '/brand/antony-addy-formations-roundel-3d.webp';
/** Narrower than this (CSS px), the badge never fetches the animation. */
const MIN_ANIMATED_WIDTH = 100;

/**
 * An image that shows its still, then swaps in a play-once animated WebP
 * (same last pose) when it is on screen. See the note at the top of the file.
 */
export const PlayOnceImage: React.FC<{
  still: string;
  animated: string;
  width: number;
  height: number;
  alt: string;
  className?: string;
}> = ({ still, animated, width, height, alt, className = '' }) => {
  const [src, setSrc] = useState(still);
  const ref = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const img = ref.current;
    if (!img) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (conn?.saveData) return;
    // Small badges (the phone hero's 56–96 px corner badge) keep the still: at
    // that size the turn is barely visible, and it cost every phone visitor
    // ~750 KB, more than the rest of the page together. The badges drawn at
    // 112 px and up (desktop hero, blog index, 404) still animate.
    if (img.getBoundingClientRect().width < MIN_ANIMATED_WIDTH) return;

    // The animation is ~750 KB, so fetch it only for a badge that is shown and
    // near the screen, once the page is idle; play once it is on screen (on a
    // phone it sits below the first screen, so it waits for the scroll).
    // PageHero renders a desktop and a mobile badge and hides one with CSS: a
    // display:none badge never intersects, so it never downloads anything.
    let url: string | undefined;
    let visible = false;
    let done = false;
    let cancelled = false;
    let idleId: number | undefined;
    let timerId: number | undefined;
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
      fetch(animated)
        .then((r) => (r.ok ? r.blob() : Promise.reject(r.status)))
        .then((blob) => {
          if (cancelled) return;
          url = URL.createObjectURL(blob);
          play();
        })
        .catch(() => {});
    };
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const near = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      near.disconnect();
      if (w.requestIdleCallback) idleId = w.requestIdleCallback(start, { timeout: 2500 });
      else timerId = window.setTimeout(start, 1200);
    }, { rootMargin: '600px 0px' });
    near.observe(img);
    return () => {
      cancelled = true;
      seen.disconnect();
      near.disconnect();
      if (idleId !== undefined) w.cancelIdleCallback?.(idleId);
      if (timerId !== undefined) window.clearTimeout(timerId);
      if (url) URL.revokeObjectURL(url);
    };
  }, [animated]);

  return (
    <img
      ref={ref}
      src={src}
      alt={alt}
      width={width}
      height={height}
      decoding="async"
      className={className}
    />
  );
};

export const RoundelBadge3D: React.FC<{ className?: string; alt?: string }> = ({ className = '', alt = 'Antony Addy Formations' }) => (
  <PlayOnceImage still={STILL} animated={ANIMATED} width={256} height={284} alt={alt} className={className} />
);

export default RoundelBadge3D;
