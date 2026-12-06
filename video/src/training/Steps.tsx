import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { BODY, C, EASE_OUT, HEAD, Paper, Station, clamp, useUnit } from "../brand";
import data from "../data.json";

export const STEP_FRAMES = 120; // 4 s per step at 30 fps

/**
 * The five stations. The rail spans the frame; a rider travels from stop to
 * stop and the current step's text takes the stage above it.
 */
export const Steps: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const u = useUnit();
  const portrait = height > width;
  const steps = data.steps;
  const n = steps.length;

  const pad = (portrait ? 90 : 140) * u;
  const railY = portrait ? height * 0.72 : height * 0.74;
  const railW = width - pad * 2;
  const stopX = (i: number) => pad + (railW * i) / (n - 1);

  // Where the rider is: travels during the first 30 frames of each step.
  const positions = steps.flatMap((_, i) => [i * STEP_FRAMES, i * STEP_FRAMES + 30]);
  const values = steps.flatMap((_, i) => [Math.max(0, i - 1), i]);
  const at = interpolate(frame, positions, values, { ...clamp, easing: EASE_OUT });
  const riderX = pad + (railW * at) / (n - 1);

  return (
    <Paper>
      {/* Step text: each one rises in, holds, and gives way to the next. */}
      {steps.map((s, i) => {
        const start = i * STEP_FRAMES;
        const local = frame - start;
        if (local < -10 || local > STEP_FRAMES + 10) return null;
        const last = i === n - 1;
        const opacity = interpolate(local, [10, 26, STEP_FRAMES - 12, STEP_FRAMES], [0, 1, 1, last ? 1 : 0], clamp);
        return (
          <div
            key={s.title}
            style={{
              position: "absolute",
              left: pad,
              right: pad,
              top: portrait ? height * 0.24 : height * 0.17,
              opacity,
              translate: interpolate(local, [10, 34], ["0px 36px", "0px 0px"], { ...clamp, easing: EASE_OUT }),
            }}
          >
            <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 64 * u, color: C.red, letterSpacing: "-0.02em" }}>
              {String(i + 1).padStart(2, "0")}
              <span style={{ color: C.muted, fontWeight: 600, fontSize: 34 * u, marginLeft: 16 * u }}>/ {String(n).padStart(2, "0")}</span>
            </div>
            <div
              style={{
                marginTop: 18 * u,
                fontFamily: HEAD,
                fontWeight: 800,
                fontSize: (portrait ? 104 : 100) * u,
                lineHeight: 1.02,
                letterSpacing: "-0.035em",
                color: C.ink,
              }}
            >
              {s.title}
            </div>
            <div
              style={{
                marginTop: 30 * u,
                maxWidth: portrait ? undefined : 1250 * u,
                fontFamily: BODY,
                fontSize: (portrait ? 46 : 42) * u,
                lineHeight: 1.45,
                color: C.muted,
              }}
            >
              {s.body}
            </div>
          </div>
        );
      })}

      {/* Rail: full width (drawn in the intro), with the travelled part solid. */}
      <div style={{ position: "absolute", left: pad, top: railY, width: railW, height: 10 * u, borderRadius: 99, background: C.red, opacity: 0.22 }} />
      <div style={{ position: "absolute", left: pad, top: railY, width: riderX - pad, height: 10 * u, borderRadius: 99, background: C.red }} />

      {steps.map((s, i) => {
        const reached = at >= i - 0.02;
        const pop = interpolate(frame - i * STEP_FRAMES, [18, 30, 40], [1, 1.35, 1.15], { ...clamp, easing: EASE_OUT });
        return (
          <React.Fragment key={s.title}>
            <Station
              x={stopX(i)}
              y={railY + 5 * u}
              size={(i === n - 1 ? 50 : 44) * u}
              filled={i === n - 1 && reached}
              scale={reached && Math.round(at) === i ? pop : 1}
            />
            {!portrait && (
              <div
                style={{
                  position: "absolute",
                  // End labels align to their stop so they stay inside the frame.
                  left: i === 0 ? stopX(i) - 22 * u : i === n - 1 ? stopX(i) - 298 * u : stopX(i) - 160 * u,
                  width: 320 * u,
                  top: railY + 50 * u,
                  textAlign: i === 0 ? "left" : i === n - 1 ? "right" : "center",
                  fontFamily: BODY,
                  fontWeight: 600,
                  fontSize: 26 * u,
                  color: reached ? C.ink : C.muted,
                  opacity: reached ? 1 : 0.55,
                }}
              >
                {s.title}
              </div>
            )}
          </React.Fragment>
        );
      })}
    </Paper>
  );
};
