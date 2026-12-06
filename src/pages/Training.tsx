
import React from 'react';
import { CheckCircle, Globe, MapPin, Phone, Clock3, CalendarClock, ClipboardCheck, Euro, Accessibility, BriefcaseBusiness, Gem, Stethoscope, ArrowRight, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import SEOHead from '../components/SEOHead';
import { Reveal } from '@/components/motion/Reveal';
import { CourseSchema } from '@/lib/seo/structuredData';
import { formatMonthYearFR } from '@/lib/utils';
import { PLATFORM_COUNT } from '@/data/platforms';
import { useScrollTracking, useTimeTracking } from '@/hooks/useScrollTracking';
import { trackEvent } from '@/lib/analytics';
import { PageHero, TrainerCard } from '@/components/site/PageHero';
import { Section, SectionHeader, FactGrid, Eyebrow } from '@/components/site/primitives';
import CtaBand from '@/components/site/CtaBand';
import LazyVideo from '@/components/site/LazyVideo';
import LaunchFilm from '@/components/site/LaunchFilm';
import { TRAINING_STEPS } from '@/data/trainingSteps';

const Training = () => {
  useScrollTracking('training');
  useTimeTracking('training');
  const trainingJsonLd = {
    "@context": "https://schema.org",
    "@type": "Course",
    "name": "Formations d'anglais professionnel",
    "description": "Formations d'anglais personnalisées pour adultes, en ligne ou en présentiel",
    "provider": {
      "@type": "Person",
      "name": "Antony Addy",
      "jobTitle": "Formateur Professionnel d'Adultes certifié"
    },
    "hasCourseInstance": [
      {
        "@type": "CourseInstance",
        "courseMode": "online",
        "courseWorkload": "PT20H"
      },
      {
        "@type": "CourseInstance",
        "courseMode": "onsite",
        "location": {
          "@type": "Place",
          "address": {
            "@type": "PostalAddress",
            "streetAddress": "135 rue Henri Vadon",
            "addressLocality": "Fréjus",
            "postalCode": "83600",
            "addressRegion": "Provence-Alpes-Côte d'Azur",
            "addressCountry": "FR"
          }
        }
      }
    ],
    "offers": {
      "@type": "Offer",
      "category": "Professional Training",
      "eligibleRegion": {
        "@type": "Place",
        "name": "France"
      }
    }
  };

  const formations = [
    {
      title: 'Anglais général',
      pourQui: 'Adultes souhaitant gagner en aisance au quotidien.',
      objectif: 'Améliorer fluidité, compréhension et confiance.',
      format: 'Visio ou présentiel · individuel ou petit groupe.'
    },
    {
      title: 'Anglais professionnel',
      pourQui: 'Professionnels en poste utilisant l\'anglais au travail.',
      objectif: 'Maîtriser réunions, appels, présentations, rédaction.',
      format: 'Sessions ciblées sur vos situations réelles.'
    },
    {
      title: 'Anglais téléphonique et email',
      pourQui: 'Métiers en relation client, support, commerce.',
      objectif: 'Parler clairement au téléphone et écrire sans stress.',
      format: 'Mises en situation et modèles d\'emails utiles.'
    },
    {
      title: 'Anglais spécialisé',
      pourQui: 'Vente, RH, immobilier, hôtellerie, accueil, etc.',
      objectif: 'Acquérir le vocabulaire métier et les bons réflexes.',
      format: 'Contenus adaptés à votre secteur.'
    },
    {
      title: 'Préparation à une certification',
      pourQui: 'Candidats TOEIC, Linguaskill, Cambridge ou équivalent.',
      objectif: 'Atteindre le score visé avec une méthode structurée.',
      format: 'Plan d\'entraînement et tests blancs corrigés.'
    },
    {
      title: 'Préparation aux entretiens en anglais',
      pourQui: 'Candidats à un poste, une école ou une promotion.',
      objectif: 'Répondre avec aisance aux questions clés en anglais.',
      format: 'Simulations d\'entretien et retour personnalisé.'
    }
  ];

  // ── Mentions obligatoires (art. L.6353-8 du Code du travail) ──────────────
  // A declared training provider must publish these before enrolment. Keep them
  // here as one editable block rather than scattered through the JSX.
  //
  // Rates are quoted per engagement, not published. `null` is the intended
  // state, not a gap: the Tarifs entry renders "sur devis", which satisfies
  // L.6353-8. Leave it alone unless Antony asks for a public entry rate — if he
  // ever does, set it to the hourly figure net de TVA and the copy adapts.
  const HOURLY_RATE_FROM: number | null = null;
  const ACCESS_LEAD_TIME = '15 jours ouvrés';

  // The practical facts at a glance, near the top: the full detail stays in
  // "Informations pratiques" (#modalites) further down.
  const summary = [
    { label: 'Format', value: 'Individuel ou petit groupe, à distance ou en présentiel (Fréjus, Saint-Raphaël et alentours)' },
    { label: 'Pour commencer', value: 'Premier échange sous 24 h ouvrées, puis test de positionnement' },
    { label: 'Programme', value: 'Sur mesure : objectifs, durée et rythme fixés avec vous' },
    { label: 'Démarrage', value: `Généralement sous ${ACCESS_LEAD_TIME} après le devis` },
    { label: 'Suivi', value: 'Points de progression réguliers, bilan final et attestation' },
    { label: 'Tarif et financement', value: HOURLY_RATE_FROM ? `À partir de ${HOURLY_RATE_FROM} €/h, sur devis · par l'entreprise ou à titre personnel (hors CPF et OPCO)` : "Sur devis gratuit · par l'entreprise ou à titre personnel (hors CPF et OPCO)" },
  ];

  const practicalInfo = [
    {
      icon: CheckCircle,
      title: 'Prérequis',
      body: "Aucun prérequis de niveau : je forme du grand débutant (A1) à l'avancé (C1). Un entretien préalable et une évaluation de départ permettent de situer votre niveau et de construire le programme. Pour les formations à distance, une connexion internet et un ordinateur ou une tablette équipés d'un micro sont nécessaires.",
    },
    {
      icon: Clock3,
      title: 'Durée et rythme',
      body: "La durée est définie avec vous au moment du devis, en fonction de votre objectif et de votre niveau de départ. Les parcours se déroulent en séances individuelles ou en petits groupes, à un rythme hebdomadaire ou intensif selon vos contraintes.",
    },
    {
      icon: CalendarClock,
      title: "Délais d'accès",
      body: `Le premier échange a lieu sous 24 h ouvrées après votre demande. L'entrée en formation intervient généralement sous ${ACCESS_LEAD_TIME} après validation du devis et signature de la convention ou du contrat de formation, sous réserve de disponibilité mutuelle.`,
    },
    {
      icon: ClipboardCheck,
      title: "Modalités d'évaluation",
      body: "Évaluation de positionnement en début de parcours, points de progression réguliers en cours de formation, et bilan final au regard des objectifs fixés dans la convention. Une attestation de fin de formation est remise à l'issue du parcours. Les parcours de préparation à une certification (TOEIC, Linguaskill, Cambridge) intègrent des tests blancs au format réel.",
    },
    {
      icon: Euro,
      title: 'Tarifs',
      body: HOURLY_RATE_FROM
        ? `À partir de ${HOURLY_RATE_FROM} € de l'heure, net de TVA (TVA non applicable, art. 293 B du CGI). Le tarif exact figure sur le devis personnalisé et dépend du volume horaire, du format (individuel ou collectif) et du lieu d'intervention. Devis gratuit et sans engagement.`
        : "Tarif établi sur devis personnalisé, net de TVA (TVA non applicable, art. 293 B du CGI). Il dépend du volume horaire, du format (individuel ou collectif) et du lieu d'intervention. Devis gratuit et sans engagement.",
    },
    {
      icon: Accessibility,
      title: 'Accessibilité et situation de handicap',
      body: "Mes formations sont ouvertes aux personnes en situation de handicap. En tant que formateur indépendant, j'assure moi-même le rôle de référent handicap : contactez-moi en amont à formations@antonyaddy.com ou sur WhatsApp pour que nous étudiions ensemble les aménagements nécessaires (rythme, supports adaptés, durée des séances, lieu accessible, formation à distance). Si un besoin dépasse ce que je peux mettre en place seul, je vous oriente vers les ressources spécialisées de l'Agefiph ou de Cap Emploi.",
    },
  ];

  return (
    <>
      <SEOHead
        title="Formations d'anglais professionnel | Antony Addy"
        description="Formations d'anglais professionnel sur mesure pour entreprises, cadres et particuliers. Présentiel à Fréjus et Saint-Raphaël ou à distance. Devis gratuit."
        canonicalUrl="https://www.antonyaddy.com/offres-de-formation"
        enableOrgJsonLd
        enableWebSiteJsonLd
        image="/og/offres-de-formation.jpg"
        imageAlt="Formations d'anglais professionnel par Antony Addy"
        keywords={[
          "formation anglais",
          "cours entreprise",
          "formation à distance",
          "anglais Var",
          "anglais Alpes-Maritimes",
          "anglais Fréjus",
          "préparation TOEIC"
        ]}
        /* FAQPage removed: this page renders no visible Q&A, and Google requires
           FAQ answers to appear on the page. See the note in Home.tsx. */
        jsonLd={trainingJsonLd}
      />
      <CourseSchema
        name="Formations d'anglais professionnel"
        description="Formations personnalisées en anglais professionnel pour adultes, en ligne partout en France et dans le monde ou en présentiel à Fréjus, Saint-Raphaël et alentours."
        provider={{
          name: "Antony Addy",
          url: "https://www.antonyaddy.com"
        }}
      />
      
      <PageHero
        eyebrow="Formation en anglais professionnel"
        title="Formations d'anglais professionnel"
        lede="Des formations concrètes pour communiquer avec confiance en anglais dans votre vie professionnelle : réunions, appels, emails, présentations. Sur mesure, en présentiel ou à distance."
        actions={
          <>
            <Link to="/contact?sujet=anglais" className="btn btn-primary btn-lg">
              Demander un premier échange gratuit <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link to="/test-de-positionnement" className="btn btn-outline btn-lg">Tester mon niveau</Link>
          </>
        }
        aside={<TrainerCard priority />}
      />

      <Section tone="white" size="sm" aria-labelledby="training-summary-title">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <h2 id="training-summary-title" className="h3">En bref</h2>
          <a href="#modalites" className="link-arrow text-sm">Toutes les informations pratiques <ArrowRight className="h-4 w-4" aria-hidden="true" /></a>
        </div>
        <FactGrid items={summary.map((i) => ({ label: i.label, value: i.value }))} className="mt-6" />
      </Section>

      <Section aria-labelledby="training-film-title">
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,.8fr)_minmax(0,1.2fr)]">
          <div>
            <Eyebrow>En vidéo</Eyebrow>
            <h2 id="training-film-title" className="h2 mt-3">Le trajet d'une formation, en 26 secondes</h2>
            <ol className="mt-6 space-y-2 text-ink">
              {TRAINING_STEPS.map((step, i) => (
                <li key={step.title} className="flex gap-3">
                  <span className="font-heading font-semibold text-red">{String(i + 1).padStart(2, '0')}</span>
                  <span>{step.title}</span>
                </li>
              ))}
            </ol>
          </div>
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
        </div>
      </Section>

      <LaunchFilm page="offres-de-formation" tone="white" />

      <Section tone="sand" id="formations" aria-labelledby="training-overview-title">
        <SectionHeader
          id="training-overview-title"
          eyebrow="Six parcours, un programme adapté à vous"
          title="Quel est votre objectif ?"
          lede="Choisissez le besoin qui vous ressemble. Le contenu et le rythme seront ajustés après notre premier échange."
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {formations.map((formation, index) => (
            <article key={formation.title} className="card card-pad flex flex-col">
              <span className="font-heading text-sm font-semibold tracking-wider text-red">{String(index + 1).padStart(2, '0')}</span>
              <h3 className="h3 mt-3">{formation.title}</h3>
              <p className="mt-2 text-[.9375rem] body-muted">{formation.pourQui}</p>
              <dl className="mt-5 flex-1 space-y-3 border-t border-ink/10 pt-4 text-[.9375rem]">
                <div><dt className="text-xs font-semibold uppercase tracking-[.12em] body-muted">Objectif</dt><dd className="mt-0.5 text-ink">{formation.objectif}</dd></div>
                <div><dt className="text-xs font-semibold uppercase tracking-[.12em] body-muted">Format</dt><dd className="mt-0.5 text-ink">{formation.format}</dd></div>
              </dl>
              <Link to={`/contact?formation=${encodeURIComponent(formation.title)}`} className="link-arrow mt-4" aria-label={`Se renseigner sur la formation ${formation.title}`}>
                Se renseigner <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </article>
          ))}
        </div>

        <div className="mt-10 card-flat p-6 sm:p-8">
          <h2 className="h3">Voir le détail par profil</h2>
          <p className="mt-1 text-sm body-muted">Chaque profil a sa propre page, avec FAQ et exemples concrets.</p>
          <ul className="mt-5 flex flex-wrap gap-2">
            <li><Link to="/anglais-entreprise" className="chip">Entreprises</Link></li>
            <li><Link to="/anglais-cadres" className="chip">Cadres &amp; dirigeants</Link></li>
            <li><Link to="/anglais-particuliers" className="chip">Particuliers</Link></li>
            <li><Link to="/anglais-etudiants" className="chip">Étudiants</Link></li>
            <li><Link to="/cours-anglais-a-distance" className="chip">À distance</Link></li>
          </ul>
        </div>
      </Section>

      {/* Formations professionnelles spécialisées (AI-powered practice). */}
      <Section tone="white" id="formations-professionnelles" aria-labelledby="training-pro-title">
        <SectionHeader
          id="training-pro-title"
          eyebrow="Entraînement métier"
          title="Formations professionnelles spécialisées"
          lede="Entraînez-vous à votre métier avec un partenaire IA qui adapte le vocabulaire, le ton et les scénarios à votre secteur."
          action={
            <a href="https://www.anglaisadistance.fr/dialogues" target="_blank" rel="noopener" className="link-arrow">
              Tous les contextes <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          }
        />
        <ul className="grid gap-4 sm:grid-cols-2">
          {[
            { ctx: 'ACOM', icon: BriefcaseBusiness, t: 'ACOM — Salons & commerce international', d: 'Accueil visiteurs, prospection B2B, négociation.' },
            { ctx: 'VPL', icon: Gem, t: 'VPL — Vente luxe', d: 'Conseil clientèle haut de gamme en boutique.' },
            { ctx: 'AD', icon: Phone, t: 'Assistant de Direction', d: 'Téléphone professionnel, prise de message, agenda.' },
            { ctx: 'MEDICAL', icon: Stethoscope, t: 'Secrétaire Médicale', d: 'Accueil patient, prise de rendez-vous, réassurance.' },
          ].map((c) => (
            <li key={c.ctx}>
              <a href={`https://www.anglaisadistance.fr/dialogues?ctx=${c.ctx}`} target="_blank" rel="noopener" className="card card-link flex h-full items-start gap-4 p-5">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-signal/10 text-red"><c.icon className="h-5 w-5" aria-hidden="true" /></span>
                <span>
                  <span className="inline-flex items-center gap-1 font-heading font-semibold text-ink">{c.t} <ArrowUpRight className="h-4 w-4 body-muted" aria-hidden="true" /></span>
                  <span className="mt-1 block text-sm body-muted">{c.d}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </Section>

      {/* Où et comment */}
      <Section tone="sand" aria-labelledby="training-where">
        <SectionHeader id="training-where" eyebrow="Où et comment" title="En ligne ou en présentiel" />
        <div className="grid gap-5 md:grid-cols-2">
          <div className="card card-pad">
            <Globe className="h-6 w-6 text-red" aria-hidden="true" />
            <h3 className="h3 mt-4">En ligne</h3>
            <p className="mt-2 body-muted">Toute la France et à l'international, en visio, à vos horaires.</p>
            <Link to="/cours-anglais-a-distance" className="link-arrow mt-3">Les cours à distance en détail <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
          </div>
          <div className="card card-pad">
            <MapPin className="h-6 w-6 text-red" aria-hidden="true" />
            <h3 className="h3 mt-4">En présentiel</h3>
            <p className="mt-2 body-muted">Fréjus, Saint-Raphaël et alentours. Pour les organismes de formation : en présentiel de Toulon à Nice, ou en visio.</p>
            <p className="mt-3 text-sm text-ink">Séances individuelles ou petits groupes · Rythme flexible, selon vos besoins</p>
          </div>
        </div>
      </Section>

      {/* Informations pratiques — mentions obligatoires art. L.6353-8 */}
      <Section id="modalites" aria-labelledby="training-practical">
        <SectionHeader
          id="training-practical"
          eyebrow="Avant votre inscription"
          title="Informations pratiques"
          lede="Prérequis, durée, délais d'accès, modalités d'évaluation, tarifs et accessibilité : les informations que tout organisme de formation doit vous communiquer avant votre inscription."
        />
        <dl className="grid gap-x-12 gap-y-8 [overflow-wrap:anywhere] md:grid-cols-2 [&>*]:min-w-0">
          {practicalInfo.map((item) => (
            <div key={item.title} className="border-t border-ink/10 pt-5">
              <dt className="flex items-center gap-2 font-heading text-lg font-semibold text-ink">
                <item.icon className="h-5 w-5 shrink-0 text-red" aria-hidden="true" />
                {item.title}
              </dt>
              <dd className="mt-2 leading-relaxed body-muted">{item.body}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-8 text-sm body-muted">
          Le détail contractuel figure dans les <Link to="/cgv" className="text-link text-ink">conditions générales de vente</Link>.
        </p>
      </Section>

      {/* Financement */}
      <Section tone="white" aria-labelledby="training-funding">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,.8fr)_minmax(0,1.2fr)]">
          <SectionHeader id="training-funding" eyebrow="Financement" title="Qui paie la formation ?" className="lg:mb-0" />
          <div className="prose-site">
            <p>
              <strong>Finançable directement par votre entreprise.</strong>{' '}
              En tant qu'organisme de formation enregistré (déclaration d'activité auprès de la DREETS),
              je délivre une convention de formation professionnelle et l'ensemble des pièces requises.
              Votre employeur peut ainsi commander la formation et l'inscrire à son plan de développement
              des compétences, sur ses fonds propres.
            </p>
            <p>
              <strong>Financement personnel.</strong>{' '}
              Les particuliers peuvent financer leur formation directement, avec un programme adapté
              à leur rythme et à leur budget.
            </p>
            <p className="card-flat p-5 text-[.9375rem]">
              À noter : ces formations ne sont pas éligibles au CPF ni aux fonds mutualisés
              (OPCO, France Travail). Le financement se fait directement par l'entreprise ou à titre
              personnel — un circuit plus simple et sans dossier administratif.
            </p>
          </div>
        </div>
      </Section>

      {/* Between sessions + references */}
      <Section tone="sand" aria-labelledby="training-meanwhile">
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <Eyebrow>Et en attendant ?</Eyebrow>
            <h2 id="training-meanwhile" className="h2 mt-3">Pratiquez dès aujourd'hui</h2>
            {/* Links to the list of all the platforms rather than deep-linking into one. */}
            <p className="lede mt-5">
              En parallèle de mes formations, je mets à disposition{' '}
              <Link to="/ressources-en-ligne" className="text-link text-ink">
                {PLATFORM_COUNT} plateformes d'entraînement, gratuites pendant leur lancement
              </Link>
              {' '}: grammaire claire, vocabulaire utile, dialogues audio, préparation TOEIC et CLOE,
              et un entraîneur d'expression orale. Les conditions d'accès de chacune sont indiquées sur la page des ressources.
            </p>
          </div>
          <div className="grid gap-6 text-sm sm:grid-cols-2">
            <div>
              <h3 className="font-heading font-semibold">Références institutionnelles</h3>
              <ul className="mt-2 space-y-1.5 body-muted">
                <li><a href="https://www.francecompetences.fr/" target="_blank" rel="noopener noreferrer" className="hover:text-ink">France Compétences ↗</a></li>
                <li><a href="https://www.afpa.fr/formation-qualifiante/formateur-professionnel-d-adultes" target="_blank" rel="noopener noreferrer" className="hover:text-ink">Titre FPA (AFPA) ↗</a></li>
              </ul>
            </div>
            <div>
              <h3 className="font-heading font-semibold">Certifications reconnues</h3>
              <ul className="mt-2 space-y-1.5 body-muted">
                <li><a href="https://www.cambridgeenglish.org/" target="_blank" rel="noopener noreferrer" className="hover:text-ink">Cambridge English ↗</a></li>
                <li><a href="https://www.coe.int/en/web/common-european-framework-reference-languages" target="_blank" rel="noopener noreferrer" className="hover:text-ink">Cadre européen CECRL ↗</a></li>
                <li><a href="https://www.ets.org/toeic.html" target="_blank" rel="noopener noreferrer" className="hover:text-ink">TOEIC ↗</a></li>
              </ul>
            </div>
            <p className="text-xs body-muted sm:col-span-2"><strong>Dernière mise à jour :</strong> {formatMonthYearFR()}</p>
          </div>
        </div>
      </Section>

      <CtaBand
        page="training"
        title="Commencer."
        lede="Prenez contact pour un premier échange gratuit. Je vous aide à définir vos objectifs et à choisir la formule adaptée."
        contactLabel="Demander un premier échange"
      />
    </>
  );
};

export default Training;
