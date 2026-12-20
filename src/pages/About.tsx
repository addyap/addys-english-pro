import React from 'react';
import { EXPERIENCE_FLOOR } from '@/lib/utils';
import { NDA_NUMBER, PERSON_NODE } from '@/lib/seo/business';
import { Globe, MapPin, Headphones, Download } from 'lucide-react';
import { Link } from 'react-router-dom';
import SEOHead from '../components/SEOHead';
import { Reveal } from '@/components/motion/Reveal';
import { PageHero } from '@/components/site/PageHero';
import { PlayOnceImage, RoundelBadge3D } from '@/components/site/RoundelBadge3D';
import { Section, SectionHeader, CheckList, Eyebrow } from '@/components/site/primitives';
import CtaBand from '@/components/site/CtaBand';
import InstagramSection from '@/components/site/InstagramSection';

/** The official public register of training providers (Ministère du Travail). */
const OF_REGISTER = 'https://www.data.gouv.fr/datasets/liste-publique-des-organismes-de-formation-l-6351-7-1-du-code-du-travail';

const CAREER: [when: string, what: string][] = [
  ['2005', 'Je commence à enseigner l’anglais à des adultes en France.'],
  ['2017', 'J’obtiens le titre professionnel de Formateur Professionnel d’Adultes (FPA).'],
  ['Aujourd’hui', 'Je forme des salariés, des cadres, des particuliers et des étudiants, notamment à l’École Du Journalisme de Nice et en école de commerce.'],
  ['Janvier 2027', 'J’ouvre des cours en petit groupe à Fréjus et Saint-Raphaël, 4 participants maximum.'],
];

const About = () => {
  // One ProfilePage about the one Person the home page and every article name
  // (src/lib/seo/business.ts).
  const profileJsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": "https://www.antonyaddy.com/qui-je-suis#webpage",
    url: "https://www.antonyaddy.com/qui-je-suis",
    inLanguage: "fr",
    mainEntity: PERSON_NODE,
  };

  return <>
      <SEOHead 
        title="Qui je suis : formateur d'anglais britannique"
        description={`Britannique natif, certifié Formateur Professionnel d'Adultes, ${EXPERIENCE_FLOOR}+ ans à former des adultes à l'anglais professionnel. Présentiel à Fréjus, à distance partout en France.`}
        keywords={["Antony Addy", "formateur anglais", "FPA certifié", "britannique natif", "Var", "Alpes-Maritimes", "Fréjus"]}
        canonicalUrl="https://www.antonyaddy.com/qui-je-suis"
        image="/og/qui-je-suis.jpg"
        imageWidth={1200}
        imageHeight={630}
        imageAlt="Antony Addy, formateur d'anglais certifié FPA"
        enableOrgJsonLd
        enableWebSiteJsonLd
        jsonLd={profileJsonLd}
        /* The FAQPage block that used to sit here has been removed. Its second
           answer claimed a "licence en langues et civilisations étrangères" and a
           "spécialisation TOEIC" that appear nowhere in the visible page — Google
           requires FAQ answers to be present on the page itself, and asserting
           credentials only in markup is the kind of thing that earns a manual
           action. It also bought nothing: FAQ rich results were withdrawn for
           non-government/health sites in 2023. If you do hold that licence, state
           it in the "Certifications" list below and the claim becomes both visible
           and true. */
      />
      
      <PageHero
        eyebrow="La personne derrière les formations"
        title="Antony Addy, formateur d’anglais britannique à Fréjus"
        lede="Britannique natif, certifié FPA : formateur d'anglais professionnel pour les adultes, en présentiel et à distance."
        actions={
          <>
            <Link to="/contact" className="btn btn-primary btn-lg">Prendre contact</Link>
            <a href="#portrait-audio" className="btn btn-outline btn-lg"><Headphones className="h-4 w-4" aria-hidden="true" /> Écouter mon portrait</a>
          </>
        }
        aside={
          <figure className="relative mx-auto w-full max-w-[26rem]">
            <div className="photo aspect-square shadow-[var(--shadow-floating)]">
              <img
                src="/photos/antony-addy-desk-800.webp"
                srcSet="/photos/antony-addy-desk-480.webp 480w, /photos/antony-addy-desk-800.webp 800w"
                sizes="(max-width: 1023px) 90vw, 416px"
                alt="Antony Addy, Formateur Professionnel d'Adultes certifié depuis 2017, à son bureau"
                width="800" height="800" decoding="async" {...{ fetchpriority: 'high' }}
              />
            </div>
            <RoundelBadge3D className="absolute -left-4 -top-8 w-24 drop-shadow-xl sm:-left-8 sm:-top-10 sm:w-32" />
            <figcaption className="photo-caption">Antony Addy · Formateur professionnel d’adultes, certifié FPA</figcaption>
          </figure>
        }
      />

      <Section tone="white" aria-labelledby="about-story">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,.8fr)_minmax(0,1.2fr)]">
          <div>
            <SectionHeader id="about-story" eyebrow="Mon parcours" title="Former des adultes à l'anglais, mon métier" className="!mb-8" />
            <blockquote className="border-l-[3px] border-signal pl-5">
              <p className="font-heading text-xl font-semibold leading-snug text-ink">Ce que je crois</p>
              <p className="mt-2 leading-relaxed body-muted">
                L'anglais professionnel ne s'apprend pas dans un manuel. Il se construit dans la pratique : simuler une réunion, rédiger un email réel, répondre à un appel difficile. C'est cette approche concrète qui fait la différence pour des adultes occupés.
              </p>
            </blockquote>
            {/* The 3D wordmark turning in once (video/blender/make-logo-web.sh): baked on white, like this section. */}
            <PlayOnceImage
              still="/brand/antony-addy-logo-3d-still.webp"
              animated="/brand/antony-addy-logo-3d.webp"
              width={800}
              height={420}
              alt="antony addy"
              className="mt-10 w-full max-w-[22rem]"
            />
          </div>
          <div className="prose-site">
            <p>
              Ce site est consacré à la formation en <strong>anglais professionnel</strong>. Je crée aussi des{' '}
              <strong>sites et des outils numériques</strong>{' '}
              (<a href="https://thevitrine.fr" target="_blank" rel="noopener">The Vitrine · thevitrine.fr</a>).
            </p>
            <p>
              <strong>Britannique de naissance</strong>, je vis et travaille en France depuis plus de 25 ans. J'enseigne l'anglais à des adultes dans des contextes professionnels exigeants : entreprises, écoles de commerce, organismes de formation, et accompagnement de personnes en reconversion ou en recherche d'emploi.
            </p>
            <p>
              Ma certification <strong>Formateur Professionnel d'Adultes (FPA)</strong>, obtenue en 2017, atteste d'une pédagogie rigoureuse, centrée sur les résultats. Je ne vous fais pas mémoriser des règles abstraites : je vous aide à <em>parler, écrire et comprendre</em> l'anglais dans votre quotidien professionnel.
            </p>
            <p>
              J'attends de mes apprenants une implication active. Pas de formule magique : vous progresserez parce que vous pratiquerez. En retour, je m'engage à créer un cadre exigeant mais bienveillant, où chaque erreur devient un levier d'apprentissage.
            </p>
          </div>
        </div>
        <div className="mt-14">
          <h3 className="h3">Les grandes étapes</h3>
          <ol className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {CAREER.map(([when, what]) => (
              <li key={when} className="border-t-[3px] border-signal pt-4">
                <p className="font-heading text-lg font-semibold text-ink">{when}</p>
                <p className="mt-2 text-[.9375rem] body-muted">{what}</p>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      <Section id="portrait-audio" tone="ink" aria-labelledby="portrait-audio-title">
        <div lang="fr" className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center">
          <div>
            <Eyebrow>Portrait audio · En français · 4 min 58</Eyebrow>
            <h2 id="portrait-audio-title" className="h2 mt-3">Le prof d’anglais qui code des IA</h2>
            <p id="portrait-audio-description" className="lede mt-5">
              Découvrez ma façon de former et le lien entre mes activités de formateur d’anglais et de créateur d’outils avec l’IA, dans ce portrait audio en français.
            </p>
          </div>
          <div className="card p-6">
            <div className="flex h-16 items-center gap-[3px]" aria-hidden="true">
              {[18,30,44,24,56,36,68,48,32,64,80,54,36,66,40,24,52,72,42,60,28,46,20,34,58,40,26,48,64,30,44,20].map((height, index) => (
                <span key={index} className="flex-1 rounded-full bg-[hsl(var(--red-bright))]" style={{ height: `${height}%`, opacity: .55 + (height / 220) }} />
              ))}
            </div>
            <audio controls preload="none" aria-labelledby="portrait-audio-title" aria-describedby="portrait-audio-description" className="mt-5 block w-full min-w-0 max-w-full">
              <source src="/audio/le-prof-d-anglais-qui-code-des-ia.m4a" type="audio/mp4" />
              Votre navigateur ne prend pas en charge la lecture audio. Utilisez le lien ci-dessous pour télécharger le fichier.
            </audio>
            <a href="/audio/le-prof-d-anglais-qui-code-des-ia.m4a" download className="mt-4 inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-white underline underline-offset-4">
              <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
              Télécharger l’audio (M4A · 9,6 Mo)
            </a>
          </div>
        </div>
      </Section>

      <Section aria-labelledby="about-credentials">
        <SectionHeader id="about-credentials" eyebrow="En bref" title="Certifications et spécialités" />
        <div className="grid gap-5 md:grid-cols-3">
          <div className="card card-pad">
            <h3 className="h3">Certifications</h3>
            <CheckList className="mt-4 text-[.9375rem] text-ink" items={[
              'Titre professionnel FPA (niveau 5, 2017)',
              `${EXPERIENCE_FLOOR}+ années d'enseignement en France`,
              'Anglophone natif (Royaume-Uni)',
            ]} />
            <p className="mt-5 text-sm body-muted">
              Organisme de formation déclaré sous le n° {NDA_NUMBER}, à retrouver dans la{' '}
              <a href={OF_REGISTER} target="_blank" rel="noopener" className="text-link text-ink">liste publique officielle</a>.
              Cet enregistrement ne vaut pas agrément de l’État.
            </p>
          </div>
          <div className="card card-pad">
            <h3 className="h3">Spécialisations</h3>
            <CheckList className="mt-4 text-[.9375rem] text-ink" items={[
              'Anglais des affaires et commercial',
              'Préparation aux certifications professionnelles',
              'Communication téléphonique et écrite',
            ]} />
          </div>
          <div className="card card-pad">
            <h3 className="h3">Zone d'intervention</h3>
            <p className="mt-4 flex items-start gap-2 text-[.9375rem] text-ink"><Globe className="mt-1 h-4 w-4 shrink-0 text-red" aria-hidden="true" /><span><strong className="font-semibold">À distance</strong> : partout en France</span></p>
            <p className="mt-3 flex items-start gap-2 text-[.9375rem] text-ink"><MapPin className="mt-1 h-4 w-4 shrink-0 text-red" aria-hidden="true" /><span><strong className="font-semibold">En présentiel</strong> : Fréjus, Saint-Raphaël et alentours ; de Toulon à Nice pour les centres de formation et les écoles privées</span></p>
          </div>
        </div>
      </Section>

      <Section tone="sand" aria-labelledby="about-clients">
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <Eyebrow>Références</Eyebrow>
            <h2 id="about-clients" className="h2 mt-3">Ils me font confiance</h2>
            <p className="lede mt-5">
              J'interviens auprès de structures variées, de la PME aux grands groupes, en passant par les écoles de commerce et les organismes de formation professionnelle.
            </p>
          </div>
          <ul className="flex flex-wrap content-start gap-2">
            {['Entreprises', 'Organismes de formation', 'Écoles de commerce', 'Écoles privées spécialisées', 'Universités', 'Écoles de langues'].map((c) => (
              <li key={c} className="chip">{c}</li>
            ))}
          </ul>
        </div>
        <p className="mt-10 card p-5 text-[.9375rem] body-muted">
          <strong className="font-semibold text-ink">Pour vous entraîner en autonomie</strong>, j'ai créé une plateforme dédiée d'exercices interactifs : <a href="https://www.anglaisadistance.fr/" target="_blank" rel="noopener noreferrer" className="font-semibold text-ink">anglaisadistance.fr</a>. Accès libre, sans inscription. Comme <Link to="/ressources-en-ligne" className="font-semibold text-ink">tous mes outils</Link>, je la conçois et la finance moi-même, sans publicité.
        </p>
      </Section>

      <InstagramSection page="about" tone="white" />

      <CtaBand
        page="about"
        title="Prêt à progresser ?"
        lede="Un premier échange sans engagement pour comprendre vos besoins et voir si nous pouvons travailler ensemble."
        contactHref="/contact"
        contactLabel="Prendre contact"
      />
    </>;
};

export default About;
