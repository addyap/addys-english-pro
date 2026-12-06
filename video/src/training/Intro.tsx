import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { C, EASE_OUT, Eyebrow, HEAD, Paper, clamp, useUnit } from "../brand";

/** Opening card: the promise, then the line starts to draw. */
export const Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const u = useUnit();
  const portrait = height > width;
  const pad = (portrait ? 90 : 140) * u;

  return (
    <Paper>
      <div
        style={{
          position: "absolute",
          left: pad,
          right: pad,
          top: portrait ? height * 0.3 : height * 0.26,
        }}
      >
        <div
          style={{
            opacity: interpolate(frame, [0, 18], [0, 1], clamp),
            translate: interpolate(frame, [0, 18], ["0px 20px", "0px 0px"], { ...clamp, easing: EASE_OUT }),
          }}
        >
          <Eyebrow size={portrait ? 30 : 26}>Comment se déroule une formation</Eyebrow>
        </div>
        <div
          style={{
            marginTop: 34 * u,
            fontFamily: HEAD,
            fontWeight: 800,
            fontSize: (portrait ? 118 : 112) * u,
            lineHeight: 1.0,
            letterSpacing: "-0.04em",
            color: C.ink,
            maxWidth: portrait ? undefined : 1300 * u,
            opacity: interpolate(frame, [8, 30], [0, 1], clamp),
            translate: interpolate(frame, [8, 34], ["0px 40px", "0px 0px"], { ...clamp, easing: EASE_OUT }),
          }}
        >
          Du premier appel au bilan, <span style={{ color: C.red }}>cinq arrêts.</span>
        </div>
      </div>

      {/* The rail starts drawing; the steps scene continues it. */}
      <div
        style={{
          position: "absolute",
          left: pad,
          top: portrait ? height * 0.72 : height * 0.74,
          height: 10 * u,
          borderRadius: 99,
          background: C.red,
          width: interpolate(frame, [40, 90], [0, width - pad * 2], { ...clamp, easing: EASE_OUT }),
        }}
      />
    </Paper>
  );
};
