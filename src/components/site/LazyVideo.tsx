import React, { useEffect, useRef } from 'react';

/*
 * Video that costs nothing until it matters: preload="none" means only the
 * poster loads with the page; the file is fetched when it starts playing,
 * muted, once it's in view. Visitors who ask for reduced motion get the poster
 * and controls, never autoplay. Prerendered HTML is a plain <video> with a
 * poster, so it works without JavaScript too.
 */
export const LazyVideo: React.FC<{
  src: string;
  poster: string;
  width: number;
  height: number;
  /** Accessible name; omit for decorative loops (hidden from assistive tech). */
  label?: string;
  loop?: boolean;
  controls?: boolean;
  className?: string;
  style?: React.CSSProperties;
}> = ({ src, poster, width, height, label, loop = false, controls = true, className = '', style }) => {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const visible = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) video.play().catch(() => {});
      else if (loop) video.pause();
    }, { threshold: 0.5 });
    visible.observe(video);
    return () => visible.disconnect();
  }, [loop]);

  return (
    <video
      ref={ref}
      className={className}
      style={style}
      width={width}
      height={height}
      poster={poster}
      muted
      playsInline
      loop={loop}
      controls={controls}
      preload="none"
      aria-label={label}
      aria-hidden={label ? undefined : true}
      src={src}
    />
  );
};

export default LazyVideo;
