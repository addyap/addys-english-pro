import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Reveal } from '@/components/motion/Reveal';
import { Section, Eyebrow } from '@/components/site/primitives';
import LazyVideo from '@/components/site/LazyVideo';
import { trackEvent } from '@/lib/analytics';
import { LAUNCH_FILM_TRANSCRIPT as TRANSCRIPT, LAUNCH_FILM_PATH } from '@/data/launchFilm';

/*
 * The January 2027 launch film (rendered in video/, Promo-Film), as a section:
 * the pitch on one side, the vertical film on the other. It plays muted once
 * on screen (its subtitles are burned in) and the full transcript sits under
 * it, for people who can't watch or listen.
 */
/** The blog article announcing the January 2027 small groups. */
const SMALL_GROUPS_ARTICLE = '/cours-anglais-petit-groupe';

/** Heading and pitch per context: the remote page talks about visio, not two towns. */
const COPY = {
  local: {
    eyebrow: 'Nouveau · dès janvier 2027',
    title: 'Formations d’anglais à Fréjus et Saint-Raphaël',
    lede: 'En petit groupe, en individuel, en entreprise ou en visio. Préparation aux certifications et examens.',
  },
  remote: {
    eyebrow: 'Le film · 1 minute',
    title: 'Un vrai formateur, en visio, où que vous soyez',
    lede: 'En individuel ou en petit groupe, à vos horaires, depuis chez vous ou votre bureau. Préparation aux certifications et examens.',
  },
} as const;

export const LaunchFilm: React.FC<{
  /** Analytics page key (and the heading id's suffix). */
  page: string;
  tone?: 'paper' | 'white' | 'sand';
  /** 'remote' for the visio page: same film, heading about learning online. */
  variant?: keyof typeof COPY;
}> = ({ page, tone = 'white', variant = 'local' }) => {
  const copy = COPY[variant];
  const id = `launch-film-${page.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'home'}`;
  return (
    <Section tone={tone} aria-labelledby={id}>
      <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-16">
        <Reveal>
          <Eyebrow>{copy.eyebrow}</Eyebrow>
          <h2 id={id} className="h2 mt-3">{copy.title}</h2>
          <p className="lede mt-5">{copy.lede}</p>
          <p className="mt-4 body-muted">
            Parlons de vos projets et de vos objectifs : le premier échange est offert.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              to="/contact?sujet=anglais"
              className="btn btn-dark"
              onClick={() => trackEvent('launch_film_cta_click', { page, target: '/contact?sujet=anglais' })}
            >
              Réserver mon premier échange <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            {variant === 'local' && (
              <Link
                to={SMALL_GROUPS_ARTICLE}
                className="link-arrow"
                onClick={() => trackEvent('launch_film_article_click', { page, target: SMALL_GROUPS_ARTICLE })}
              >
                Les cours en petit groupe <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            )}
          </div>
          <details className="mt-8 max-w-prose text-sm body-muted">
            <summary className="cursor-pointer font-semibold text-ink">Lire la transcription du film</summary>
            <div className="mt-3 space-y-2">
              {TRANSCRIPT.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
          </details>
        </Reveal>
        <Reveal as="figure" variant="right" className="mx-auto w-full max-w-[300px] sm:max-w-[320px]">
          <div className="photo aspect-[9/16] shadow-[var(--shadow-floating)]">
            <LazyVideo
              src="/video/formations-anglais-2027.mp4"
              poster="/video/formations-anglais-2027.webp"
              width={720}
              height={1280}
              label="Film d’une minute : les formations d’anglais d’Antony Addy à Fréjus, Saint-Raphaël et à distance, dès janvier 2027"
              className="h-full w-full object-cover"
            />
          </div>
          <figcaption className="photo-caption">
            Le film, sous-titré · 1 min ·{' '}
            <Link
              to={LAUNCH_FILM_PATH}
              className="underline underline-offset-2"
              onClick={() => trackEvent('launch_film_page_click', { page, target: LAUNCH_FILM_PATH })}
            >
              Voir le film en grand
            </Link>
          </figcaption>
        </Reveal>
      </div>
    </Section>
  );
};

export default LaunchFilm;
