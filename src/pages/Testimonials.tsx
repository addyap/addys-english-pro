import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import SEOHead from '../components/SEOHead';
import { EXPERIENCE_FLOOR, PRICE_RANGE, CONTENT_LAST_REVIEWED_ISO } from '@/lib/utils';
import { testimonials } from '@/data/testimonials';
import { PLATFORM_COUNT } from '@/data/platforms';
import ClassPhoto from '../components/ClassPhoto';
import { PageHero } from '@/components/site/PageHero';
import { Section } from '@/components/site/primitives';
import { QuoteCard } from '@/components/site/Quotes';
import CtaBand from '@/components/site/CtaBand';

const Testimonials = () => {

  // Business node for this page. Shares the @id of the canonical ProfessionalService
  // declared in Home.tsx's @graph, so Google resolves one business rather than two
  // competing entities.
  //
  // ⚠️ This used to carry `aggregateRating: 5/5` and stamp `ratingValue: "5"` on
  // every review. Those stars were invented: the quotes below are LinkedIn
  // recommendations, and LinkedIn recommendations carry no rating at all. That
  // breached Google's review-snippet policy on two counts (self-serving reviews
  // about your own business, and ratings not supplied by the reviewer), and sat
  // badly with art. L.111-7-2 C. conso., which requires a stated verification
  // method and a date per review. Do not reintroduce ratings unless they come
  // from a real rated source (Google Business Profile, Trustpilot, Pages Jaunes),
  // in which case use that platform's own widget instead.
  const businessSchema = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": "https://www.antonyaddy.com/#business",
    "name": "Antony Addy",
    "description": "Formations d'anglais professionnel par un formateur britannique certifié FPA",
    "url": "https://www.antonyaddy.com",
    "address": {
      "@type": "PostalAddress",
      "@id": "https://www.antonyaddy.com/#address",
      "streetAddress": "135 rue Henri Vadon",
      "addressLocality": "Fréjus",
      "postalCode": "83600",
      "addressRegion": "Provence-Alpes-Côte d'Azur",
      "addressCountry": "FR"
    },
    "areaServed": [
      { "@type": "AdministrativeArea", "name": "Var" },
      { "@type": "AdministrativeArea", "name": "Alpes-Maritimes" },
      { "@type": "Country", "name": "France" }
    ],
    "priceRange": PRICE_RANGE
  };

  // Plain list of quotations — no @type: Review, so no rating is implied.
  const testimonialsJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "name": "Recommandations LinkedIn reçues par Antony Addy",
    "numberOfItems": testimonials.length,
    "itemListElement": testimonials.map((t, i) => ({
      "@type": "ListItem",
      "position": i + 1,
      "item": {
        "@type": "Quotation",
        "text": t.quote,
        "spokenByCharacter": { "@type": "Person", "name": t.name },
      },
    })),
  };

  return (
    <>
      <SEOHead 
        title="Avis clients — formations d'anglais"
        description="Recommandations LinkedIn de cadres, étudiants, notaires et vendeurs formés à l'anglais professionnel par Antony Addy, Var et Alpes-Maritimes."
        keywords={["témoignages formation anglais", "avis Antony Addy", "retours clients", "satisfaction apprenants", "avis formation anglais"]}
        canonicalUrl="https://www.antonyaddy.com/temoignages"
        dateModified={CONTENT_LAST_REVIEWED_ISO}
        enableOrgJsonLd
        enableWebSiteJsonLd
        image="/og/antonyaddy-anglais.jpg"
        imageAlt="Témoignages clients formations anglais Antony Addy"
        jsonLd={[businessSchema, testimonialsJsonLd]}
      />
      
      <PageHero
        roundel
        eyebrow="Leurs mots, leur expérience"
        title="Témoignages"
        lede={<>Depuis plus de {EXPERIENCE_FLOOR} ans, j'accompagne des adultes de tous horizons : cadres, étudiants en école de commerce, conseillers de vente, assistants de direction, notaires, préparateurs physiques… Voici ce qu'ils en disent, sur LinkedIn.</>}
      >
        {/* No "avis vérifiés" and no average score: these are LinkedIn
            recommendations, not rated reviews, and art. L.111-7-2 C. conso.
            requires a stated verification method and a date per review before
            either claim can be made. Naming the source is both honest and more
            convincing than an unsourced 5/5. */}
        <ul className="mt-6 flex flex-wrap gap-2">
          <li className="chip chip-static">{testimonials.length} recommandations LinkedIn</li>
          <li className="chip chip-static">Formateur FPA certifié</li>
        </ul>
        <p className="mt-5 max-w-2xl text-sm body-muted">
          Chaque recommandation ci-dessous a été publiée par son auteur sur LinkedIn, sous son
          nom et son profil professionnel, et est consultable publiquement depuis{' '}
          <a href="https://www.linkedin.com/in/antonyaddy/" target="_blank" rel="noopener noreferrer" className="text-ink">
            mon profil <ArrowUpRight className="inline h-3.5 w-3.5" aria-hidden="true" />
          </a>
          . Elles sont reproduites ici telles quelles, sans modification.
        </p>
      </PageHero>

      <Section tone="white" size="sm" aria-label="Une vraie classe">
        <ClassPhoto />
      </Section>

      <Section tone="sand" aria-label="Recommandations">
        <p className="mb-8 max-w-2xl lede">
          Ce qui revient souvent : une <strong className="font-semibold text-ink">pédagogie adaptée</strong> à chaque profil, une{' '}
          <strong className="font-semibold text-ink">atmosphère bienveillante</strong> et motivante, et des{' '}
          <strong className="font-semibold text-ink">progrès concrets</strong> dans leur pratique professionnelle de l'anglais.
        </p>
        {/* Masonry via CSS columns: quotes vary from one line to several paragraphs. */}
        <div className="gap-5 [column-fill:_balance] md:columns-2 lg:columns-3">
          {testimonials.map((t) => (
            <div key={t.name} className="mb-5 break-inside-avoid">
              <QuoteCard t={t} />
            </div>
          ))}
        </div>
        <p className="mt-8 body-muted">
          Découvrez mes <Link to="/offres-de-formation" className="text-link text-ink">formations d'anglais personnalisées</Link> ou entraînez-vous sur mes{' '}
          <Link to="/ressources-en-ligne" className="text-link text-ink">{PLATFORM_COUNT} plateformes gratuites</Link>.
        </p>
      </Section>

      <CtaBand page="testimonials" title="Prêt à rejoindre ces apprenants ?" contactHref="/contact" contactLabel="Me contacter" />
    </>
  );
};

export default Testimonials;
