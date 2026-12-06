import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { BODY, C, EASE_OUT, HEAD, clamp, useUnit } from "../brand";
import { Grain } from "./Grain";
import vieuxPort from "../../assets/lieux/saint-raphael-vieux-port.jpg";
import quai from "../../assets/lieux/port-frejus-quai.jpg";
import bassin from "../../assets/lieux/port-frejus-bassin.jpg";
import canal from "../../assets/lieux/port-frejus-canal.jpg";

/**
 * "Saint-Raphaël & Fréjus" — the places, after the intro. Four photos shot on
 * location, each a slow camera move across the landscape frame inside the
 * 9:16 window, joined by a red-line wipe; then the 2027 end card.
 *
 * Pan values are object-position x (%) at the start and end of each shot;
 * at full-height "cover", a 16:9 photo shows ~32% of its width, so pan ranges
 * are chosen to keep the subject in frame (and the hand at the bottom right of
 * the bassin photo out of it).
 */
const SHOTS = [
  { src: vieuxPort, pan: [2, 66], zoom: [1.08, 1.0], city: "Saint-Raphaël", place: "Le Vieux-Port" },
  { src: bassin, pan: [52, 22], zoom: [1.0, 1.06], city: "Fréjus", place: "Port-Fréjus" },
  { src: quai, pan: [30, 58], zoom: [1.06, 1.0] },
  { src: canal, pan: [50, 50], zoom: [1.0, 1.14] },
] as const;

const SHOT = 84; // frames each shot holds before the next wipes in
const WIPE = 20;
const CARD = SHOT * (SHOTS.length - 1) + 54; // end card begins over the last shot
export const LIEUX_FRAMES = CARD + 126; // ~14 s

const easeInOut = Easing.bezier(0.65, 0, 0.35, 1);

const Shot: React.FC<{ i: number }> = ({ i }) => {
  const frame = useCurrentFrame();
  const u = useUnit();
  const s = SHOTS[i];
  const start = i * SHOT;
  const end = i === SHOTS.length - 1 ? LIEUX_FRAMES : start + SHOT + WIPE;
  if (frame < start || frame > end) return null;
  const t = interpolate(frame, [start, end], [0, 1], clamp);
  // Wipe in from the right behind a red line (the first shot fades up).
  const reveal = i === 0 ? 1 : interpolate(frame, [start, start + WIPE], [0, 1], { ...clamp, easing: easeInOut });
  const edge = (1 - reveal) * 100;
  return (
    <AbsoluteFill style={{ clipPath: `inset(0 0 0 ${edge}%)`, opacity: i === 0 ? interpolate(frame, [0, 18], [0, 1], clamp) : 1 }}>
      <Img
        src={s.src}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: `${interpolate(t, [0, 1], s.pan as unknown as number[])}% 50%`,
          scale: interpolate(t, [0, 1], s.zoom as unknown as number[]) * (1 + (1 - reveal) * 0.06),
          filter: "contrast(1.06) saturate(1.08) brightness(.97)",
        }}
      />
      {reveal < 1 && (
        <div
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: `calc(${edge}% - ${5 * u}px)`,
            width: 10 * u,
            background: C.red,
            boxShadow: `0 0 ${40 * u}px rgba(231,106,93,.8)`,
          }}
        />
      )}
    </AbsoluteFill>
  );
};

/** City name and place, rising out of a mask over a soft gradient. */
const Caption: React.FC<{ i: number }> = ({ i }) => {
  const frame = useCurrentFrame();
  const u = useUnit();
  const s = SHOTS[i];
  if (!("city" in s)) return null;
  const a = i * SHOT + (i === 0 ? 14 : WIPE - 2);
  const out = (i + 1) * SHOT;
  const vis = interpolate(frame, [out - 2, out + 10], [1, 0], clamp);
  if (frame < a - 1 || vis <= 0) return null;
  const rise = (d: number) => interpolate(frame, [a + d, a + d + 26], [105, 0], { ...clamp, easing: EASE_OUT });
  return (
    <div style={{ position: "absolute", left: 72 * u, right: 72 * u, bottom: 230 * u, opacity: vis }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16 * u, overflow: "hidden" }}>
        <div
          style={{
            height: 6 * u,
            borderRadius: 99,
            background: C.redBright,
            width: interpolate(frame, [a, a + 22], [0, 56], { ...clamp, easing: EASE_OUT }) * u,
          }}
        />
        <div
          style={{
            fontFamily: BODY,
            fontWeight: 600,
            fontSize: 30 * u,
            letterSpacing: "0.22em",
            textTransform: "uppercase",
            color: "rgba(255,255,255,.92)",
            translate: `0px ${rise(6)}%`,
          }}
        >
          {s.place}
        </div>
      </div>
      <div style={{ overflow: "hidden", paddingBottom: "0.06em" }}>
        <div
          style={{
            fontFamily: HEAD,
            fontWeight: 800,
            fontSize: 132 * u,
            lineHeight: 1.05,
            letterSpacing: "-0.035em",
            color: C.white,
            textShadow: "0 4px 30px rgba(0,0,0,.45)",
            translate: `0px ${rise(0)}%`,
          }}
        >
          {s.city}
        </div>
      </div>
    </div>
  );
};

/** One digit of the year, rolling from `from` to `to` like an odometer. */
export const RollingDigit: React.FC<{ from: number; to: number; start: number; size: number }> = ({ from, to, start, size }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [start, start + 30], [0, 1], { ...clamp, easing: EASE_OUT });
  const digits = [from, to];
  return (
    <span style={{ display: "inline-block", height: size * 1.0, overflow: "hidden", verticalAlign: "top" }}>
      <span style={{ display: "block", translate: `0px ${-p * 50}%` }}>
        {digits.map((d, k) => (
          <span key={k} style={{ display: "block", height: size * 1.0, lineHeight: `${size * 1.0}px` }}>
            {d}
          </span>
        ))}
      </span>
    </span>
  );
};

const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { height } = useVideoConfig();
  const u = useUnit();
  const f = frame - CARD;
  if (f < 0) return null;
  const dim = interpolate(f, [0, 26], [0, 1], { ...clamp, easing: EASE_OUT });
  const rise = (d: number) => interpolate(f, [d, d + 30], [105, 0], { ...clamp, easing: EASE_OUT });
  const fade = (d: number) => interpolate(f, [d, d + 14], [0, 1], clamp);
  const year = 230 * u;
  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          background: "linear-gradient(180deg, rgba(5,7,15,.55) 0%, rgba(10,13,32,.80) 45%, rgba(5,7,15,.92) 100%)",
          backdropFilter: `blur(${dim * 10}px)`,
          opacity: dim,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: height * 0.3,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          color: C.white,
        }}
      >
        <div style={{ overflow: "hidden" }}>
          <div
            style={{
              fontFamily: BODY,
              fontWeight: 600,
              fontSize: 32 * u,
              letterSpacing: "0.24em",
              textTransform: "uppercase",
              color: C.redBright,
              translate: `0px ${rise(10)}%`,
            }}
          >
            Formations d’Anglais
          </div>
        </div>
        {["Saint-Raphaël", "& Fréjus"].map((line, k) => (
          <div key={line} style={{ overflow: "hidden", paddingBottom: "0.06em", marginTop: (k === 0 ? 26 : 0) * u }}>
            <div
              style={{
                fontFamily: HEAD,
                fontWeight: 800,
                fontSize: 122 * u,
                lineHeight: 1.05,
                letterSpacing: "-0.035em",
                translate: `0px ${rise(18 + k * 8)}%`,
                filter: `blur(${interpolate(f, [18 + k * 8, 40 + k * 8], [6, 0], clamp) * u}px)`,
              }}
            >
              {line}
            </div>
          </div>
        ))}
        {/* The year: 2026 rolls over to 2027. */}
        <div
          style={{
            marginTop: 36 * u,
            fontFamily: HEAD,
            fontWeight: 800,
            fontSize: year,
            lineHeight: 1,
            letterSpacing: "-0.04em",
            color: C.redBright,
            textShadow: `0 0 ${60 * u}px rgba(231,106,93,.45)`,
            opacity: fade(40),
            scale: interpolate(f, [40, 70], [0.92, 1], { ...clamp, easing: EASE_OUT }),
            display: "flex",
          }}
        >
          <span>202</span>
          <RollingDigit from={6} to={7} start={58} size={year} />
        </div>
        <div
          style={{
            marginTop: 40 * u,
            height: 6 * u,
            borderRadius: 99,
            background: C.red,
            width: interpolate(f, [70, 100], [0, 300], { ...clamp, easing: EASE_OUT }) * u,
          }}
        />
        <div
          style={{
            marginTop: 30 * u,
            fontFamily: BODY,
            fontWeight: 600,
            fontSize: 46 * u,
            letterSpacing: "0.01em",
            opacity: fade(78),
            translate: `0px ${interpolate(f, [78, 100], [16, 0], { ...clamp, easing: EASE_OUT }) * u}px`,
          }}
        >
          antonyaddy<span style={{ color: C.redBright }}>.com</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Lieux: React.FC = () => (
  <AbsoluteFill style={{ background: "#05070f", overflow: "hidden" }}>
    {SHOTS.map((_, i) => (
      <Shot key={i} i={i} />
    ))}
    {/* Bottom grade so captions read on any photo. */}
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,7,15,.35) 0%, rgba(5,7,15,0) 22%, rgba(5,7,15,0) 55%, rgba(5,7,15,.75) 100%)" }} />
    {SHOTS.map((_, i) => (
      <Caption key={i} i={i} />
    ))}
    <EndCard />
    <Grain opacity={0.06} vignette={0.45} />
  </AbsoluteFill>
);
