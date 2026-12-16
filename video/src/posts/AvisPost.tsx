import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { z } from "zod";
import { BODY, C, Eyebrow, HEAD, useUnit } from "../brand";
import { Line, Signature } from "./Signature";

/*
 * A LinkedIn recommendation as a post, 1080×1350 (4:5, the tallest feed
 * format on Instagram, Facebook and LinkedIn). The quote comes from
 * src/data/testimonials.ts at the repo root, word for word: it is a
 * recommendation, so no stars, no rating, no edits beyond trimming.
 *
 * LinkedIn roles are often long: `role` is the short version to show.
 */
export const avisSchema = z.object({
  quote: z.string(),
  name: z.string(),
  role: z.string(),
  signature: z.enum(["formations", "fluentory"]),
});
export type AvisProps = z.infer<typeof avisSchema>;

/** Type size from quote length, so a short quote fills the card and a long one still fits. */
const quoteSize = (chars: number) =>
  chars < 90 ? 76 : chars < 150 ? 64 : chars < 230 ? 54 : chars < 320 ? 46 : 40;

export const AvisPost: React.FC<AvisProps> = ({
  quote,
  name,
  role,
  signature,
}) => {
  const u = useUnit();
  const { width } = useVideoConfig();
  const pad = 90 * u;
  return (
    <AbsoluteFill
      style={{
        background: C.sand,
        padding: pad,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Eyebrow size={28}>Recommandation LinkedIn</Eyebrow>
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          paddingBottom: 40 * u,
        }}
      >
        <div
          style={{
            fontFamily: HEAD,
            fontWeight: 800,
            fontSize: 220 * u,
            lineHeight: 0.6,
            height: 110 * u,
            color: C.red,
          }}
        >
          “
        </div>
        <blockquote
          style={{
            margin: `${30 * u}px 0 0`,
            fontFamily: HEAD,
            fontWeight: 600,
            fontSize: quoteSize(quote.length) * u,
            lineHeight: 1.22,
            letterSpacing: "-0.01em",
            color: C.ink,
          }}
        >
          {quote}
        </blockquote>
        <div style={{ marginTop: 46 * u, fontFamily: BODY }}>
          <div style={{ fontWeight: 700, fontSize: 36 * u, color: C.ink }}>
            {name}
          </div>
          <div
            style={{
              marginTop: 6 * u,
              fontWeight: 500,
              fontSize: 28 * u,
              color: C.muted,
            }}
          >
            {role}
          </div>
        </div>
      </div>
      <Line width={width - pad * 2} ground={C.sand} />
      <div style={{ marginTop: 32 * u }}>
        <Signature kind={signature} />
      </div>
    </AbsoluteFill>
  );
};
