import React from "react";
import { AbsoluteFill, Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BODY, C, EASE_OUT, HEAD, clamp, useUnit } from "../brand";
import { Grain } from "./Grain";
import { Mark, Stamp } from "./PremiumReel";
import { ROUNDEL_LANDED, Roundel3D } from "./Roundel3D";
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
const GROUP = "photos/groupe-capg-grasse-2026-1600.webp";

const S = {
  stRaphael: [0, 400],
  strips: [385, 280],
  cards: [645, 300],
  dive: [930, 200],
  antony: [1130, 380],
  mosaic: [1486, 260],
  mark: [1716, 300],
} as const;
export const FILM_FRAMES = S.mark[0] + S.mark[1]; // 2016 ≈ 67 s

const inOut = Easing.bezier(0.65, 0, 0.35, 1);
const pop = Easing.bezier(0.34, 1.4, 0.64, 1);

const caps = (u: number, size = 30): React.CSSProperties => ({
  fontFamily: BODY,
  fontWeight: 600,
  fontSize: size * u,
  letterSpacing: "0.34em",
  textTransform: "uppercase",
  color: "rgba(255,255,255,.92)",
  textShadow: "0 2px 20px rgba(0,0,0,.55)",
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
  const shade = Math.min(interpolate(f, [at - 10, at + 24], [0, 1], clamp), out !== undefined ? interpolate(f, [out, out + 26], [1, 0], clamp) : 1);
  return (
    <>
      <AbsoluteFill style={{ background: "radial-gradient(95% 48% at 50% 50%, rgba(5,7,15,.8) 0%, rgba(5,7,15,.6) 60%, rgba(5,7,15,.35) 100%)", opacity: shade }} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", textAlign: "center", padding: `0 ${50 * u}px` }}>
        <Fade at={at} out={out} style={{ ...caps(u, 40), color: C.redBright, letterSpacing: "0.22em" }}>
          {kicker}
        </Fade>
        <Fade at={at + 10} out={out} style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 150 * u, lineHeight: 0.98, letterSpacing: "-0.04em", color: C.white, marginTop: 26 * u, textShadow: "0 6px 40px rgba(0,0,0,.6)" }}>
          {title}
        </Fade>
        <Fade at={at + 22} out={out} style={{ fontFamily: BODY, fontWeight: 600, fontSize: 50 * u, lineHeight: 1.3, color: C.white, marginTop: 36 * u, textShadow: "0 3px 20px rgba(0,0,0,.6)" }}>
          {sub}
        </Fade>
      </AbsoluteFill>
    </>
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
        filter: "contrast(1.05) saturate(1.06) brightness(.94)",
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
const OPEN_AT = 200; // fly-through starts
const SceneStRaphael: React.FC = () => {
  const f = useCurrentFrame();
  const u = useUnit();
  const { width } = useVideoConfig();
  const dur = S.stRaphael[1];
  const lw = 760 * u;
  const k = lw / HOLE.w;
  const cx = width / 2;
  const cy = 820 * u;
  const left = cx - HOLE.x * k;
  const top = cy - HOLE.y * k;
  // Fly-through: the logo scales up around the ring's centre until the ring
  // has passed the edges of the frame.
  const fly = interpolate(f, [OPEN_AT, OPEN_AT + 80], [0, 1], { ...clamp, easing: Easing.bezier(0.55, 0, 0.85, 0.35) });
  const zoom = Math.pow(20, fly);
  const holeR = (HOLE.r + 3) * k * zoom;
  // Fly into the open gap below the bar (y ≈ 760 in the render), not the
  // middle of the ring, which the bar and tower cover.
  const oy = cy + (760 - HOLE.y) * k;
  const holeY = oy + (cy - oy) * zoom;
  const seen = interpolate(f, [ROUNDEL_LANDED - 8, ROUNDEL_LANDED + 26], [0, 1], clamp);
  const full = fly >= 0.999;
  const titleOut = interpolate(f, [OPEN_AT - 14, OPEN_AT + 14], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ background: "#05070f" }}>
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
      {/* The place, seen through the ring (then the whole frame). */}
      <AbsoluteFill style={{ clipPath: full ? undefined : `circle(${holeR}px at ${cx}px ${holeY}px)`, opacity: seen }}>
        <Pan src={vieuxPort} pan={[14, 60]} zoom={[1.5 - 0.4 * fly, 1.0]} dur={dur} />
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,7,15,0) 55%, rgba(5,7,15,.7) 100%)", opacity: fly }} />
      </AbsoluteFill>
      {!full && (
        <div style={{ position: "absolute", inset: 0, transform: `scale(${zoom})`, transformOrigin: `${cx}px ${oy}px` }}>
          <Roundel3D width={lw} style={{ left, top, filter: `drop-shadow(0 40px 60px rgba(0,0,0,${0.55 * (1 - fly)}))` }} />
        </div>
      )}
      {/* Formations, from the first second. */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 170 * u, textAlign: "center", opacity: titleOut }}>
        <Fade at={6} style={caps(u, 30)}>
          Antony Addy
        </Fade>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1240 * u, textAlign: "center", opacity: titleOut }}>
        <Fade at={10} style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 112 * u, lineHeight: 1.02, letterSpacing: "-0.035em", color: C.white }}>
          Formations
          <br />
          d’Anglais
        </Fade>
        <Fade at={22} style={{ ...caps(u, 30), marginTop: 30 * u }}>
          Saint-Raphaël · Fréjus
        </Fade>
        <div style={{ marginTop: 40 * u }}>
          <Stamp at={36} size={92 * u} />
        </div>
      </div>
      {/* Through the ring: Saint-Raphaël, and the first offer. */}
      <Pitch
        at={OPEN_AT + 96}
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
        const b = dur - 62 + i * 6;
        const outP = interpolate(f, [b, b + 36], [0, 1], { ...clamp, easing: Easing.bezier(0.7, 0, 0.9, 0.4) });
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
        at={50}
        out={dur - 74}
        kicker="Entreprises"
        title={<>Formation<br />en entreprise</>}
        sub="Sur mesure, dans vos locaux"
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
    <AbsoluteFill style={{ background: "#05070f" }}>
      <AbsoluteFill style={{ background: "radial-gradient(70% 50% at 50% 50%, rgba(42,48,82,.8), transparent 75%)" }} />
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
                  boxShadow: "0 40px 100px rgba(0,0,0,.6)",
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
      <AbsoluteFill style={{ background: "radial-gradient(95% 50% at 50% 50%, rgba(5,7,15,.82) 0%, rgba(5,7,15,.6) 60%, rgba(5,7,15,.35) 100%)", opacity: interpolate(f, [8, 34, dur - 80, dur - 50], [0, 1, 1, 0], clamp) }} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", textAlign: "center", padding: `0 ${50 * u}px` }}>
        <Fade at={20} out={dur - 80} style={{ ...caps(u, 40), color: C.redBright, letterSpacing: "0.22em" }}>
          Pour chaque profil
        </Fade>
        <Fade at={30} out={dur - 80} style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 140 * u, lineHeight: 0.98, letterSpacing: "-0.04em", color: C.white, marginTop: 24 * u, textShadow: "0 6px 40px rgba(0,0,0,.6)" }}>
          Une formation
          <br />
          sur mesure
        </Fade>
        <div style={{ marginTop: 60 * u, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 20 * u }}>
          {["Cours individuels", "Cadres & dirigeants", "Particuliers", "Étudiants", "TOEIC · Cambridge"].map((c, i) => {
            const a = 60 + i * 12;
            const p = interpolate(f, [a, a + 22], [0, 1], { ...clamp, easing: pop });
            const o = Math.min(p, interpolate(f, [dur - 80, dur - 54], [1, 0], clamp));
            return (
              <div
                key={c}
                style={{
                  fontFamily: BODY,
                  fontWeight: 600,
                  fontSize: 44 * u,
                  color: C.white,
                  padding: `${20 * u}px ${36 * u}px`,
                  borderRadius: 99,
                  border: `${2 * u}px solid rgba(231,106,93,.8)`,
                  background: "rgba(16,20,44,.88)",
                  boxShadow: "0 16px 40px rgba(0,0,0,.4)",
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

/** Down the canal, under the bridge, into the dark. */
const SceneDive: React.FC = () => {
  const f = useCurrentFrame();
  const dur = S.dive[1];
  const z = interpolate(f, [0, 90, dur], [1.0, 1.25, 7.5], { ...clamp, easing: Easing.bezier(0.5, 0, 0.9, 0.6) });
  const bassinOut = interpolate(f, [0, 36], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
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
          filter: `brightness(${interpolate(f, [120, dur - 8], [0.95, 0], clamp)}) contrast(1.05) blur(${interpolate(f, [110, dur], [0, 6], clamp)}px)`,
        }}
      />
      <AbsoluteFill style={{ opacity: bassinOut }}>
        <Pan src={bassin} pan={[40, 40]} zoom={[1, 1]} dur={dur} />
      </AbsoluteFill>
      <Pitch
        at={14}
        out={120}
        kicker="En présentiel"
        title={<>Près de<br />chez vous</>}
        sub="À Fréjus et Saint-Raphaël"
      />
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
  const lift = interpolate(f, [ROUNDEL_LANDED + 10, ROUNDEL_LANDED + 70], [0, 1], { ...clamp, easing: EASE_OUT });
  const rw = interpolate(lift, [0, 1], [700, 300]) * u;
  const rTop = interpolate(lift, [0, 1], [520, 70]) * u;
  const photoIn = interpolate(f, [ROUNDEL_LANDED + 20, ROUNDEL_LANDED + 80], [0, 1], { ...clamp, easing: EASE_OUT });
  const cardTop = 440 * u;
  const cardH = 1000 * u;
  return (
    <AbsoluteFill style={{ background: "#05070f" }}>
      <div
        style={{
          position: "absolute",
          left: width / 2 - 560 * u,
          top: rTop + rw * 0.6 - 560 * u,
          width: 1120 * u,
          height: 1120 * u,
          borderRadius: "50%",
          background: "radial-gradient(closest-side, rgba(231,106,93,.22), rgba(231,106,93,0) 70%)",
          opacity: interpolate(f, [40, 100], [0, 1], clamp),
        }}
      />
      <div
        style={{
          position: "absolute",
          left: width / 2 - 440 * u,
          top: cardTop,
          width: 880 * u,
          height: cardH,
          borderRadius: 44 * u,
          overflow: "hidden",
          opacity: photoIn,
          translate: `0px ${(1 - photoIn) * 90 * u}px`,
          boxShadow: `0 0 0 ${4 * u}px rgba(231,106,93,.85), 0 50px 120px rgba(0,0,0,.6), 0 0 140px rgba(231,106,93,.25)`,
        }}
      >
        <Img src={staticFile(PORTRAIT)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 25%", scale: interpolate(f, [ROUNDEL_LANDED, dur], [1.15, 1.02], clamp) }} />
        {/* Always on: hides the laptop's logo and carries the name. */}
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 460 * u, background: "linear-gradient(180deg, rgba(5,7,15,0) 0%, rgba(5,7,15,.78) 42%, rgba(5,7,15,.97) 100%)" }} />
        <div style={{ position: "absolute", left: 44 * u, right: 30 * u, bottom: 48 * u, display: "flex", gap: 22 * u }}>
          <div style={{ flex: "none", width: 10 * u, alignSelf: "flex-start", borderRadius: 99, background: C.red, height: interpolate(f, [ROUNDEL_LANDED + 60, ROUNDEL_LANDED + 96], [0, 210], { ...clamp, easing: EASE_OUT }) * u }} />
          <div>
            <div style={{ overflow: "hidden" }}>
              <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 104 * u, lineHeight: 1.05, letterSpacing: "-0.035em", color: C.white, translate: `${interpolate(f, [ROUNDEL_LANDED + 66, ROUNDEL_LANDED + 110], [-105, 0], { ...clamp, easing: EASE_OUT })}% 0px` }}>
                Antony Addy
              </div>
            </div>
            <Fade at={ROUNDEL_LANDED + 96} style={{ fontFamily: BODY, fontWeight: 600, fontSize: 36 * u, lineHeight: 1.35, color: "rgba(255,255,255,.9)", marginTop: 8 * u, whiteSpace: "nowrap" }}>
              Natif britannique · 26 ans en France
              <br />
              Certifié Formateur Professionnel d’Adultes
            </Fade>
          </div>
        </div>
      </div>
      <Roundel3D width={rw} style={{ left: width / 2 - rw / 2, top: rTop, filter: "drop-shadow(0 40px 60px rgba(0,0,0,.55))" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1390 * u, textAlign: "center" }}>
        <Fade at={8} out={ROUNDEL_LANDED - 4} style={{ ...caps(u, 40), color: C.redBright }}>
          Votre formateur
        </Fade>
      </div>
      <div style={{ position: "absolute", left: 60 * u, right: 60 * u, top: cardTop + cardH + 44 * u, textAlign: "center" }}>
        <Fade at={ROUNDEL_LANDED + 130} style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 64 * u, lineHeight: 1.15, letterSpacing: "-0.02em", color: C.white }}>
          Votre formateur d’anglais
          <br />
          <span style={{ color: C.redBright }}>à Saint-Raphaël et Fréjus</span>
        </Fade>
      </div>
    </AbsoluteFill>
  );
};

/** Pull back from Antony across a mosaic of every photo. */
const SceneMosaic: React.FC = () => {
  const f = useCurrentFrame();
  const u = useUnit();
  const { width, height } = useVideoConfig();
  const g = 14 * u;
  const cols = 2;
  const rows = 3;
  const tw = (width - g * (cols + 1)) / cols;
  const th = (height - g * (rows + 1)) / rows;
  const tiles: { src: string; pos: string; label: string }[] = [
    { src: vieuxPort, pos: "18% 50%", label: "Saint-Raphaël" },
    { src: canal, pos: "50% 50%", label: "Fréjus" },
    { src: staticFile(PORTRAIT), pos: "50% 0%", label: "" },
    { src: staticFile(GROUP), pos: "60% 40%", label: "En groupe" },
    { src: bassin, pos: "40% 50%", label: "Port-Fréjus" },
    { src: quai, pos: "35% 50%", label: "Sur place" },
  ];
  // Start zoomed into the Antony tile (index 2: row 1, col 0), pull back.
  const ax = g + tw / 2;
  const ay = g * 2 + th + th / 2;
  const zoom = interpolate(f, [0, 110], [(height / th) * 0.62, 1], { ...clamp, easing: Easing.bezier(0.6, 0, 0.2, 1) });
  const settle = interpolate(f, [0, 110], [0, 1], { ...clamp, easing: Easing.bezier(0.6, 0, 0.2, 1) });
  const ox = (width / 2 - ax) * (1 - settle);
  const oy = (height / 2 - ay) * (1 - settle);
  const dim = interpolate(f, [120, 170], [0, 0.85], clamp);
  return (
    <AbsoluteFill style={{ background: "#05070f" }}>
      <AbsoluteFill style={{ transform: `translate(${ox}px, ${oy}px) scale(${zoom})`, transformOrigin: `${ax}px ${ay}px` }}>
        {tiles.map((t, i) => {
          const c = i % cols;
          const r = Math.floor(i / cols);
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: g + c * (tw + g),
                top: g + r * (th + g),
                width: tw,
                height: th,
                borderRadius: 22 * u,
                overflow: "hidden",
                outline: i === 2 ? `${3 * u}px solid rgba(231,106,93,.85)` : undefined,
              }}
            >
              <Img
                src={t.src}
                style={{
                  width: "100%",
                  // The portrait: face and shoulders only, no laptop.
                  height: i === 2 ? "165%" : "100%",
                  objectFit: "cover",
                  objectPosition: t.pos,
                  transformOrigin: i === 2 ? "50% 20%" : undefined,
                  scale: 1.06 + 0.06 * Math.sin((f + i * 23) / 50),
                }}
              />
              {t.label && (
                <div style={{ position: "absolute", left: 22 * u, bottom: 20 * u, ...caps(u, 22), letterSpacing: "0.2em", opacity: interpolate(f, [100 + i * 6, 130 + i * 6], [0, 1], clamp) * interpolate(f, [120, 160], [1, 0], clamp) }}>
                  {t.label}
                </div>
              )}
            </div>
          );
        })}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "#05070f", opacity: dim }} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", textAlign: "center" }}>
        <Fade at={140} style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 132 * u, lineHeight: 1.05, letterSpacing: "-0.035em", color: C.white, textShadow: "0 6px 40px rgba(0,0,0,.7)", padding: `${30 * u}px ${50 * u}px`, background: "rgba(5,7,15,.55)", borderRadius: 30 * u }}>
          Votre anglais.
          <br />
          Votre rythme.
          <br />
          <span style={{ color: C.redBright }}>Vos objectifs.</span>
        </Fade>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Cross: React.FC<{ dur: number; inF?: number; outF?: number; children: React.ReactNode }> = ({ dur, inF = 0, outF = 0, children }) => {
  const f = useCurrentFrame();
  const o = Math.min(inF ? interpolate(f, [0, inF], [0, 1], clamp) : 1, outF ? interpolate(f, [dur - outF, dur], [1, 0], clamp) : 1);
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};

export const FilmReel: React.FC = () => (
  <AbsoluteFill style={{ background: "#05070f" }}>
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
    <Sequence from={S.mosaic[0]} durationInFrames={S.mosaic[1]}>
      <Cross dur={S.mosaic[1]} inF={24}>
        <SceneMosaic />
      </Cross>
    </Sequence>
    <Sequence from={S.mark[0]} durationInFrames={S.mark[1]}>
      <Cross dur={S.mark[1]} inF={30}>
        <Mark />
      </Cross>
    </Sequence>
    {/* Dès janvier 2027, pinned at the top through the photo scenes. */}
    <Sequence from={OPEN_AT + 84} durationInFrames={S.antony[0] - OPEN_AT - 84}>
      <TopTag />
    </Sequence>
    <Sequence from={S.mosaic[0]} durationInFrames={S.mosaic[1]}>
      <TopTag />
    </Sequence>
    <Grain opacity={0.06} vignette={0.45} />
  </AbsoluteFill>
);

const TopTag: React.FC = () => {
  const u = useUnit();
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 84 * u, display: "flex", justifyContent: "center" }}>
      <Stamp at={0} size={50 * u} tilt={-2} />
    </div>
  );
};
