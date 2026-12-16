import type React from "react";
import { ArrowRight, ArrowUpRight, GraduationCap, MapPin, Video } from 'lucide-react';
import { Link } from 'react-router-dom';
import { trackEvent } from '@/lib/analytics';
import { Eyebrow } from '@/components/site/primitives';
import { TrainerCard } from '@/components/site/PageHero';
import AssistantLink from '@/components/AssistantLink';

/*
 * Homepage hero, "Votre anglais, prochain départ". The slogan is the promise, the h1 the
 * offer; the line under them is the route picker — the same red line and station dots used across the
 * site for steps and eyebrows. CSS-only motion (plays from the prerendered
 * HTML), removed entirely under prefers-reduced-motion.
 */

const STATIONS = [
  // The 2027 lead offers first. Particuliers and étudiants are in "Pour qui" lower down.
  { key: 'groupes', label: 'Petits groupes', detail: 'Dès janvier 2027', href: '/cours-anglais-petit-groupe' },
  { key: 'entreprises', label: 'Entreprises', detail: 'Vos équipes', href: '/anglais-entreprise' },
  { key: 'cadres', label: 'Cadres & dirigeants', detail: 'Coaching individuel', href: '/anglais-cadres' },
  { key: 'distance', label: 'À distance', detail: 'Partout en France', href: '/cours-anglais-a-distance' },
] as const;

/** Where Antony works, in his own terms. Keep all three, stated plainly: naming
 *  only the towns, or only "partout", misleads visitors. */
const AREAS = [
  { icon: MapPin, what: 'Cours en présentiel', where: 'Fréjus, Saint-Raphaël et alentours' },
  { icon: GraduationCap, what: 'Centres de formation et écoles privées', where: 'de Toulon à Nice' },
  { icon: Video, what: 'Cours à distance', where: 'partout en France' },
] as const;

/** A two-cab train, the same at both ends, so it never has to turn round.
 *  Also runs the "cinq arrêts" line (TrainingLine). */
export function Train({ className = "mtg-train", style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg className={className} style={style} viewBox="0 0 132 44" aria-hidden="true" focusable="false">
      <g className="mtg-train-body">
        {/* Pantograph */}
        <path d="M58 6 L66 1 L74 6" fill="none" stroke="hsl(var(--ink))" strokeWidth="1.6" strokeLinecap="round" />
        {/* Body: rounded cabs at both ends */}
        <rect x="2" y="6" width="128" height="28" rx="12" fill="hsl(var(--red))" />
        <rect x="2" y="25" width="128" height="4" fill="hsl(var(--paper))" opacity=".9" />
        {/* Cab windscreens */}
        <path d="M5 12 Q7 9 14 9 L18 9 L18 20 L4 20 Q4 15 5 12Z" fill="hsl(var(--ink))" />
        <path d="M127 12 Q125 9 118 9 L114 9 L114 20 L128 20 Q128 15 127 12Z" fill="hsl(var(--ink))" />
        {/* Passenger windows */}
        {[24, 38, 52, 72, 86, 100].map((x) => (
          <rect key={x} className="mtg-train-window" x={x} y="11" width="10" height="8" rx="2" />
        ))}
        {/* Doors */}
        <rect className="mtg-train-door" x="63" y="10" width="6" height="19" rx="1" stroke="hsl(var(--ink) / .45)" strokeWidth="1" />
        {/* Headlights */}
        <circle className="mtg-train-light" cx="7" cy="24" r="1.8" />
        <circle className="mtg-train-light" cx="125" cy="24" r="1.8" />
      </g>
      {/* Platform track, shown only where the train leaves the line (phones) */}
      <rect className="mtg-train-track" x="0" y="41.5" width="132" height="2.5" rx="1.25" />
      {/* Bogies and wheels */}
      <g fill="hsl(var(--ink))">
        <rect x="16" y="33" width="26" height="4" rx="2" />
        <rect x="90" y="33" width="26" height="4" rx="2" />
        {[21, 37, 95, 111].map((cx) => (
          <circle key={cx} className="mtg-train-wheel" cx={cx} cy="38" r="3.4" />
        ))}
      </g>
    </svg>
  );
}

export default function HeroMindTheGap() {
  return (
    <section className="mtg tone-paper relative overflow-hidden border-b border-ink/10" aria-labelledby="mtg-title">
      <div className="container-site grid items-center gap-12 pb-12 pt-10 sm:pt-14 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:gap-16 lg:pb-16 lg:pt-20">
        <div className="min-w-0">
          <Eyebrow>Formateur d’anglais britannique · certifié FPA</Eyebrow>

          {/* The slogan is the large line; the h1 says what is offered; the list says where. */}
          <p className="display mt-5 text-ink">
            Votre anglais, <span className="mtg-gap text-red" data-text="prochain départ.">prochain départ.</span>
          </p>
          <h1 id="mtg-title" className="mt-4 font-heading text-[clamp(1.35rem,2.6vw,1.9rem)] font-semibold leading-tight tracking-tight text-ink">
            Formations d’anglais professionnel, en présentiel et à distance
          </h1>

          <ul className="mt-6 max-w-xl space-y-3.5">
            {AREAS.map(({ icon: Icon, what, where }) => (
              <li key={what} className="flex items-start gap-3 leading-snug">
                <Icon className="mt-0.5 h-5 w-5 shrink-0 text-red" aria-hidden="true" />
                <span>
                  <span className="body-muted">{what}&nbsp;: </span>
                  <strong className="inline-block font-semibold text-ink">{where}</strong>
                </span>
              </li>
            ))}
          </ul>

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
          <div className="assistant-links mt-3">
            <AssistantLink />
            <AssistantLink mode="test_oral" />
          </div>
        </div>

        <TrainerCard photo="portrait" priority caption="Votre formateur, du premier échange au bilan" />
      </div>

      {/* The line: choose your route. Real links, readable without CSS. A train
          runs the line on arrival and parks at the terminus; hovering or
          focusing a station calls it there, and the departure board follows. */}
      <nav className="mtg-track container-site pb-12 lg:pb-16" aria-label="Choisissez votre parcours">
        <div className="mtg-board" aria-hidden="true">
          <span className="mtg-board-label">Prochain départ</span>
          <span className="mtg-board-screen">
            {STATIONS.map((s) => (
              <span key={s.key} className="mtg-board-msg" data-stop={s.key}>
                Arrêt : {s.label} <em>· {s.detail}</em>
              </span>
            ))}
            <span className="mtg-board-msg mtg-board-default">
              Direction : confiance <em>· départ immédiat</em>
            </span>
          </span>
        </div>
        <div className="mtg-rails">
        <Train />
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
        </div>
      </nav>
    </section>
  );
}
