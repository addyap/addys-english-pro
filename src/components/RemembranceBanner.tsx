import React, { useEffect, useState } from 'react';
import { remembranceWindow, type RemembranceWindow } from '@/lib/remembrance';

/**
 * Remembrance theme — a prominent, dignified band shown from Remembrance Sunday
 * to Armistice Day, whichever comes first, then it quietly removes itself.
 * Gated on the client so it auto-expires without a rebuild and never causes a
 * hydration mismatch (renders nothing on the server / first paint, then appears
 * on mount if we're inside the window).
 *
 * The window is worked out for the current year, so nothing needs updating:
 * Remembrance Sunday is the second Sunday of November (8–14 Nov) and Armistice
 * Day is fixed on the 11th, so the Sunday can fall before it (8–11 Nov in 2026)
 * or after it (11–14 Nov in 2027).
 */
const Poppy = ({ className = '' }: { className?: string }) => (
  <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
    {/* petals */}
    <g fill="#C8102E">
      <ellipse cx="24" cy="14" rx="9" ry="11.5" />
      <ellipse cx="24" cy="34" rx="9" ry="11.5" />
      <ellipse cx="14" cy="24" rx="11.5" ry="9" />
      <ellipse cx="34" cy="24" rx="11.5" ry="9" />
    </g>
    {/* darker inner shade + black centre */}
    <circle cx="24" cy="24" r="9" fill="#8E0B20" />
    <circle cx="24" cy="24" r="5.4" fill="#140f12" />
    <g fill="#140f12">
      <circle cx="24" cy="18.2" r="1.1" />
      <circle cx="24" cy="29.8" r="1.1" />
      <circle cx="18.2" cy="24" r="1.1" />
      <circle cx="29.8" cy="24" r="1.1" />
    </g>
  </svg>
);

export default function RemembranceBanner() {
  const [band, setBand] = useState<RemembranceWindow | null>(null);
  useEffect(() => {
    setBand(remembranceWindow(new Date()));
  }, []);

  if (!band) return null;
  const days = band.first === band.last ? `${band.first}` : `${band.first}–${band.last}`;
  const steps = band.first === band.last
    ? 'Remembrance Sunday · Armistice Day'
    : band.sundayFirst ? 'Remembrance Sunday\u00A0→\u00A0Armistice Day' : 'Armistice Day\u00A0→\u00A0Remembrance Sunday';

  return (
    <section
      role="note"
      aria-label="Jour du Souvenir — Remembrance"
      className="relative overflow-hidden text-white border-y-2 border-[#C8102E]"
      style={{
        background:
          'radial-gradient(60% 120% at 50% 0%, rgba(200,16,46,0.28), transparent 60%), linear-gradient(180deg,#0b0d18,#07080f)',
      }}
    >
      <div className="relative max-w-6xl mx-auto px-4 py-4 sm:py-5 flex items-center justify-center gap-4 sm:gap-6 text-center">
        <Poppy className="w-9 h-9 sm:w-12 sm:h-12 shrink-0 drop-shadow" />
        <div className="min-w-0">
          <p className="font-heading font-extrabold tracking-tight leading-none text-lg sm:text-2xl md:text-[1.7rem]">
            We Will Remember Them
          </p>
          <p className="mt-1.5 font-heading text-[0.62rem] sm:text-xs uppercase tracking-[0.2em] text-[#e7b4bb]">
            Lest We Forget <span className="text-[#C8102E]">·</span> Nous nous souviendrons d'eux
          </p>
          <p className="mt-1 font-heading text-[0.58rem] sm:text-[0.68rem] uppercase tracking-[0.16em] text-[#9aa2c0]">
            {steps} · {days} novembre
          </p>
        </div>
        <Poppy className="w-9 h-9 sm:w-12 sm:h-12 shrink-0 drop-shadow hidden sm:block" />
      </div>
    </section>
  );
}
