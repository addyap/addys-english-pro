import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ArrowRight, Gift, RefreshCw } from 'lucide-react';
import SEOHead from '@/components/SEOHead';
import { Reveal } from '@/components/motion/Reveal';
import { EXPERIENCE_FLOOR } from '@/lib/utils';
import { PLATFORMS, ON_SITE_PLATFORMS, onSitePath } from '@/data/platforms';
import EnglishBrandKicker from '@/components/EnglishBrandKicker';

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
      className="fluentory-film-video"
      muted
      playsInline
      controls
      preload="metadata"
      poster="/fluentory/fluentory-website-intro-poster.webp"
      width={1280}
      height={720}
      aria-label="Présentation de Fluentory : les 7 plateformes et leur formateur, Antony Addy"
    >
      <source src="/fluentory/fluentory-website-intro.mp4" type="video/mp4" />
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
        image="/og/fluentory-og.jpg"
        imageAlt="Fluentory — English in Context : 7 plateformes gratuites pour progresser en anglais, par Antony Addy."
        imageWidth={1200}
        imageHeight={630}
        jsonLd={collectionJsonLd}
      />

      <div className="inner-page inner-page--resources min-h-screen bg-background">
        {/* Hero: the Fluentory identity (3D mark, "English in Context"). */}
        <section className="fluentory-hero" aria-labelledby="fluentory-title">
          <div className="fluentory-hero-inner">
            <Reveal className="fluentory-hero-copy">
              {/* Training brand first, then Fluentory as its platform. */}
              <EnglishBrandKicker tone="dark" label="La plateforme de mes formations" />
              <p className="fluentory-kicker">
                <img src="/fluentory/fluentory-mark-160.webp" alt="" width={40} height={40} />
                Fluentory by Antony Addy
              </p>
              <h1 id="fluentory-title">Ressources pour pratiquer l'anglais</h1>
              <p className="fluentory-tagline" aria-label="English in Context">
                <span className="fluentory-tag--red" aria-hidden="true">English</span>
                <span className="fluentory-tag--white" aria-hidden="true">in</span>
                <span className="fluentory-tag--blue" aria-hidden="true">Context</span>
              </p>
              <p className="fluentory-lede">
                {PLATFORMS.length} plateformes Fluentory pour progresser en anglais : grammaire, écoute,
                lecture, expression orale et préparation aux examens. Gratuites pendant leur lancement.
              </p>
              <p>
                Mes formations se prolongent ici. Entre deux séances, je donne à mes apprenants des
                outils que j'ai conçus moi-même, sur {EXPERIENCE_FLOOR} ans de salle de classe :
                comprendre une règle dans sa langue, entraîner son oreille, lire à son niveau,
                préparer le TOEIC ou CLOE. {ON_SITE_PLATFORMS.length} d'entre eux vivent directement sur ce site.{' '}
                <strong>Tous sont gratuits pendant leur lancement et enrichis en continu.</strong> Je les conçois et les finance moi-même, grâce à mon activité de formateur, sans publicité.
              </p>
              <div className="fluentory-actions">
                <a href="#plateformes" className="fluentory-action--primary">
                  Voir les {PLATFORMS.length} plateformes <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <Link to="/offres-de-formation" className="fluentory-action--ghost">Mes formations</Link>
              </div>
            </Reveal>
            <figure className="fluentory-hero-media">
              <img src="/fluentory/fluentory-mark-512.webp" alt="Logo Fluentory : un escalier qui monte vers le drapeau britannique" width={512} height={512} />
            </figure>
          </div>
        </section>

        {/* The website film, between the header and the platform cards. */}
        <section className="fluentory-film" aria-labelledby="fluentory-film-title">
          <div className="fluentory-film-inner">
            <h2 id="fluentory-film-title">Fluentory en 20 secondes</h2>
            <FluentoryFilm />
          </div>
        </section>

        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          {/* Platform grid */}
          <div id="plateformes" className="grid scroll-mt-28 gap-6 sm:gap-8 md:grid-cols-2">
            {PLATFORMS.map((p) => {
              const inner = (
                <>
                  {/* Screenshot, with the platform's colour as a thin band beneath */}
                  <div className="relative aspect-[16/10] overflow-hidden border-b border-border bg-muted">
                    <img
                      src={p.image}
                      alt={`Page d'accueil de ${p.name}`}
                      width={960}
                      height={600}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.025]"
                    />
                    <div className={`absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r ${p.accent}`} />
                  </div>

                  <div className="flex flex-1 flex-col p-6 sm:p-7">
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <span className="inline-block rounded-full bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground">
                        {p.tag}
                      </span>
                      {!onSitePath(p) && (
                        <ArrowUpRight
                          className="h-5 w-5 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent"
                          aria-hidden="true"
                        />
                      )}
                    </div>

                    <h2 className="text-xl sm:text-2xl font-bold text-primary font-heading">
                      {p.name}
                    </h2>
                    <p className="mb-4 text-sm font-medium text-accent">
                      {p.host}
                    </p>

                    <p className="flex-1 text-base leading-relaxed text-muted-foreground">
                      {p.raison}
                    </p>

                    <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary group-hover:text-accent">
                      {p.app ? "Ouvrir l'application" : onSitePath(p) ? "Ouvrir l'outil" : 'Découvrir le site'}
                      <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
                    </span>
                  </div>
                </>
              );

              return (
                <Reveal key={p.host}>
                  <a
                    href={onSitePath(p) ?? p.url}
                    target={onSitePath(p) ? undefined : '_blank'}
                    rel={onSitePath(p) ? undefined : 'noopener noreferrer'}
                    className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
                  >
                    {inner}
                  </a>
                </Reveal>
              );
            })}
          </div>

          {/* Why AI note */}
          <Reveal>
            <section className="mt-14 rounded-2xl border border-border bg-white p-6 sm:p-8 shadow-sm">
              <h2 className="mb-4 text-2xl sm:text-3xl font-bold text-primary font-heading">
                Pourquoi ces outils ?
              </h2>
              <p className="text-base sm:text-lg leading-relaxed text-muted-foreground">
                Parce qu'une heure de cours ne suffit pas : ce qui fait progresser, c'est ce
                que vous faites entre deux séances. Chaque plateforme prolonge mon
                accompagnement — mêmes explications, mêmes priorités, mêmes pièges traités en
                cours — et donne à mes apprenants, comme à tous ceux qui apprennent l'anglais,
                de quoi s'entraîner en autonomie ou préparer un examen.
              </p>
              <p className="mt-4 text-base sm:text-lg leading-relaxed text-muted-foreground">
                Je m'appuie sur l'intelligence artificielle pour les développer, ce qui me permet
                d'aller vite et de les enrichir en continu. Le contenu pédagogique, lui, reste le
                mien : c'est ma progression, mes exemples et mes corrections — pas ceux d'un
                algorithme anonyme.
              </p>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <p className="flex flex-1 items-start gap-3 rounded-xl bg-accent/10 p-4 text-sm leading-relaxed text-foreground">
                  <Gift className="mt-0.5 h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
                  <span><strong>Gratuit pendant le lancement.</strong> Toutes ces plateformes sont en accès libre pendant leur lancement : vous pouvez les utiliser dès maintenant, sans inscription payante.</span>
                </p>
                <p className="flex flex-1 items-start gap-3 rounded-xl bg-accent/10 p-4 text-sm leading-relaxed text-foreground">
                  <RefreshCw className="mt-0.5 h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
                  <span><strong>En évolution constante.</strong> Je les enrichis en continu — nouveaux contenus, exercices et améliorations sont ajoutés régulièrement.</span>
                </p>
              </div>
            </section>
          </Reveal>

          {/* Closing CTA back to the main site */}
          <Reveal>
            <section className="mt-12 rounded-2xl bg-gradient-to-r from-primary to-primary/80 p-8 sm:p-10 text-center text-white">
              <h2 className="mb-3 text-2xl sm:text-3xl font-bold font-heading">
                Envie d'un accompagnement sur-mesure ?
              </h2>
              <p className="mx-auto mb-6 max-w-2xl text-lg leading-relaxed text-white/90">
                Ces outils sont faits pour accompagner mes formations, pas pour les remplacer :
                c'est en séance que l'on travaille votre anglais, vos situations, vos objectifs.
                Découvrez mes formations ou parlons directement de votre projet.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link
                  to="/offres-de-formation"
                  className="rounded-lg bg-accent px-6 py-3 font-semibold text-accent-foreground transition-colors hover:bg-accent/90"
                >
                  Voir mes formations
                </Link>
                <Link
                  to="/contact"
                  className="rounded-lg border border-white/40 bg-white/10 px-6 py-3 font-semibold text-white transition-colors hover:bg-white/20"
                >
                  Me contacter
                </Link>
              </div>
            </section>
          </Reveal>
        </div>
      </div>
    </>
  );
};

export default RessourcesEnLigne;
