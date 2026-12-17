import React from 'react';
import LaunchFilm from '@/components/site/LaunchFilm';
import { Link } from 'react-router-dom';
import { ArrowRight, FileDown } from 'lucide-react';
import SEOHead from '@/components/SEOHead';
import { Reveal } from '@/components/motion/Reveal';
import { PageHero, TrainerCard } from '@/components/site/PageHero';
import AssistantLink from '@/components/AssistantLink';
import { Section, SectionHeader, CheckList, FaqList, Eyebrow } from '@/components/site/primitives';
import { QuoteRow } from '@/components/site/Quotes';
import CtaBand from '@/components/site/CtaBand';
import { trackEvent } from '@/lib/analytics';
import { AREA_LOCAL_AND_REMOTE, AREA_REMOTE, serviceJsonLd } from '@/lib/seo/business';

export interface AudienceFAQ { q: string; a: string }
export interface AudiencePageProps {
  seo: { title: string; description: string; canonical: string; /** Share card (scripts/generate-og-cards.mjs). */ image?: string };
  h1: string;
  sub: string;
  pourQui: string;
  comment: string[];
  benefits: string[];
  faqs: AudienceFAQ[];
  closingPitch: string;
  ctaHref?: string;
  ctaLabel?: string;
  /** Optional block shown after "Comment je travaille", e.g. a real class photo. */
  showcase?: React.ReactNode;
  /** Kicker shown above the h1. */
  eyebrow?: string;
  /** Show the January 2027 launch film. */
  launchFilm?: boolean;
  /** Which heading the film gets: 'remote' on the visio page. */
  filmVariant?: 'local' | 'remote';
  /** Blog articles that help this audience, linked under the FAQ. */
  articles?: { to: string; label: string }[];
  /** A downloadable document (e.g. the programme PDF), linked under "Comment je travaille". */
  download?: { href: string; label: string; note?: string };
}

/** Template for the four audience pages and the remote-learning page. */
export const AudienceLandingPage: React.FC<AudiencePageProps> = ({
  seo, h1, sub, pourQui, comment, benefits, faqs, closingPitch,
  ctaHref = '/contact?sujet=anglais', ctaLabel = 'Demander un devis', showcase,
  eyebrow = 'Formation en anglais · Selon votre profil', launchFilm = false, filmVariant = 'local', articles = [], download,
}) => {
  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
  const page = seo.canonical.replace(/^https?:\/\/[^/]+/, '') || '/';
  const service = serviceJsonLd({
    page,
    name: h1,
    description: seo.description,
    areaServed: filmVariant === 'remote' ? AREA_REMOTE : AREA_LOCAL_AND_REMOTE,
  });

  return (
    <>
      <SEOHead title={seo.title} description={seo.description} canonicalUrl={seo.canonical} image={seo.image} jsonLd={[service, faqJsonLd]} />

      <PageHero
        eyebrow={eyebrow}
        title={h1}
        lede={sub}
        actions={
          <>
            <Link to={ctaHref} className="btn btn-primary btn-lg">
              {ctaLabel} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link to="/test-de-positionnement" className="btn btn-outline btn-lg">Tester mon niveau</Link>
          </>
        }
        note="Premier échange gratuit · Réponse sous 24 h ouvrées"
        aside={<TrainerCard priority />}
      >
        <div className="assistant-links mt-3">
          <AssistantLink />
          <AssistantLink mode="test_oral" />
        </div>
      </PageHero>

      {/* The promise in three lines, then who it's for. */}
      <Section tone="white" aria-labelledby="pour-qui">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <Reveal>
            <Eyebrow>Pour qui</Eyebrow>
            <h2 id="pour-qui" className="h2 mt-3">À qui s’adresse cette formation</h2>
            <p className="lede mt-5">{pourQui}</p>
          </Reveal>
          <Reveal className="card-flat p-6 sm:p-8">
            <h3 className="h3">Ce que vous obtenez</h3>
            <CheckList items={benefits} className="mt-5 text-ink" />
          </Reveal>
        </div>
      </Section>

      <Section aria-labelledby="comment">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,.8fr)_minmax(0,1.2fr)]">
          <SectionHeader id="comment" eyebrow="Méthode" title="Comment je travaille" className="lg:mb-0" />
          <div className="prose-site">
            {comment.map((para, i) => <p key={i}>{para}</p>)}
            {download && (
              <p>
                <a href={download.href} download className="link-arrow" onClick={() => trackEvent('programme_pdf_download', { page })}>
                  <FileDown className="h-4 w-4" aria-hidden="true" /> {download.label}
                </a>
                {download.note && <span className="block text-sm body-muted">{download.note}</span>}
              </p>
            )}
          </div>
        </div>
      </Section>

      {showcase && <Section tone="white" size="sm">{showcase}</Section>}

      <Section tone="sand" aria-labelledby="avis">
        <SectionHeader id="avis" eyebrow="Recommandations LinkedIn" title="Ils ont suivi une formation" />
        <QuoteRow />
        <div className="mt-8"><Link to="/temoignages" className="link-arrow">Tous les témoignages <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link></div>
      </Section>

      {launchFilm && <LaunchFilm page={page} tone="white" variant={filmVariant} />}

      <Section aria-labelledby="faq" width="narrow">
        <SectionHeader id="faq" eyebrow="FAQ" title="Questions fréquentes" />
        <FaqList items={faqs} />
        {articles.length > 0 && (
          <div className="mt-10">
            <p className="text-sm font-semibold text-ink">À lire sur le blog</p>
            <ul className="mt-2 space-y-1">
              {articles.map((a) => (
                <li key={a.to}>
                  <Link to={a.to} className="link-arrow">{a.label} <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Section>

      <CtaBand page={page} title="Parlons de votre projet." lede={closingPitch} contactHref={ctaHref} contactLabel={ctaLabel} />
    </>
  );
};

export default AudienceLandingPage;
