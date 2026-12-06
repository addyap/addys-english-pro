import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";

export type FlagKind = "union" | "england";

/** Flag artwork. Union Jack: official 1:2 construction with counterchanged red saltire. */
const FlagArt: React.FC<{ kind: FlagKind; width: number; height: number }> = ({ kind, width, height }) =>
  kind === "union" ? (
    <svg viewBox="0 0 60 30" width={width} height={height} preserveAspectRatio="none" style={{ display: "block" }}>
      <clipPath id="uj-s">
        <path d="M0,0 v30 h60 v-30 z" />
      </clipPath>
      <clipPath id="uj-t">
        <path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z" />
      </clipPath>
      <g clipPath="url(#uj-s)">
        <path d="M0,0 v30 h60 v-30 z" fill="#012169" />
        <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" strokeWidth="6" />
        <path d="M0,0 L60,30 M60,0 L0,30" clipPath="url(#uj-t)" stroke="#C8102E" strokeWidth="4" />
        <path d="M30,0 v30 M0,15 h60" stroke="#fff" strokeWidth="10" />
        <path d="M30,0 v30 M0,15 h60" stroke="#C8102E" strokeWidth="6" />
      </g>
    </svg>
  ) : (
    <svg viewBox="0 0 50 30" width={width} height={height} preserveAspectRatio="none" style={{ display: "block" }}>
      <rect width="50" height="30" fill="#ffffff" />
      <rect x="22" width="6" height="30" fill="#CE1124" />
      <rect y="12" width="50" height="6" fill="#CE1124" />
    </svg>
  );

/**
 * A waving flag: the artwork cut into vertical strips, each displaced by a
 * travelling wave that is pinned at the hoist (left), with light and shadow
 * following the folds. Deterministic per frame, so it renders identically.
 */
export const WavingFlag: React.FC<{
  kind: FlagKind;
  width: number;
  height: number;
  /** Wave height as a fraction of the flag height. */
  amplitude?: number;
  /** Waves across the flag. */
  waves?: number;
  /** Cycles per second. */
  speed?: number;
  strips?: number;
  shading?: number;
}> = ({ kind, width, height, amplitude = 0.055, waves = 1.5, speed = 0.5, strips = 180, shading = 1 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const sw = width / strips;
  const A = amplitude * height;

  return (
    <div style={{ position: "relative", width, height }}>
      {Array.from({ length: strips }, (_, i) => {
        const f = (i + 0.5) / strips;
        // Two travelling waves (a main ripple and a slower swell) read as cloth
        // rather than a sine; the hoist barely moves.
        const p1 = 2 * Math.PI * (waves * f - speed * t);
        const p2 = 2 * Math.PI * (0.55 * waves * f - 0.37 * speed * t) + 1.3;
        const pin = Math.min(1, 0.1 + f * 1.3);
        const dy = A * (Math.sin(p1) + 0.45 * Math.sin(p2)) * pin;
        const slope = ((Math.cos(p1) + 0.45 * 0.55 * Math.cos(p2)) / 1.25) * pin; // fold facing the light or away
        const light = Math.max(0, slope) ** 1.5 * 0.2 * shading;
        const shadow = Math.max(0, -slope) ** 1.2 * 0.34 * shading;
        // Strips foreshorten slightly where the cloth turns away.
        const sx = 1 - 0.03 * Math.abs(slope);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: i * sw,
              top: 0,
              width: sw + 0.6, // overlap hides seams
              height,
              overflow: "hidden",
              translate: `0px ${dy}px`,
              scale: `${sx} 1`,
            }}
          >
            <div style={{ position: "absolute", left: -i * sw, top: 0 }}>
              <FlagArt kind={kind} width={width} height={height} />
            </div>
            <div style={{ position: "absolute", inset: 0, background: `rgba(255,255,255,${light})` }} />
            <div style={{ position: "absolute", inset: 0, background: `rgba(10,12,30,${shadow})` }} />
          </div>
        );
      })}
    </div>
  );
};
