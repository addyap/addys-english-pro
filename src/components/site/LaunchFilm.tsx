import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Reveal } from '@/components/motion/Reveal';
import { Section, Eyebrow } from '@/components/site/primitives';
import LazyVideo from '@/components/site/LazyVideo';
import { trackEvent } from '@/lib/analytics';

/*
 * The January 2027 launch film (rendered in video/, Promo-Film), as a section:
 * the pitch on one side, the vertical film on the other. It plays muted once
 * on screen (its subtitles are burned in) and the full transcript sits under
 * it, for people who can't watch or listen.
 */
const TRANSCRIPT = [
  'Hello, I’m Antony Addy. Dès janvier 2027, de nouvelles formations d’anglais à Fréjus et Saint-Raphaël.',
  'Nouveau : des cours d’anglais en petits groupes.',
  'Pour les entreprises, des formations sur mesure, directement dans vos locaux.',
  'Particuliers, étudiants, cadres et dirigeants : chacun son programme.',
  'En présentiel près de chez vous, ou à distance, en visio.',
  'Je suis britannique, je vis en France depuis vingt-six ans, et je suis certifié Formateur Professionnel d’Adultes.',
  'Mes stagiaires en parlent mieux que moi.',
  'À l’écran : « Je recommande vivement Mr Addy pour son professionnalisme, son enthousiasme, sa capacité à s’adapter à différents niveaux. » Adrien Kowalski, expert produit, automobile. « Grâce à son soutien constant et à son encouragement, nous avons tous obtenu de bons résultats. » Nathalie Le Ménach, conseillère en formation continue.',
  'Votre anglais. Votre rythme. Vos objectifs.',
  'Intéressé ? Le premier échange est offert. Rendez-vous sur antonyaddy.com, ou appelez-moi au 06 49 82 98 26. See you soon!',
];

export const LaunchFilm: React.FC<{
  /** Analytics page key (and the heading id's suffix). */
  page: string;
  tone?: 'paper' | 'white' | 'sand';
}> = ({ page, tone = 'white' }) => {
  const id = `launch-film-${page.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'home'}`;
  return (
    <Section tone={tone} aria-labelledby={id}>
      <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-16">
        <Reveal>
          <Eyebrow>Nouveau · dès janvier 2027</Eyebrow>
          <h2 id={id} className="h2 mt-3">Formations d’anglais à Fréjus et Saint-Raphaël</h2>
          <p className="lede mt-5">
            En petit groupe, en individuel, en entreprise ou en visio. Préparation aux certifications et examens.
          </p>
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
          <figcaption className="photo-caption">Le film, sous-titré · 1 min</figcaption>
        </Reveal>
      </div>
    </Section>
  );
};

export default LaunchFilm;
