import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import '@/styles/christmas.css';

/**
 * Christmas theme, 1 December 2026 → 1 January 2027 (Paris time).
 *
 * Everything festive on the site lives in this file and src/styles/christmas.css:
 *   - a night-sky band above the header (greeting + snow toggle),
 *   - `html.xmas`, which christmas.css uses to dress the rest of the site
 *     (garland of lights under the header, bauble eyebrows, candy-stripe
 *     buttons, starry dark sections, snow on the footer, a hat on the logo),
 *   - falling snow on a canvas that never takes clicks.
 *
 * Gated on the client like RemembranceBanner: nothing renders on the server
 * or first paint, so there's no hydration mismatch, and the theme switches
 * itself off at midnight on 2 January without a rebuild.
 *
 * TEMPORARY: delete this file, src/styles/christmas.css and the two
 * ChristmasTheme lines in Layout.tsx after the holidays.
 */
const START = Date.parse('2026-12-01T00:00:00+01:00');
const END = Date.parse('2027-01-02T00:00:00+01:00'); // exclusive

const SNOW_KEY = 'xmas-snow-off';

const inWindow = () => {
  const now = Date.now();
  return now >= START && now < END;
};

const Star = ({ className = '' }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path
      fill="currentColor"
      d="M12 1.5l2.6 6.9 7.4.3-5.8 4.6 2 7.1L12 16.3l-6.2 4.1 2-7.1L2 8.7l7.4-.3z"
    />
  </svg>
);

const Tree = ({ className = '' }: { className?: string }) => (
  <svg viewBox="0 0 48 56" className={className} aria-hidden="true">
    <path fill="#F2C14E" d="M24 1l2.2 4.6 5 .5-3.8 3.4 1.1 4.9L24 11.9l-4.5 2.5 1.1-4.9-3.8-3.4 5-.5z" />
    <path fill="#1F7A4D" d="M24 12 9 30h7L5 44h38L32 30h7z" />
    <path fill="#16613C" d="M24 12 9 30h7L5 44h19z" opacity=".55" />
    <rect x="20.5" y="44" width="7" height="8" rx="1.5" fill="#7A4A2A" />
    <circle cx="19" cy="27" r="2" fill="#E8453C" />
    <circle cx="29" cy="33" r="2" fill="#F2C14E" />
    <circle cx="16" cy="39" r="2" fill="#F2C14E" />
    <circle cx="33" cy="40" r="2" fill="#E8453C" />
    <circle cx="25" cy="21" r="1.6" fill="#fff" />
  </svg>
);

/** Falling snow. Stops when the tab is hidden or the visitor turns it off. */
function Snow() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0;
    let h = 0;
    type Flake = { x: number; y: number; r: number; vy: number; vx: number; phase: number; a: number };
    let flakes: Flake[] = [];

    const make = (anywhere: boolean): Flake => ({
      x: Math.random() * w,
      y: anywhere ? Math.random() * h : -10,
      r: 0.8 + Math.random() * 2.4,
      vy: 0.35 + Math.random() * 0.9,
      vx: -0.2 + Math.random() * 0.4,
      phase: Math.random() * Math.PI * 2,
      a: 0.45 + Math.random() * 0.5,
    });

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(110, Math.max(35, (w * h) / 14000)));
      flakes = Array.from({ length: count }, () => make(true));
    };
    resize();

    let raf = 0;
    let t = 0;
    const tick = () => {
      t += 0.01;
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        f.y += f.vy;
        f.x += f.vx + Math.sin(t + f.phase) * 0.35;
        if (f.y > h + 5 || f.x < -10 || f.x > w + 10) Object.assign(f, make(false));
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        // Pale blue-white with a soft edge so flakes still read on the light paper.
        ctx.fillStyle = `rgba(214, 228, 245, ${f.a})`;
        ctx.shadowColor = 'rgba(30, 50, 90, .35)';
        ctx.shadowBlur = 2;
        ctx.fill();
      }
      raf = requestAnimationFrame(tick);
    };

    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return <canvas ref={ref} className="xmas-snow" aria-hidden="true" />;
}

export default function ChristmasTheme() {
  const [active, setActive] = useState(false);
  const [snow, setSnow] = useState(false);

  useEffect(() => {
    if (!inWindow()) return;
    setActive(true);
    document.documentElement.classList.add('xmas');

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let off = false;
    try { off = localStorage.getItem(SNOW_KEY) === '1'; } catch { /* private mode */ }
    setSnow(!reduced && !off);

    // A tab left open over New Year drops the theme at midnight.
    const timer = window.setTimeout(() => {
      document.documentElement.classList.remove('xmas');
      setActive(false);
    }, Math.min(END - Date.now(), 2 ** 31 - 1));

    return () => {
      window.clearTimeout(timer);
      document.documentElement.classList.remove('xmas');
    };
  }, []);

  if (!active) return null;

  const toggleSnow = () => {
    setSnow((on) => {
      try { localStorage.setItem(SNOW_KEY, on ? '1' : '0'); } catch { /* private mode */ }
      return !on;
    });
  };

  return (
    <>
      <section role="note" aria-label="Joyeux Noël — Merry Christmas" className="xmas-band">
        <span className="xmas-band__stars" aria-hidden="true" />
        <div className="container-site relative flex items-center justify-center gap-3 py-3.5 text-center sm:gap-5 sm:py-4">
          <Tree className="hidden h-11 w-10 shrink-0 sm:block" />
          <div className="min-w-0">
            <p className="font-heading text-lg font-extrabold leading-none tracking-tight text-white sm:text-2xl">
              Joyeux Noël <Star className="mx-1 inline-block h-3.5 w-3.5 -translate-y-0.5 text-[#F2C14E] sm:h-4 sm:w-4" /> Merry Christmas
            </p>
            <p className="mt-1.5 text-[.8rem] leading-snug text-white/75 sm:text-sm">
              Merci pour cette belle année. Nouveaux{' '}
              <Link to="/cours-anglais-petit-groupe" className="font-semibold text-[#F2C14E] underline underline-offset-2 hover:text-white">
                cours en petit groupe
              </Link>{' '}
              dès janvier 2027.
            </p>
          </div>
          <Tree className="hidden h-11 w-10 shrink-0 sm:block" />
          <button
            type="button"
            onClick={toggleSnow}
            aria-pressed={snow}
            className="xmas-band__toggle"
            title={snow ? 'Arrêter la neige' : 'Faire tomber la neige'}
          >
            <span aria-hidden="true">❄</span>
            <span className="sr-only">{snow ? 'Arrêter la neige' : 'Faire tomber la neige'}</span>
          </button>
        </div>
      </section>
      {snow && <Snow />}
    </>
  );
}
