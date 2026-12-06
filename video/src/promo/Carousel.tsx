import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { BODY, C, HEAD } from "../brand";
import { Stamp } from "./PremiumReel";
import roundelLast from "../../blender/roundel-intro-last.png";
import vieuxPort from "../../assets/lieux/saint-raphael-vieux-port.jpg";

/**
 * The feed carousel: five 4:5 slides (1080×1350), one per frame of the
 * Promo-Carousel composition (render each with --frame=0…4). Same light
 * palette as the film. A red Underground line runs along the bottom of every
 * slide, edge to edge, so swiping feels like riding the line: it starts at a
 * station on slide 1 and ends at the terminus on slide 5.
 *
 * The profile grid shows 4:5 posts cropped to 3:4 (1012 px wide), so nothing
 * important sits within 40 px of the left or right edge.
 */
export const CAROUSEL_SLIDES = 5;

const PAPER = "linear-gradient(180deg, #fdfaf4 0%, #f3ebdd 100%)";
const INK = C.ink;
const SOFT_SHADOW = "0 30px 70px rgba(17,22,49,.22)";
const PORTRAIT = "lovable-uploads/4cd831d2-27d6-4dbd-abcf-edcee4b0d28a.png";
const LINE_Y = 1262;

const caps = (size: number, color: string = C.inkSoft): React.CSSProperties => ({
  fontFamily: BODY,
  fontWeight: 600,
  fontSize: size,
  letterSpacing: "0.22em",
  textTransform: "uppercase",
  color,
});

const Dot: React.FC<{ x: number; y: number; size?: number }> = ({ x, y, size = 40 }) => (
  <div
    style={{
      position: "absolute",
      left: x - size / 2,
      top: y - size / 2,
      width: size,
      height: size,
      borderRadius: "50%",
      background: C.white,
      border: `${size * 0.24}px solid ${C.red}`,
      boxSizing: "border-box",
      boxShadow: "0 4px 12px rgba(17,22,49,.2)",
    }}
  />
);

/** The line along the bottom: from `from` to `to` (px), with this slide's station. */
const BottomLine: React.FC<{ from?: number; to?: number; station?: number; label: string }> = ({ from = 0, to = 1080, station = 540, label }) => (
  <>
    <div style={{ position: "absolute", left: from, width: to - from, top: LINE_Y - 6, height: 12, borderRadius: 99, background: C.red }} />
    <Dot x={station} y={LINE_Y} size={44} />
    <div style={{ position: "absolute", left: 0, right: 0, top: LINE_Y + 34, textAlign: "center", ...caps(20, C.muted), letterSpacing: "0.3em" }}>{label}</div>
  </>
);

const PhotoCard: React.FC<{ left: number; top: number; w: number; h: number; caption?: string }> = ({ left, top, w, h, caption }) => (
  <div
    style={{
      position: "absolute",
      left,
      top,
      width: w,
      height: h,
      borderRadius: 40,
      overflow: "hidden",
      boxShadow: `0 0 0 4px rgba(231,106,93,.85), ${SOFT_SHADOW}`,
    }}
  >
    <Img src={staticFile(PORTRAIT)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 20%", scale: 1.08 }} />
    {/* Hides the laptop's logo. */}
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: h * 0.36, background: "linear-gradient(180deg, rgba(5,7,15,0), rgba(5,7,15,.85) 55%, rgba(5,7,15,.97))" }} />
    {caption && <div style={{ position: "absolute", left: 0, right: 0, bottom: 34, textAlign: "center", ...caps(24, C.white), letterSpacing: "0.16em" }}>{caption}</div>}
  </div>
);

/* ------------------------------------------------------------------ slides */

const SlideHook: React.FC = () => (
  <>
    <div style={{ position: "absolute", left: 0, right: 0, top: 96, textAlign: "center" }}>
      <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 132, lineHeight: 1, letterSpacing: "-0.04em", color: INK }}>Antony Addy</div>
      <div style={{ margin: "18px auto 0", height: 10, width: 380, borderRadius: 99, background: C.red }} />
    </div>
    <PhotoCard left={190} top={300} w={700} h={620} caption="Formateur d’anglais britannique" />
    <div style={{ position: "absolute", left: 890 - 330, top: 300 - 44 }}>
      <Stamp at={-60} size={46} tilt={4} />
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 968, textAlign: "center" }}>
      <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 84, lineHeight: 1, letterSpacing: "-0.035em", color: INK }}>Formations d’Anglais</div>
      <div style={{ ...caps(26), marginTop: 22 }}>Fréjus · Saint-Raphaël · à distance</div>
    </div>
    <BottomLine from={540} label="Glissez →" />
  </>
);

const OFFERS: [string, string][] = [
  ["Anglais en petits groupes", "À Fréjus et Saint-Raphaël"],
  ["Formation en entreprise", "Sur mesure, dans vos locaux"],
  ["Cours individuels", "Particuliers, étudiants, cadres & dirigeants"],
  ["Certifications & examens", "Une préparation adaptée à votre objectif"],
  ["En présentiel ou en visio", "Où vous voulez, à votre rythme"],
];

const SlideOffers: React.FC = () => {
  const top = 560;
  const step = 128;
  const x = 150;
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 440, overflow: "hidden" }}>
        <Img src={vieuxPort} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "30% 55%", filter: "saturate(1.15) brightness(1.05)" }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(253,250,244,0) 45%, rgba(253,250,244,1) 100%)" }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 70, display: "flex", justifyContent: "center" }}>
        <Stamp at={-60} size={50} tilt={-3} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 372, textAlign: "center" }}>
        <div style={{ ...caps(28, C.red) }}>Nouveau</div>
        <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 96, lineHeight: 1, letterSpacing: "-0.04em", color: INK, marginTop: 10 }}>Mes formations</div>
      </div>
      {/* The offer as a line on the map: one station each. */}
      <div style={{ position: "absolute", left: x - 6, top: top, width: 12, height: step * (OFFERS.length - 1), borderRadius: 99, background: C.red }} />
      {OFFERS.map(([t, s], i) => (
        <React.Fragment key={t}>
          <Dot x={x} y={top + i * step} size={46} />
          <div style={{ position: "absolute", left: x + 56, right: 60, top: top + i * step - 40 }}>
            <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 50, lineHeight: 1.05, letterSpacing: "-0.02em", color: INK }}>{t}</div>
            <div style={{ fontFamily: BODY, fontWeight: 500, fontSize: 30, color: C.muted, marginTop: 6 }}>{s}</div>
          </div>
        </React.Fragment>
      ))}
      <BottomLine label="Les formations" />
    </>
  );
};

const CREDS = ["Natif britannique", "26 ans en France", "Certifié Formateur Professionnel d’Adultes"];

const SlideMe: React.FC = () => (
  <>
    <div style={{ position: "absolute", left: 0, right: 0, top: 80, textAlign: "center", ...caps(30, C.red) }}>Votre formateur</div>
    <PhotoCard left={230} top={150} w={620} h={600} />
    <div style={{ position: "absolute", left: 230 + 40, top: 150 + 600 - 120, fontFamily: HEAD, fontWeight: 800, fontSize: 84, lineHeight: 1, letterSpacing: "-0.035em", color: C.white }}>Antony Addy</div>
    <div style={{ position: "absolute", left: 120, right: 80, top: 815, display: "flex", flexDirection: "column", gap: 26 }}>
      {CREDS.map((c) => (
        <div key={c} style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <div style={{ flex: "none", width: 50, height: 50, borderRadius: "50%", background: C.red, color: C.white, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: HEAD, fontWeight: 800, fontSize: 32 }}>✓</div>
          <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 46, lineHeight: 1.1, letterSpacing: "-0.02em", color: INK }}>{c}</div>
        </div>
      ))}
    </div>
    <BottomLine label="Votre formateur" />
  </>
);

/** Word for word from src/data/testimonials.ts (the second is an excerpt). */
const QUOTES = [
  { text: "Je recommande vivement Mr Addy pour son professionnalisme, son enthousiasme, sa capacité à s’adapter à différents niveaux.", name: "Adrien Kowalski", role: "Expert produit · Automobile" },
  { text: "Grâce à son soutien constant et à son encouragement, nous avons tous obtenu de bons résultats.", name: "Nathalie Le Ménach", role: "Conseillère en formation continue" },
];

const SlideQuotes: React.FC = () => (
  <>
    <div style={{ position: "absolute", left: 0, right: 0, top: 84, textAlign: "center" }}>
      <div style={{ ...caps(28, C.red) }}>Recommandations LinkedIn</div>
      <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 88, lineHeight: 1, letterSpacing: "-0.04em", color: INK, marginTop: 12 }}>Ils en parlent</div>
    </div>
    {QUOTES.map((q, i) => (
      <div
        key={q.name}
        style={{
          position: "absolute",
          left: 90,
          right: 90,
          top: 290 + i * 455,
          padding: "46px 54px 44px",
          borderRadius: 40,
          background: C.white,
          boxShadow: `${SOFT_SHADOW}, inset 0 0 0 3px rgba(186,54,44,.14)`,
          rotate: `${i ? 1 : -1}deg`,
        }}
      >
        <div style={{ position: "absolute", left: 40, top: -46, fontFamily: HEAD, fontWeight: 800, fontSize: 170, lineHeight: 1, color: C.red }}>“</div>
        <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 42, lineHeight: 1.25, letterSpacing: "-0.015em", color: INK }}>{q.text}</div>
        <div style={{ marginTop: 24, fontFamily: BODY, fontWeight: 700, fontSize: 32, color: INK }}>{q.name}</div>
        <div style={{ fontFamily: BODY, fontWeight: 500, fontSize: 26, color: C.muted, marginTop: 2 }}>{q.role}</div>
      </div>
    ))}
    <BottomLine label="Ils recommandent Antony" />
  </>
);

const SlideContact: React.FC = () => (
  <>
    <AbsoluteFill style={{ background: "radial-gradient(60% 30% at 50% 16%, rgba(231,106,93,.16), transparent 75%)" }} />
    <Img src={roundelLast} style={{ position: "absolute", left: 540 - 125, top: 56, width: 250, height: (250 * 1028) / 900, filter: "drop-shadow(0 24px 32px rgba(17,22,49,.25))" }} />
    <div style={{ position: "absolute", left: 60, right: 60, top: 360, textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 76, lineHeight: 1.05, letterSpacing: "-0.03em", color: INK }}>
        Parlez anglais
        <br />
        avec assurance.
      </div>
      <div style={{ marginTop: 22 }}>
        <Stamp at={-60} size={58} />
      </div>
      <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 78, lineHeight: 1, letterSpacing: "-0.03em", color: C.red, marginTop: 44 }}>Intéressé(e) ?</div>
      <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 46, color: INK, marginTop: 14 }}>Le premier échange est offert.</div>
      <div style={{ fontFamily: BODY, fontWeight: 500, fontSize: 32, color: C.muted, marginTop: 8 }}>Financement entreprise : on en parle</div>
      {/* The website as the line's terminus button. */}
      <div
        style={{
          marginTop: 40,
          display: "flex",
          alignItems: "center",
          gap: 22,
          padding: "22px 46px 22px 30px",
          borderRadius: 99,
          background: "linear-gradient(180deg, #1e2446, #0c0f22)",
          border: `3px solid ${C.redBright}`,
          boxShadow: "0 20px 50px rgba(17,22,49,.35), 0 0 50px rgba(231,106,93,.35)",
        }}
      >
        <div style={{ width: 30, height: 30, borderRadius: "50%", background: C.white, border: `8px solid ${C.red}`, boxSizing: "border-box" }} />
        <div style={{ fontFamily: BODY, fontWeight: 600, fontSize: 52, color: C.white }}>
          antonyaddy<span style={{ color: C.redBright }}>.com</span>
        </div>
      </div>
      <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 64, color: INK, marginTop: 30 }}>{"06 49 82 98 26"}</div>
      <div style={{ fontFamily: BODY, fontWeight: 600, fontSize: 40, color: INK, marginTop: 4 }}>
        formations<span style={{ color: C.red }}>@</span>antonyaddy.com
      </div>
    </div>
    <BottomLine to={540} label="Terminus : votre premier échange" />
  </>
);

const SLIDES = [SlideHook, SlideOffers, SlideMe, SlideQuotes, SlideContact];

export const Carousel: React.FC = () => {
  const frame = useCurrentFrame();
  const Slide = SLIDES[Math.min(frame, SLIDES.length - 1)];
  return (
    <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
      <Slide />
    </AbsoluteFill>
  );
};
