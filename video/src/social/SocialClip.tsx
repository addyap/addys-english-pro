import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { BODY, C, EASE_OUT, Eyebrow, HEAD, Paper, Roundel, Station, Wordmark, clamp, useUnit } from "../brand";

export const socialClipSchema = z.object({
  kicker: z.string(),
  title: z.string(),
  cta: z.string(),
  url: z.string(),
});
export type SocialClipProps = z.infer<typeof socialClipSchema>;

export const SOCIAL_FRAMES = 270; // 9 s at 30 fps

/**
 * A 9:16 clip for one blog post or city page: the label, the title word by
 * word, Antony's photo, the line drawing in, and the address to visit.
 */
export const SocialClip: React.FC<SocialClipProps> = ({ kicker, title, cta, url }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const u = useUnit();
  const pad = 90 * u;
  const words = title.split(" ");
  const long = title.length > 48;

  const railY = height * 0.885;
  const railW = width - pad * 2;
  const draw = interpolate(frame, [70, 170], [0, 1], { ...clamp, easing: EASE_OUT });

  // Closing panel rises from the bottom.
  const panel = interpolate(frame, [192, 222], [0, 1], { ...clamp, easing: EASE_OUT });

  return (
    <Paper>
      <div style={{ position: "absolute", left: pad, right: pad, top: 120 * u, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ opacity: interpolate(frame, [0, 14], [0, 1], clamp) }}>
          <Wordmark />
        </div>
      </div>

      <div style={{ position: "absolute", left: pad, right: pad, top: height * 0.17 }}>
        <div
          style={{
            opacity: interpolate(frame, [6, 22], [0, 1], clamp),
            translate: interpolate(frame, [6, 26], ["0px 24px", "0px 0px"], { ...clamp, easing: EASE_OUT }),
          }}
        >
          <Eyebrow size={32}>{kicker}</Eyebrow>
        </div>
        <div
          style={{
            marginTop: 36 * u,
            fontFamily: HEAD,
            fontWeight: 800,
            fontSize: (long ? 96 : 112) * u,
            lineHeight: 1.02,
            letterSpacing: "-0.04em",
            color: C.ink,
          }}
        >
          {words.map((w, i) => {
            const start = 16 + i * 4;
            return (
              <span
                key={i}
                style={{
                  display: "inline-block",
                  marginRight: "0.24em",
                  opacity: interpolate(frame, [start, start + 10], [0, 1], clamp),
                  translate: interpolate(frame, [start, start + 18], ["0px 0.5em", "0px 0em"], { ...clamp, easing: EASE_OUT }),
                }}
              >
                {w}
              </span>
            );
          })}
        </div>
      </div>

      {/* Antony, with the roundel stamped on the corner. */}
      <div
        style={{
          position: "absolute",
          left: pad,
          width: 560 * u,
          top: height * 0.5,
          opacity: interpolate(frame, [54, 74], [0, 1], clamp),
          translate: interpolate(frame, [54, 84], ["0px 60px", "0px 0px"], { ...clamp, easing: EASE_OUT }),
        }}
      >
        <div style={{ width: 560 * u, height: 600 * u, borderRadius: 44 * u, overflow: "hidden", boxShadow: "0 30px 70px rgba(17,22,49,.22)" }}>
          <Img src={staticFile("photos/antony-addy-desk-800.webp")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 30%" }} />
        </div>
        <div
          style={{
            position: "absolute",
            left: -34 * u,
            top: -46 * u,
            scale: interpolate(frame, [76, 96], [0, 1], { ...clamp, easing: EASE_OUT }),
            rotate: interpolate(frame, [76, 100], ["-14deg", "0deg"], { ...clamp, easing: EASE_OUT }),
          }}
        >
          <Roundel width={170 * u} style={{ filter: "drop-shadow(0 10px 18px rgba(17,22,49,.3))" }} />
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: pad + 600 * u,
          right: pad,
          top: height * 0.5 + 40 * u,
          fontFamily: BODY,
          fontSize: 36 * u,
          lineHeight: 1.4,
          color: C.muted,
          opacity: interpolate(frame, [90, 110], [0, 1], clamp),
        }}
      >
        <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 44 * u, color: C.ink }}>Antony Addy</div>
        Formateur britannique, certifié FPA
      </div>

      {/* The line. */}
      <div style={{ position: "absolute", left: pad, top: railY, width: railW * draw, height: 10 * u, borderRadius: 99, background: C.red }} />
      {[0, 1, 2, 3, 4].map((i) => {
        const p = interpolate(draw, [i / 4 - 0.05, i / 4], [0, 1], clamp);
        return <Station key={i} x={pad + (railW * i) / 4} y={railY + 5 * u} size={(i === 4 ? 50 : 42) * u} filled={i === 4} scale={p} />;
      })}

      {/* Closing panel. */}
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: height * 0.36,
            background: C.ink,
            translate: `0px ${(1 - panel) * height * 0.36}px`,
            padding: `${70 * u}px ${pad}px`,
            boxSizing: "border-box",
            color: C.white,
          }}
        >
          <div style={{ position: "absolute", left: 0, top: 0, right: 0, height: 10 * u, background: C.red }} />
          <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 88 * u, lineHeight: 1.04, letterSpacing: "-0.035em" }}>{cta}</div>
          <div style={{ marginTop: 40 * u, display: "flex", alignItems: "center", gap: 24 * u, fontFamily: BODY, fontWeight: 600, fontSize: 46 * u, color: "rgba(255,255,255,.85)" }}>
            <span style={{ width: 30 * u, height: 30 * u, borderRadius: "50%", border: `${6 * u}px solid ${C.redBright}` }} />
            {url}
          </div>
        </div>
      </AbsoluteFill>
    </Paper>
  );
};
