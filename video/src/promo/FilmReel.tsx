import React from "react";
import { AbsoluteFill, Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BODY, C, EASE_OUT, HEAD, clamp, useUnit } from "../brand";
import { Grain } from "./Grain";
import { Mark } from "./PremiumReel";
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
  stRaphael: [0, 300],
  strips: [290, 190],
  cards: [470, 190],
  dive: [650, 130],
  antony: [780, 200],
  mosaic: [970, 190],
  mark: [1150, 245],
} as const;
export const FILM_FRAMES = S.mark[0] + S.mark[1]; // 1395 = 46.5 s

const inOut = Easing.bezier(0.65, 0, 0.35, 1);
const pop = Easing.bezier(0.34, 1.4, 0.64, 1);
// The logo's own enamel colours (sampled from the 3D render).
const RING = "#da0d10";
const BAR = "#0b0f80";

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
  const o = Math.min(interpolate(f, [at, at + 22], [0, 1], clamp), out !== undefined ? interpolate(f, [out, out + 16], [1, 0], clamp) : 1);
  return <div style={{ ...style, opacity: o, translate: `0px ${interpolate(f, [at, at + 36], [20, 0], { ...clamp, easing: EASE_OUT })}px` }}>{children}</div>;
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

/**
 * The station: a roundel lands with a name on its bar, the photo seen through
 * the ring; at `open` the ring expands past the frame and the place fills it.
 */
const Station: React.FC<{ children: React.ReactNode; name: string; open?: number; cy?: number; r0?: number; drop?: number }> = ({ children, name, open, cy = 0.46, r0 = 300, drop }) => {
  const f = useCurrentFrame();
  const u = useUnit();
  const { width, height } = useVideoConfig();
  const cx = width / 2;
  const y = height * cy;
  const land = interpolate(f, [14, 40], [0, 1], { ...clamp, easing: pop });
  const grow = open === undefined ? 0 : interpolate(f, [open, open + 40], [0, 1], { ...clamp, easing: Easing.bezier(0.7, 0, 0.2, 1) });
  const r = (r0 * land + grow * 1700) * u;
  const ring = 0.2 * r0 * u * (1 - grow * 0.6);
  const inner = Math.max(0, r - ring);
  const barO = open === undefined ? 1 : interpolate(f, [open, open + 10], [1, 0], clamp);
  // Optionally the bar drops below the ring, a nameplate, uncovering the photo.
  const barY = drop === undefined ? 0 : interpolate(f, [drop, drop + 26], [0, r0 * 1.22], { ...clamp, easing: Easing.bezier(0.5, 0, 0.2, 1) }) * u;
  // The red line runs in from the left to the station before it lands.
  const line = interpolate(f, [0, 22], [0, 1], { ...clamp, easing: inOut });
  return (
    <AbsoluteFill style={{ background: "#05070f" }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: y - 5 * u,
          height: 10 * u,
          width: `${line * 100}%`,
          background: `linear-gradient(90deg, transparent, ${C.red} 20%, ${C.redBright})`,
          boxShadow: "0 0 24px rgba(231,106,93,.6)",
          opacity: 1 - grow,
        }}
      />
      <AbsoluteFill style={{ clipPath: `circle(${inner}px at ${cx}px ${y}px)` }}>{children}</AbsoluteFill>
      {/* Ring */}
      <div
        style={{
          position: "absolute",
          left: cx - r,
          top: y - r,
          width: 2 * r,
          height: 2 * r,
          borderRadius: "50%",
          border: `${ring}px solid ${RING}`,
          boxSizing: "border-box",
          boxShadow: `0 30px 80px rgba(0,0,0,.5), inset 0 0 0 ${2 * u}px rgba(255,255,255,.15)`,
          opacity: 1 - grow * 0.9,
        }}
      />
      {/* Bar with the name */}
      <div
        style={{
          position: "absolute",
          left: cx - r0 * 1.28 * u * land,
          width: r0 * 2.56 * u * land,
          top: y - r0 * 0.21 * u + barY,
          height: r0 * 0.42 * u,
          background: BAR,
          boxShadow: "0 10px 30px rgba(0,0,0,.4)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
          opacity: barO,
        }}
      >
        <div
          style={{
            fontFamily: HEAD,
            fontWeight: 800,
            fontSize: r0 * 0.25 * u,
            letterSpacing: "0.04em",
            color: C.white,
            whiteSpace: "nowrap",
            opacity: interpolate(f, [30, 42], [0, 1], clamp),
          }}
        >
          {name}
        </div>
      </div>
    </AbsoluteFill>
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
  const fly = interpolate(f, [OPEN_AT, OPEN_AT + 46], [0, 1], { ...clamp, easing: Easing.bezier(0.55, 0, 0.85, 0.35) });
  const zoom = Math.pow(20, fly);
  const holeR = (HOLE.r + 3) * k * zoom;
  // Fly into the open gap below the bar (y ≈ 760 in the render), not the
  // middle of the ring, which the bar and tower cover.
  const oy = cy + (760 - HOLE.y) * k;
  const holeY = oy + (cy - oy) * zoom;
  const seen = interpolate(f, [ROUNDEL_LANDED - 8, ROUNDEL_LANDED + 26], [0, 1], clamp);
  const full = fly >= 0.999;
  const titleOut = interpolate(f, [OPEN_AT - 6, OPEN_AT + 10], [1, 0], clamp);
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
      <div style={{ position: "absolute", left: 0, right: 0, top: 1300 * u, textAlign: "center", opacity: titleOut }}>
        <Fade at={10} style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 112 * u, lineHeight: 1.02, letterSpacing: "-0.035em", color: C.white }}>
          Formations
          <br />
          d’Anglais
        </Fade>
        <Fade at={26} style={{ ...caps(u, 30), marginTop: 34 * u }}>
          Saint-Raphaël · Fréjus · <span style={{ color: C.redBright }}>2027</span>
        </Fade>
      </div>
      {/* Through the ring: Saint-Raphaël. */}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 250 * u, textAlign: "center" }}>
        <Fade at={OPEN_AT + 40} style={caps(u)}>
          Le Vieux-Port
        </Fade>
        <Fade at={OPEN_AT + 48} style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 108 * u, letterSpacing: "-0.03em", color: C.white, marginTop: 12 * u, textShadow: "0 4px 30px rgba(0,0,0,.5)" }}>
          Saint-Raphaël
        </Fade>
      </div>
    </AbsoluteFill>
  );
};

/** The quay assembles from five vertical strips, then breaks away. */
const SceneStrips: React.FC = () => {
  const f = useCurrentFrame();
  const u = useUnit();
  const { width } = useVideoConfig();
  const dur = S.strips[1];
  const N = 5;
  const w = width / N;
  return (
    <AbsoluteFill>
      {Array.from({ length: N }).map((_, i) => {
        const a = 4 + Math.abs(i - 2) * 5;
        const inP = interpolate(f, [a, a + 30], [0, 1], { ...clamp, easing: Easing.bezier(0.2, 0.9, 0.2, 1) });
        const b = dur - 34 + i * 4;
        const outP = interpolate(f, [b, b + 22], [0, 1], { ...clamp, easing: Easing.bezier(0.7, 0, 0.9, 0.4) });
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
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,7,15,0) 55%, rgba(5,7,15,.7) 100%)", opacity: interpolate(f, [30, 50, dur - 34, dur - 20], [0, 1, 1, 0], clamp) }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 250 * u, textAlign: "center" }}>
        <Fade at={40} out={dur - 40} style={caps(u)}>
          Le port
        </Fade>
        <Fade at={48} out={dur - 40} style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 108 * u, letterSpacing: "-0.03em", color: C.white, marginTop: 12 * u, textShadow: "0 4px 30px rgba(0,0,0,.5)" }}>
          Port-Fréjus
        </Fade>
      </div>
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
  const fill = interpolate(f, [dur - 70, dur - 10], [0, 1], { ...clamp, easing: inOut });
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
                  opacity: interpolate(f, [i * 8, i * 8 + 20], [0, 1], clamp),
                }}
              >
                <Img src={src} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              </div>
            );
          })}
        </div>
      </div>
      {/* Hand-off: the bassin shot fills the frame. */}
      <AbsoluteFill style={{ opacity: interpolate(f, [dur - 24, dur - 4], [0, 1], clamp) }}>
        <Pan src={bassin} pan={[40, 40]} zoom={[1, 1]} dur={dur} />
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 230 * u, textAlign: "center" }}>
        <Fade at={20} out={dur - 50} style={caps(u, 32)}>
          Entre mer et Estérel
        </Fade>
      </div>
    </AbsoluteFill>
  );
};

/** Down the canal, under the bridge, into the dark. */
const SceneDive: React.FC = () => {
  const f = useCurrentFrame();
  const u = useUnit();
  const dur = S.dive[1];
  const z = interpolate(f, [0, 50, dur], [1.0, 1.25, 7.5], { ...clamp, easing: Easing.bezier(0.5, 0, 0.9, 0.6) });
  const bassinOut = interpolate(f, [0, 22], [1, 0], clamp);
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
          filter: `brightness(${interpolate(f, [70, dur - 6], [0.95, 0], clamp)}) contrast(1.05) blur(${interpolate(f, [60, dur], [0, 6], clamp)}px)`,
        }}
      />
      <AbsoluteFill style={{ opacity: bassinOut }}>
        <Pan src={bassin} pan={[40, 40]} zoom={[1, 1]} dur={dur} />
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 260 * u, textAlign: "center" }}>
        <Fade at={14} out={64} style={caps(u)}>
          Les canaux
        </Fade>
        <Fade at={20} out={64} style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 108 * u, letterSpacing: "-0.03em", color: C.white, marginTop: 12 * u, textShadow: "0 4px 30px rgba(0,0,0,.5)" }}>
          Fréjus
        </Fade>
      </div>
    </AbsoluteFill>
  );
};

/** Out of the dark: the next station is Antony. */
const SceneAntony: React.FC = () => {
  const f = useCurrentFrame();
  const u = useUnit();
  const dur = S.antony[1];
  return (
    <AbsoluteFill>
      <Station name="ANTONY ADDY" cy={0.38} r0={380} drop={58}>
        <Img
          src={staticFile(PORTRAIT)}
          style={{
            position: "absolute",
            // Face above the bar, the laptop below the ring.
            left: "50%",
            top: 380 * u,
            width: 1300 * u,
            height: 1300 * u,
            translate: "-50% 0%",
            objectFit: "cover",
            transformOrigin: "50% 25%",
            scale: interpolate(f, [0, dur], [1.15, 1.0], clamp),
          }}
        />
      </Station>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1360 * u, textAlign: "center" }}>
        <Fade at={70} style={{ ...caps(u), color: C.redBright }}>
          Formateur d’anglais
        </Fade>
        <Fade at={82} style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 64 * u, lineHeight: 1.15, letterSpacing: "-0.02em", color: C.white, marginTop: 24 * u }}>
          Natif britannique
          <br />
          26 ans en France
        </Fade>
        <Fade at={100} style={{ fontFamily: BODY, fontWeight: 500, fontSize: 34 * u, color: "rgba(255,255,255,.75)", marginTop: 24 * u }}>
          Certifié Formateur Professionnel d’Adultes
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
  const dur = S.mosaic[1];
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
  const zoom = interpolate(f, [0, 70], [(height / th) * 0.62, 1], { ...clamp, easing: Easing.bezier(0.6, 0, 0.2, 1) });
  const settle = interpolate(f, [0, 70], [0, 1], { ...clamp, easing: Easing.bezier(0.6, 0, 0.2, 1) });
  const ox = (width / 2 - ax) * (1 - settle);
  const oy = (height / 2 - ay) * (1 - settle);
  const dim = interpolate(f, [dur - 40, dur], [0, 0.85], clamp);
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
                <div style={{ position: "absolute", left: 22 * u, bottom: 20 * u, ...caps(u, 22), letterSpacing: "0.2em", opacity: interpolate(f, [70 + i * 5, 90 + i * 5], [0, 1], clamp) }}>
                  {t.label}
                </div>
              )}
            </div>
          );
        })}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "#05070f", opacity: dim }} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", textAlign: "center" }}>
        <Fade at={96} style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 96 * u, lineHeight: 1.05, letterSpacing: "-0.035em", color: C.white, textShadow: "0 6px 40px rgba(0,0,0,.7)", padding: `${30 * u}px ${50 * u}px`, background: "rgba(5,7,15,.55)", borderRadius: 30 * u }}>
          Chez vous,
          <br />
          dans vos locaux
          <br />
          <span style={{ color: C.redBright }}>ou à distance.</span>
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
      <Cross dur={S.cards[1]} inF={14}>
        <SceneCards />
      </Cross>
    </Sequence>
    <Sequence from={S.dive[0]} durationInFrames={S.dive[1]}>
      <SceneDive />
    </Sequence>
    <Sequence from={S.antony[0]} durationInFrames={S.antony[1]}>
      <Cross dur={S.antony[1]} outF={12}>
        <SceneAntony />
      </Cross>
    </Sequence>
    <Sequence from={S.mosaic[0]} durationInFrames={S.mosaic[1]}>
      <Cross dur={S.mosaic[1]} inF={10}>
        <SceneMosaic />
      </Cross>
    </Sequence>
    <Sequence from={S.mark[0]} durationInFrames={S.mark[1]}>
      <Cross dur={S.mark[1]} inF={20}>
        <Mark />
      </Cross>
    </Sequence>
    <Grain opacity={0.06} vignette={0.45} />
  </AbsoluteFill>
);
