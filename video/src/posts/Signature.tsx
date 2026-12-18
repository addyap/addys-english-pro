import React from "react";
import { Img, staticFile } from "remotion";
import { BODY, C, HEAD, useUnit } from "../brand";

/**
 * Who signs the post. Instagram and Facebook are the Fluentory accounts
 * (@fluentoryenglish), LinkedIn is Antony's own profile: the footer says which.
 */
export type SignatureKind = "formations" | "fluentory";

export const Signature: React.FC<{
  kind: SignatureKind;
  dark?: boolean;
  url?: string;
}> = ({ kind, dark = false, url }) => {
  const u = useUnit();
  const ink = dark ? C.white : C.ink;
  const muted = dark ? "rgba(255,255,255,.72)" : C.muted;
  const isFluentory = kind === "fluentory";
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 22 * u }}>
      <Img
        src={staticFile(
          isFluentory
            ? "fluentory/fluentory-mark-160.webp"
            : "brand/antony-addy-formations-roundel-160.webp",
        )}
        style={{
          width: 84 * u,
          height: 84 * u,
          borderRadius: "50%",
          flex: "none",
        }}
      />
      <div style={{ display: "flex", flexDirection: "column", gap: 4 * u }}>
        <span
          style={{
            fontFamily: HEAD,
            fontWeight: 700,
            fontSize: 32 * u,
            color: ink,
            lineHeight: 1.1,
          }}
        >
          {isFluentory
            ? "Fluentory · avec Antony Addy"
            : "Antony Addy – Formations d’Anglais"}
        </span>
        <span
          style={{
            fontFamily: BODY,
            fontWeight: 500,
            fontSize: 25 * u,
            color: muted,
          }}
        >
          {url ??
            (isFluentory
              ? "@fluentoryenglish · antonyaddy.com"
              : "antonyaddy.com")}
        </span>
      </div>
    </div>
  );
};

/** The red line with station dots, the site's motif, across the bottom of a post. */
export const Line: React.FC<{
  width: number;
  stops?: number;
  ground?: string;
}> = ({ width, stops = 5, ground = C.paper }) => {
  const u = useUnit();
  const dot = 30 * u;
  // The terminus's outer ring reaches past its box: keep it inside `width`.
  const ring = dot * 1.3 * 0.28;
  return (
    <div style={{ position: "relative", width, height: dot * 1.8 }}>
      <div
        style={{
          position: "absolute",
          left: ring + dot / 2,
          right: ring + dot * 0.65,
          top: "50%",
          height: 8 * u,
          marginTop: -4 * u,
          background: C.red,
          borderRadius: 4 * u,
        }}
      />
      {Array.from({ length: stops }, (_, i) => {
        const last = i === stops - 1;
        const size = last ? dot * 1.3 : dot;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: ring + (width - 2 * ring - size) * (i / (stops - 1)),
              top: "50%",
              marginTop: -size / 2,
              width: size,
              height: size,
              borderRadius: "50%",
              boxSizing: "border-box",
              border: `${size * 0.22}px solid ${C.red}`,
              background: last ? C.red : ground,
              boxShadow: last
                ? `0 0 0 ${size * 0.16}px ${ground}, 0 0 0 ${size * 0.28}px ${C.red}`
                : undefined,
            }}
          />
        );
      })}
    </div>
  );
};

/**
 * The red button: what to do, and the web address to type in, since a link in
 * an image can't be tapped. `big` for stories.
 */
export const CtaPill: React.FC<{
  text: string;
  link?: string;
  big?: boolean;
}> = ({ text, link, big = false }) => {
  const u = useUnit();
  return (
    <div
      style={{
        flex: "none",
        alignSelf: "flex-start",
        display: "flex",
        flexDirection: "column",
        gap: 4 * u,
        background: C.red,
        color: C.white,
        padding: `${(big ? 24 : 16) * u}px ${(big ? 40 : 32) * u}px ${(big ? 26 : 18) * u}px`,
        borderRadius: (big ? 34 : 26) * u,
      }}
    >
      <span
        style={{
          fontFamily: HEAD,
          fontWeight: 700,
          fontSize: (big ? 44 : 34) * u,
          lineHeight: 1.15,
        }}
      >
        {text}
      </span>
      {link && (
        <span
          style={{
            fontFamily: BODY,
            fontWeight: 600,
            fontSize: (big ? 32 : 25) * u,
            lineHeight: 1.2,
          }}
        >
          → {link}
        </span>
      )}
    </div>
  );
};
