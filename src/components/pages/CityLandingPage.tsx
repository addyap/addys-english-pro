import React from 'react';
import LaunchFilm from '@/components/site/LaunchFilm';
import { launchFilmJsonLd } from '@/data/launchFilm';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin } from 'lucide-react';
import SEOHead from '@/components/SEOHead';
import { Reveal, RevealStagger } from '@/components/motion/Reveal';
import { PageHero, TrainerCard } from '@/components/site/PageHero';
import { Section, SectionHeader, FaqList, Eyebrow } from '@/components/site/primitives';
import { QuoteRow } from '@/components/site/Quotes';
import CtaBand from '@/components/site/CtaBand';
import { BUSINESS_NODE } from '@/lib/seo/business';

/** `link` shows under the answer on the page; the FAQ JSON-LD keeps the plain text. */
export interface CityFAQ { q: string; a: string; link?: { to: string; label: string } }
export interface CitySection { h2: string; body: string }
/** A local photo: public/photos/<name>-{800,1200}.webp, 16:9. */
export interface CityPhoto { name: string; alt: string; caption: string }
export interface CityPageProps {
  seo: { title: string; description: string; canonical: string; geoRegion?: string; geoPlacename?: string; /** Share card, e.g. /og/cours-anglais-nice.jpg (scripts/generate-og-cards.mjs). */ image?: string };
  city: string;
  h1: string;
  intro: string;
  /**
   * City-specific context (local economy, sectors, why professional English
   * matters here). Rendered right below the hero. Kept genuinely unique per
   * city so the location pages don't read as near-duplicate templates.
   */
  localSections?: CitySection[];
  whoIAm: string;
  howItWorks: string;
  areaServed: string[];
  faqs: CityFAQ[];
  otherCities: { name: string; path: string }[];
  /** Show the January 2027 launch film (Fréjus and Saint-Raphaël). */
  launchFilm?: boolean;
  /** Outside Fréjus/Saint-Raphaël: lessons by visio; in person only through
   *  training centres and schools. Changes the "in brief" facts and a heading. */
  remote?: boolean;
  /** Real photos of the area, shown after the first local section. */
  photos?: CityPhoto[];
}

export const CityLandingPage: React.FC<CityPageProps> = ({
  seo, city, h1, intro, localSections = [], whoIAm, howItWorks, areaServed, faqs, otherCities, launchFilm = false, remote = false, photos = [],
}) => {
  const page = seo.canonical.replace(/^https?:\/\/[^/]+/, '') || '/';

  // A Service offered in this city by the one business (src/lib/seo/business.ts),
  // not a LocalBusiness of its own. Each city page used to declare a separate
  // "Antony Addy — Cours d'anglais <city>" business at the Fréjus address: seven
  // businesses with one address and different names, which is the NAP
  // inconsistency local ranking penalises, and against Google's guidance to mark
  // up a LocalBusiness only where the business actually has a location.
  const serviceJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': `https://www.antonyaddy.com${page === '/' ? '' : page}#service`,
    name: `Cours d'anglais ${city}`,
    serviceType: "Formation d'anglais professionnel",
    description: seo.description,
    url: seo.canonical,
    provider: BUSINESS_NODE,
    areaServed: areaServed.map(a => ({ '@type': 'City', name: a })),
    availableChannel: {
      '@type': 'ServiceChannel',
      serviceUrl: 'https://www.antonyaddy.com/contact',
    },
  };
  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(f => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };


  return (
    <>
      <SEOHead
        title={seo.title}
        description={seo.description}
        canonicalUrl={seo.canonical}
        image={seo.image}
        geoRegion={seo.geoRegion}
        geoPlacename={seo.geoPlacename}
        jsonLd={launchFilm ? [serviceJsonLd, faqJsonLd, launchFilmJsonLd(seo.canonical)] : [serviceJsonLd, faqJsonLd]}
      />

      <PageHero
        eyebrow={`Formation en anglais · ${city}`}
        title={h1}
        lede={intro}
        actions={
          <>
            <Link to="/contact?sujet=anglais" className="btn btn-primary btn-lg">
              Parler de ma formation <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link to="/test-de-positionnement" className="btn btn-outline btn-lg">Tester mon niveau</Link>
          </>
        }
        note="Premier échange gratuit · Réponse sous 24 h ouvrées"
        aside={<TrainerCard priority />}
      />

      {/* In brief */}
      <Section tone="white" size="sm" aria-label="La formation en bref">
        <dl className="grid gap-6 sm:grid-cols-3">
          {[
            remote
              ? { label: 'En présentiel', value: 'Via les organismes de formation' }
              : { label: 'Sur place', value: `${city.replace(' et ', ', ')} et alentours` },
            { label: 'À distance', value: remote ? 'En visio, à vos horaires' : 'Partout en France' },
            { label: 'Pour qui', value: 'Entreprises, cadres, particuliers et étudiants' },
          ].map((f) => (
            <div key={f.label} className="border-t-[3px] border-signal pt-4">
              <dt className="text-xs font-semibold uppercase tracking-[.12em] text-red">{f.label}</dt>
              <dd className="mt-2 font-heading text-lg font-semibold leading-snug text-ink">{f.value}</dd>
            </div>
          ))}
        </dl>
      </Section>

      {/* The launch film sits high, right after the essentials: most visitors
          never scroll past the local prose below. */}
      {launchFilm && <LaunchFilm page={page} tone="paper" />}

      {/* Local context: unique per city. */}
      {localSections.length > 0 && (
        <Section aria-label={`L'anglais à ${city}`}>
          <div className="mx-auto max-w-3xl space-y-14">
            {localSections.map((s, i) => (
              <React.Fragment key={i}>
                <Reveal as="article">
                  <h2 className="h2">{s.h2}</h2>
                  <div className="prose-site mt-5">
                    {s.body.split('\n\n').map((para, j) => <p key={j}>{para}</p>)}
                  </div>
                </Reveal>
                {i === 0 && photos.length > 0 && (
                  <Reveal className="grid gap-5 sm:grid-cols-2">
                    {photos.map((ph) => (
                      <figure key={ph.name}>
                        <div className="photo aspect-[16/9] shadow-[var(--shadow-card)]">
                          <img
                            src={`/photos/${ph.name}-1200.webp`}
                            srcSet={`/photos/${ph.name}-800.webp 800w, /photos/${ph.name}-1200.webp 1200w`}
                            sizes="(min-width: 640px) 384px, 100vw"
                            alt={ph.alt}
                            width={1200}
                            height={675}
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <figcaption className="mt-2 text-sm body-muted">{ph.caption}</figcaption>
                      </figure>
                    ))}
                  </Reveal>
                )}
              </React.Fragment>
            ))}
          </div>
        </Section>
      )}

      <Section tone="sand" aria-labelledby="city-who">
        <div className="grid gap-12 lg:grid-cols-2">
          <Reveal>
            <Eyebrow>Qui je suis</Eyebrow>
            <h2 id="city-who" className="h2 mt-3">Votre formateur</h2>
            <p className="lede mt-5">{whoIAm}</p>
          </Reveal>
          <Reveal>
            <Eyebrow>Comment ça se passe</Eyebrow>
            <h2 className="h2 mt-3">{remote ? `Depuis ${city}, en visio` : 'Près de chez vous'}</h2>
            <p className="lede mt-5">{howItWorks}</p>
            <p className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink">
              <MapPin className="h-4 w-4 text-red" aria-hidden="true" />
              {areaServed.join(' · ')}
            </p>
          </Reveal>
        </div>
      </Section>

      <Section aria-labelledby="city-audiences">
        <SectionHeader id="city-audiences" eyebrow="Pour qui" title="J’interviens auprès de tous les profils" />
        <RevealStagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { to: '/anglais-entreprise', t: 'Entreprises', d: 'Formations sur mesure pour vos équipes.' },
            { to: '/anglais-cadres', t: 'Cadres & dirigeants', d: 'Coaching individuel et confidentiel.' },
            { to: '/anglais-particuliers', t: 'Particuliers', d: 'Cours adaptés à vos objectifs personnels.' },
            { to: '/anglais-etudiants', t: 'Étudiants', d: 'Supérieur : BTS, Bachelor, Master, certifications.' },
          ].map((a) => (
            <Reveal key={a.to} as={Link} to={a.to} className="card card-pad card-link group flex flex-col">
              <h3 className="h3">{a.t}</h3>
              <p className="mt-2 flex-1 text-[.9375rem] body-muted">{a.d}</p>
              <ArrowRight className="mt-4 h-4 w-4 text-red transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Reveal>
          ))}
        </RevealStagger>
      </Section>

      <Section tone="white" aria-labelledby="city-faq">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,.8fr)_minmax(0,1.2fr)]">
          <SectionHeader id="city-faq" eyebrow="FAQ" title="Questions fréquentes" className="lg:mb-0" />
          <FaqList
            items={faqs.map((f) => ({
              q: f.q,
              a: f.link ? (
                <>
                  <p>{f.a}</p>
                  <p className="mt-2">
                    <Link to={f.link.to} className="link-arrow">{f.link.label} <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
                  </p>
                </>
              ) : f.a,
            }))}
          />
        </div>
      </Section>

      <Section tone="sand" aria-labelledby="city-quotes">
        <SectionHeader id="city-quotes" eyebrow="Recommandations LinkedIn" title="Ce qu’en disent mes apprenants" />
        <QuoteRow />
      </Section>

      <Section size="sm" aria-labelledby="city-others">
        <h2 id="city-others" className="h3">Autres zones d’intervention</h2>
        <ul className="mt-4 flex flex-wrap gap-2">
          {otherCities.map((c) => (
            <li key={c.path}><Link to={c.path} className="chip">{c.name}</Link></li>
          ))}
          <li><Link to="/cours-anglais-a-distance" className="chip">À distance, partout</Link></li>
        </ul>
      </Section>

      <CtaBand page={page} title={<>Discutons de votre projet<br />à {city}.</>} lede="Premier échange gratuit pour évaluer vos besoins et construire un programme adapté." contactLabel="Me contacter" />
    </>
  );
};

export default CityLandingPage;
