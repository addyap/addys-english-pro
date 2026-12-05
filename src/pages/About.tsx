import React from 'react';
import { YEARS_OF_EXPERIENCE, EXPERIENCE_FLOOR } from '@/lib/utils';
import { Globe, MapPin, Headphones, Download } from 'lucide-react';
import { Link } from 'react-router-dom';
import SEOHead from '../components/SEOHead';
import { Reveal } from '@/components/motion/Reveal';
import { PageHero } from '@/components/site/PageHero';
import { RoundelBadge3D } from '@/components/site/RoundelBadge3D';
import { Section, SectionHeader, CheckList, Eyebrow } from '@/components/site/primitives';
import CtaBand from '@/components/site/CtaBand';
import InstagramSection from '@/components/site/InstagramSection';

const About = () => {
  const aboutJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    "name": "Antony Addy",
    "jobTitle": "Formateur Professionnel d'Adultes certifié",
    "description": `Formateur d'anglais professionnel avec plus de ${EXPERIENCE_FLOOR} ans d'expérience`,
    "url": "https://www.antonyaddy.com/qui-je-suis",
    "email": "formations@antonyaddy.com",
    "areaServed": [
      { "@type": "AdministrativeArea", "name": "Var" },
      { "@type": "AdministrativeArea", "name": "Alpes-Maritimes" },
      { "@type": "Country", "name": "France" }
    ],
    "knowsLanguage": ["fr", "en"],
    "hasOccupation": {
      "@type": "Occupation",
      "name": "English Language Trainer",
      "occupationLocation": {
        "@type": "AdministrativeArea",
        "name": "Var & Alpes-Maritimes, France"
      }
    }
  };

  return <>
      <SEOHead 
        title="Qui je suis : formateur d'anglais britannique"
        description={`Britannique natif, certifié Formateur Professionnel d'Adultes, ${EXPERIENCE_FLOOR}+ ans à former des adultes à l'anglais professionnel. Basé à Fréjus, présentiel ou à distance.`}
        keywords={["Antony Addy", "formateur anglais", "FPA certifié", "britannique natif", "Var", "Alpes-Maritimes", "Fréjus"]}
        canonicalUrl="https://www.antonyaddy.com/qui-je-suis"
        image="https://www.antonyaddy.com/lovable-uploads/4cd831d2-27d6-4dbd-abcf-edcee4b0d28a.png"
        imageWidth={960}
        imageHeight={960}
        imageAlt="Antony Addy, formateur d'anglais certifié FPA"
        enableOrgJsonLd
        enableWebSiteJsonLd
        jsonLd={[aboutJsonLd, {
          "@context": "https://schema.org",
          "@type": "AboutPage",
          mainEntity: {
            "@type": "Person",
            name: "Antony Addy",
            jobTitle: "Formateur Professionnel d'Adultes certifié",
            description: `Formateur britannique natif avec plus de ${EXPERIENCE_FLOOR} ans d'expérience dans l'enseignement de l'anglais professionnel`,
            nationality: "British",
            knowsLanguage: ["en", "fr"],
            hasCredential: {
              "@type": "EducationalOccupationalCredential",
              credentialCategory: "Certification",
              name: "Formateur Professionnel d'Adultes (FPA)"
            }
          }
        }]}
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
        title="Qui je suis"
        lede="Britannique natif, certifié FPA : formateur d'anglais, créateur de sites et d'outils numériques, et animateur d'ateliers d'IA générative, sur la Côte d'Azur et à distance."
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
            <SectionHeader id="about-story" eyebrow="Mon parcours" title="Trois activités, un même fil" className="!mb-8" />
            <blockquote className="border-l-[3px] border-signal pl-5">
              <p className="font-heading text-xl font-semibold leading-snug text-ink">Ce que je crois</p>
              <p className="mt-2 leading-relaxed body-muted">
                L'anglais professionnel ne s'apprend pas dans un manuel. Il se construit dans la pratique : simuler une réunion, rédiger un email réel, répondre à un appel difficile. C'est cette approche concrète qui fait la différence pour des adultes occupés.
              </p>
            </blockquote>
          </div>
          <div className="prose-site">
            <p>
              J'exerce aujourd'hui trois activités complémentaires : la formation en{' '}
              <strong>anglais professionnel</strong> — détaillée sur ce site —, la{' '}
              <strong>création de sites et d'outils numériques</strong>{' '}
              (<a href="https://thevitrine.fr" target="_blank" rel="noopener">The Vitrine · thevitrine.fr</a>){' '}
              et la <strong>formation à l'IA générative</strong>{' '}
              (<a href="https://ia.antonyaddy.com/" target="_blank" rel="noopener">ia.antonyaddy.com</a>).
            </p>
            <p>
              <strong>Britannique de naissance</strong>, je vis et travaille en France depuis plus de {EXPERIENCE_FLOOR} ans. J'enseigne l'anglais à des adultes dans des contextes professionnels exigeants : entreprises, écoles de commerce, organismes de formation, et accompagnement de personnes en reconversion ou en recherche d'emploi.
            </p>
            <p>
              Ma certification <strong>Formateur Professionnel d'Adultes (FPA)</strong>, obtenue en 2017, atteste d'une pédagogie rigoureuse, centrée sur les résultats. Je ne vous fais pas mémoriser des règles abstraites : je vous aide à <em>parler, écrire et comprendre</em> l'anglais dans votre quotidien professionnel.
            </p>
            <p>
              J'attends de mes apprenants une implication active. Pas de formule magique : vous progresserez parce que vous pratiquerez. En retour, je m'engage à créer un cadre exigeant mais bienveillant, où chaque erreur devient un levier d'apprentissage.
            </p>
          </div>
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
              `${YEARS_OF_EXPERIENCE}+ années d'enseignement en France`,
              'Anglophone natif (Royaume-Uni)',
            ]} />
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
            <p className="mt-4 flex items-start gap-2 text-[.9375rem] text-ink"><Globe className="mt-1 h-4 w-4 shrink-0 text-red" aria-hidden="true" /><span><strong className="font-semibold">En ligne</strong> : partout en France et à l'étranger</span></p>
            <p className="mt-3 flex items-start gap-2 text-[.9375rem] text-ink"><MapPin className="mt-1 h-4 w-4 shrink-0 text-red" aria-hidden="true" /><span><strong className="font-semibold">En présentiel</strong> : Var et Alpes-Maritimes, Fréjus, Saint-Raphaël, Cannes, Antibes, Nice, Monaco</span></p>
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
