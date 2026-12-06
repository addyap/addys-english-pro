import React, { useEffect, useRef, useState } from 'react';

/*
 * Video that costs nothing until it matters. The poster is only set once the
 * video comes within ~800 px of the screen (a poster attribute otherwise
 * downloads with the page, competing with the hero on a slow phone, even for
 * a video that is hidden at that screen size). preload="none" means the file
 * itself is fetched only when it starts playing, muted, once it's in view.
 * Visitors who ask for reduced motion get the poster and controls, never
 * autoplay. Without JavaScript it is a plain <video> with controls.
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
  onTimeUpdate?: React.ReactEventHandler<HTMLVideoElement>;
  onSeeked?: React.ReactEventHandler<HTMLVideoElement>;
  onEnded?: React.ReactEventHandler<HTMLVideoElement>;
}> = ({ src, poster, width, height, label, loop = false, controls = true, className = '', style, onTimeUpdate, onSeeked, onEnded }) => {
  const ref = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const approach = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setNear(true); approach.disconnect(); }
    }, { rootMargin: '800px 0px' });
    approach.observe(video);
    return () => approach.disconnect();
  }, []);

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
      poster={near ? poster : undefined}
      muted
      playsInline
      loop={loop}
      controls={controls}
      preload="none"
      aria-label={label}
      aria-hidden={label ? undefined : true}
      src={src}
      onTimeUpdate={onTimeUpdate}
      onSeeked={onSeeked}
      onEnded={onEnded}
    />
  );
};

export default LazyVideo;
