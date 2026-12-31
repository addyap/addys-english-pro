import React from "react";
import { Composition, Folder, Series, Still } from "remotion";
import { fontsReady } from "./brand";
import { CAROUSEL_SLIDES, Carousel } from "./promo/Carousel";
import data from "./data.json";
import { LIEUX_FRAMES, Lieux } from "./promo/Lieux";
import { LOGO_STING_FRAMES, LogoSting } from "./promo/LogoSting";
import { MARKETING_FRAMES, MarketingReel } from "./promo/MarketingReel";
import { PREMIUM_FRAMES, PremiumReel } from "./promo/PremiumReel";
import { DEPART_FRAMES, DepartReel } from "./promo/DepartReel";
import { SILK_FRAMES, SilkCover, SilkReel } from "./promo/SilkReel";
import { FILM_FRAMES, FilmCover, FilmReel } from "./promo/FilmReel";
import { PromoIntro, PromoIntroProps, promoIntroFrames, promoIntroSchema } from "./promo/PromoIntro";
import { SOCIAL_FRAMES, SocialClip, socialClipSchema } from "./social/SocialClip";
import { AvisPost, avisSchema } from "./posts/AvisPost";
import { LANCEMENT_DEFAULTS, LancementPost, lancementSchema } from "./posts/LancementPost";
import { DEPART_EXAMPLE, DepartPost, departSchema } from "./posts/DepartPost";
import { PHRASE_EXAMPLE, PhrasePost, phraseSchema } from "./posts/PhrasePost";
import { Intro } from "./training/Intro";
import { Outro } from "./training/Outro";
import { Steps } from "./training/Steps";
import { INTRO_FRAMES, OUTRO_FRAMES, STEPS_FRAMES, TRAINING_FRAMES, TrainingFilm } from "./training/TrainingFilm";

void fontsReady;

const FORMATS = [
  { id: "Landscape", width: 1920, height: 1080 },
  { id: "Square", width: 1080, height: 1080 },
  { id: "Vertical", width: 1080, height: 1920 },
] as const;

const firstArticle = data.articles[0];

// The Studio previews the first listed group, or an example when none is listed yet.
type GroupData = { niveau: string; jour: string; horaire: string; lieu: string; debutTexte: string; places: number; inscrits: number };
const firstGroup = (data.groups as GroupData[])[0];
const departDefaults = firstGroup
  ? { ...DEPART_EXAMPLE, niveau: firstGroup.niveau, jour: firstGroup.jour, horaire: firstGroup.horaire, lieu: firstGroup.lieu, debut: firstGroup.debutTexte, places: firstGroup.places, inscrits: firstGroup.inscrits }
  : DEPART_EXAMPLE;
const lead = data.testimonials.find((t) => t.name === "Adrien KOWALSKI") ?? data.testimonials[0];

const REEL_INTRO: PromoIntroProps = {
  look: "cinema",
  flag: "union",
  title: "Formations d’Anglais",
  url: "antonyaddy.com",
  name: "Antony Addy",
  credentials: ["Natif britannique · 26 ans en France", "Certifié Formateur Professionnel d’Adultes"],
};

/** The Instagram reel: the cinematic intro, then Saint-Raphaël & Fréjus. */
const PromoReel: React.FC = () => (
  <Series>
    <Series.Sequence durationInFrames={promoIntroFrames("cinema")}>
      <PromoIntro {...REEL_INTRO} />
    </Series.Sequence>
    <Series.Sequence durationInFrames={LIEUX_FRAMES}>
      <Lieux />
    </Series.Sequence>
  </Series>
);

export const RemotionRoot: React.FC = () => (
  <>
    {/* The five-step film, in the three formats used on the site and socials. */}
    {FORMATS.map((f) => (
      <Composition
        key={f.id}
        id={`Formation-${f.id}`}
        component={TrainingFilm}
        width={f.width}
        height={f.height}
        fps={30}
        durationInFrames={TRAINING_FRAMES}
      />
    ))}
    <Folder name="Formation-Scenes">
      <Composition id="Formation-Intro" component={Intro} width={1920} height={1080} fps={30} durationInFrames={INTRO_FRAMES} />
      <Composition id="Formation-Steps" component={Steps} width={1920} height={1080} fps={30} durationInFrames={STEPS_FRAMES} />
      <Composition id="Formation-Terminus" component={Outro} width={1920} height={1080} fps={30} durationInFrames={OUTRO_FRAMES} />
    </Folder>

    {/* Promo intro, 9:16 for Instagram: two looks × two flags, to compare. */}
    <Folder name="Promo-Intro">
      {(["site", "cinema"] as const).flatMap((look) =>
        (["england", "union"] as const).map((flag) => (
          <Composition
            key={`${look}-${flag}`}
            id={`Intro-${look === "site" ? "Site" : "Cinema"}-${flag === "union" ? "UnionJack" : "StGeorge"}`}
            component={PromoIntro}
            schema={promoIntroSchema}
            width={1080}
            height={1920}
            fps={30}
            durationInFrames={promoIntroFrames(look)}
            defaultProps={{ look, flag, title: "Formations d’Anglais", url: "antonyaddy.com", name: "Antony Addy", credentials: ["Natif britannique · 26 ans en France", "Certifié Formateur Professionnel d’Adultes"] }}
          />
        )),
      )}
      <Composition id="Promo-Depart" component={DepartReel} width={1080} height={1920} fps={30} durationInFrames={DEPART_FRAMES} />
      <Composition id="Promo-Silk" component={SilkReel} width={1080} height={1920} fps={30} durationInFrames={SILK_FRAMES} />
      <Still id="Promo-Silk-Cover" component={SilkCover} width={1080} height={1920} />
      <Composition id="Promo-Film" component={FilmReel} width={1080} height={1920} fps={30} durationInFrames={FILM_FRAMES} />
      <Still id="Promo-Film-Cover" component={FilmCover} width={1080} height={1920} />
      <Composition id="Promo-Carousel" component={Carousel} durationInFrames={CAROUSEL_SLIDES} fps={30} width={1080} height={1350} />
      <Composition id="Promo-Premium" component={PremiumReel} width={1080} height={1920} fps={30} durationInFrames={PREMIUM_FRAMES} />
      <Composition id="Promo-Marketing" component={MarketingReel} width={1080} height={1920} fps={30} durationInFrames={MARKETING_FRAMES} />
      <Composition id="Promo-Lieux" component={Lieux} width={1080} height={1920} fps={30} durationInFrames={LIEUX_FRAMES} />
      <Composition id="Promo-Reel" component={PromoReel} width={1080} height={1920} fps={30} durationInFrames={promoIntroFrames("cinema") + LIEUX_FRAMES} />
    </Folder>

    {/* The 3D antony addy wordmark (blender/build_logo.py), as a sting. */}
    <Folder name="Logo">
      {FORMATS.map((f) => (
        <Composition key={f.id} id={`Logo-Sting-${f.id}`} component={LogoSting} width={f.width} height={f.height} fps={30} durationInFrames={LOGO_STING_FRAMES} />
      ))}
    </Folder>

    {/* Social posts, as stills (PNG). Edit the props in the Studio's right panel,
        or render with scripts/render-posts.mjs. See README, "Social posts". */}
    <Folder name="Posts">
      <Still id="Post-Lancement-Square" component={LancementPost} schema={lancementSchema} width={1080} height={1080} defaultProps={LANCEMENT_DEFAULTS} />
      <Still id="Post-Lancement-Story" component={LancementPost} schema={lancementSchema} width={1080} height={1920} defaultProps={LANCEMENT_DEFAULTS} />
      <Still id="Post-Depart-Square" component={DepartPost} schema={departSchema} width={1080} height={1080} defaultProps={departDefaults} />
      <Still id="Post-Depart-Story" component={DepartPost} schema={departSchema} width={1080} height={1920} defaultProps={departDefaults} />
      <Still
        id="Post-Avis"
        component={AvisPost}
        schema={avisSchema}
        width={1080}
        height={1350}
        defaultProps={{ quote: lead.quote, name: "Adrien Kowalski", role: "Expert produit, automobile", signature: "formations" as const }}
      />
      <Still id="Post-Phrase" component={PhrasePost} schema={phraseSchema} width={1080} height={1350} defaultProps={PHRASE_EXAMPLE} />
    </Folder>

    {/* One 9:16 clip per blog post / city page; scripts/render-social.mjs renders them all. */}
    <Composition
      id="SocialClip"
      component={SocialClip}
      schema={socialClipSchema}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={SOCIAL_FRAMES}
      defaultProps={{
        kicker: `Blog · ${firstArticle.category}`,
        title: firstArticle.title,
        cta: "Lire l’article",
        url: `antonyaddy.com/blog/${firstArticle.id}`,
      }}
    />
  </>
);
