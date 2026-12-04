import React from 'react';
import { MapPin } from 'lucide-react';
import { Eyebrow } from './primitives';
import { YEARS_OF_EXPERIENCE } from '@/lib/utils';
import { RoundelBadge3D } from './RoundelBadge3D';

/*
 * The one page opening used across the site: eyebrow, h1, lede, actions on
 * the left; an optional aside on the right (usually <TrainerCard />, so every
 * commercial page shows who the visitor will actually work with, not a stock
 * photo of strangers).
 */
export const PageHero: React.FC<{
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  lede?: React.ReactNode;
  actions?: React.ReactNode;
  note?: React.ReactNode;
  aside?: React.ReactNode;
  children?: React.ReactNode;
  titleClassName?: string;
  /** No aside: the 3D Formations roundel turns in on the right (top right on phones). */
  roundel?: boolean;
}> = ({ eyebrow, title, lede, actions, note, aside, children, titleClassName = 'h1', roundel = false }) => {
  const side = aside ?? (roundel ? (
    <div className="hidden justify-center lg:flex">
      <RoundelBadge3D alt="" className="w-40 drop-shadow-xl" />
    </div>
  ) : null);
  return (
  <section className="relative overflow-hidden border-b border-[hsl(var(--ink)/.08)] tone-paper">
    <div
      className={`container-site relative grid items-center gap-10 py-12 sm:py-16 lg:py-20 ${aside ? 'lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-16' : side ? 'lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-16' : ''}`}
    >
      {roundel && !aside && (
        <RoundelBadge3D alt="" className="absolute right-4 top-8 w-14 drop-shadow-xl sm:right-6 sm:w-20 lg:hidden" />
      )}
      <div className={`min-w-0 max-w-3xl ${roundel && !aside ? 'pr-16 sm:pr-24 lg:pr-0' : ''}`}>
        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        <h1 className={`${titleClassName} ${eyebrow ? 'mt-4' : ''}`}>{title}</h1>
        {lede && <p className="lede mt-5 max-w-2xl">{lede}</p>}
        {actions && <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">{actions}</div>}
        {note && <p className="mt-4 text-sm body-muted">{note}</p>}
        {children}
      </div>
      {side && <div className="min-w-0">{side}</div>}
    </div>
  </section>
  );
};

/**
 * Who you'll work with: the real portrait, the Formations roundel, and the
 * three facts that matter. Same card on every commercial page.
 */
export const TrainerCard: React.FC<{
  photo?: 'desk' | 'portrait';
  priority?: boolean;
  caption?: React.ReactNode;
  className?: string;
  /** The 3D roundel turning in once (default); false for the flat badge. */
  badge3d?: boolean;
}> = ({ photo = 'desk', priority = false, caption, className = '', badge3d = true }) => {
  const img = photo === 'portrait'
    ? { src: '/photos/antony-addy-portrait-720.webp', srcSet: '/photos/antony-addy-portrait-480.webp 480w, /photos/antony-addy-portrait-720.webp 720w', w: 720 }
    : { src: '/photos/antony-addy-desk-800.webp', srcSet: '/photos/antony-addy-desk-480.webp 480w, /photos/antony-addy-desk-800.webp 800w', w: 800 };
  return (
    <figure className={`relative mx-auto w-full max-w-[26rem] ${className}`}>
      <div className="photo aspect-[4/4.3] shadow-[var(--shadow-floating)]">
        <img
          src={img.src}
          srcSet={img.srcSet}
          sizes="(max-width: 1023px) 90vw, 416px"
          alt="Antony Addy, formateur d'anglais, souriant à son bureau"
          width={img.w}
          height={img.w}
          decoding="async"
          loading={priority ? 'eager' : 'lazy'}
          {...(priority ? { fetchpriority: 'high' } : {})}
          className="object-[center_30%]"
        />
      </div>
      {badge3d ? (
        <RoundelBadge3D className="absolute -left-4 -top-8 w-24 drop-shadow-xl sm:-left-8 sm:-top-10 sm:w-32" />
      ) : (
      <img
        src="/brand/antony-addy-formations-roundel-240.webp"
        srcSet="/brand/antony-addy-formations-roundel-160.webp 160w, /brand/antony-addy-formations-roundel-240.webp 240w"
        sizes="96px"
        alt="Antony Addy Formations"
        width={240}
        height={274}
        decoding="async"
        className="absolute -left-3 -top-5 w-20 drop-shadow-lg sm:-left-6 sm:w-24"
      />
      )}
      <figcaption className="card relative -mt-14 mx-4 p-5 sm:mx-6">
        <p className="font-heading text-lg font-bold text-ink">Antony Addy</p>
        <p className="text-sm body-muted">{caption ?? 'Formateur britannique · certifié FPA'}</p>
        <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[.8125rem] font-medium text-ink">
          <li>{YEARS_OF_EXPERIENCE}+ ans d'expérience</li>
          <li className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5 text-red" aria-hidden="true" />Fréjus · Var</li>
          <li>Présentiel &amp; distance</li>
        </ul>
      </figcaption>
    </figure>
  );
};

export default PageHero;
