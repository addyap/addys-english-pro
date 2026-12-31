import React from "react";
import { AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, useCurrentFrame } from "remotion";
import { BODY, C, EASE_OUT, HEAD, clamp, useUnit } from "../brand";
import { Grain } from "./Grain";
import { Roundel3D } from "./Roundel3D";
import hook from "../../blender/silk/hook.mp4";
import drape from "../../blender/silk/drape.mp4";
import phrases from "../../blender/silk/phrases.mp4";
import portrait from "../../blender/silk/portrait.mp4";
import pearls from "../../blender/silk/pearls.mp4";
import ivory from "../../blender/silk/ivory.mp4";
import wipe from "../../blender/silk/wipe.webm";
import vieuxPort from "../../assets/lieux/saint-raphael-vieux-port.jpg";
import score from "../../sfx/silk-score.wav";

/**
 * The silk reel (9:16, ~41 s): "Et si votre anglais devenait fluide ?"
 *
 * One red silk runs through the whole film: the site's red line, made of
 * cloth. The 3D shots come from blender/silk.py, the music from
 * sfx/silk_score.py. 72 bpm, so one beat = 25 frames and every cut is on one.
 * Copy comes from the site; titles stay between y = 220 and y = 1560 (of
 * 1920), clear of Instagram's own header and buttons.
 */
const S = {
  hook: 0,
  drape: 100,
  phrases: 250,
  portrait: 475,
  pearls: 600,
  places: 825,
  quote: 925,
  end: 1025,
} as const;
export const SILK_FRAMES = 1225;

/** The silk covers the whole frame around this frame of the wipe clip. */
const WIPE_COVER = 20;
const WIPE_FRAMES = 40;

/* ---------------------------------------------------------------- helpers */

const Clip: React.FC<{ src: string }> = ({ src }) => <OffthreadVideo src={src} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />;

/** Fades its children in over `n` frames (for the soft cuts). */
const FadeIn: React.FC<{ n: number; children: React.ReactNode }> = ({ n, children }) => (
  <AbsoluteFill style={{ opacity: interpolate(useCurrentFrame(), [0, n], [0, 1], clamp) }}>{children}</AbsoluteFill>
);

/** A block of text that leaves softly at `out`. */
const Leave: React.FC<{ out: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ out, children, style }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [out, out + 14], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  return <div style={{ position: "absolute", left: 0, right: 0, textAlign: "center", opacity: 1 - p, translate: `0px ${-26 * p}px`, filter: p > 0 ? `blur(${10 * p}px)` : undefined, ...style }}>{children}</div>;
};

/**
 * Text that unrolls like cloth: letters follow one another up out of a blur.
 * With `float`, they keep riding a slow wave once they have landed.
 */
const Silk: React.FC<{ at: number; children: string; style?: React.CSSProperties; float?: number; gap?: number }> = ({ at, children, style, float = 0, gap = 1.1 }) => {
  const f = useCurrentFrame();
  let i = 0;
  return (
    <div style={style} aria-label={children}>
      {children.split(" ").map((word, w, all) => (
        <React.Fragment key={w}>
          <span style={{ display: "inline-block", whiteSpace: "nowrap" }}>
            {[...word].map((ch, k) => {
              const n = i++;
              const p = interpolate(f, [at + n * gap, at + n * gap + 26], [0, 1], { ...clamp, easing: EASE_OUT });
              const wave = float * p * Math.sin(f / 11 - n * 0.55);
              return (
                <span key={k} style={{ display: "inline-block", opacity: p, translate: `0em ${(1 - p) * 0.55 + wave}em`, rotate: `${(1 - p) * 9 + wave * 40}deg`, filter: p < 1 ? `blur(${(1 - p) * 10}px)` : undefined }}>
                  {ch}
                </span>
              );
            })}
          </span>
          {w < all.length - 1 ? " " : null}
        </React.Fragment>
      ))}
    </div>
  );
};

/** Quieter lines rise as a whole. */
const Line: React.FC<{ at: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ at, style, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ ...style, opacity: interpolate(f, [at, at + 16], [0, 1], clamp), translate: `0px ${interpolate(f, [at, at + 30], [22, 0], { ...clamp, easing: EASE_OUT })}px` }}>
      {children}
    </div>
  );
};

const useType = () => {
  const u = useUnit();
  const head = (size: number, color: string = C.white): React.CSSProperties => ({ fontFamily: HEAD, fontWeight: 800, fontSize: size * u, lineHeight: 1.02, letterSpacing: "-0.025em", color });
  const body = (size: number, color: string = "rgba(255,255,255,.86)"): React.CSSProperties => ({ fontFamily: BODY, fontWeight: 500, fontSize: size * u, lineHeight: 1.35, color });
  return { u, head, body };
};

/** The silk sweep that changes the scene; `cut` is the frame it covers. */
const Wipe: React.FC<{ cut: number; flip?: boolean }> = ({ cut, flip }) => (
  <Sequence from={cut - WIPE_COVER} durationInFrames={WIPE_FRAMES} name={`Silk wipe ${cut}`}>
    <AbsoluteFill style={{ scale: flip ? "-1 1" : undefined, filter: "drop-shadow(0 0 60px rgba(8,10,28,.45))" }}>
      <OffthreadVideo src={wipe} transparent muted style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  </Sequence>
);

/* ----------------------------------------------------------------- scenes */

const Hook: React.FC = () => {
  const { u, head } = useType();
  return (
    <AbsoluteFill>
      <Clip src={hook} />
      <AbsoluteFill style={{ background: "radial-gradient(75% 42% at 50% 47%, rgba(60,4,2,.42), transparent 100%)" }} />
      <Leave out={92} style={{ top: 620 * u }}>
        {/* One shadow for the block: per letter, each would shade its neighbour. */}
        <div style={{ filter: "drop-shadow(0 6px 26px rgba(50,4,2,.6))" }}>
        <Silk at={-8} gap={0.7} style={{ ...head(92), fontWeight: 700 }}>Et si votre anglais</Silk>
        <Silk at={8} gap={0.7} style={{ ...head(92), fontWeight: 700 }}>devenait</Silk>
        <Silk at={18} gap={2.2} float={0.045} style={{ ...head(284), letterSpacing: "-0.012em", marginTop: 6 * u }}>fluide ?</Silk>
        </div>
      </Leave>
    </AbsoluteFill>
  );
};

const Reveal: React.FC = () => {
  const { u, head } = useType();
  return (
    <AbsoluteFill>
      <Clip src={drape} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1478 * u, textAlign: "center" }}>
        <Silk at={84} gap={0.7} style={{ ...head(66), fontWeight: 700 }}>L’année où vous parlez</Silk>
        <Silk at={96} gap={0.7} style={{ ...head(66), fontWeight: 700, color: C.redBright }}>anglais, vraiment.</Silk>
      </div>
    </AbsoluteFill>
  );
};

const FACTS = [
  { at: 16, out: 54, text: "De A1 à C1" },
  { at: 90, out: 129, text: "Réunions, appels, emails, présentations" },
  { at: 165, out: 400, text: "TOEIC, Cambridge, Linguaskill, CLOE" },
];

const Phrases: React.FC = () => {
  const { u } = useType();
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Clip src={phrases} />
      {FACTS.map((s) => (
        <Leave key={s.text} out={s.out} style={{ top: 1330 * u }}>
          <Line at={s.at}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 20 * u, padding: `${24 * u}px ${44 * u}px`, borderRadius: 999, background: "rgba(255,255,255,.96)", boxShadow: "0 18px 50px rgba(17,22,49,.2)", fontFamily: BODY, fontWeight: 600, fontSize: 41 * u, whiteSpace: "nowrap", color: C.ink, letterSpacing: "-0.01em" }}>
              <span style={{ width: 28 * u, height: 28 * u, borderRadius: "50%", border: `${7 * u}px solid ${C.red}`, boxSizing: "border-box", scale: interpolate(f, [s.at + 8, s.at + 24], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2)) }) }} />
              {s.text}
            </span>
          </Line>
        </Leave>
      ))}
    </AbsoluteFill>
  );
};

const Portrait: React.FC = () => {
  const { u, head, body } = useType();
  return (
    <AbsoluteFill>
      <Clip src={portrait} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1300 * u, textAlign: "center" }}>
        <Silk at={16} style={head(116)}>Antony Addy</Silk>
        <Line at={32} style={{ ...body(48, C.redBright), fontWeight: 600, marginTop: 12 * u }}>Formateur d’anglais, britannique</Line>
        <Line at={42} style={{ ...body(38), marginTop: 12 * u }}>26 ans en France · Certifié Formateur<br />Professionnel d’Adultes</Line>
      </div>
    </AbsoluteFill>
  );
};

const OFFERS = [
  { at: 10, out: 52, title: "En individuel", sub: "Particuliers, cadres, étudiants" },
  { at: 74, out: 126, title: "En petit groupe", sub: "4 participants maximum" },
  { at: 148, out: 400, title: "En entreprise", sub: "Sur mesure, dans vos locaux ou en visio" },
];

const Pearls: React.FC = () => {
  const { u, head, body } = useType();
  return (
    <AbsoluteFill>
      <Clip src={pearls} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,14,38,.62) 0%, rgba(10,14,38,.35) 26%, transparent 42%)" }} />
      {OFFERS.map((o) => (
        <Leave key={o.title} out={o.out} style={{ top: 300 * u }}>
          <Silk at={o.at} gap={0.9} style={head(132)}>{o.title}</Silk>
          <Line at={o.at + 14} style={{ ...body(48), marginTop: 22 * u }}>{o.sub}</Line>
        </Leave>
      ))}
    </AbsoluteFill>
  );
};

const PLACES = [
  { name: "Fréjus · Saint-Raphaël", how: "et alentours, en présentiel" },
  { name: "De Toulon à Nice", how: "centres de formation et écoles" },
  { name: "Partout en France", how: "à distance, en visio" },
];

const Places: React.FC = () => {
  const { u, head, body } = useType();
  const f = useCurrentFrame();
  const top = 700;
  const step = 250;
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <Img src={vieuxPort} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: `${interpolate(f, [0, 145], [16, 30])}% 50%`, scale: interpolate(f, [0, 145], [1.12, 1.02]) }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(17,22,49,.12) 0%, rgba(17,22,49,.72) 40%, rgba(17,22,49,.9) 100%)" }} />
      {/* The site's line and its stations. */}
      <div style={{ position: "absolute", left: 117 * u, top: (top + 40) * u, width: 10 * u, borderRadius: 99, background: C.redBright, height: interpolate(f, [6, 48], [0, step * 2], { ...clamp, easing: Easing.inOut(Easing.cubic) }) * u }} />
      {PLACES.map((p, i) => {
        const at = 6 + i * 15;
        return (
          <div key={p.name} style={{ position: "absolute", left: 96 * u, right: 40 * u, top: (top + i * step) * u, display: "flex", gap: 44 * u }}>
            <span style={{ flex: "none", marginTop: 14 * u, width: 52 * u, height: 52 * u, boxSizing: "border-box", borderRadius: "50%", border: `${12 * u}px solid ${C.redBright}`, background: C.white, scale: interpolate(f, [at, at + 14], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.8)) }) }} />
            <div>
              <Silk at={at} gap={0.6} style={head(76)}>{p.name}</Silk>
              <Line at={at + 10} style={{ ...body(44), marginTop: 10 * u }}>{p.how}</Line>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const Quote: React.FC = () => {
  const { u, head, body } = useType();
  return (
    <AbsoluteFill>
      <Clip src={hook} />
      <AbsoluteFill style={{ background: "rgba(48,4,2,.38)" }} />
      <div style={{ position: "absolute", left: 80 * u, right: 80 * u, top: 660 * u, textAlign: "center" }}>
        <Silk at={2} gap={0.45} style={{ ...head(100), fontWeight: 700, lineHeight: 1.08 }}>« Cours dispensé sur-mesure avec la “touch so british” »</Silk>
        <Line at={20} style={{ ...body(42, C.white), fontWeight: 600, marginTop: 48 * u }}>Sophie Chenot</Line>
        <Line at={24} style={{ ...body(34), marginTop: 6 * u }}>Recommandation LinkedIn</Line>
      </div>
    </AbsoluteFill>
  );
};

const End: React.FC = () => {
  const { u, head, body } = useType();
  const f = useCurrentFrame();
  const rw = 400 * u;
  const pill = interpolate(f, [76, 104], [0, 1], { ...clamp, easing: EASE_OUT });
  const glint = interpolate(f, [112, 146], [-30, 130], clamp);
  return (
    <AbsoluteFill>
      <Clip src={ivory} />
      <AbsoluteFill style={{ background: "radial-gradient(70% 50% at 50% 48%, rgba(250,248,244,.72), rgba(250,248,244,.2) 100%)" }} />
      <Roundel3D width={rw} rate={1.6} style={{ left: 540 * u - rw / 2, top: 230 * u, filter: "drop-shadow(0 26px 36px rgba(17,22,49,.28))" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 730 * u, textAlign: "center" }}>
        <Line at={30} style={{ ...body(44, C.ink), fontWeight: 600 }}>Antony Addy – Formations d’Anglais</Line>
        <Silk at={38} gap={1.6} float={0.03} style={{ ...head(232, C.red), letterSpacing: "-0.03em", lineHeight: 0.95, marginTop: 50 * u }}>Let’s talk.</Silk>
        <Line at={60} style={{ ...head(58, C.ink), fontWeight: 700, lineHeight: 1.15, marginTop: 34 * u }}>Parlons de vos objectifs<br />pour 2027</Line>
        <div style={{ marginTop: 52 * u, opacity: pill, scale: 0.92 + 0.08 * pill }}>
          <span style={{ position: "relative", overflow: "hidden", display: "inline-block", padding: `${32 * u}px ${72 * u}px`, borderRadius: 999, background: C.red, color: C.white, fontFamily: HEAD, fontWeight: 700, fontSize: 68 * u, lineHeight: 1, letterSpacing: "-0.02em", boxShadow: "0 24px 60px rgba(186,54,44,.38)" }}>
            antonyaddy.com
            <span style={{ position: "absolute", inset: 0, background: `linear-gradient(105deg, transparent ${glint - 14}%, rgba(255,255,255,.45) ${glint}%, transparent ${glint + 14}%)` }} />
          </span>
        </div>
        <Line at={94} style={{ ...head(62, C.ink), fontWeight: 700, letterSpacing: "-0.01em", marginTop: 40 * u }}>{"06\u00a049\u00a082\u00a098\u00a026"}</Line>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------- film */

export const SilkReel: React.FC = () => (
  <AbsoluteFill style={{ background: C.ink }}>
    <Audio src={score} />
    <Sequence from={S.hook} durationInFrames={118} name="Hook"><Hook /></Sequence>
    <Sequence from={S.drape} durationInFrames={S.phrases - S.drape} name="2027"><FadeIn n={16}><Reveal /></FadeIn></Sequence>
    <Sequence from={S.phrases} durationInFrames={S.portrait - S.phrases} name="Phrases"><Phrases /></Sequence>
    <Sequence from={S.portrait} durationInFrames={142} name="Antony"><Portrait /></Sequence>
    <Sequence from={S.pearls} durationInFrames={S.places - S.pearls} name="Offres"><FadeIn n={16}><Pearls /></FadeIn></Sequence>
    <Sequence from={S.places} durationInFrames={S.quote - S.places + 16} name="Lieux"><Places /></Sequence>
    <Sequence from={S.quote} durationInFrames={S.end - S.quote} name="Avis"><FadeIn n={14}><Quote /></FadeIn></Sequence>
    <Sequence from={S.end} name="Signature"><End /></Sequence>
    <Wipe cut={S.phrases} />
    <Wipe cut={S.portrait} flip />
    <Wipe cut={S.places} />
    <Wipe cut={S.end} flip />
    <Grain opacity={0.05} vignette={0.22} />
  </AbsoluteFill>
);

/** Cover image for the grid: the hook line on red silk, fully set. */
export const SilkCover: React.FC = () => (
  <Sequence from={-70}><Hook /></Sequence>
);
