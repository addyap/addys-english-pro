import React from 'react';
import { EXPERIENCE_FLOOR, PRICE_RANGE, CONTENT_LAST_REVIEWED_ISO, formatMonthYearFR } from '@/lib/utils';
import { Link } from 'react-router-dom';
import { PLATFORMS, PLATFORM_COUNT, toolHref, toolOpensNewTab } from '@/data/platforms';
import { ArrowRight, ArrowUpRight, Headphones, Target } from 'lucide-react';
import SEOHead from '../components/SEOHead';
import HeroMindTheGap from '../components/HeroMindTheGap';
import { useScrollTracking, useTimeTracking } from '@/hooks/useScrollTracking';
import { Reveal, RevealStagger } from '@/components/motion/Reveal';
import { Section, SectionHeader, ArrowLink, Eyebrow } from '@/components/site/primitives';
import { QuoteCard } from '@/components/site/Quotes';
import CtaBand from '@/components/site/CtaBand';
import LazyVideo from '@/components/site/LazyVideo';
import LaunchFilm from '@/components/site/LaunchFilm';
import LogoMarquee from '@/components/site/LogoMarquee';
import InstagramSection from '@/components/site/InstagramSection';
import { FLUENTORY_BRAND_ID, FLUENTORY_BRAND_JSONLD } from '@/lib/seo/fluentoryBrand';
import { trackEvent } from '@/lib/analytics';
import { featuredTestimonials } from '@/data/testimonials';
import { TRAINING_STEPS } from '@/data/trainingSteps';


// The two tools shown on the homepage: speaking and listening, the skills
// professional learners ask about most. The rest live on /ressources-en-ligne.

// Client logos (static row in the Passagers section)
const CLIENT_LOGOS = [
  { src: "/lovable-uploads/a3da9e3b-1f6c-447a-b308-2ca44d071c67.png", alt: "Logo IGY Vieux-Port de Cannes, partenaire formation anglais", name: "IGY Vieux-Port de Cannes" },
  { src: "/lovable-uploads/694fcb0f-d52b-44f3-8cbc-6c1a051e416b.webp", alt: "Logo de l'Association ITEC, organisme de formation partenaire", name: "ITEC" },
  { src: "/lovable-uploads/6668f20c-7d63-477f-a5be-856e631eaaef.webp", alt: "Logo ESCCOM, école de commerce partenaire formations anglais", name: "ESCCOM" },
  { src: "/lovable-uploads/69034832-a004-43a5-b367-f4726a4d126a.webp", alt: "Logo Ingeneria Project, entreprise partenaire pour formations d'anglais professionnel", name: "Ingeneria" },
  { src: "/lovable-uploads/edj-nice-logo.webp", alt: "Logo EDJ Nice, L'école du journalisme, partenaire formation anglais", name: "EDJ Nice" },
];

// Single consolidated JSON-LD @graph for the homepage. Replaces the previous
// 9 separate blocks (Organization ×2, WebSite ×2, Person ×2, ProfessionalService
// ×2, FAQPage) that redundantly re-declared the same business, address and
// service areas. One canonical business node (ProfessionalService — a
// LocalBusiness/Organization subtype, so no separate Organization node is
// needed) for the English arm, one WebSite, one Person carrying the full
// three-activity identity, and two Service nodes for the IA and website-creation
// activities on their subdomains, linked by @id. Every real fact
// from the old markup is preserved; only duplicates are removed. Conflicts were
// resolved to the real value: email formations@ (not the placeholder contact@),
// logo /icon-512.png and image /og/antonyaddy-anglais.jpg (the hub social card; the
// old /og/antonyaddy-card.png 404s and /assets/logo-512.png was a text stub).
const HOME_JSONLD_GRAPH = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ProfessionalService",
      "@id": "https://www.antonyaddy.com/#business",
      name: "Antony Addy",
      alternateName: "Antony Addy — English Training",
      description: "Services de formation en anglais professionnel, coaching linguistique et cours particuliers dispensés par un formateur natif britannique certifié FPA",
      slogan: "Formations claires, flexibles et efficaces en anglais professionnel",
      url: "https://www.antonyaddy.com",
      logo: "https://www.antonyaddy.com/brand/antony-addy-logo.png",
      image: "https://www.antonyaddy.com/og/antonyaddy-anglais.jpg",
      email: "formations@antonyaddy.com",
      priceRange: PRICE_RANGE,
      inLanguage: "fr",
      address: {
        "@type": "PostalAddress",
        "@id": "https://www.antonyaddy.com/#address",
        streetAddress: "135 rue Henri Vadon",
        addressLocality: "Fréjus",
        postalCode: "83600",
        addressRegion: "Provence-Alpes-Côte d'Azur",
        addressCountry: "FR",
      },
      areaServed: [
        { "@type": "AdministrativeArea", name: "Var" },
        { "@type": "AdministrativeArea", name: "Alpes-Maritimes" },
        { "@type": "Country", name: "France" },
        "Worldwide (remote)",
      ],
      availableLanguage: ["fr", "en"],
      serviceType: [
        "Formation d'anglais professionnel",
        "Coaching linguistique",
        "Cours particuliers d'anglais",
      ],
      availableChannel: [
        { "@type": "ServiceChannel", serviceType: "En présentiel", availableLanguage: ["fr", "en"] },
        { "@type": "ServiceChannel", serviceType: "À distance", availableLanguage: ["fr", "en"] },
      ],
      founder: { "@id": "https://www.antonyaddy.com/#antony-addy" },
      // Fluentory's Instagram is on the Brand node below, not here.
      brand: { "@id": FLUENTORY_BRAND_ID },
      // LinkedIn only. The twitter.com/antonyaddy entry that used to sit here
      // pointed at an account that is not Antony's — a `sameAs` is an identity
      // assertion, so pointing it at someone else's profile actively misleads
      // the entity resolution it exists to help.
      sameAs: ["https://www.linkedin.com/in/antonyaddy"],
    },
    FLUENTORY_BRAND_JSONLD,
    {
      "@type": "Person",
      "@id": "https://www.antonyaddy.com/#antony-addy",
      name: "Antony Addy",
      // Antony's three activities. The website and AI services are modelled
      // as Service nodes below with this Person as their provider.
      jobTitle: [
        "Formateur d'anglais professionnel",
        "Créateur de sites web et d'outils pédagogiques",
        "Formateur en IA générative",
      ],
      // "depuis 2017" alone read as five years' experience, contradicting the
      // 20+ figure shown on the page. 2017 is the FPA certification date, not
      // the start of the career.
      description: `Britannique natif, certifié Formateur Professionnel d'Adultes depuis 2017 (${EXPERIENCE_FLOOR}+ ans d'enseignement de l'anglais), également créateur de sites web et d'outils pédagogiques, et formateur en IA générative. Côte d'Azur et à distance.`,
      knowsAbout: [
        "Anglais professionnel",
        "Coaching linguistique",
        "Création de sites web",
        "Création d'outils pédagogiques",
        "Développement web assisté par IA",
        "IA générative",
        "ChatGPT",
        "Ingénierie de prompts",
      ],
      url: "https://www.antonyaddy.com",
      image: "https://www.antonyaddy.com/og/antonyaddy-anglais.jpg",
      knowsLanguage: ["fr", "en"],
      address: { "@id": "https://www.antonyaddy.com/#address" },
      worksFor: { "@id": "https://www.antonyaddy.com/#business" },
      sameAs: ["https://www.linkedin.com/in/antonyaddy"],
    },
    {
      "@type": "WebSite",
      "@id": "https://www.antonyaddy.com/#website",
      name: "Antony Addy — Anglais, sites web & IA générative",
      url: "https://www.antonyaddy.com",
      description: "Le point de rencontre des trois activités d'Antony Addy : formation en anglais professionnel, création de sites web et d'outils pédagogiques et ateliers d'IA générative — sur la Côte d'Azur et à distance.",
      inLanguage: "fr",
      publisher: { "@id": "https://www.antonyaddy.com/#business" },
      potentialAction: {
        "@type": "SearchAction",
        target: "https://www.antonyaddy.com/blog?q={search_term_string}",
        "query-input": "required name=search_term_string",
      },
    },
    // Antony's two other activities, each provided by the Person above and
    // living on its own subdomain. Modelling them here lets the hub declare the
    // full three-activity offer without the English ProfessionalService node
    // having to pretend to cover them.
    {
      "@type": "Service",
      "@id": "https://www.antonyaddy.com/#service-ia",
      name: "Formation en IA générative",
      serviceType: "Formation professionnelle à l'IA générative",
      description: "Formations à l'IA générative pour gagner en productivité : ChatGPT, prompts et outils IA appliqués à votre métier.",
      provider: { "@id": "https://www.antonyaddy.com/#antony-addy" },
      url: "https://ia.antonyaddy.com/",
      areaServed: [
        { "@type": "Country", name: "France" },
        "Worldwide (remote)",
      ],
      availableLanguage: ["fr"],
    },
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
  { name: 'Fréjus', href: '/cours-anglais-frejus' },
  { name: 'Saint-Raphaël', href: '/cours-anglais-saint-raphael' },
  { name: 'Cannes', href: '/cours-anglais-cannes' },
  { name: 'Antibes', href: '/cours-anglais-antibes' },
  { name: 'Nice', href: '/cours-anglais-nice' },
  { name: 'Sophia Antipolis', href: '/cours-anglais-sophia-antipolis' },
  { name: 'À distance, partout', href: '/cours-anglais-a-distance' },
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
        description="Formations d'anglais sur mesure pour entreprises, cadres et particuliers, avec un formateur britannique certifié FPA. En présentiel à Fréjus et Saint-Raphaël, ou à distance."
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

      {/* New from January 2027: the launch film. */}
      <LaunchFilm page="home" tone="sand" />

      {/* The approach, with the real class photo. */}
      <Section id="anglais" aria-labelledby="home-approach">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <Reveal>
            <Eyebrow>Antony Addy Formations</Eyebrow>
            <h2 id="home-approach" className="h2 mt-3">L’anglais qui vous met en mouvement</h2>
            <p className="lede mt-5">
              Britannique natif, certifié Formateur Professionnel d’Adultes. Je ne vous fais pas réciter des règles : je vous mets en
              situation. Réunions, présentations, emails, appels. En présentiel à Fréjus, Saint-Raphaël et alentours ou à distance, et entre deux
              séances avec les outils que j’ai conçus pour vous.
            </p>
            <ul className="mt-6 flex flex-wrap gap-2">
              <li className="chip chip-static">Présentiel &amp; distanciel</li>
              <li className="chip chip-static">Tous niveaux, A1 à C1</li>
              <li className="chip chip-static">TOEIC, Linguaskill, Cambridge</li>
            </ul>
            <div className="mt-8">
              <Link to="/offres-de-formation" className="btn btn-dark">
                Voir les formations <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </Reveal>
          {/* A real class (CAPG, Grasse, Nov 2026), not a stock image. */}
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
            <figcaption className="photo-caption">Fin de formation · CAPG, Grasse · novembre 2026</figcaption>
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
        <ol className="line-steps line-steps--row">
          {TRAINING_STEPS.map((step, i) => (
            <li key={step.title}>
              <span className="step-num">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="h3 mt-2">{step.title}</h3>
              <p className="mt-2 text-[.9375rem] leading-relaxed body-muted">{step.body}</p>
            </li>
          ))}
        </ol>
        {/* The same five steps as a short film (rendered from src/data/trainingSteps.ts in video/). */}
        <Reveal as="figure" className="mx-auto mt-14 max-w-4xl">
          <div className="photo aspect-video shadow-[var(--shadow-floating)]">
            <LazyVideo
              src="/video/formation-5-etapes.mp4"
              poster="/video/formation-5-etapes.webp"
              width={1280}
              height={720}
              label="Film de 26 secondes : les cinq étapes d'une formation, du premier appel au bilan"
              className="h-full w-full"
            />
          </div>
          <figcaption className="photo-caption">Le trajet en 26 secondes</figcaption>
        </Reveal>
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
            <p className="text-xs font-semibold uppercase tracking-[.12em] text-red">Organismes de formation</p>
            <h3 className="h3 mt-2">Un formateur d’anglais pour vos stagiaires</h3>
            <p className="mt-2 text-[.9375rem] leading-relaxed body-muted">
              J’interviens en sous-traitance pour les organismes et centres de formation : en présentiel de
              Toulon à Nice, ou à distance, en visio.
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
          <p className="text-sm font-semibold text-ink">En présentiel à Fréjus, Saint-Raphaël et alentours · ailleurs, en visio</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {PLACES.map((p) => (
              <li key={p.href}><Link to={p.href} className="chip">{p.name}</Link></li>
            ))}
          </ul>
        </div>
      </Section>

      {/* Fluentory: the tools between sessions. Most are separate apps forwarded
          under this domain (vercel.json), so plain <a>, not <Link>. */}
      <Section tone="white" aria-labelledby="home-tools">
        <SectionHeader
          id="home-tools"
          eyebrow="Fluentory · Entre deux séances"
          title="On continue, même sans moi"
          lede="J’ai conçu ces plateformes pour que mes apprenants progressent aussi en dehors du cours : gratuites pendant leur lancement, à leur rythme, dans la langue de chacun."
          action={<ArrowLink to="/ressources-en-ligne">Les {PLATFORM_COUNT} plateformes</ArrowLink>}
        />
        <Link
          to="/ressources-en-ligne"
          className="photo block aspect-[1640/624] shadow-[var(--shadow-card)]"
          onClick={() => trackEvent('home_fluentory_banner_click', { target: '/ressources-en-ligne' })}
        >
          <img src="/fluentory/fluentory-banner.webp" alt={`Fluentory, English in Context : ${PLATFORM_COUNT} plateformes gratuites pour progresser en anglais`} width={1640} height={624} loading="lazy" decoding="async" />
        </Link>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PLATFORMS.map((p) => (
            <li key={p.name}>
              <a
                href={toolHref(p)}
                target={toolOpensNewTab(p) ? '_blank' : undefined}
                rel={toolOpensNewTab(p) ? 'noopener' : undefined}
                onClick={() => trackEvent('home_tool_click', { platform: p.name })}
                className="card card-link group flex h-full flex-col overflow-hidden"
              >
                <div className="aspect-[16/10] overflow-hidden border-b border-ink/10 bg-sand">
                  <img src={p.image} alt={`Page d'accueil de ${p.name}`} width="960" height="600" loading="lazy" decoding="async" className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]" />
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <span className="text-[.6875rem] font-semibold uppercase tracking-[.12em] text-red">{p.tag}</span>
                  <strong className="mt-1 inline-flex items-center gap-1 font-heading text-[1.0625rem] text-ink">
                    {p.name}
                    {toolOpensNewTab(p) && <ArrowUpRight className="h-4 w-4 body-muted" aria-hidden="true" />}
                  </strong>
                  <p className="mt-1 line-clamp-2 text-sm body-muted">{p.raison}</p>
                </div>
              </a>
            </li>
          ))}
        </ul>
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
              Je crée aussi des sites web avec <a href="https://thevitrine.fr/" target="_blank" rel="noopener" className="text-ink">The Vitrine</a> et
              j’anime des <a href="https://ia.antonyaddy.com/" target="_blank" rel="noopener" className="text-ink">ateliers d’IA générative</a>.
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

      {/* Fluentory on Instagram: curated posts, served from this site. */}
      <InstagramSection page="home" tone="white" />

      {/* E-E-A-T: summary, references and freshness. */}
      <Section tone="sand" size="sm" aria-label="À propos de ce site">
        <p className="max-w-4xl text-sm leading-relaxed body-muted">
          Antony Addy propose des <strong className="font-semibold text-ink">formations d’anglais pour adultes</strong> adaptées aux professionnels,
          en présentiel à Fréjus, Saint-Raphaël et alentours, pour les organismes de formation de Toulon à Nice, et à distance partout en France et dans le monde.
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
