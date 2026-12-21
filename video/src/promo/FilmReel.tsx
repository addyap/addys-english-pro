import React from "react";
import { AbsoluteFill, Audio, Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BODY, C, EASE_OUT, HEAD, clamp, useUnit } from "../brand";
import { Captions } from "./Captions";
import { Grain } from "./Grain";
import { Mark, Stamp } from "./PremiumReel";
import { ROUNDEL_LANDED, Roundel3D } from "./Roundel3D";
import roundelLast from "../../blender/roundel-intro-last.png";
import voice from "../../assets/voice/voiceover-fr.wav";
import voiceDistance from "../../assets/voice/voiceover-fr-distance.wav";
import vieuxPort from "../../assets/lieux/saint-raphael-vieux-port.jpg";
import quai from "../../assets/lieux/port-frejus-quai.jpg";
import bassin from "../../assets/lieux/port-frejus-bassin.jpg";
import canal from "../../assets/lieux/port-frejus-canal.jpg";

/**
 * The film (9:16, ~44 s): a journey along the red line. Each place is a
 * "station": an Underground-style roundel lands with the name on its bar and
 * the photo seen through the ring, then the ring opens onto the place.
 * Strips assemble the quay, photo cards float in 3D, the camera dives down
 * the canal under the bridge, comes out at the Antony station, pulls back
 * across a mosaic of every photo, and lands on the mark.
 */
const PORTRAIT = "lovable-uploads/4cd831d2-27d6-4dbd-abcf-edcee4b0d28a.png";

/** Frames added to the dive for the "Où j'interviens" card; every later scene,
 *  voice line and caption moves by this much. */
export const ZONES_EXTRA = 90;
const Z = ZONES_EXTRA;
const S = {
  stRaphael: [0, 355],
  strips: [340, 215],
  cards: [535, 200],
  dive: [720, 150 + Z],
  antony: [870 + Z, 210],
  quotes: [1056 + Z, 240],
  mosaic: [1272 + Z, 120],
  mark: [1362 + Z, 465],
} as const;
export const FILM_FRAMES = S.mark[0] + S.mark[1]; // 1917 ≈ 64 s
/** The 3D logo's turn-in plays this much faster in Antony's scene and on the end card. */
const FAST = 1.5;

/* Light, warm "paper" look, as on antonyaddy.com: cream ground, navy ink, red accents. */
const PAPER = "linear-gradient(180deg, #fdfaf4 0%, #f3ebdd 100%)";
const INK = C.ink;
const SOFT_SHADOW = "0 40px 90px rgba(17,22,49,.25)";

const inOut = Easing.bezier(0.65, 0, 0.35, 1);
const pop = Easing.bezier(0.34, 1.4, 0.64, 1);

const caps = (u: number, size = 30): React.CSSProperties => ({
  fontFamily: BODY,
  fontWeight: 600,
  fontSize: size * u,
  letterSpacing: "0.34em",
  textTransform: "uppercase",
  color: C.inkSoft,
});

const Fade: React.FC<{ at: number; out?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ at, out, style, children }) => {
  const f = useCurrentFrame();
  const o = Math.min(interpolate(f, [at, at + 32], [0, 1], clamp), out !== undefined ? interpolate(f, [out, out + 26], [1, 0], clamp) : 1);
  return <div style={{ ...style, opacity: o, translate: `0px ${interpolate(f, [at, at + 50], [24, 0], { ...clamp, easing: EASE_OUT })}px` }}>{children}</div>;
};

/**
 * The sales line on a photo, large and in the middle of the frame: the offer
 * is the subject, the place is the backdrop. A dark wash keeps it readable.
 */
const Pitch: React.FC<{ at: number; out?: number; kicker: string; title: React.ReactNode; sub: string }> = ({ at, out, kicker, title, sub }) => {
  const u = useUnit();
  const f = useCurrentFrame();
  const inP = interpolate(f, [at - 6, at + 18], [0, 1], { ...clamp, easing: EASE_OUT });
  const shade = Math.min(inP, out !== undefined ? interpolate(f, [out + 6, out + 30], [1, 0], clamp) : 1);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", textAlign: "center" }}>
      <div
        style={{
          width: 960 * u,
          padding: `${70 * u}px ${40 * u}px ${76 * u}px`,
          borderRadius: 60 * u,
          background: "rgba(253,250,244,.94)",
          boxShadow: `${SOFT_SHADOW}, inset 0 0 0 ${3 * u}px rgba(186,54,44,.18)`,
          opacity: shade,
          scale: 0.92 + 0.08 * inP,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <Fade at={at} out={out} style={{ ...caps(u, 38), color: C.red, letterSpacing: "0.22em" }}>
          {kicker}
        </Fade>
        <Fade at={at + 10} out={out} style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 132 * u, lineHeight: 0.98, letterSpacing: "-0.04em", color: INK, marginTop: 22 * u }}>
          {title}
        </Fade>
        <Fade at={at + 22} out={out} style={{ fontFamily: BODY, fontWeight: 600, fontSize: 44 * u, lineHeight: 1.3, color: C.muted, marginTop: 30 * u }}>
          {sub}
        </Fade>
      </div>
    </AbsoluteFill>
  );
};

/** A full-bleed photo with a slow camera move. */
const Pan: React.FC<{ src: string; pan: [number, number]; zoom: [number, number]; dur: number; posY?: number; style?: React.CSSProperties }> = ({ src, pan, zoom, dur, posY = 50, style }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, dur], [0, 1], clamp);
  return (
    <Img
      src={src}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        objectFit: "cover",
        objectPosition: `${interpolate(t, [0, 1], pan)}% ${posY}%`,
        scale: interpolate(t, [0, 1], zoom),
        filter: "contrast(1.04) saturate(1.16) brightness(1.05)",
        ...style,
      }}
    />
  );
};

/* ------------------------------------------------------------------ scenes */

/**
 * The opening: the Formations roundel turns in and lands, with the title from
 * the first second; the Vieux-Port appears through its ring, then the camera
 * flies through the ring into Saint-Raphaël.
 *
 * Ring geometry in the 900×1028 render (blender/roundel-intro-last.png):
 * centre (457, 639), inner radius 177 px; the inside is transparent.
 */
const HOLE = { x: 457, y: 639, r: 177, w: 900, h: 1028 };
const OPEN_AT = 170; // fly-through starts
/* The film opens on Antony's face (a still frame of him is the first thing a
 * scroller sees), then the logo turns in, faster, from TURN_AT. */
const TURN_AT = 50;
const LANDED = TURN_AT + Math.round(ROUNDEL_LANDED / FAST);
const SceneStRaphael: React.FC = () => {
  const f = useCurrentFrame();
  const u = useUnit();
  const { width } = useVideoConfig();
  const dur = S.stRaphael[1];
  const lw = 580 * u;
  const k = lw / HOLE.w;
  const cx = width / 2;
  const cy = 530 * u + 639 * (580 / 900) * u; // ring centre; the badge's top sits at y = 530
  const left = cx - HOLE.x * k;
  const top = cy - HOLE.y * k;
  // Fly-through: the logo scales up around the ring's centre until the ring
  // has passed the edges of the frame.
  const fly = interpolate(f, [OPEN_AT, OPEN_AT + 60], [0, 1], { ...clamp, easing: Easing.bezier(0.55, 0, 0.85, 0.35) });
  const zoom = Math.pow(20, fly);
  const holeR = (HOLE.r + 3) * k * zoom;
  // Fly into the open gap below the bar (y ≈ 760 in the render), not the
  // middle of the ring, which the bar and tower cover.
  const oy = cy + (760 - HOLE.y) * k;
  const holeY = oy + (cy - oy) * zoom;
  const seen = interpolate(f, [LANDED - 8, LANDED + 26], [0, 1], clamp);
  // The portrait: on screen from frame 0, a slow push-in, then it shrinks
  // into the ring as the logo turns in around it.
  const faceOut = interpolate(f, [TURN_AT - 22, TURN_AT + 2], [0, 1], { ...clamp, easing: Easing.bezier(0.5, 0, 0.75, 0) });
  const cardW = 880 * u;
  const cardH = 790 * u;
  const cardTop = 510 * u;
  const full = fly >= 0.999;
  const titleOut = interpolate(f, [OPEN_AT - 14, OPEN_AT + 14], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      {/* A soft pool of light behind the badge. */}
      <div
        style={{
          position: "absolute",
          left: cx - 560 * u,
          top: cy - 560 * u,
          width: 1120 * u,
          height: 1120 * u,
          borderRadius: "50%",
          background: "radial-gradient(closest-side, rgba(231,106,93,.22), rgba(231,106,93,0) 70%)",
          opacity: interpolate(f, [40, 100], [0, 1], clamp) * (1 - fly),
        }}
      />
      {/* Antony first: a blurred wash of the photo behind, the card on top. */}
      {faceOut < 1 && (
        <>
          <AbsoluteFill style={{ opacity: 0.6 * (1 - faceOut) }}>
            <Img src={staticFile(PORTRAIT)} style={{ width: "100%", height: "100%", objectFit: "cover", filter: `blur(${40 * u}px)`, scale: 1.2 }} />
            <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(253,250,244,.6), rgba(253,250,244,.35) 40%, rgba(253,250,244,.95))" }} />
          </AbsoluteFill>
          <div
            style={{
              position: "absolute",
              left: cx - cardW / 2,
              top: cardTop,
              width: cardW,
              height: cardH,
              borderRadius: 44 * u,
              overflow: "hidden",
              opacity: 1 - faceOut,
              transformOrigin: `${cardW / 2}px ${cy - cardTop}px`,
              scale: 1 - 0.75 * faceOut,
              boxShadow: `0 0 0 ${4 * u}px rgba(231,106,93,.85), 0 40px 90px rgba(17,22,49,.25), 0 0 140px rgba(231,106,93,.25)`,
            }}
          >
            <Img src={staticFile(PORTRAIT)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 18%", scale: interpolate(f, [0, TURN_AT + 10], [1.04, 1.16]) }} />
            {/* Hides the laptop's logo. */}
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 300 * u, background: "linear-gradient(180deg, rgba(5,7,15,0), rgba(5,7,15,.85) 55%, rgba(5,7,15,.97))" }} />
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 48 * u, textAlign: "center", ...caps(u, 32), letterSpacing: "0.12em", whiteSpace: "nowrap", color: C.white }}>
              Formateur d’anglais britannique
            </div>
          </div>
        </>
      )}
      {/* The place, seen through the ring (then the whole frame). */}
      <AbsoluteFill style={{ clipPath: full ? undefined : `circle(${holeR}px at ${cx}px ${holeY}px)`, opacity: seen }}>
        <Pan src={vieuxPort} pan={[14, 60]} zoom={[1.5 - 0.4 * fly, 1.0]} dur={dur} />
      </AbsoluteFill>
      {!full && (
        <div style={{ position: "absolute", inset: 0, transform: `scale(${zoom})`, transformOrigin: `${cx}px ${oy}px` }}>
          <Sequence from={TURN_AT} layout="none">
            <Roundel3D width={lw} rate={FAST} style={{ left, top, filter: `drop-shadow(0 40px 60px rgba(17,22,49,${0.28 * (1 - fly)}))` }} />
          </Sequence>
        </div>
      )}
      {/* Formations, from the first second. */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 215 * u, display: "flex", flexDirection: "column", alignItems: "center", opacity: titleOut }}>
        <Fade at={-60} style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 150 * u, lineHeight: 1, letterSpacing: "-0.04em", color: INK }}>
          Antony Addy
        </Fade>
        <div style={{ marginTop: 18 * u, height: 10 * u, borderRadius: 99, background: C.red, boxShadow: `0 0 ${30 * u}px rgba(231,106,93,.6)`, width: interpolate(f, [0, 26], [120, 420], { ...clamp, easing: EASE_OUT }) * u }} />
        <div style={{ marginTop: 34 * u }}>
          <Stamp at={14} size={68 * u} />
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1196 * u, textAlign: "center", opacity: titleOut }}>
        <Fade at={TURN_AT + 10} style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 86 * u, lineHeight: 1.02, letterSpacing: "-0.035em", color: INK }}>
          Formations d’Anglais
        </Fade>
        <Fade at={TURN_AT + 18} style={{ ...caps(u, 30), marginTop: 18 * u }}>
          Saint-Raphaël · Fréjus
        </Fade>
      </div>
      {/* Through the ring: Saint-Raphaël, and the first offer. */}
      <Pitch
        at={OPEN_AT + 70}
        kicker="Nouveau"
        title={<>Anglais<br />en groupe</>}
        sub="Petits groupes à Fréjus et Saint-Raphaël"
      />
    </AbsoluteFill>
  );
};

/** The quay assembles from five vertical strips, then breaks away. */
const SceneStrips: React.FC = () => {
  const f = useCurrentFrame();
  const { width } = useVideoConfig();
  const dur = S.strips[1];
  const N = 5;
  const w = width / N;
  return (
    <AbsoluteFill>
      {Array.from({ length: N }).map((_, i) => {
        const a = 4 + Math.abs(i - 2) * 8;
        const inP = interpolate(f, [a, a + 50], [0, 1], { ...clamp, easing: Easing.bezier(0.2, 0.9, 0.2, 1) });
        const b = dur - 50 + i * 5;
        const outP = interpolate(f, [b, b + 30], [0, 1], { ...clamp, easing: Easing.bezier(0.7, 0, 0.9, 0.4) });
        const dir = i % 2 ? 1 : -1;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              left: i * w - 0.5,
              width: w + 1,
              overflow: "hidden",
              translate: `0px ${(dir * (1 - inP) + -dir * outP) * 110}%`,
            }}
          >
            <div style={{ position: "absolute", top: 0, bottom: 0, left: -i * w, width }}>
              <Pan src={quai} pan={[26, 60]} zoom={[1.08, 1.0]} dur={dur} />
            </div>
          </div>
        );
      })}
      <Pitch
        at={40}
        out={dur - 40}
        kicker="Entreprises"
        title={<>Formation<br />en entreprise</>}
        sub="Sur mesure, en présentiel ou en visio"
      />
    </AbsoluteFill>
  );
};

/** Photo cards floating in 3D; the camera flies between them. */
const SceneCards: React.FC = () => {
  const f = useCurrentFrame();
  const u = useUnit();
  const { width, height } = useVideoConfig();
  const dur = S.cards[1];
  const t = interpolate(f, [0, dur], [0, 1], { ...clamp, easing: inOut });
  const cw = 900 * u;
  const ch = (cw * 1125) / 2000;
  // [photo, x, y, z, rotateY] in world space; the camera moves forward in z.
  const cards: [string, number, number, number, number][] = [
    [vieuxPort, -380, -520, -300, 28],
    [quai, 420, 560, -700, -26],
    [bassin, -60, -40, -1500, 10],
    [canal, 380, -620, -2300, -20],
  ];
  const camZ = interpolate(t, [0, 1], [-400, 1250]);
  const fill = interpolate(f, [dur - 100, dur - 14], [0, 1], { ...clamp, easing: inOut });
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <AbsoluteFill style={{ background: "radial-gradient(70% 50% at 50% 50%, rgba(231,106,93,.13), transparent 75%)" }} />
      <div style={{ position: "absolute", inset: 0, perspective: 1300 * u, perspectiveOrigin: "50% 50%" }}>
        <div style={{ position: "absolute", left: width / 2, top: height / 2, transformStyle: "preserve-3d", transform: `translateZ(${camZ * u}px)` }}>
          {cards.map(([src, x, y, z, ry], i) => {
            const hero = i === 2; // the bassin card becomes the shot
            const k = hero ? fill : 0;
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: -cw / 2,
                  top: -ch / 2,
                  width: cw,
                  height: ch,
                  borderRadius: 24 * u * (1 - k),
                  overflow: "hidden",
                  boxShadow: "0 30px 70px rgba(17,22,49,.28)",
                  outline: `${3 * u}px solid rgba(231,106,93,${0.6 * (1 - k)})`,
                  transform: `translate3d(${x * u * (1 - k)}px, ${y * u * (1 - k)}px, ${z * u}px) rotateY(${ry * (1 - k) + Math.sin((f + i * 40) / 40) * 3}deg)`,
                  opacity: interpolate(f, [i * 12, i * 12 + 34], [0, 1], clamp),
                }}
              >
                {/* The bassin photo has a hand and phone in its bottom-right corner: crop it out. */}
                <Img src={src} style={{ width: "100%", height: "100%", objectFit: "cover", ...(src === bassin ? { scale: 1.22, transformOrigin: "0% 0%" } : {}) }} />
              </div>
            );
          })}
        </div>
      </div>
      {/* Hand-off: the bassin shot fills the frame. */}
      <AbsoluteFill style={{ opacity: interpolate(f, [dur - 40, dur - 6], [0, 1], clamp) }}>
        <Pan src={bassin} pan={[40, 40]} zoom={[1, 1]} dur={dur} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(62% 30% at 50% 50%, rgba(253,250,244,.94) 0%, rgba(253,250,244,.82) 50%, rgba(253,250,244,0) 100%)", opacity: interpolate(f, [8, 34, dur - 56, dur - 30], [0, 1, 1, 0], clamp) }} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", textAlign: "center", padding: `0 ${50 * u}px ${150 * u}px` }}>
        <Fade at={20} out={dur - 56} style={{ ...caps(u, 40), color: C.red, letterSpacing: "0.22em" }}>
          Pour chaque profil
        </Fade>
        <Fade at={30} out={dur - 56} style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 140 * u, lineHeight: 0.98, letterSpacing: "-0.04em", color: INK, marginTop: 24 * u }}>
          Une formation
          <br />
          sur mesure
        </Fade>
        <div style={{ marginTop: 60 * u, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 20 * u }}>
          {["Cours individuels", "Cadres & dirigeants", "Particuliers", "Étudiants", "Préparation aux certifications & examens"].map((c, i) => {
            const a = 60 + i * 12;
            const p = interpolate(f, [a, a + 22], [0, 1], { ...clamp, easing: pop });
            const o = Math.min(p, interpolate(f, [dur - 56, dur - 30], [1, 0], clamp));
            return (
              <div
                key={c}
                style={{
                  fontFamily: BODY,
                  fontWeight: 600,
                  fontSize: 44 * u,
                  color: INK,
                  padding: `${20 * u}px ${36 * u}px`,
                  borderRadius: 99,
                  border: `${3 * u}px solid rgba(186,54,44,.55)`,
                  background: "#fff",
                  boxShadow: "0 14px 34px rgba(17,22,49,.16)",
                  opacity: o,
                  scale: 0.7 + 0.3 * p,
                }}
              >
                {c}
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/**
 * Where Antony teaches, as three stations on the red line: the same three
 * areas, in the same words, as the site's home page and footer.
 */
const ZONES: { where: string; what: string }[] = [
  { where: "Fréjus, Saint-Raphaël et alentours", what: "Cours en présentiel" },
  { where: "De Toulon à Nice", what: "Centres de formation et écoles privées" },
  { where: "Partout en France", what: "Cours à distance, en visio" },
];
/** Each station's height, so the dots sit evenly after the text above them. */
const ROW_H = [218, 158, 130];
const Zones: React.FC<{ at: number; out: number }> = ({ at, out }) => {
  const u = useUnit();
  const f = useCurrentFrame();
  const inP = interpolate(f, [at - 6, at + 18], [0, 1], { ...clamp, easing: EASE_OUT });
  const shade = Math.min(inP, interpolate(f, [out + 6, out + 30], [1, 0], clamp));
  const rowAt = (i: number) => at + 30 + i * 34;
  const lineTo = interpolate(f, [at + 24, rowAt(2) + 10], [0, 1], { ...clamp, easing: inOut });
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div
        style={{
          width: 960 * u,
          padding: `${64 * u}px ${56 * u}px ${70 * u}px`,
          borderRadius: 60 * u,
          background: "rgba(253,250,244,.96)",
          boxShadow: `${SOFT_SHADOW}, inset 0 0 0 ${3 * u}px rgba(186,54,44,.18)`,
          opacity: shade,
          scale: 0.92 + 0.08 * inP,
        }}
      >
        <Fade at={at} out={out} style={{ ...caps(u, 38), color: C.red, letterSpacing: "0.22em", textAlign: "center" }}>
          Où j’interviens
        </Fade>
        <div style={{ position: "relative", marginTop: 46 * u }}>
          {/* The red line joining the three stations. */}
          <div style={{ position: "absolute", left: 27 * u, top: 40 * u, width: 10 * u, height: (ROW_H[0] + ROW_H[1]) * u * lineTo, borderRadius: 99, background: C.red, boxShadow: `0 0 ${24 * u}px rgba(231,106,93,.5)` }} />
          {ZONES.map((z, i) => {
            const p = interpolate(f, [rowAt(i), rowAt(i) + 16], [0, 1], { ...clamp, easing: pop });
            return (
              <div key={z.where} style={{ position: "relative", display: "flex", alignItems: "flex-start", gap: 34 * u, height: ROW_H[i] * u }}>
                <div style={{ flex: "none", width: 64 * u, height: 64 * u, marginTop: 8 * u, borderRadius: "50%", background: C.white, border: `${12 * u}px solid ${C.red}`, boxSizing: "border-box", scale: p, boxShadow: "0 8px 20px rgba(17,22,49,.18)" }} />
                <Fade at={rowAt(i) + 4} out={out} style={{ flex: 1 }}>
                  <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 58 * u, lineHeight: 1.04, letterSpacing: "-0.03em", color: INK }}>{z.where}</div>
                  <div style={{ fontFamily: BODY, fontWeight: 600, fontSize: 38 * u, lineHeight: 1.25, color: C.muted, marginTop: 10 * u }}>{z.what}</div>
                </Fade>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Down the canal, under the bridge, into the dark. */
const SceneDive: React.FC = () => {
  const f = useCurrentFrame();
  const dur = S.dive[1];
  const z = interpolate(f, [0, 60, dur], [1.0, 1.25, 7.5], { ...clamp, easing: Easing.bezier(0.5, 0, 0.9, 0.6) });
  const bassinOut = interpolate(f, [0, 30], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <Img
        src={canal}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "50% 50%",
          scale: z,
          transformOrigin: "50% 57%", // the arch under the bridge
          filter: `brightness(${interpolate(f, [100, dur - 6], [1.05, 1.4], clamp)}) saturate(1.16) contrast(1.04) blur(${interpolate(f, [90, dur], [0, 6], clamp)}px)`,
        }}
      />
      <AbsoluteFill style={{ opacity: bassinOut }}>
        <Pan src={bassin} pan={[40, 40]} zoom={[1, 1]} dur={dur} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: PAPER, opacity: interpolate(f, [104, dur - 4], [0, 0.55], clamp) }} />
      <AbsoluteFill style={{ background: PAPER, opacity: interpolate(f, [dur - 40, dur - 4], [0, 1], clamp) }} />
      <Zones at={12} out={dur - 46} />
    </AbsoluteFill>
  );
};

/**
 * Out of the dark: the Formations roundel turns in and lands, then lifts as
 * Antony's photo rises beneath it (the intro's move).
 */
const SceneAntony: React.FC = () => {
  const f = useCurrentFrame();
  const u = useUnit();
  const { width } = useVideoConfig();
  const dur = S.antony[1];
  const L = -4; // the card arrives straight out of the dive's white fade (the logo already opened the film)
  const photoIn = interpolate(f, [L + 10, L + 54], [0, 1], { ...clamp, easing: EASE_OUT });
  const cardTop = 400 * u;
  const cardH = 800 * u;
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <div
        style={{
          position: "absolute",
          left: width / 2 - 560 * u,
          top: 400 * u + 400 * u - 560 * u,
          width: 1120 * u,
          height: 1120 * u,
          borderRadius: "50%",
          background: "radial-gradient(closest-side, rgba(231,106,93,.22), rgba(231,106,93,0) 70%)",
          opacity: interpolate(f, [10, 60], [0, 1], clamp),
        }}
      />
      <div
        style={{
          position: "absolute",
          left: width / 2 - 410 * u,
          top: cardTop,
          width: 820 * u,
          height: cardH,
          borderRadius: 44 * u,
          overflow: "hidden",
          opacity: photoIn,
          translate: `0px ${(1 - photoIn) * 90 * u}px`,
          boxShadow: `0 0 0 ${4 * u}px rgba(231,106,93,.85), 0 40px 90px rgba(17,22,49,.25), 0 0 140px rgba(231,106,93,.25)`,
        }}
      >
        <Img src={staticFile(PORTRAIT)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 25%", scale: interpolate(f, [L, dur], [1.15, 1.02], clamp) }} />
        {/* Always on: hides the laptop's logo and carries the name. */}
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 460 * u, background: "linear-gradient(180deg, rgba(5,7,15,0) 0%, rgba(5,7,15,.78) 42%, rgba(5,7,15,.97) 100%)" }} />
        <div style={{ position: "absolute", left: 44 * u, right: 30 * u, bottom: 48 * u, display: "flex", gap: 22 * u }}>
          <div style={{ flex: "none", width: 10 * u, alignSelf: "flex-start", borderRadius: 99, background: C.red, height: interpolate(f, [L + 40, L + 66], [0, 210], { ...clamp, easing: EASE_OUT }) * u }} />
          <div>
            <div style={{ overflow: "hidden" }}>
              <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 104 * u, lineHeight: 1.05, letterSpacing: "-0.035em", color: C.white, translate: `${interpolate(f, [L + 44, L + 76], [-105, 0], { ...clamp, easing: EASE_OUT })}% 0px` }}>
                Antony Addy
              </div>
            </div>
            <Fade at={L + 64} style={{ fontFamily: BODY, fontWeight: 600, fontSize: 36 * u, lineHeight: 1.35, color: "rgba(255,255,255,.9)", marginTop: 8 * u, whiteSpace: "nowrap" }}>
              Natif britannique · 26 ans en France
              <br />
              Certifié Formateur Professionnel d’Adultes
            </Fade>
          </div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 300 * u, textAlign: "center" }}>
        <Fade at={4} style={{ ...caps(u, 40), color: C.red }}>
          Votre formateur
        </Fade>
      </div>
      <div style={{ position: "absolute", left: 60 * u, right: 60 * u, top: cardTop + cardH + 26 * u, textAlign: "center" }}>
        <Fade at={L + 86} style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 58 * u, lineHeight: 1.15, letterSpacing: "-0.02em", color: INK }}>
          Votre formateur d’anglais
          <br />
          <span style={{ color: C.red }}>en présentiel et à distance</span>
        </Fade>
      </div>
    </AbsoluteFill>
  );
};

/**
 * Two LinkedIn recommendations, quoted word for word from
 * src/data/testimonials.ts (the site's single source); the second is an
 * excerpt of a longer one.
 */
const QUOTES = [
  {
    text: "Je recommande vivement Mr Addy pour son professionnalisme, son enthousiasme, sa capacité à s’adapter à différents niveaux.",
    name: "Adrien Kowalski",
    role: "Expert produit · Automobile",
  },
  {
    text: "Grâce à son soutien constant et à son encouragement, nous avons tous obtenu de bons résultats.",
    name: "Nathalie Le Ménach",
    role: "Conseillère en formation continue",
  },
];
const SceneQuotes: React.FC = () => {
  const f = useCurrentFrame();
  const u = useUnit();
  const each = S.quotes[1] / QUOTES.length;
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <AbsoluteFill style={{ background: "radial-gradient(70% 45% at 50% 50%, rgba(231,106,93,.13), transparent 75%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 300 * u, textAlign: "center" }}>
        <Fade at={6} style={{ ...caps(u, 34), color: C.red, letterSpacing: "0.22em" }}>
          Ils recommandent Antony
        </Fade>
      </div>
      {QUOTES.map((q, i) => {
        const a = i * each;
        const last = i === QUOTES.length - 1;
        return (
          <AbsoluteFill key={q.name} style={{ alignItems: "center", justifyContent: "center", textAlign: "center", padding: `0 ${80 * u}px` }}>
            <Fade at={a + 10} out={last ? undefined : a + each - 26} style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 200 * u, lineHeight: 0.6, color: C.red, height: 90 * u }}>
              “
            </Fade>
            <Fade at={a + 16} out={last ? undefined : a + each - 26} style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 64 * u, lineHeight: 1.2, letterSpacing: "-0.02em", color: INK, marginTop: 20 * u }}>
              {q.text}
            </Fade>
            <Fade at={a + 34} out={last ? undefined : a + each - 26} style={{ marginTop: 44 * u }}>
              <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 42 * u, color: INK }}>{q.name}</div>
              <div style={{ fontFamily: BODY, fontWeight: 500, fontSize: 32 * u, color: C.muted, marginTop: 6 * u }}>
                {q.role}
              </div>
              <div style={{ ...caps(u, 24), letterSpacing: "0.2em", color: C.red, marginTop: 12 * u }}>Recommandation LinkedIn</div>
            </Fade>
          </AbsoluteFill>
        );
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1330 * u, display: "flex", justifyContent: "center", gap: 14 * u }}>
        {QUOTES.map((_, i) => (
          <div key={i} style={{ width: 14 * u, height: 14 * u, borderRadius: 99, background: Math.floor(f / each) === i ? C.red : "rgba(17,22,49,.18)" }} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

/** The promise, on its own: text only. */
const SceneMosaic: React.FC = () => {
  const u = useUnit();
  const lines: [string, string?][] = [["Votre anglais."], ["Votre rythme."], ["Vos objectifs.", C.red]];
  return (
    <AbsoluteFill style={{ background: PAPER, alignItems: "center", justifyContent: "center", textAlign: "center" }}>
      <AbsoluteFill style={{ background: "radial-gradient(60% 40% at 50% 50%, rgba(231,106,93,.13), transparent 75%)" }} />
      <div style={{ position: "relative" }}>
        {lines.map(([t, color], i) => (
          <Fade key={t} at={[13, 44, 76][i]} style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 140 * u, lineHeight: 1.05, letterSpacing: "-0.04em", color: color ?? INK }}>
            {t}
          </Fade>
        ))}
      </div>
    </AbsoluteFill>
  );
};

const Cross: React.FC<{ dur: number; inF?: number; outF?: number; children: React.ReactNode }> = ({ dur, inF = 0, outF = 0, children }) => {
  const f = useCurrentFrame();
  const o = Math.min(inF ? interpolate(f, [0, inF], [0, 1], clamp) : 1, outF ? interpolate(f, [dur - outF, dur], [1, 0], clamp) : 1);
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};

/**
 * Antony's voiceover (his own voice, cloned in ElevenLabs; script in the
 * session notes), cut at its pauses and placed on each scene. Times are in
 * seconds: [start in the file, end in the file, start in the film].
 */
const VOICE: [number, number, number][] = [
  [0.0, 7.71, 0.4], // Hello, I'm Antony Addy. Dès janvier 2027…
  [7.71, 10.57, 8.2], // Nouveau : des cours d'anglais en petits groupes.
  [10.57, 13.26, 12.6], // Pour les entreprises, des formations sur mesure. ("directement dans vos locaux" cut: in-company lessons are in person only near Fréjus)
  [14.81, 19.18, 18.4], // Particuliers, étudiants, cadres et dirigeants : chacun son programme. (exam names cut)
  [26.7, 32.75, 29.6 + Z / 30], // Je suis britannique… Formateur Professionnel d'Adultes.
  [32.75, 34.5, 35.83 + Z / 30], // Mes stagiaires en parlent mieux que moi.
  [34.5, 35.51, 42.83 + Z / 30], // Votre anglais.
  [35.51, 36.55, 43.88 + Z / 30], // Votre rythme.
  [36.55, 37.71, 44.93 + Z / 30], // Vos objectifs.
  [37.71, 48.93, 48.53 + Z / 30], // Intéressé ? … antonyaddy.com … 06 49 82 98 26. See you soon!
];
const Voiceover: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <>
      {VOICE.map(([a, b, at]) => {
        const len = Math.round((b - a) * fps);
        return (
          <Sequence key={a} from={Math.round(at * fps)} durationInFrames={len} layout="none">
            <Audio src={voice} trimBefore={Math.round(a * fps)} durationInFrames={len} />
          </Sequence>
        );
      })}
      {/* Re-recorded line: "En présentiel près de chez vous, ou à distance, en visio." */}
      <Sequence from={Math.round(24.75 * fps)} durationInFrames={Math.round(4.25 * fps)} layout="none">
        <Audio src={voiceDistance} />
      </Sequence>
    </>
  );
};

export const FilmReel: React.FC = () => (
  <AbsoluteFill style={{ background: PAPER }}>
    <Sequence from={S.stRaphael[0]} durationInFrames={S.stRaphael[1]}>
      <Cross dur={S.stRaphael[1]}>
        <SceneStRaphael />
      </Cross>
    </Sequence>
    <Sequence from={S.strips[0]} durationInFrames={S.strips[1]}>
      <SceneStrips />
    </Sequence>
    <Sequence from={S.cards[0]} durationInFrames={S.cards[1]}>
      <Cross dur={S.cards[1]} inF={24}>
        <SceneCards />
      </Cross>
    </Sequence>
    <Sequence from={S.dive[0]} durationInFrames={S.dive[1]}>
      <SceneDive />
    </Sequence>
    <Sequence from={S.antony[0]} durationInFrames={S.antony[1]}>
      <Cross dur={S.antony[1]} outF={24}>
        <SceneAntony />
      </Cross>
    </Sequence>
    <Sequence from={S.quotes[0]} durationInFrames={S.quotes[1]}>
      <Cross dur={S.quotes[1]} inF={24}>
        <SceneQuotes />
      </Cross>
    </Sequence>
    <Sequence from={S.mosaic[0]} durationInFrames={S.mosaic[1]}>
      <Cross dur={S.mosaic[1]} inF={24}>
        <SceneMosaic />
      </Cross>
    </Sequence>
    <Sequence from={S.mark[0]} durationInFrames={S.mark[1]}>
      <Cross dur={S.mark[1]} inF={30}>
        <Mark places="Fréjus · Saint-Raphaël · Toulon–Nice · à distance" />
      </Cross>
    </Sequence>
    {/* Dès janvier 2027, pinned at the top through the photo scenes. */}
    <Sequence from={OPEN_AT + 64} durationInFrames={S.antony[0] - OPEN_AT - 64}>
      <TopTag />
    </Sequence>
    <Sequence from={S.mosaic[0]} durationInFrames={S.mosaic[1]}>
      <TopTag />
    </Sequence>
    <Voiceover />
    <Captions />
    <Grain opacity={0.035} vignette={0.08} />
  </AbsoluteFill>
);

const TopTag: React.FC = () => {
  const u = useUnit();
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 220 * u, display: "flex", justifyContent: "center" }}>
      <Stamp at={0} size={50 * u} tilt={-2} />
    </div>
  );
};

/**
 * The Reel's cover (1080×1920 still). Everything sits inside the centre
 * 1080×1440, the part the Instagram profile grid shows.
 */
export const FilmCover: React.FC = () => {
  const u = useUnit();
  const { width } = useVideoConfig();
  const cw = 780 * u;
  const ch = 780 * u;
  const cTop = 520 * u;
  const rw = 250 * u;
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <AbsoluteFill style={{ background: "radial-gradient(70% 45% at 50% 48%, rgba(231,106,93,.13), transparent 75%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 290 * u, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 150 * u, lineHeight: 1, letterSpacing: "-0.04em", color: INK }}>Antony Addy</div>
        <div style={{ marginTop: 18 * u, height: 10 * u, width: 420 * u, borderRadius: 99, background: C.red, boxShadow: `0 0 ${30 * u}px rgba(231,106,93,.6)` }} />
      </div>
      {/* Antony, as in the film's first frame. */}
      <div
        style={{
          position: "absolute",
          left: width / 2 - cw / 2,
          top: cTop,
          width: cw,
          height: ch,
          borderRadius: 48 * u,
          overflow: "hidden",
          boxShadow: `0 0 0 ${4 * u}px rgba(231,106,93,.85), ${SOFT_SHADOW}, 0 0 140px rgba(231,106,93,.22)`,
        }}
      >
        <Img src={staticFile(PORTRAIT)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 18%", scale: 1.1 }} />
        {/* Hides the laptop's logo. */}
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 260 * u, background: "linear-gradient(180deg, rgba(5,7,15,0), rgba(5,7,15,.85) 55%, rgba(5,7,15,.97))" }} />
        <div style={{ position: "absolute", left: 40 * u, bottom: 46 * u, ...caps(u, 30), letterSpacing: "0.14em", whiteSpace: "nowrap", color: C.white }}>
          Formateur britannique
        </div>
      </div>
      {/* The Formations roundel, pinned on the photo's corner like a badge. */}
      <Img src={roundelLast} style={{ position: "absolute", left: width / 2 + cw / 2 - rw * 0.62, top: cTop + ch - rw * 0.95, width: rw, height: (rw * 1028) / 900, filter: "drop-shadow(0 20px 30px rgba(17,22,49,.3))" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1350 * u, display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
        <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 92 * u, lineHeight: 1, letterSpacing: "-0.035em", color: INK }}>Formations d’Anglais</div>
        <div style={{ ...caps(u, 28), marginTop: 20 * u }}>Fréjus · Saint-Raphaël · à distance</div>
        <div style={{ marginTop: 30 * u }}>
          <Stamp at={-60} size={72 * u} />
        </div>
      </div>
      <Grain opacity={0.03} vignette={0.08} />
    </AbsoluteFill>
  );
};
