import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { trackEvent } from '@/lib/analytics';
import { Eyebrow } from '@/components/site/primitives';
import { TrainerCard } from '@/components/site/PageHero';

/*
 * Homepage hero, "Mind the gap". The headline is the promise; the line under it
 * is the route picker — the same red line and station dots used across the
 * site for steps and eyebrows. CSS-only motion (plays from the prerendered
 * HTML), removed entirely under prefers-reduced-motion.
 */

const STATIONS = [
  { key: 'particuliers', label: 'Particuliers', detail: 'À votre rythme', href: '/anglais-particuliers' },
  { key: 'cadres', label: 'Cadres & dirigeants', detail: 'Coaching individuel', href: '/anglais-cadres' },
  { key: 'entreprises', label: 'Entreprises', detail: 'Vos équipes', href: '/anglais-entreprise' },
  { key: 'distance', label: 'À distance', detail: 'En visio, partout', href: '/cours-anglais-a-distance' },
] as const;

export default function HeroMindTheGap() {
  return (
    <section className="mtg tone-paper relative overflow-hidden border-b border-ink/10" aria-labelledby="mtg-title">
      <div className="container-site grid items-center gap-12 pb-12 pt-10 sm:pt-14 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:gap-16 lg:pb-16 lg:pt-20">
        <div className="min-w-0">
          <Eyebrow>Formateur d’anglais britannique · Fréjus · à distance</Eyebrow>

          <h1 id="mtg-title" className="mt-5">
            <span className="display block text-ink">
              Mind the <span className="mtg-gap text-red">gap.</span>
            </span>
            <span className="mt-4 block font-heading text-[clamp(1.35rem,2.6vw,1.9rem)] font-semibold leading-tight tracking-tight text-ink">
              L’anglais professionnel qui vous fait avancer.
            </span>
          </h1>

          <p className="lede mt-5 max-w-xl">
            Entre l’anglais que vous parlez aujourd’hui et celui dont vous avez besoin, je
            m’occupe du trajet. Formations sur mesure avec un formateur britannique certifié :
            en présentiel à Fréjus, Saint-Raphaël et alentours, en visio partout ailleurs, et en
            sous-traitance pour les organismes de formation, en présentiel de Toulon à Nice ou en visio.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              to="/contact?sujet=anglais"
              className="btn btn-primary btn-lg"
              onClick={() => trackEvent('hub_hero_primary_click', { formation: 'anglais', target: '/contact?sujet=anglais' })}
            >
              Parlons de votre formation <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/test-de-positionnement"
              className="btn btn-outline btn-lg"
              onClick={() => trackEvent('hub_hero_secondary_click', { formation: 'anglais', target: '/test-de-positionnement' })}
            >
              Tester mon niveau <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <p className="mt-4 text-sm body-muted">Premier échange gratuit · Réponse sous 24 h ouvrées</p>
        </div>

        <TrainerCard photo="portrait" priority caption="Votre formateur, du premier échange au bilan" />
      </div>

      {/* The line: choose your route. Real links, readable without CSS. */}
      <nav className="container-site pb-12 lg:pb-16" aria-label="Choisissez votre parcours">
        <ol className="mtg-line">
          {STATIONS.map((s, i) => (
            <li key={s.key} style={{ ['--i' as string]: i }}>
              <Link to={s.href} onClick={() => trackEvent('hub_hero_card_click', { formation: s.key, target: s.href })}>
                <span className="mtg-stop" aria-hidden="true" />
                <strong>{s.label}</strong>
                <span>{s.detail}</span>
              </Link>
            </li>
          ))}
          <li className="mtg-terminus" style={{ ['--i' as string]: STATIONS.length }}>
            <Link to="/contact?sujet=anglais" onClick={() => trackEvent('hub_hero_card_click', { formation: 'terminus', target: '/contact?sujet=anglais' })}>
              <span className="mtg-stop" aria-hidden="true" />
              <strong>Terminus : confiance</strong>
              <span>On en parle ?</span>
            </Link>
          </li>
        </ol>
      </nav>
    </section>
  );
}
