import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { z } from "zod";
import { BODY, C, Eyebrow, HEAD, useUnit } from "../brand";
import { Line, Signature } from "./Signature";

/*
 * "Prochain départ": one small group, as a post. Square (1080×1080) for the
 * Instagram and Facebook feeds and LinkedIn, vertical (1080×1920) for stories.
 * Same props as one entry of src/data/groupSessions.ts at the repo root;
 * `npm run render -- posts` renders one of each per listed group.
 *
 * Keep it true: `inscrits` shows as places left, so update it before posting.
 */
export const departSchema = z.object({
  niveau: z.string(),
  jour: z.string(),
  horaire: z.string(),
  lieu: z.string(),
  /** As it should read: '12 janvier 2027'. */
  debut: z.string(),
  places: z.number().int().min(1).max(8),
  inscrits: z.number().int().min(0),
  cta: z.string(),
  signature: z.enum(["formations", "fluentory"]),
});
export type DepartProps = z.infer<typeof departSchema>;

/** Only for previewing the template in the Studio: not a real group. */
export const DEPART_EXAMPLE: DepartProps = {
  niveau: "A2 · Faux débutants",
  jour: "Le mardi",
  horaire: "18 h 30 – 20 h",
  lieu: "Fréjus",
  debut: "12 janvier 2027",
  places: 4,
  inscrits: 1,
  cta: "Réservez votre place · lien en bio",
  signature: "fluentory",
};

/** The departure board, as on the site's hero: ink screen, warm amber type. */
export const Board: React.FC<{
  text: string;
  size: number;
  label?: string;
}> = ({ text, size, label = "Prochain départ" }) => {
  const u = useUnit();
  return (
    <div
      style={{
        display: "inline-flex",
        alignSelf: "flex-start",
        flexShrink: 0,
        alignItems: "stretch",
        borderRadius: 14 * u,
        overflow: "hidden",
      }}
    >
      <span
        style={{
          background: C.red,
          color: C.white,
          fontFamily: BODY,
          fontWeight: 700,
          fontSize: size * 0.72,
          letterSpacing: "0.14em",
          textTransform: "uppercase",
          padding: `${14 * u}px ${22 * u}px`,
          display: "flex",
          alignItems: "center",
        }}
      >
        {label}
      </span>
      <span
        style={{
          background: C.ink,
          color: "#ffb347",
          fontFamily: "'SF Mono', 'Menlo', 'Consolas', monospace",
          fontWeight: 600,
          fontSize: size,
          padding: `${14 * u}px ${26 * u}px`,
          display: "flex",
          alignItems: "center",
        }}
      >
        {text}
      </span>
    </div>
  );
};

const Places: React.FC<{ places: number; inscrits: number; size: number }> = ({
  places,
  inscrits,
  size,
}) => {
  const u = useUnit();
  const left = Math.max(0, places - inscrits);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 24 * u }}>
      <div style={{ display: "flex", gap: 12 * u }}>
        {Array.from({ length: places }, (_, i) => (
          <span
            key={i}
            style={{
              width: size,
              height: size,
              borderRadius: "50%",
              boxSizing: "border-box",
              background: i < inscrits ? C.ink : "transparent",
              border: i < inscrits ? "none" : `${size * 0.16}px solid ${C.ink}`,
              opacity: i < inscrits ? 1 : 0.35,
            }}
          />
        ))}
      </div>
      <span
        style={{
          fontFamily: HEAD,
          fontWeight: 700,
          fontSize: size * 1.05,
          color: left ? C.ink : C.red,
        }}
      >
        {left === 0
          ? "Complet · liste d’attente"
          : `${left} place${left > 1 ? "s" : ""} restante${left > 1 ? "s" : ""} sur ${places}`}
      </span>
    </div>
  );
};

export const DepartPost: React.FC<DepartProps> = (p) => {
  const u = useUnit();
  const { width, height } = useVideoConfig();
  const story = height > width * 1.2;
  // A full group invites people onto the waiting list, as on the site.
  const full = p.inscrits >= p.places;
  const cta = full ? "Liste d’attente · lien en bio" : p.cta;
  const pad = (story ? 90 : 80) * u;
  // Stories: Instagram and Facebook draw their own bar at the top and the reply
  // field at the bottom, so keep the content clear of both.
  const safeTop = story ? 230 * u : pad;
  const safeBottom = story ? 260 * u : pad;

  const facts: [string, string][] = [
    ["Quand", `${p.jour}, ${p.horaire}`],
    ["Où", p.lieu],
    ["Début", `le ${p.debut}`],
  ];

  return (
    <AbsoluteFill
      style={{
        background: C.paper,
        padding: `${safeTop}px ${pad}px ${safeBottom}px`,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Board text="Direction : confiance" size={(story ? 34 : 30) * u} />

      <div style={{ marginTop: (story ? 70 : 56) * u }}>
        <Eyebrow size={story ? 32 : 28}>
          Cours d’anglais en petit groupe
        </Eyebrow>
        <h1
          style={{
            margin: `${(story ? 34 : 22) * u}px 0 0`,
            fontFamily: HEAD,
            fontWeight: 800,
            fontSize: (story ? 108 : 92) * u,
            lineHeight: 1.02,
            letterSpacing: "-0.02em",
            color: C.ink,
          }}
        >
          {p.niveau}
        </h1>
      </div>

      <dl
        style={{
          margin: `${(story ? 50 : 40) * u}px 0 0`,
          display: "grid",
          gridTemplateColumns: "auto 1fr",
          columnGap: 36 * u,
          rowGap: (story ? 26 : 16) * u,
          fontSize: (story ? 46 : 38) * u,
          lineHeight: 1.2,
        }}
      >
        {facts.map(([k, v]) => (
          <React.Fragment key={k}>
            <dt style={{ fontFamily: BODY, fontWeight: 500, color: C.muted }}>
              {k}
            </dt>
            <dd
              style={{
                margin: 0,
                fontFamily: HEAD,
                fontWeight: 700,
                color: C.ink,
              }}
            >
              {v}
            </dd>
          </React.Fragment>
        ))}
      </dl>

      <div style={{ marginTop: (story ? 50 : 40) * u }}>
        <Places
          places={p.places}
          inscrits={p.inscrits}
          size={(story ? 44 : 36) * u}
        />
      </div>

      {story && (
        <p
          style={{
            margin: `${50 * u}px 0 0`,
            fontFamily: BODY,
            fontSize: 38 * u,
            lineHeight: 1.45,
            color: C.muted,
          }}
        >
          Quatre personnes au plus, dix séances d’1 h 30, une par semaine. Avec
          un formateur britannique certifié.
        </p>
      )}

      <div style={{ flex: 1 }} />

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
        {cta}
      </div>

      <div style={{ marginTop: (story ? 44 : 36) * u }}>
        <Line width={width - pad * 2} />
      </div>
      <div style={{ marginTop: (story ? 32 : 28) * u }}>
        <Signature kind={p.signature} />
      </div>
    </AbsoluteFill>
  );
};
