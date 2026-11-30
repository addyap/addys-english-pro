import { ArrowRight, ArrowUpRight, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { trackEvent } from '@/lib/analytics';
import './HeroMindTheGap.css';

/*
 * Homepage hero, "Mind the gap": the Formations roundel turned into a real
 * Tube line. Opening sequence (CSS only, no JS needed, so it plays from the
 * prerendered HTML): departure board flickers on → headline rises, the gap in
 * "gap" closes → the line draws itself, stations light up → the train runs.
 * prefers-reduced-motion shows the final frame straight away.
 */

const STATIONS = [
  { key: 'particuliers', label: 'Particuliers', detail: 'À votre rythme', href: '/anglais-particuliers' },
  { key: 'cadres', label: 'Cadres & dirigeants', detail: 'Coaching individuel', href: '/anglais-cadres' },
  { key: 'entreprises', label: 'Entreprises', detail: 'Vos équipes', href: '/anglais-entreprise' },
  { key: 'distance', label: 'À distance', detail: 'En visio, partout', href: '/cours-anglais-a-distance' },
] as const;

export default function HeroMindTheGap() {
  return (
    <section className="mtg" aria-labelledby="mtg-title">
      <div className="mtg-tunnel" aria-hidden="true">
        <span /><span /><span /><span />
      </div>
      <div className="mtg-vignette" aria-hidden="true" />

      <div className="mtg-inner">
        <div className="mtg-copy">
          <p className="mtg-board">
            <span className="mtg-board-dot" aria-hidden="true" />
            Prochain arrêt : confiance
          </p>

          <h1 id="mtg-title" className="mtg-title">
            <span className="mtg-mask"><span className="mtg-word" style={{ animationDelay: '.15s' }}>Mind</span></span>{' '}
            <span className="mtg-mask"><span className="mtg-word" style={{ animationDelay: '.27s' }}>the</span></span>{' '}
            <span className="mtg-mask"><span className="mtg-word mtg-gap" style={{ animationDelay: '.39s' }}>gap.</span></span>
            <span className="mtg-title-sub">L’anglais professionnel qui vous fait avancer.</span>
          </h1>

          <p className="mtg-lead">
            Entre l’anglais que vous parlez aujourd’hui et celui dont vous avez besoin, je
            m’occupe du trajet. Formations sur mesure avec un formateur britannique certifié
            basé à Fréjus : en présentiel dans le Var et les Alpes-Maritimes, ou à distance.
          </p>

          <div className="mtg-actions">
            <Link
              to="/contact?sujet=anglais"
              className="mtg-primary"
              onClick={() => trackEvent('hub_hero_primary_click', { formation: 'anglais', target: '/contact?sujet=anglais' })}
            >
              Parlons de votre formation <ArrowRight size={19} aria-hidden="true" />
            </Link>
            <Link
              to="/test-de-positionnement"
              className="mtg-secondary"
              onClick={() => trackEvent('hub_hero_secondary_click', { formation: 'anglais', target: '/test-de-positionnement' })}
            >
              Tester mon niveau <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
          </div>
          <p className="mtg-reassurance">Premier échange gratuit · Réponse sous 24 h ouvrées</p>
        </div>

        <figure className="mtg-driver">
          <div className="mtg-ring">
            {/* Largest element on phones: fetch it first. React 18 passes the
                lowercase attribute through (it doesn't know fetchPriority). */}
            <img
              className="mtg-photo"
              src="/photos/antony-addy-portrait-720.webp"
              srcSet="/photos/antony-addy-portrait-480.webp 480w, /photos/antony-addy-portrait-720.webp 720w"
              sizes="(max-width: 720px) 240px, 320px"
              alt="Antony Addy, formateur d’anglais, à son bureau"
              width="720" height="720" decoding="async"
              {...{ fetchpriority: 'high' }}
            />
            {/* The real Formations logo, stamped on the portrait's corner. */}
            <img
              className="mtg-badge"
              src="/brand/antony-addy-formations-roundel-320.webp"
              srcSet="/brand/antony-addy-formations-roundel-240.webp 240w, /brand/antony-addy-formations-roundel-320.webp 320w, /brand/antony-addy-formations-roundel-640.webp 640w"
              sizes="(max-width: 720px) 110px, 150px"
              alt="Antony Addy Formations"
              width="320" height="365" decoding="async"
            />
          </div>
          <figcaption className="mtg-caption">
            <strong>Antony Addy</strong>
            <span>Votre formateur, du premier échange au bilan</span>
            <span className="mtg-where">
              <MapPin size={14} aria-hidden="true" />
              Basé à Fréjus · Var
            </span>
          </figcaption>
        </figure>
      </div>

      <nav className="mtg-line" aria-label="Choisissez votre parcours">
        <div className="mtg-track" aria-hidden="true">
          <span className="mtg-train" />
        </div>
        <ol className="mtg-stations">
          {STATIONS.map((s, i) => (
            <li key={s.key} style={{ ['--i' as string]: i }}>
              <a href={s.href} onClick={() => trackEvent('hub_hero_card_click', { formation: s.key, target: s.href })}>
                <span className="mtg-stop" aria-hidden="true" />
                <strong>{s.label}</strong>
                <span>{s.detail}</span>
              </a>
            </li>
          ))}
          <li className="mtg-terminus" style={{ ['--i' as string]: STATIONS.length }}>
            <a href="/contact?sujet=anglais" onClick={() => trackEvent('hub_hero_card_click', { formation: 'terminus', target: '/contact?sujet=anglais' })}>
              <img className="mtg-roundel" src="/brand/antony-addy-formations-roundel-160.webp" alt="" width="160" height="183" decoding="async" />
              <strong>Terminus : confiance</strong>
              <span>On en parle ?</span>
            </a>
          </li>
        </ol>
      </nav>

      {/* Platform edge: concrete lip, safety line, the warning painted on the
          floor once, foreshortened as if seen at your feet. Decorative. */}
      <div className="mtg-platform" aria-hidden="true">
        <span className="mtg-edge" />
        <span className="mtg-safety" />
        <p className="mtg-paint">Mind the gap</p>
      </div>
    </section>
  );
}
