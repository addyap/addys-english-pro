import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { z } from "zod";
import { BODY, C, Eyebrow, HEAD, useUnit } from "../brand";
import { Board } from "./DepartPost";
import { Line, Signature } from "./Signature";

/*
 * "Inscriptions ouvertes": the small groups before any day or time is fixed.
 * Square for the feeds, vertical for stories. Everything it says comes from the
 * small-group page (src/pages/CoursAnglaisPetitGroupe.tsx): keep the two in step.
 */
export const lancementSchema = z.object({
  label: z.string(),
  board: z.string(),
  eyebrow: z.string(),
  title: z.string(),
  points: z.array(z.string()).min(1).max(5),
  note: z.string(),
  cta: z.string(),
  signature: z.enum(["formations", "fluentory"]),
});
export type LancementProps = z.infer<typeof lancementSchema>;

export const LANCEMENT_DEFAULTS: LancementProps = {
  label: "Inscriptions ouvertes",
  board: "Direction : 2027",
  eyebrow: "Petits groupes · dès janvier 2027",
  title: "En 2027, remettez votre anglais en route.",
  points: [
    "Quatre personnes au plus",
    "10 séances d’1 h 30, une par semaine",
    "À Fréjus et à Saint-Raphaël",
    "Groupes par niveau, selon vos disponibilités",
  ],
  note: "Tarif de lancement pour les groupes de janvier et février 2027.",
  cta: "Test de niveau gratuit · lien en bio",
  signature: "fluentory",
};

export const LancementPost: React.FC<LancementProps> = (p) => {
  const u = useUnit();
  const { width, height } = useVideoConfig();
  const story = height > width * 1.2;
  const pad = (story ? 90 : 80) * u;
  // Stories: keep clear of the apps' own top bar and reply field.
  const safeTop = story ? 230 * u : pad;
  const safeBottom = story ? 260 * u : pad;
  const dot = (story ? 22 : 18) * u;

  return (
    <AbsoluteFill
      style={{
        background: C.paper,
        padding: `${safeTop}px ${pad}px ${safeBottom}px`,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Board label={p.label} text={p.board} size={(story ? 34 : 30) * u} />

      <div style={{ marginTop: (story ? 70 : 48) * u }}>
        <Eyebrow size={story ? 32 : 28}>{p.eyebrow}</Eyebrow>
        <h1
          style={{
            margin: `${(story ? 30 : 20) * u}px 0 0`,
            fontFamily: HEAD,
            fontWeight: 800,
            fontSize: (story ? 96 : 72) * u,
            textWrap: "balance",
            lineHeight: 1.04,
            letterSpacing: "-0.02em",
            color: C.ink,
          }}
        >
          {p.title}
        </h1>
      </div>

      <ul
        style={{
          margin: `${(story ? 56 : 30) * u}px 0 0`,
          padding: 0,
          listStyle: "none",
          display: "flex",
          flexDirection: "column",
          gap: (story ? 26 : 12) * u,
        }}
      >
        {p.points.map((t) => (
          <li
            key={t}
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: 24 * u,
              fontFamily: HEAD,
              fontWeight: 700,
              fontSize: (story ? 44 : 36) * u,
              lineHeight: 1.2,
              color: C.ink,
            }}
          >
            <span
              style={{
                width: dot,
                height: dot,
                flex: "none",
                // centred on the first line, also when the point wraps
                marginTop: ((story ? 44 : 36) * u * 1.2 - dot) / 2,
                borderRadius: "50%",
                boxSizing: "border-box",
                border: `${dot * 0.28}px solid ${C.red}`,
                background: C.paper,
              }}
            />
            {t}
          </li>
        ))}
      </ul>

      <p
        style={{
          margin: `${(story ? 48 : 24) * u}px 0 0`,
          fontFamily: BODY,
          fontSize: (story ? 38 : 30) * u,
          lineHeight: 1.4,
          color: C.muted,
        }}
      >
        {p.note}
      </p>

      <div style={{ flex: 1, minHeight: (story ? 40 : 32) * u }} />

      <div
        style={{
          alignSelf: "flex-start",
          background: C.red,
          color: C.white,
          fontFamily: HEAD,
          fontWeight: 700,
          fontSize: (story ? 44 : 34) * u,
          padding: `${(story ? 26 : 20) * u}px ${(story ? 40 : 32) * u}px`,
          borderRadius: 999,
        }}
      >
        {p.cta}
      </div>

      <div style={{ marginTop: (story ? 44 : 32) * u }}>
        <Line width={width - pad * 2} />
      </div>
      <div style={{ marginTop: (story ? 32 : 24) * u }}>
        <Signature kind={p.signature} />
      </div>
    </AbsoluteFill>
  );
};
