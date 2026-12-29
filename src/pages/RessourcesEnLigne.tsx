import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ArrowRight, Gift, RefreshCw } from 'lucide-react';
import SEOHead from '@/components/SEOHead';
import { Reveal } from '@/components/motion/Reveal';
import { PageHero } from '@/components/site/PageHero';
import { Section, SectionHeader } from '@/components/site/primitives';
import CtaBand from '@/components/site/CtaBand';
import { EXPERIENCE_FLOOR } from '@/lib/utils';
import { PLATFORMS, ON_SITE_PLATFORMS, onSitePath } from '@/data/platforms';
import { FLUENTORY_BRAND_JSONLD } from '@/lib/seo/fluentoryBrand';

/** The Fluentory website film, uncut (logo, the 7 platforms, Antony, sign-off).
 *  Plays once, muted, when it scrolls into view; the controls let visitors
 *  replay it. With reduced motion it waits on its poster (the last frame). */
const FluentoryFilm = () => {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = ref.current;
    if (!video || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      video.play().catch(() => {});
      observer.disconnect();
    }, { threshold: 0.5 });
    observer.observe(video);
    return () => observer.disconnect();
  }, []);
  return (
    <video
      ref={ref}
      className="block h-auto w-full rounded-[1.25rem] bg-black shadow-[var(--shadow-floating)]"
      muted
      playsInline
      controls
      preload="metadata"
      poster="/fluentory/fluentory-website-intro-2027-poster.webp"
      width={1280}
      height={720}
      aria-label="Présentation de Fluentory : les 7 plateformes et leur formateur, Antony Addy"
    >
      <source src="/fluentory/fluentory-website-intro-2027.mp4" type="video/mp4" />
    </video>
  );
};

const RessourcesEnLigne = () => {
  const collectionJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Fluentory by Antony Addy',
    alternateName: "Ressources et plateformes d'apprentissage en ligne",
    description:
      "Fluentory by Antony Addy : la suite de plateformes d'entraînement à l'anglais conçues par Antony Addy, formateur professionnel d'adultes certifié FPA.",
    url: 'https://www.antonyaddy.com/ressources-en-ligne',
    about: FLUENTORY_BRAND_JSONLD,
    hasPart: PLATFORMS.map((p) => ({
      '@type': p.app ? 'WebApplication' : 'WebSite',
      name: p.name,
      url: p.url,
      description: p.raison,
      ...(p.app && { applicationCategory: 'EducationalApplication', operatingSystem: 'Web' }),
    })),
  };

  return (
    <>
      <SEOHead
        title="Fluentory : mes plateformes pour pratiquer l'anglais"
        description="Grammaire, écoute, lecture, TOEIC et CLOE : les plateformes d'anglais d'Antony Addy, formateur certifié FPA. Gratuites pendant le lancement."
        canonicalUrl="https://www.antonyaddy.com/ressources-en-ligne"
        image="/og/fluentory-2027-og.jpg"
        imageAlt="Fluentory — English in Context : 7 plateformes gratuites pour progresser en anglais, par Antony Addy."
        imageWidth={1200}
        imageHeight={630}
        jsonLd={collectionJsonLd}
      />

      <PageHero
        eyebrow="Fluentory by Antony Addy · English in Context"
        title="Ressources pour pratiquer l'anglais"
        lede={<>{PLATFORMS.length} plateformes Fluentory pour progresser en anglais : grammaire, écoute, lecture, expression orale et préparation aux examens. Gratuites pendant leur lancement.</>}
        actions={
          <>
            <a href="#plateformes" className="btn btn-primary btn-lg">
              Voir les {PLATFORMS.length} plateformes <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <Link to="/offres-de-formation" className="btn btn-outline btn-lg">Mes formations</Link>
          </>
        }
        aside={
          <img
            src="/fluentory/fluentory-mark-512.webp"
            alt="Logo Fluentory : un escalier qui monte vers le drapeau britannique"
            width={512} height={512}
            className="mx-auto w-56 drop-shadow-xl sm:w-72"
            {...{ fetchpriority: 'high' }}
          />
        }
      >
        <p className="mt-6 max-w-2xl leading-relaxed body-muted">
          Mes formations se prolongent ici. Entre deux séances, je donne à mes apprenants des
          outils que j'ai conçus moi-même, sur {EXPERIENCE_FLOOR} ans de salle de classe :
          comprendre une règle dans sa langue, entraîner son oreille, lire à son niveau,
          préparer le TOEIC ou CLOE. {ON_SITE_PLATFORMS.length} d'entre eux vivent directement sur ce site.{' '}
          <strong className="font-semibold text-ink">Tous sont gratuits pendant leur lancement et enrichis en continu.</strong> Je les conçois et les finance moi-même, grâce à mon activité de formateur, sans publicité.
        </p>
      </PageHero>

      <Section tone="ink" aria-labelledby="fluentory-film-title">
        <div className="mx-auto max-w-4xl">
          <h2 id="fluentory-film-title" className="h2 mb-8 text-center">Fluentory en 20 secondes</h2>
          <FluentoryFilm />
        </div>
      </Section>

      <Section id="plateformes" aria-labelledby="platforms-title">
        <SectionHeader id="platforms-title" eyebrow="Les plateformes" title="Choisissez votre outil" />
        <div className="grid gap-6 md:grid-cols-2">
          {PLATFORMS.map((p) => (
            <Reveal key={p.host}>
              <a
                href={onSitePath(p) ?? p.url}
                target={onSitePath(p) ? undefined : '_blank'}
                rel={onSitePath(p) ? undefined : 'noopener noreferrer'}
                className="card card-link group flex h-full flex-col overflow-hidden"
              >
                <div className="relative aspect-[16/10] overflow-hidden border-b border-ink/10 bg-sand">
                  <img
                    src={p.image}
                    alt={`Page d'accueil de ${p.name}`}
                    width={960} height={600} loading="lazy" decoding="async"
                    className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.025]"
                  />
                </div>
                <div className="flex flex-1 flex-col p-6 sm:p-7">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-semibold uppercase tracking-[.12em] text-red">{p.tag}</span>
                    {!onSitePath(p) && <ArrowUpRight className="h-5 w-5 body-muted" aria-hidden="true" />}
                  </div>
                  <h2 className="h3 mt-3 !text-2xl">{p.name}</h2>
                  <p className="mt-1 text-sm body-muted">{p.host}</p>
                  <p className="mt-4 flex-1 leading-relaxed body-muted">{p.raison}</p>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-ink">
                    {p.app ? "Ouvrir l'application" : onSitePath(p) ? "Ouvrir l'outil" : 'Découvrir le site'}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </span>
                </div>
              </a>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section tone="white" aria-labelledby="why-title">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,.8fr)_minmax(0,1.2fr)]">
          <SectionHeader id="why-title" eyebrow="La démarche" title="Pourquoi ces outils ?" className="lg:mb-0" />
          <div>
            <div className="prose-site">
              <p>
                Parce qu'une heure de cours ne suffit pas : ce qui fait progresser, c'est ce
                que vous faites entre deux séances. Chaque plateforme prolonge mon
                accompagnement — mêmes explications, mêmes priorités, mêmes pièges traités en
                cours — et donne à mes apprenants, comme à tous ceux qui apprennent l'anglais,
                de quoi s'entraîner en autonomie ou préparer un examen.
              </p>
              <p>
                Je m'appuie sur l'intelligence artificielle pour les développer, ce qui me permet
                d'aller vite et de les enrichir en continu. Le contenu pédagogique, lui, reste le
                mien : c'est ma progression, mes exemples et mes corrections — pas ceux d'un
                algorithme anonyme.
              </p>
            </div>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <p className="card-flat flex items-start gap-3 p-5 text-sm leading-relaxed text-ink">
                <Gift className="mt-0.5 h-5 w-5 shrink-0 text-red" aria-hidden="true" />
                <span><strong>Gratuit pendant le lancement.</strong> Toutes ces plateformes sont en accès libre pendant leur lancement : vous pouvez les utiliser dès maintenant, sans inscription payante.</span>
              </p>
              <p className="card-flat flex items-start gap-3 p-5 text-sm leading-relaxed text-ink">
                <RefreshCw className="mt-0.5 h-5 w-5 shrink-0 text-red" aria-hidden="true" />
                <span><strong>En évolution constante.</strong> Je les enrichis en continu : nouveaux contenus, exercices et améliorations sont ajoutés régulièrement.</span>
              </p>
            </div>
          </div>
        </div>
      </Section>

      <CtaBand
        page="resources"
        title="Envie d'un accompagnement sur mesure ?"
        lede="Ces outils sont faits pour accompagner mes formations, pas pour les remplacer : c'est en séance que l'on travaille votre anglais, vos situations, vos objectifs."
        contactHref="/contact"
        contactLabel="Me contacter"
      />
    </>
  );
};

export default RessourcesEnLigne;
