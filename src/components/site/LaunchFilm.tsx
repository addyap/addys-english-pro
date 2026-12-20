import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Reveal } from '@/components/motion/Reveal';
import { Section, Eyebrow } from '@/components/site/primitives';
import LazyVideo from '@/components/site/LazyVideo';
import { trackEvent } from '@/lib/analytics';
import { LAUNCH_FILM_PATH } from '@/data/launchFilm';

/*
 * The January 2027 launch film (rendered in video/, Promo-Film), as a section:
 * the pitch on one side, the vertical film on the other. It plays muted once
 * on screen (its subtitles are burned in). The full transcript, for people who
 * can't watch or listen, is on the film's own page, one link away: repeated on
 * every page it was up to a fifth of their text. Same reason only that page
 * declares the VideoObject: Google indexes a video on one watch page.
 */
/** The blog article announcing the January 2027 small groups. */
const SMALL_GROUPS_ARTICLE = '/cours-anglais-petit-groupe';

/** Heading and pitch per context: the remote page talks about visio, not two towns. */
const COPY = {
  local: {
    eyebrow: 'Nouveau · dès janvier 2027',
    title: 'Formations d’anglais à Fréjus, Saint-Raphaël et à distance',
    lede: 'En petit groupe, en individuel, en entreprise ou en visio. En présentiel à Fréjus, Saint-Raphaël et alentours, de Toulon à Nice pour les centres de formation et écoles privées, à distance partout en France.',
  },
  remote: {
    eyebrow: 'Le film · 1 minute',
    title: 'Un vrai formateur, en visio, partout en France',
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
          <p className="mt-8 text-sm body-muted">
            <Link to={`${LAUNCH_FILM_PATH}#transcription`} className="text-link text-ink">Lire la transcription du film</Link>
          </p>
        </Reveal>
        <Reveal as="figure" variant="right" className="mx-auto w-full max-w-[300px] sm:max-w-[320px]">
          <div className="photo aspect-[9/16] shadow-[var(--shadow-floating)]">
            <LazyVideo
              src="/video/formations-anglais-film.mp4"
              poster="/video/formations-anglais-film.webp"
              width={720}
              height={1280}
              label="Film d’une minute : les formations d’anglais d’Antony Addy en présentiel et à distance, dès janvier 2027"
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
