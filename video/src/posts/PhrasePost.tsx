import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { z } from "zod";
import { BODY, C, Eyebrow, HEAD, useUnit } from "../brand";
import { Line, Signature } from "./Signature";

/*
 * "Erreur fréquente": the mistake French speakers make, and the fix.
 * 1080×1350 (4:5). The weekly useful post, mostly for the Fluentory accounts.
 */
export const phraseSchema = z.object({
  eyebrow: z.string(),
  /** What French speakers often say. Shown struck through. */
  wrong: z.string(),
  /** What to say instead. */
  right: z.string(),
  /** One or two sentences: why, or when to use it. */
  note: z.string(),
  signature: z.enum(["formations", "fluentory"]),
});
export type PhraseProps = z.infer<typeof phraseSchema>;

export const PHRASE_EXAMPLE: PhraseProps = {
  eyebrow: "Erreur fréquente",
  wrong: "I am agree.",
  right: "I agree.",
  note: "« Agree » est un verbe : pas besoin de « to be ». Pour nuancer : « I partly agree » ou « I see your point, but… ».",
  signature: "fluentory",
};

const Row: React.FC<{
  label: string;
  tone: "wrong" | "right";
  children: React.ReactNode;
}> = ({ label, tone, children }) => {
  const u = useUnit();
  const wrong = tone === "wrong";
  return (
    <div>
      <div
        style={{
          fontFamily: BODY,
          fontWeight: 600,
          fontSize: 30 * u,
          color: wrong ? C.red : C.muted,
          letterSpacing: "0.04em",
        }}
      >
        {wrong ? "✕ " : "✓ "}
        {label}
      </div>
      <div
        style={{
          marginTop: 12 * u,
          fontFamily: HEAD,
          fontWeight: 800,
          fontSize: (wrong ? 84 : 104) * u,
          lineHeight: 1.05,
          letterSpacing: "-0.02em",
          color: wrong ? "rgba(17,22,49,.45)" : C.ink,
          textDecoration: wrong
            ? `line-through ${C.red} ${7 * u}px`
            : undefined,
        }}
      >
        {children}
      </div>
    </div>
  );
};

export const PhrasePost: React.FC<PhraseProps> = ({
  eyebrow,
  wrong,
  right,
  note,
  signature,
}) => {
  const u = useUnit();
  const { width } = useVideoConfig();
  const pad = 90 * u;
  return (
    <AbsoluteFill
      style={{
        background: C.paper,
        padding: pad,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Eyebrow size={28}>{eyebrow}</Eyebrow>
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          paddingBottom: 40 * u,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 56 * u }}>
          <Row label="On entend souvent" tone="wrong">
            {wrong}
          </Row>
          <Row label="On dit plutôt" tone="right">
            {right}
          </Row>
        </div>
        <p
          style={{
            margin: `${64 * u}px 0 0`,
            paddingLeft: 28 * u,
            borderLeft: `${6 * u}px solid ${C.red}`,
            fontFamily: BODY,
            fontSize: 36 * u,
            lineHeight: 1.45,
            color: C.inkSoft,
          }}
        >
          {note}
        </p>
      </div>
      <Line width={width - pad * 2} />
      <div style={{ marginTop: 32 * u }}>
        <Signature kind={signature} />
      </div>
    </AbsoluteFill>
  );
};
