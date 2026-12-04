import React, { useState } from 'react';
import { Pause, Play } from 'lucide-react';

export interface MarqueeLogo {
  src: string;
  alt: string;
  name: string;
}

/*
 * Client logos scrolling right to left in a seamless loop. The first set is
 * the real list (alt text, names, in the prerendered HTML); the copies that
 * make the loop seamless are hidden from assistive tech.
 *
 * WCAG 2.2.2 (anything that moves for more than 5 s can be paused): it pauses
 * on hover and keyboard focus, and has a pause/play button. Under
 * prefers-reduced-motion it doesn't move at all: one static, wrapping row.
 */
const COPIES = 4; // the track is two identical halves; each half is 2 sets, wider than the widest screen

export const LogoMarquee: React.FC<{ logos: MarqueeLogo[]; label: string }> = ({ logos, label }) => {
  const [paused, setPaused] = useState(false);
  return (
    <div className={`marquee ${paused ? 'is-paused' : ''}`}>
      <div className="marquee-viewport">
        <ul className="marquee-track" role="list" aria-label={label}>
          {Array.from({ length: COPIES }).flatMap((_, copy) =>
            logos.map((logo) => (
              <li key={`${copy}-${logo.name}`} className="marquee-item" aria-hidden={copy > 0 ? true : undefined} data-copy={copy > 0 ? '' : undefined}>
                <img src={logo.src} alt={copy > 0 ? '' : logo.alt} className="h-14 w-auto object-contain sm:h-16" width="96" height="96" loading="lazy" decoding="async" />
                <span className="text-xs font-medium body-muted" aria-hidden="true">{logo.name}</span>
              </li>
            )),
          )}
        </ul>
      </div>
      <button
        type="button"
        className="marquee-toggle"
        onClick={() => setPaused((p) => !p)}
        aria-pressed={paused}
        aria-label={paused ? 'Relancer le défilement des logos' : 'Mettre en pause le défilement des logos'}
      >
        {paused ? <Play className="h-3.5 w-3.5" aria-hidden="true" /> : <Pause className="h-3.5 w-3.5" aria-hidden="true" />}
      </button>
    </div>
  );
};

export default LogoMarquee;
