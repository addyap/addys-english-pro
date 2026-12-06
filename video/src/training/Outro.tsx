import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { BODY, C, EASE_OUT, Eyebrow, HEAD, Roundel, clamp, useUnit } from "../brand";

/** Terminus: the same closing as the site's CTA band. */
export const Outro: React.FC<{ url?: string; line?: string }> = ({
  url = "antonyaddy.com",
  line = "Premier échange gratuit · Réponse sous 24 h ouvrées",
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const u = useUnit();
  const portrait = height > width;
  const pad = (portrait ? 90 : 140) * u;

  const rise = (from: number) => ({
    opacity: interpolate(frame, [from, from + 16], [0, 1], clamp),
    translate: interpolate(frame, [from, from + 24], ["0px 30px", "0px 0px"], { ...clamp, easing: EASE_OUT }),
  });

  return (
    <AbsoluteFill style={{ background: C.ink, color: C.white, fontFamily: BODY }}>
      <div style={{ position: "absolute", left: 0, top: 0, height: 10 * u, background: C.red, width: interpolate(frame, [0, 24], [0, width], { ...clamp, easing: EASE_OUT }) }} />
      <div
        style={{
          position: "absolute",
          left: pad,
          right: pad,
          top: 0,
          bottom: 0,
          display: "flex",
          flexDirection: portrait ? "column" : "row",
          alignItems: portrait ? "flex-start" : "center",
          justifyContent: portrait ? "center" : "space-between",
          gap: 60 * u,
        }}
      >
        <div>
          <div style={rise(6)}>
            <Eyebrow color={C.redBright} size={portrait ? 30 : 26}>{portrait ? line.split(" · ")[0] : line}</Eyebrow>
          </div>
          <div style={{ ...rise(12), marginTop: 30 * u, fontFamily: HEAD, fontWeight: 800, fontSize: (portrait ? 120 : 112) * u, lineHeight: 1, letterSpacing: "-0.04em" }}>
            Mind the <span style={{ color: C.redBright }}>gap.</span>
          </div>
          <div style={{ ...rise(20), marginTop: 14 * u, fontFamily: HEAD, fontWeight: 700, fontSize: (portrait ? 72 : 64) * u, lineHeight: 1.08, letterSpacing: "-0.03em" }}>
            Parlons de votre anglais.
          </div>
          <div style={{ ...rise(30), marginTop: 46 * u, fontFamily: BODY, fontWeight: 600, fontSize: 40 * u, color: "rgba(255,255,255,.78)" }}>
            {url}
          </div>
        </div>
        <div
          style={{
            opacity: interpolate(frame, [10, 30], [0, 1], clamp),
            scale: interpolate(frame, [10, 40], [0.85, 1], { ...clamp, easing: EASE_OUT }),
            alignSelf: portrait ? "center" : undefined,
          }}
        >
          <Roundel width={(portrait ? 420 : 380) * u} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
