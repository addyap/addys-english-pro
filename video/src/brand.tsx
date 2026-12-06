import { loadFont } from "@remotion/fonts";
import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

/*
 * The site's design system, for video. Same values as src/index.css at the
 * repo root: ink, paper, sand, one red. Bricolage Grotesque for headings,
 * Inter for text. Keep the two in step.
 */
export const C = {
  ink: "#111631",
  inkSoft: "#2a3052",
  paper: "#faf8f4",
  sand: "#f1ece3",
  red: "#ba362c",
  redBright: "#e76a5d",
  muted: "#4a4f6a",
  white: "#ffffff",
};

export const HEAD = "Bricolage Grotesque";
export const BODY = "Inter";

// Fonts come from the site's public/ (remotion.config.ts sets the public dir).
export const fontsReady = Promise.all([
  loadFont({ family: HEAD, url: staticFile("fonts/bricolage-grotesque-latin-opsz-wght.woff2"), weight: "600 800" }),
  loadFont({ family: BODY, url: staticFile("fonts/inter-latin-wght.woff2"), weight: "400 700" }),
]);

/** One unit = 1px on a 1080px-short-side frame; everything scales from it. */
export const useUnit = () => {
  const { width, height } = useVideoConfig();
  return Math.min(width, height) / 1080;
};

export const EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1);
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** 0 → 1 between two frames, eased. */
export const useProgress = (from: number, to: number, easing = EASE_OUT) => {
  const frame = useCurrentFrame();
  return interpolate(frame, [from, to], [0, 1], { ...clamp, easing });
};

/** The station-dot eyebrow: a red ring and spaced capitals. */
export const Eyebrow: React.FC<{ children: React.ReactNode; color?: string; size?: number }> = ({
  children,
  color = C.red,
  size = 30,
}) => {
  const u = useUnit();
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 18 * u,
        color,
        fontFamily: BODY,
        fontWeight: 600,
        fontSize: size * u,
        letterSpacing: "0.14em",
        textTransform: "uppercase",
      }}
    >
      <span
        style={{
          width: size * 0.8 * u,
          height: size * 0.8 * u,
          borderRadius: "50%",
          border: `${size * 0.17 * u}px solid currentColor`,
          flex: "none",
        }}
      />
      {children}
    </div>
  );
};

/** A station on the line. `filled` is the terminus (interchange ring). */
export const Station: React.FC<{
  x: number;
  y: number;
  size: number;
  scale?: number;
  filled?: boolean;
  ground?: string;
}> = ({ x, y, size, scale = 1, filled = false, ground = C.paper }) => (
  <div
    style={{
      position: "absolute",
      left: x - size / 2,
      top: y - size / 2,
      width: size,
      height: size,
      borderRadius: "50%",
      boxSizing: "border-box",
      border: `${size * 0.22}px solid ${C.red}`,
      background: filled ? C.red : ground,
      boxShadow: filled ? `0 0 0 ${size * 0.18}px ${ground}, 0 0 0 ${size * 0.3}px ${C.red}` : undefined,
      scale: String(scale),
    }}
  />
);

export const Roundel: React.FC<{ width: number; style?: React.CSSProperties }> = ({ width, style }) => (
  <Img
    src={staticFile("brand/antony-addy-formations-roundel-640.webp")}
    style={{ width, height: "auto", ...style }}
  />
);

/** Wordmark row used at the top of vertical clips. */
export const Wordmark: React.FC<{ color?: string }> = ({ color = C.ink }) => {
  const u = useUnit();
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 22 * u, color, fontFamily: HEAD, fontWeight: 700, fontSize: 40 * u }}>
      Antony Addy
      <span
        style={{
          paddingLeft: 22 * u,
          borderLeft: `${3 * u}px solid ${color === C.ink ? "rgba(17,22,49,.18)" : "rgba(255,255,255,.3)"}`,
          fontFamily: BODY,
          fontWeight: 500,
          fontSize: 28 * u,
          opacity: 0.8,
        }}
      >
        Formations en anglais
      </span>
    </div>
  );
};

export const Paper: React.FC<{ children: React.ReactNode; color?: string }> = ({ children, color = C.paper }) => (
  <AbsoluteFill style={{ background: color, fontFamily: BODY, color: C.ink }}>{children}</AbsoluteFill>
);
