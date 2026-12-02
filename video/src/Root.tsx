import React from "react";
import { Composition, Folder } from "remotion";
import { fontsReady } from "./brand";
import data from "./data.json";
import { SOCIAL_FRAMES, SocialClip, socialClipSchema } from "./social/SocialClip";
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
