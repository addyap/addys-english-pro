import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import SEOHead from '@/components/SEOHead';
import { Section, SectionHeader, Eyebrow } from '@/components/site/primitives';
import CtaBand from '@/components/site/CtaBand';
import { trackEvent } from '@/lib/analytics';
import { LAUNCH_FILM_JSONLD, LAUNCH_FILM_TRANSCRIPT, LAUNCH_FILM_PATH, launchFilmJsonLd } from '@/data/launchFilm';

/*
 * The launch film's watch page. Google indexes a video only on a page where
 * the video is the main content ("Video isn't on a watch page" in Search
 * Console): on the landing pages the film is one section among many. Here it
 * is the hero, with the full transcript as text. It does not autoplay: the
 * visitor presses play, with sound (subtitles are burned in).
 */
const PAGE_URL = `https://www.antonyaddy.com${LAUNCH_FILM_PATH}`;

const FilmFormations2027 = () => (
  <>
    <SEOHead
      title="Le film : formations d'anglais dès janvier 2027"
      description="Une minute pour découvrir les formations d'anglais d'Antony Addy : petits groupes, entreprises, particuliers, en présentiel de Fréjus à Nice et à distance partout en France."
      canonicalUrl={PAGE_URL}
      image={LAUNCH_FILM_JSONLD.thumbnailUrl[0]}
      imageWidth={720}
      imageHeight={1280}
      imageAlt="Antony Addy présente ses formations d'anglais dès janvier 2027"
      jsonLd={launchFilmJsonLd(PAGE_URL)}
    />

    {/* Title, then the film, then the pitch on phones; film on the right on large screens. */}
    <section className="relative overflow-hidden border-b border-[hsl(var(--ink)/.08)] tone-paper">
      <div className="container-site grid gap-8 py-12 sm:py-16 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-x-16 lg:py-20">
        <div className="min-w-0 max-w-3xl lg:self-end">
          <Eyebrow>Le film · 1 minute · sous-titré</Eyebrow>
          <h1 className="h1 mt-4">{LAUNCH_FILM_JSONLD.name}</h1>
        </div>
        <figure className="mx-auto w-full max-w-[320px] lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-center">
          <div className="photo aspect-[9/16] shadow-[var(--shadow-floating)]">
            <video
              className="h-full w-full bg-black object-cover"
              src={LAUNCH_FILM_JSONLD.contentUrl}
              poster={LAUNCH_FILM_JSONLD.thumbnailUrl[0]}
              width={720}
              height={1280}
              controls
              playsInline
              preload="metadata"
              aria-label="Film d’une minute : les formations d’anglais d’Antony Addy en présentiel et à distance, dès janvier 2027"
              onPlay={() => trackEvent('launch_film_play', { page: 'film' })}
            />
          </div>
          <figcaption className="photo-caption">Le film, sous-titré · 1 min</figcaption>
        </figure>
        <div className="min-w-0 max-w-3xl lg:self-start">
          <p className="lede max-w-2xl">
            Petits groupes, formations sur mesure en entreprise, programmes pour particuliers, étudiants, cadres et
            dirigeants : en présentiel à Fréjus, Saint-Raphaël et alentours, de Toulon à Nice pour les centres de formation et
            écoles privées, et à distance partout en France.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Link
              to="/contact?sujet=anglais"
              className="btn btn-primary btn-lg"
              onClick={() => trackEvent('launch_film_cta_click', { page: 'film', target: '/contact?sujet=anglais' })}
            >
              Réserver mon premier échange <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link to="/offres-de-formation" className="btn btn-outline btn-lg">Les formations</Link>
          </div>
          <p className="mt-4 text-sm body-muted">Le premier échange est offert.</p>
        </div>
      </div>
    </section>

    <Section tone="white" aria-labelledby="transcription">
      <SectionHeader id="transcription" eyebrow="Pour lire plutôt que regarder" title="La transcription du film" />
      <div className="max-w-prose space-y-4 body-muted">
        {LAUNCH_FILM_TRANSCRIPT.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </div>
      <p className="mt-10">
        <Link to="/cours-anglais-petit-groupe" className="link-arrow">
          Les cours en petit groupe <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </p>
    </Section>

    <CtaBand page="film" />
  </>
);

export default FilmFormations2027;
