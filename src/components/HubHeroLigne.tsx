import { ArrowRight, ArrowUpRight, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import { trackEvent } from '@/lib/analytics';
import './HubHeroLigne.css';

// One way in per audience. The site is English training only; websites live
// on The Vitrine and AI workshops at /ia (both linked from the footer).
const routes = [
  { key: 'entreprises', number: '01', label: 'Entreprises', detail: 'Former vos équipes, sur site ou à distance.', href: '/anglais-entreprise', external: false },
  { key: 'cadres', number: '02', label: 'Cadres & dirigeants', detail: 'Un coaching individuel et confidentiel.', href: '/anglais-cadres', external: false },
  { key: 'particuliers', number: '03', label: 'Particuliers', detail: 'Progresser à votre rythme, pour vous.', href: '/anglais-particuliers', external: false },
  { key: 'distance', number: '04', label: 'À distance', detail: 'En visio, partout en France et ailleurs.', href: '/cours-anglais-a-distance', external: false },
] as const;

export default function HubHeroLigne() {
  return (
    <section className="llx" aria-labelledby="llx-title">
      <div className="llx-atmosphere" aria-hidden="true" />
      <div className="llx-inner">
        <div className="llx-copy">
          <p className="llx-eyebrow"><span className="llx-signal" aria-hidden="true" />Antony Addy · Côte d’Azur &amp; à distance</p>
          <h1 id="llx-title" className="llx-title">
            <span className="llx-services">L’anglais<br />professionnel.</span>
            <span className="llx-promise">À vous d’avancer.</span>
          </h1>
          <p className="llx-description">
            Réunions, appels, présentations, emails : des formations sur mesure pour les équipes et les
            particuliers, avec un formateur britannique certifié, sur la Côte d’Azur ou à distance.
          </p>
          <div className="llx-actions">
            <Link
              to="/contact?sujet=anglais"
              className="llx-primary"
              onClick={() => trackEvent('hub_hero_primary_click', { formation: 'anglais', target: '/contact?sujet=anglais' })}
            >
              Parlons de votre formation <ArrowRight size={19} aria-hidden="true" />
            </Link>
            <Link
              to="/test-de-positionnement"
              className="llx-secondary"
              onClick={() => trackEvent('hub_hero_secondary_click', { formation: 'anglais', target: '/test-de-positionnement' })}
            >
              Tester mon niveau <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
          </div>
          <p className="llx-reassurance">Premier échange gratuit · Réponse sous 24 h ouvrées</p>
        </div>

        <div id="hero-routes" className="llx-board">
          <figure className="visual-hero-portrait">
            {/* The page's largest element on phones: fetch it first. React 18
                passes the lowercase attribute through (it doesn't know fetchPriority). */}
            <img src="/lovable-uploads/4cd831d2-27d6-4dbd-abcf-edcee4b0d28a.png" alt="Antony Addy à son bureau" width="960" height="960" decoding="async" {...{ fetchpriority: 'high' }} />
            <figcaption>Antony Addy <span>Votre formateur, votre interlocuteur.</span></figcaption>
          </figure>
          <div className="llx-board-top"><span>Choisissez votre parcours</span><span>01 — 04</span></div>
          <div className="llx-interchange">
            <span className="llx-interchange-line" aria-hidden="true" />
            <span className="llx-interchange-node" aria-hidden="true" />
            <strong>Antony Addy</strong>
            <small>Votre formateur, du premier échange au bilan.</small>
            <img className="llx-portrait" src="/brand/antony-addy-portrait-128.webp" alt="" width="64" height="64" decoding="async" />
          </div>
          <ol className="llx-routes">
            {routes.map((route) => (
              <li key={route.key} className={`llx-route llx-route--${route.key}`}>
                <a
                  href={route.href}
                  target={route.external ? '_blank' : undefined}
                  rel={route.external ? 'noopener noreferrer' : undefined}
                  onClick={() => trackEvent('hub_hero_card_click', { formation: route.key, target: route.href })}
                >
                  <span className="llx-route-stop" aria-hidden="true" />
                  <span className="llx-route-number" aria-hidden="true">{route.number}</span>
                  <span className="llx-route-text"><strong>{route.label}</strong><span>{route.detail}</span></span>
                  {route.external ? <ExternalLink size={19} className="llx-route-arrow" aria-hidden="true" /> : <ArrowRight size={20} className="llx-route-arrow" aria-hidden="true" />}
                </a>
              </li>
            ))}
          </ol>
          <div className="llx-board-bottom"><span className="llx-board-pulse" aria-hidden="true" />Choisissez votre direction <span aria-hidden="true">→</span></div>
        </div>
      </div>
      <div className="llx-footer" aria-hidden="true"><span>Sur mesure</span><span className="llx-footer-line" /><span>Présentiel ou à distance</span></div>
    </section>
  );
}
