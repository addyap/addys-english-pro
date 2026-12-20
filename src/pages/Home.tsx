import React from 'react';
import { EXPERIENCE_FLOOR, PRICE_RANGE, CONTENT_LAST_REVIEWED_ISO, formatMonthYearFR } from '@/lib/utils';
import { Link } from 'react-router-dom';
import { PLATFORM_COUNT } from '@/data/platforms';
import { GROUP_SESSIONS, formatStartDate } from '@/data/groupSessions';
import { ArrowRight, Headphones, Target } from 'lucide-react';
import SEOHead from '../components/SEOHead';
import HeroMindTheGap from '../components/HeroMindTheGap';
import { useScrollTracking, useTimeTracking } from '@/hooks/useScrollTracking';
import { Reveal, RevealStagger } from '@/components/motion/Reveal';
import { Section, SectionHeader, ArrowLink, Eyebrow } from '@/components/site/primitives';
import { QuoteCard } from '@/components/site/Quotes';
import CtaBand from '@/components/site/CtaBand';
import TrainingLine from '@/components/site/TrainingLine';
import LaunchFilm from '@/components/site/LaunchFilm';
import LogoMarquee from '@/components/site/LogoMarquee';
import {
  BUSINESS_EMAIL, BUSINESS_ID, BUSINESS_IDENTIFIERS, BUSINESS_MAP, BUSINESS_NAME, BUSINESS_PHONE, BUSINESS_SAME_AS,
  BUSINESS_TYPE, OPENING_HOURS, PERSON_NAME, PERSON_NODE, POSTAL_ADDRESS, WEBSITE_NODE,
} from '@/lib/seo/business';
import { FLUENTORY_BRAND_ID, FLUENTORY_BRAND_JSONLD } from '@/lib/seo/fluentoryBrand';
import { trackEvent } from '@/lib/analytics';
import { featuredTestimonials } from '@/data/testimonials';


// The two tools shown on the homepage: speaking and listening, the skills
// professional learners ask about most. The rest live on /ressources-en-ligne.

// Client logos (static row in the Passagers section)
const CLIENT_LOGOS = [
  { src: "/lovable-uploads/igy-vieux-port-cannes-logo-128.webp", alt: "Logo IGY Vieux-Port de Cannes, partenaire formation anglais", name: "IGY Vieux-Port de Cannes" },
  { src: "/lovable-uploads/694fcb0f-d52b-44f3-8cbc-6c1a051e416b.webp", alt: "Logo de l'Association ITEC, organisme de formation partenaire", name: "ITEC" },
  { src: "/lovable-uploads/6668f20c-7d63-477f-a5be-856e631eaaef.webp", alt: "Logo ESCCOM, école de commerce partenaire formations anglais", name: "ESCCOM" },
  { src: "/lovable-uploads/69034832-a004-43a5-b367-f4726a4d126a.webp", alt: "Logo Ingeneria Project, entreprise partenaire pour formations d'anglais professionnel", name: "Ingeneria" },
  { src: "/lovable-uploads/edj-nice-logo.webp", alt: "Logo EDJ Nice, L'école du journalisme, partenaire formation anglais", name: "EDJ Nice" },
];

// Single consolidated JSON-LD @graph for the homepage. Replaces the previous
// 9 separate blocks (Organization ×2, WebSite ×2, Person ×2, ProfessionalService
// ×2, FAQPage) that redundantly re-declared the same business, address and
// service areas. One canonical business node (BUSINESS_TYPE — LocalBusiness is
// an Organization subtype, so no separate Organization node is needed) for the English arm, one WebSite and one Person, linked by @id.
// Generative-AI training is a separate business (ia.antonyaddy.com, its own
// structured data), so it is not declared here. Every real fact
// from the old markup is preserved; only duplicates are removed. Conflicts were
// resolved to the real value: email formations@ (not the placeholder contact@),
// logo /icon-512.png and image /og/antonyaddy-anglais.jpg (the hub social card; the
// old /og/antonyaddy-card.png 404s and /assets/logo-512.png was a text stub).
const OFFER_PAGES: Array<[string, string]> = [
  ["Formation d'anglais pour les entreprises", "/anglais-entreprise"],
  ["Anglais professionnel pour cadres", "/anglais-cadres"],
  ["Cours d'anglais pour particuliers", "/anglais-particuliers"],
  ["Anglais pour étudiants", "/anglais-etudiants"],
  ["Anglais pour le nautisme et le yachting", "/anglais-nautisme-yachting"],
  ["Anglais pour l'hôtellerie et le tourisme", "/anglais-hotellerie-tourisme"],
  ["Cours d'anglais à distance", "/cours-anglais-a-distance"],
  ["Cours d'anglais en petit groupe", "/cours-anglais-petit-groupe"],
];

const HOME_JSONLD_GRAPH = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": BUSINESS_TYPE,
      "@id": BUSINESS_ID,
      name: BUSINESS_NAME,
      alternateName: [PERSON_NAME, "Antony Addy — English Training"],
      description: "Services de formation en anglais professionnel, coaching linguistique et cours particuliers dispensés par un formateur natif britannique certifié FPA",
      slogan: "Formations claires, flexibles et efficaces en anglais professionnel",
      url: "https://www.antonyaddy.com",
      logo: "https://www.antonyaddy.com/brand/antony-addy-logo.png",
      image: "https://www.antonyaddy.com/og/antonyaddy-anglais.jpg",
      email: BUSINESS_EMAIL,
      telephone: BUSINESS_PHONE,
      priceRange: PRICE_RANGE,
      address: POSTAL_ADDRESS,
      hasMap: BUSINESS_MAP,
      openingHoursSpecification: OPENING_HOURS,
      identifier: BUSINESS_IDENTIFIERS,
      areaServed: [
        { "@type": "AdministrativeArea", name: "Var" },
        { "@type": "AdministrativeArea", name: "Alpes-Maritimes" },
        { "@type": "Country", name: "France" },
      ],
      knowsLanguage: ["fr", "en"],
      founder: { "@id": "https://www.antonyaddy.com/#antony-addy" },
      // Fluentory's Instagram is on the Brand node below, not here.
      brand: { "@id": FLUENTORY_BRAND_ID },
      // LinkedIn only. The twitter.com/antonyaddy entry that used to sit here
      // pointed at an account that is not Antony's — a `sameAs` is an identity
      // assertion, so pointing it at someone else's profile actively misleads
      // the entity resolution it exists to help.
      sameAs: BUSINESS_SAME_AS,
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "customer service",
        email: BUSINESS_EMAIL,
        telephone: BUSINESS_PHONE,
        url: "https://www.antonyaddy.com/contact",
        availableLanguage: ["French", "English"],
      },
      // What the business offers, one entry per offer page. No prices: every
      // quote is "sur devis".
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Formations d'anglais",
        itemListElement: OFFER_PAGES.map(([name, path]) => ({
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name,
            url: `https://www.antonyaddy.com${path}`,
            provider: { "@id": "https://www.antonyaddy.com/#business" },
          },
        })),
      },
    },
    FLUENTORY_BRAND_JSONLD,
    PERSON_NODE,
    WEBSITE_NODE,
    // No FAQPage node. The one that used to sit here declared a question and
    // answer that appear nowhere in the rendered page — Google requires FAQ
    // content to be visible, and FAQ rich results were withdrawn for sites like
    // this one in 2023, so it carried risk with no upside. The city landing
    // pages keep their FAQPage markup because their questions *are* rendered.
  ],
};

const AUDIENCES = [
  { title: 'Entreprises', body: 'Des programmes pour vos équipes, avec convention de formation.', href: '/anglais-entreprise' },
  { title: 'Cadres & dirigeants', body: 'Un coaching individuel, confidentiel, calé sur votre agenda.', href: '/anglais-cadres' },
  { title: 'Particuliers', body: 'Reprendre l’anglais à votre rythme, pour le travail ou le voyage.', href: '/anglais-particuliers' },
  { title: 'Étudiants', body: 'BTS, Bachelor, Master : examens, stages et certifications.', href: '/anglais-etudiants' },
];

const PLACES = [
  { name: 'Fréjus · Saint-Raphaël', href: '/cours-anglais-frejus-saint-raphael' },
  { name: 'Cannes', href: '/cours-anglais-cannes' },
  { name: 'Antibes', href: '/cours-anglais-antibes' },
  { name: 'Nice', href: '/cours-anglais-nice' },
  { name: 'Sophia Antipolis', href: '/cours-anglais-sophia-antipolis' },
  { name: 'À distance, partout en France', href: '/cours-anglais-a-distance' },
];

const Home = () => {
  const lead = featuredTestimonials.find((item) => item.name === 'Adrien KOWALSKI') ?? featuredTestimonials[0];
  const quotes = featuredTestimonials
    .filter((t) => t.name !== lead.name)
    .slice()
    .sort((a, b) => a.quote.length - b.quote.length)
    .slice(0, 3);
  useScrollTracking('home');
  useTimeTracking('home');

  return (
    <>
      <SEOHead
        title="Formation anglais professionnel — Côte d'Azur et à distance"
        description="Formations d'anglais : cours à Fréjus, Saint-Raphaël et alentours, centres de formation et écoles privées de Toulon à Nice, à distance partout en France."
        canonicalUrl="https://www.antonyaddy.com/"
        datePublished="2025-01-15T10:00:00+01:00"
        dateModified={CONTENT_LAST_REVIEWED_ISO}
        image="https://www.antonyaddy.com/og/antonyaddy-anglais.jpg"
        imageAlt="Antony Addy — formateur d'anglais britannique, certifié FPA, sur la Côte d'Azur et à distance"
        keywords={["formateur anglais", "formation anglais professionnel", "formateur FPA", "cours anglais adultes", "Var", "Alpes-Maritimes", "Côte d'Azur", "Fréjus", "Saint-Raphaël", "Nice", "Cannes", "Antibes", "Sophia Antipolis", "Monaco", "anglais à distance", "formateur britannique", "anglais entreprises", "anglais cadres", "anglais étudiants"]}
        jsonLd={HOME_JSONLD_GRAPH}
      />

      <HeroMindTheGap />

      {/* Proof first: one recommendation, the two numbers, the logos. */}
      <Section tone="white" size="sm" aria-label="Références et expérience">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:items-center">
          <Reveal as="figure">
            <Eyebrow>Recommandation LinkedIn</Eyebrow>
            <blockquote className="mt-4 font-heading text-[clamp(1.35rem,2.4vw,1.75rem)] font-semibold leading-snug tracking-tight text-ink">
              « {lead.quote} »
            </blockquote>
            <figcaption className="mt-4 text-sm body-muted">{lead.name} · {lead.role}</figcaption>
          </Reveal>
          <Reveal className="grid grid-cols-2 gap-6 border-t border-ink/10 pt-6 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
            <div>
              <p className="font-heading text-5xl font-bold tracking-tight text-ink">{EXPERIENCE_FLOOR}+</p>
              <p className="mt-1 text-sm body-muted">années à former des adultes</p>
            </div>
            <div>
              <p className="font-heading text-5xl font-bold tracking-tight text-ink">500+</p>
              <p className="mt-1 text-sm body-muted">apprenants accompagnés</p>
            </div>
          </Reveal>
        </div>
        <div className="mt-10 border-t border-ink/10 pt-8">
          <p className="text-center text-xs font-semibold uppercase tracking-[.14em] body-muted">
            Entreprises, écoles de commerce, organismes de formation, universités et écoles de langues
          </p>
          {/* Scrolls right to left; pausable, and still under reduced motion (see LogoMarquee). */}
          <div className="mt-6">
            <LogoMarquee logos={CLIENT_LOGOS} label="Ils m’ont fait confiance" />
          </div>
        </div>
      </Section>

      {/* The two offers 2027 is built on: small groups (individuals, Fréjus and
          Saint-Raphaël) and in-company training. Everything else is in "Pour qui". */}
      <Section aria-labelledby="home-offers">
        <SectionHeader
          id="home-offers"
          eyebrow="En 2027"
          title="Deux façons de vous y mettre"
          lede="En groupe de quatre près de chez vous, ou sur mesure pour vos équipes."
        />
        <RevealStagger className="grid gap-5 lg:grid-cols-2">
          <Reveal className="card card-pad flex h-full flex-col border-t-[3px] border-t-signal">
            <p className="text-xs font-semibold uppercase tracking-[.12em] text-red">Nouveau · dès janvier 2027</p>
            <h3 className="h3 mt-2">Cours en petit groupe à Fréjus et Saint-Raphaël</h3>
            <p className="mt-3 flex-1 leading-relaxed body-muted">
              4 participants maximum, dix séances d’1 h 30, une fois par semaine. Pour remettre votre anglais
              en route et parler, vraiment, dès la première séance.
            </p>
            <ul className="mt-5 flex flex-wrap gap-2">
              <li className="chip chip-static">4 participants maximum</li>
              <li className="chip chip-static">10 × 1 h 30</li>
              <li className="chip chip-static">Groupes par niveau</li>
            </ul>
            {GROUP_SESSIONS.length > 0 && (
              <p className="mt-4 text-sm font-semibold text-ink">
                Prochain départ : le {formatStartDate([...GROUP_SESSIONS].sort((a, b) => a.debut.localeCompare(b.debut))[0].debut)}
              </p>
            )}
            <div className="mt-6">
              <Link
                to="/cours-anglais-petit-groupe"
                className="btn btn-primary"
                onClick={() => trackEvent('home_offer_click', { offer: 'petit-groupe', target: '/cours-anglais-petit-groupe' })}
              >
                Voir les groupes <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </Reveal>
          <Reveal className="card card-pad flex h-full flex-col border-t-[3px] border-t-ink">
            <p className="text-xs font-semibold uppercase tracking-[.12em] text-red">Entreprises</p>
            <h3 className="h3 mt-2">Une formation sur mesure pour vos équipes</h3>
            <p className="mt-3 flex-1 leading-relaxed body-muted">
              Un programme construit autour de ce que vos équipes font vraiment en anglais : réunions, appels,
              emails, clients. Dans vos locaux ou en visio, avec une convention de formation. CPF, OPCO ou
              France Travail possibles via l’Association ITEC, organisme certifié Qualiopi.
            </p>
            <ul className="mt-5 flex flex-wrap gap-2">
              <li className="chip chip-static">Convention de formation</li>
              <li className="chip chip-static">Présentiel ou visio</li>
              <li className="chip chip-static">Bilan et attestation</li>
            </ul>
            <div className="mt-6">
              <Link
                to="/anglais-entreprise"
                className="btn btn-dark"
                onClick={() => trackEvent('home_offer_click', { offer: 'entreprise', target: '/anglais-entreprise' })}
              >
                Former mes équipes <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </Reveal>
        </RevealStagger>
      </Section>

      {/* New from January 2027: the launch film. */}
      <LaunchFilm page="home" tone="sand" />

      {/* The approach, with the real class photo. */}
      <Section id="anglais" aria-labelledby="home-approach">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <Reveal>
            <Eyebrow>Antony Addy Formations</Eyebrow>
            <h2 id="home-approach" className="h2 mt-3">Pas de règles à réciter, des situations réelles</h2>
            <p className="lede mt-5">
              Britannique natif, certifié Formateur Professionnel d’Adultes, je construis chaque séance autour de ce que vous
              faites vraiment en anglais : réunions, présentations, emails, appels. En présentiel à Fréjus, Saint-Raphaël et alentours, ou à distance partout en France, et entre deux
              séances avec les outils que j’ai conçus pour vous.
            </p>
            <ul className="mt-6 flex flex-wrap gap-2">
              <li className="chip chip-static">Présentiel &amp; distanciel</li>
              <li className="chip chip-static">Tous niveaux, A1 à C1</li>
              <li className="chip chip-static">Préparation examens et certifications</li>
            </ul>
            <div className="mt-8">
              <Link to="/offres-de-formation" className="btn btn-dark">
                Voir les formations <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </Reveal>
          {/* A real class (CAPG, Grasse, Nov 2026), not a stock image. CAPG is ITEC's
              client: Antony taught the course for ITEC, so the caption credits it. */}
          <Reveal as="figure" variant="scale">
            <div className="photo aspect-[1600/913] shadow-[var(--shadow-floating)]">
              <img
                src="/photos/groupe-capg-grasse-2026-1600.webp"
                srcSet="/photos/groupe-capg-grasse-2026-600.webp 600w, /photos/groupe-capg-grasse-2026-800.webp 800w, /photos/groupe-capg-grasse-2026-1600.webp 1600w"
                sizes="(max-width: 1023px) 92vw, 540px"
                alt="Onze participants souriants posent en groupe devant une haie de palmiers, à l'issue de leur formation d'anglais professionnel à la CAPG, à Grasse."
                width="1600" height="913" loading="lazy" decoding="async"
              />
            </div>
            <figcaption className="photo-caption">Fin de formation · CAPG, Grasse, avec l’Association ITEC · novembre 2026</figcaption>
          </Reveal>
        </div>
      </Section>

      {/* How a training runs: the line, station by station. */}
      <Section tone="sand" aria-labelledby="home-steps">
        <SectionHeader
          id="home-steps"
          eyebrow="Comment se déroule une formation"
          title="Du premier appel au bilan, cinq arrêts"
          lede="Le même trajet pour tout le monde ; le contenu, lui, est construit autour de vos situations réelles."
        />
        <TrainingLine />
      </Section>

      {/* Who it's for, and where. */}
      <Section aria-labelledby="home-audiences">
        <SectionHeader
          id="home-audiences"
          eyebrow="Pour qui"
          title="Une formation à votre mesure"
          action={<ArrowLink to="/offres-de-formation">Toutes les formations</ArrowLink>}
        />
        <RevealStagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {AUDIENCES.map((a) => (
            <Reveal key={a.href} as={Link} to={a.href} className="card card-pad card-link group flex flex-col">
              <h3 className="h3">{a.title}</h3>
              <p className="mt-2 flex-1 text-[.9375rem] leading-relaxed body-muted">{a.body}</p>
              <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-red">
                En savoir plus <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </span>
            </Reveal>
          ))}
        </RevealStagger>
        {/* Training centres: Antony works for them as a subcontractor. */}
        <Reveal className="card card-pad mt-4 flex flex-col gap-5 border-l-[3px] border-l-signal sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[.12em] text-red">Centres de formation et écoles privées</p>
            <h3 className="h3 mt-2">Un formateur d’anglais pour vos stagiaires</h3>
            <p className="mt-2 text-[.9375rem] leading-relaxed body-muted">
              J’interviens en sous-traitance pour les centres de formation, les écoles privées et autres établissements :
              en présentiel de Toulon à Nice, ou à distance.
            </p>
          </div>
          <Link
            to="/contact?sujet=anglais"
            className="btn btn-dark shrink-0"
            onClick={() => trackEvent('home_training_centres_click', { target: '/contact?sujet=anglais' })}
          >
            Proposer une intervention <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </Reveal>
        <div className="mt-10">
          <p className="text-sm font-semibold text-ink">En présentiel à Fréjus, Saint-Raphaël et alentours · à distance partout en France</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {PLACES.map((p) => (
              <li key={p.href}><Link to={p.href} className="chip">{p.name}</Link></li>
            ))}
          </ul>
        </div>
      </Section>

      {/* What learners say. */}
      <Section tone="sand" aria-labelledby="home-quotes">
        <SectionHeader
          id="home-quotes"
          eyebrow="Avis clients"
          title="Ce qu’en disent mes apprenants"
          action={<ArrowLink to="/temoignages">Tous les témoignages</ArrowLink>}
        />
        <RevealStagger className="grid gap-5 md:grid-cols-3">
          {quotes.map((t) => <Reveal key={t.name} className="h-full"><QuoteCard t={t} /></Reveal>)}
        </RevealStagger>

        {/* Level test, the free first step. */}
        <Reveal className="card mt-10 flex flex-col gap-6 p-6 sm:p-8 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-signal/10 text-red"><Target className="h-6 w-6" aria-hidden="true" /></span>
            <div>
              <h2 className="h3">Quel est votre niveau d’anglais aujourd’hui ?</h2>
              <p className="mt-1 body-muted">Le test de positionnement situe votre niveau sur l’échelle CECRL (A1 → C1). Gratuit, sans inscription, 20 minutes environ.</p>
            </div>
          </div>
          <Link
            to="/test-de-positionnement"
            onClick={() => trackEvent('home_assessment_cta_click', { page: 'home', location: 'assessment-cta', target: '/test-de-positionnement' })}
            className="btn btn-dark shrink-0"
          >
            Faire le test <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </Reveal>
      </Section>

      {/* Who you'll work with. */}
      <Section aria-labelledby="home-person">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,.8fr)_minmax(0,1.2fr)] lg:items-center">
          <Reveal variant="left" as="figure" className="mx-auto w-full max-w-sm">
            <div className="photo aspect-square shadow-[var(--shadow-floating)]">
              <img
                src="/photos/antony-addy-micro-480.webp"
                alt="Antony Addy au micro lors d’une intervention"
                width="480" height="480" loading="lazy" decoding="async"
              />
            </div>
            <figcaption className="photo-caption">Antony Addy en intervention</figcaption>
          </Reveal>
          <Reveal variant="right">
            <Eyebrow>Qui je suis</Eyebrow>
            <h2 id="home-person" className="h2 mt-3">Votre interlocuteur, du début à la fin</h2>
            <p className="lede mt-5">
              Britannique, certifié{' '}
              <a href="https://www.afpa.fr/formation-qualifiante/formateur-professionnel-d-adultes" target="_blank" rel="noopener noreferrer" className="text-ink">Formateur Professionnel d’Adultes</a>{' '}
              depuis 2017, plus de {EXPERIENCE_FLOOR} ans à former des adultes à l’anglais : entreprises, écoles de commerce,
              organismes de formation et particuliers. Mon objectif n’a jamais changé : vous faire passer de l’hésitation à
              l’assurance, en réunion, au téléphone ou face à un client.
            </p>
            <p className="mt-4 body-muted">
              Je crée aussi des sites web avec <a href="https://thevitrine.fr/" target="_blank" rel="noopener" className="text-ink">The Vitrine</a>.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link to="/qui-je-suis" className="btn btn-dark">Mon parcours</Link>
              <a href="/qui-je-suis#portrait-audio" className="link-arrow">
                <Headphones className="h-4 w-4" aria-hidden="true" /> Écouter mon portrait audio · 5 min
              </a>
            </div>
          </Reveal>
        </div>
      </Section>

      {/* Fluentory: the free tools between sessions. A support for the offer,
          not an offer, so one compact band (the platforms are on /ressources-en-ligne,
          the Instagram feed on /qui-je-suis). */}
      <Section tone="white" size="sm" aria-labelledby="home-tools">
        <div className="card flex flex-col gap-5 p-6 sm:p-8 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[.12em] text-red">Fluentory · Entre deux séances</p>
            <h2 id="home-tools" className="h3 mt-2">On continue, même sans moi</h2>
            <p className="mt-2 text-[.9375rem] leading-relaxed body-muted">
              {PLATFORM_COUNT} plateformes que j’ai conçues pour que mes apprenants progressent aussi en dehors
              du cours : écoute, oral, lecture, grammaire, préparation au TOEIC et au CLOE. Gratuites pendant leur lancement.
            </p>
          </div>
          <Link
            to="/ressources-en-ligne"
            className="btn btn-outline shrink-0"
            onClick={() => trackEvent('home_fluentory_banner_click', { target: '/ressources-en-ligne' })}
          >
            Découvrir Fluentory <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </Section>

      {/* E-E-A-T: summary, references and freshness. */}
      <Section tone="sand" size="sm" aria-label="À propos de ce site">
        <p className="max-w-4xl text-sm leading-relaxed body-muted">
          Antony Addy propose des <strong className="font-semibold text-ink">formations d’anglais pour adultes</strong> adaptées aux professionnels,
          en présentiel à Fréjus, Saint-Raphaël et alentours, de Toulon à Nice pour les centres de formation et les écoles privées, et à distance partout en France.
          Britannique natif basé à Fréjus, certifié Formateur Professionnel d’Adultes depuis 2017 et fort de plus de {EXPERIENCE_FLOOR} ans d’enseignement (notamment à l’EDJ Nice), il accompagne particuliers,
          cadres, entreprises et centres de formation dans l’amélioration de leurs compétences en anglais professionnel.{' '}
          <Link to="/offres-de-formation" className="text-link text-ink">Découvrir les formations</Link>{' · '}
          <Link to="/contact?sujet=anglais" className="text-link text-ink">Demander un devis gratuit</Link>
        </p>
        <div className="mt-8 grid gap-6 border-t border-ink/10 pt-6 text-sm sm:grid-cols-3">
          <div>
            <h3 className="font-heading font-semibold">Références officielles</h3>
            <ul className="mt-2 space-y-1.5 body-muted">
              <li><a href="https://www.coe.int/en/web/common-european-framework-reference-languages" target="_blank" rel="noopener noreferrer" className="hover:text-ink">Cadre européen CECRL ↗</a></li>
              <li><a href="https://dictionary.cambridge.org/grammar/british-grammar/" target="_blank" rel="noopener noreferrer" className="hover:text-ink">Cambridge Grammar ↗</a></li>
              <li><a href="https://learnenglish.britishcouncil.org/" target="_blank" rel="noopener noreferrer" className="hover:text-ink">British Council ↗</a></li>
            </ul>
          </div>
          <div>
            <h3 className="font-heading font-semibold">Certifications reconnues</h3>
            <ul className="mt-2 space-y-1.5 body-muted">
              <li><a href="https://www.cambridgeenglish.org/" target="_blank" rel="noopener noreferrer" className="hover:text-ink">Cambridge English ↗</a></li>
              <li><a href="https://www.ets.org/toeic.html" target="_blank" rel="noopener noreferrer" className="hover:text-ink">TOEIC ↗</a></li>
              <li><a href="https://www.cambridgeenglish.org/exams-and-tests/linguaskill/" target="_blank" rel="noopener noreferrer" className="hover:text-ink">Linguaskill ↗</a></li>
            </ul>
          </div>
          <div>
            <h3 className="font-heading font-semibold">Dernière mise à jour</h3>
            <p className="mt-2 body-muted">{formatMonthYearFR()}</p>
            <p className="mt-1 text-xs body-muted">
              Contenu créé par <a href="https://www.linkedin.com/in/antonyaddy/" target="_blank" rel="noopener noreferrer" className="text-ink">Antony Addy</a>, formateur certifié FPA.
            </p>
          </div>
        </div>
      </Section>

      <CtaBand page="home" />
    </>
  );
};

export default Home;
