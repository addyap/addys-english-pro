import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import '@/styles/christmas.css';

/**
 * Christmas theme, 1 December 2026 → 1 January 2027 (Paris time).
 *
 * Everything festive on the site lives in this file and src/styles/christmas.css:
 *   - a night-sky band above the header: greeting, countdown to Christmas
 *     (then "Bonne année"), a sleigh crossing the sky, swinging baubles,
 *     and a snow toggle,
 *   - `html.xmas`, which christmas.css uses to dress the rest of the site
 *     (garland of lights, hat on the logo, holly on buttons, snow on cards,
 *     bauble eyebrows, candy-cane buttons and progress bar, starry dark
 *     sections, snowflake paper, snowy footer with trees),
 *   - falling snow and a gold sparkle trail behind the pointer, neither of
 *     which ever takes clicks, both off for reduced motion.
 *
 * The band is in the prerendered HTML, hidden by christmas.css until
 * `html.xmas` is set. A small script in the <head> of index.html sets that
 * class before first paint, so the band never pushes the page down after it
 * has loaded (it used to: layout shift 0.143 on phones, over Google's 0.1).
 * The theme still switches itself off at midnight on 2 January without a
 * rebuild. Keep the dates here and in index.html the same.
 *
 * TEMPORARY: delete this file, src/styles/christmas.css, the two
 * ChristmasTheme lines in Layout.tsx and the "Christmas theme" script in
 * index.html after the holidays.
 */
const START = Date.parse('2026-12-01T00:00:00+01:00');
const END = Date.parse('2027-01-02T00:00:00+01:00'); // exclusive
const CHRISTMAS = Date.parse('2026-12-25T00:00:00+01:00');
const BOXING_DAY = Date.parse('2026-12-26T00:00:00+01:00');

const SNOW_KEY = 'xmas-snow-off';

const inWindow = () => {
  const now = Date.now();
  return now >= START && now < END;
};

/** The little line in the gold chip: a countdown, then the day, then New Year. */
const seasonChip = () => {
  const now = Date.now();
  if (now < CHRISTMAS) {
    const days = Math.ceil((CHRISTMAS - now) / 86_400_000);
    return days === 1 ? 'Demain, c’est Noël !' : `J-${days} avant Noël`;
  }
  if (now < BOXING_DAY) return 'C’est Noël aujourd’hui !';
  return 'Bonne année 2027 !';
};

const Star = ({ className = '' }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path fill="currentColor" d="M12 1.5l2.6 6.9 7.4.3-5.8 4.6 2 7.1L12 16.3l-6.2 4.1 2-7.1L2 8.7l7.4-.3z" />
  </svg>
);

const Tree = ({ className = '' }: { className?: string }) => (
  <svg viewBox="0 0 48 56" className={className} aria-hidden="true">
    <path className="xmas-tree__star" fill="#F2C14E" d="M24 1l2.2 4.6 5 .5-3.8 3.4 1.1 4.9L24 11.9l-4.5 2.5 1.1-4.9-3.8-3.4 5-.5z" />
    <path fill="#1F7A4D" d="M24 12 9 30h7L5 44h38L32 30h7z" />
    <path fill="#16613C" d="M24 12 9 30h7L5 44h19z" opacity=".55" />
    <path d="M14 33c6 3 14 3 21-2M11 41c9 3 19 3 27-2" stroke="#F2C14E" strokeWidth="1.2" fill="none" opacity=".8" />
    <rect x="20.5" y="44" width="7" height="8" rx="1.5" fill="#7A4A2A" />
    <circle className="xmas-blink" cx="19" cy="27" r="2" fill="#E8453C" />
    <circle className="xmas-blink xmas-blink--b" cx="29" cy="33" r="2" fill="#F2C14E" />
    <circle className="xmas-blink xmas-blink--c" cx="16" cy="39" r="2" fill="#7CC4F2" />
    <circle className="xmas-blink" cx="33" cy="40" r="2" fill="#E8453C" />
    <circle className="xmas-blink xmas-blink--b" cx="25" cy="21" r="1.6" fill="#fff" />
  </svg>
);

const Sleigh = () => (
  <svg viewBox="0 0 220 60" className="xmas-sleigh" aria-hidden="true">
    <g fill="#F2C14E" opacity=".92">
      {/* reindeer, three abreast in silhouette */}
      {[0, 46, 92].map((x) => (
        <g key={x} transform={`translate(${x} ${x === 46 ? -4 : 0})`}>
          <path d="M8 30c4-4 14-5 20-3l5-6 2 1-3 6c2 1 3 3 2 5l-3-1-1 6-2 0 0-5-12 1-3 6-2 0 1-7c-3-1-5-1-4-3z" />
          <path d="M33 21l-2-6m2 6 4-5m-4 5-5-3" stroke="#F2C14E" strokeWidth="1.3" fill="none" />
        </g>
      ))}
      {/* reins */}
      <path d="M128 34C140 34 150 36 160 38" stroke="#F2C14E" strokeWidth="1" fill="none" />
      {/* sleigh */}
      <path d="M158 30h40c4 0 6 3 5 7l-3 8h-38c-4 0-6-3-5-6z" fill="#C8102E" />
      <path d="M154 50h52c4 0 6-2 7-5" stroke="#F2C14E" strokeWidth="2" fill="none" />
      {/* Santa + sack */}
      <circle cx="178" cy="22" r="6" fill="#fff" />
      <path d="M170 31c0-7 4-11 8-11s8 4 8 11z" fill="#C8102E" />
      <path d="M187 30c-1-8 3-13 9-12 4 1 5 6 3 12z" fill="#7A4A2A" />
    </g>
  </svg>
);

/** Falling snow: soft dots and a few proper six-pointed flakes. */
function Snow() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0;
    let h = 0;
    type Flake = { x: number; y: number; r: number; vy: number; vx: number; phase: number; a: number; star: boolean; rot: number; spin: number };
    let flakes: Flake[] = [];

    const make = (anywhere: boolean): Flake => {
      const star = Math.random() < 0.18;
      return {
        x: Math.random() * w,
        y: anywhere ? Math.random() * h : -14,
        r: star ? 4 + Math.random() * 4 : 1 + Math.random() * 2.6,
        vy: 0.45 + Math.random() * 1.1,
        vx: -0.25 + Math.random() * 0.5,
        phase: Math.random() * Math.PI * 2,
        a: 0.55 + Math.random() * 0.45,
        star,
        rot: Math.random() * Math.PI,
        spin: (Math.random() - 0.5) * 0.02,
      };
    };

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(170, Math.max(60, (w * h) / 8500)));
      flakes = Array.from({ length: count }, () => make(true));
    };
    resize();

    const drawStar = (f: Flake) => {
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.rot);
      ctx.strokeStyle = `rgba(170, 198, 235, ${f.a})`;
      ctx.lineWidth = 1.3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        const cx = Math.cos(a);
        const sy = Math.sin(a);
        ctx.moveTo(0, 0);
        ctx.lineTo(cx * f.r, sy * f.r);
        // little side branches
        const bx = cx * f.r * 0.6;
        const by = sy * f.r * 0.6;
        const b = f.r * 0.3;
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(a + 0.7) * b, by + Math.sin(a + 0.7) * b);
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(a - 0.7) * b, by + Math.sin(a - 0.7) * b);
      }
      ctx.stroke();
      ctx.restore();
    };

    let raf = 0;
    let t = 0;
    const tick = () => {
      t += 0.01;
      ctx.clearRect(0, 0, w, h);
      ctx.shadowColor = 'rgba(30, 50, 90, .35)';
      ctx.shadowBlur = 2;
      for (const f of flakes) {
        f.y += f.vy;
        f.x += f.vx + Math.sin(t + f.phase) * 0.4;
        f.rot += f.spin;
        if (f.y > h + 10 || f.x < -14 || f.x > w + 14) Object.assign(f, make(false));
        if (f.star) {
          drawStar(f);
        } else {
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(214, 228, 245, ${f.a})`;
          ctx.fill();
        }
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

/** Gold sparkles behind a mouse pointer (not on touch screens). */
function useSparkleTrail(enabled: boolean) {
  useEffect(() => {
    if (!enabled || !window.matchMedia('(pointer: fine)').matches) return;
    let last = 0;
    const glyphs = ['✦', '✧', '★', '·'];
    const onMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - last < 45) return;
      last = now;
      const s = document.createElement('span');
      s.className = 'xmas-sparkle';
      s.textContent = glyphs[Math.floor(Math.random() * glyphs.length)];
      s.style.left = `${e.clientX + (Math.random() - 0.5) * 14}px`;
      s.style.top = `${e.clientY + (Math.random() - 0.5) * 14}px`;
      s.style.fontSize = `${9 + Math.random() * 9}px`;
      s.setAttribute('aria-hidden', 'true');
      s.addEventListener('animationend', () => s.remove());
      document.body.appendChild(s);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.querySelectorAll('.xmas-sparkle').forEach((el) => el.remove());
    };
  }, [enabled]);
}

export default function ChristmasTheme() {
  const [active, setActive] = useState(false);
  const [motion, setMotion] = useState(false);
  const [snow, setSnow] = useState(false);
  const [chip, setChip] = useState('');

  useEffect(() => {
    if (!inWindow()) return;
    setActive(true);
    setChip(seasonChip());
    document.documentElement.classList.add('xmas');

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let off = false;
    try { off = localStorage.getItem(SNOW_KEY) === '1'; } catch { /* private mode */ }
    setMotion(!reduced);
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

  useSparkleTrail(active && snow);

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
        <span className="xmas-band__stars xmas-band__stars--b" aria-hidden="true" />
        {motion && <Sleigh />}
        <div className="container-site relative flex items-center justify-center gap-3 py-4 text-center sm:gap-6 sm:py-5">
          <Tree className="hidden h-14 w-12 shrink-0 sm:block" />
          <div className="min-w-0">
            <p className="xmas-band__chip">
              <Star className="h-3 w-3" /> {chip || '\u00A0'} <Star className="h-3 w-3" />
            </p>
            <p className="xmas-band__title">
              Joyeux Noël <Star className="xmas-band__title-star" /> Merry Christmas
            </p>
            <p className="mt-1.5 text-[.8rem] leading-snug text-white/80 sm:text-sm">
              Merci pour cette belle année&nbsp;🎄 Nouveaux{' '}
              <Link to="/cours-anglais-petit-groupe" className="font-semibold text-[#F2C14E] underline underline-offset-2 hover:text-white">
                cours en petit groupe
              </Link>{' '}
              dès janvier 2027.
            </p>
          </div>
          <Tree className="hidden h-14 w-12 shrink-0 sm:block" />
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
        {/* baubles hanging from the band over the header */}
        <span className="xmas-baubles" aria-hidden="true">
          {['#C8102E', '#F2C14E', '#1F7A4D', '#7CC4F2', '#C8102E', '#F2C14E', '#1F7A4D'].map((c, i) => (
            <span key={i} className="xmas-bauble" style={{ '--c': c, '--i': i } as React.CSSProperties} />
          ))}
        </span>
      </section>
      {active && snow && <Snow />}
    </>
  );
}
