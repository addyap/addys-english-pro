import React from "react";
import { AbsoluteFill, Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BODY, C, EASE_OUT, HEAD, clamp, useUnit } from "../brand";
import { ClothFlag } from "./ClothFlag";
import { Grain } from "./Grain";
import { RollingDigit } from "./Lieux";
import { AddressStation } from "./PromoIntro";
import { Roundel3D } from "./Roundel3D";
import vieuxPort from "../../assets/lieux/saint-raphael-vieux-port.jpg";
import quai from "../../assets/lieux/port-frejus-quai.jpg";
import bassin from "../../assets/lieux/port-frejus-bassin.jpg";
import canal from "../../assets/lieux/port-frejus-canal.jpg";

/**
 * The marketing reel (9:16, ~37 s), built like a paid social ad:
 * hook → pain → solution (Antony) → benefits → proof → local → offer + CTA.
 * Every claim comes from the site (city pages, FAQ, LinkedIn recommendations
 * in src/data/testimonials.ts). Captions carry the message: most people watch
 * with the sound off.
 */
const SCENES = {
  hook: [0, 96],
  pain: [96, 96],
  meet: [192, 165],
  benefits: [357, 225],
  proof: [582, 198],
  local: [780, 165],
  cta: [945, 180],
} as const;
export const MARKETING_FRAMES = SCENES.cta[0] + SCENES.cta[1]; // 1125 = 37.5 s

const DESK = "photos/antony-addy-desk-800.webp";
const GROUP = "photos/groupe-capg-grasse-2026-1600.webp";
const inOut = Easing.bezier(0.65, 0, 0.35, 1);

/* ---------------------------------------------------------------- helpers */

/** A word that slams in: scale down, sharpen, settle. */
const Slam: React.FC<{ at: number; children: React.ReactNode; color?: string; shake?: boolean }> = ({ at, children, color, shake }) => {
  const f = useCurrentFrame() - at;
  const p = interpolate(f, [0, 9], [0, 1], { ...clamp, easing: EASE_OUT });
  const jitter = shake && f > 8 && f < 18 ? Math.sin(f * 2.6) * (18 - f) * 0.9 : 0;
  return (
    <span
      style={{
        display: "inline-block",
        color,
        opacity: interpolate(f, [0, 4], [0, 1], clamp),
        scale: 1.35 - 0.35 * p,
        filter: `blur(${(1 - p) * 12}px)`,
        translate: `${jitter}px 0px`,
      }}
    >
      {children}
    </span>
  );
};

/** Text rising out of a mask. */
const Rise: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties; dur?: number }> = ({ at, children, style, dur = 26 }) => {
  const f = useCurrentFrame() - at;
  return (
    <div style={{ overflow: "hidden", paddingBottom: "0.08em" }}>
      <div
        style={{
          translate: `0px ${interpolate(f, [0, dur], [105, 0], { ...clamp, easing: EASE_OUT })}%`,
          filter: `blur(${interpolate(f, [0, dur * 0.8], [5, 0], clamp)}px)`,
          ...style,
        }}
      >
        {children}
      </div>
    </div>
  );
};

/** Each scene punches in: a quick settle from a slight zoom. */
const Scene: React.FC<{ name: keyof typeof SCENES; children: React.ReactNode; bg?: string }> = ({ name, children, bg = "#05070f" }) => {
  const [from, dur] = SCENES[name];
  return (
    <Sequence from={from} durationInFrames={dur} name={name}>
      <Punch bg={bg}>{children}</Punch>
    </Sequence>
  );
};
const Punch: React.FC<{ children: React.ReactNode; bg: string }> = ({ children, bg }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: bg, overflow: "hidden" }}>
      <AbsoluteFill style={{ scale: interpolate(f, [0, 10], [1.06, 1], { ...clamp, easing: EASE_OUT }) }}>{children}</AbsoluteFill>
      {/* White flash on the cut. */}
      <AbsoluteFill style={{ background: "#fff", opacity: interpolate(f, [0, 5], [0.22, 0], clamp), pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};

const Eyebrow: React.FC<{ at: number; children: React.ReactNode; center?: boolean }> = ({ at, children, center }) => {
  const u = useUnit();
  const f = useCurrentFrame() - at;
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: center ? "center" : "flex-start", gap: 16 * u }}>
      <div style={{ height: 6 * u, borderRadius: 99, background: C.redBright, width: interpolate(f, [0, 20], [0, 56], { ...clamp, easing: EASE_OUT }) * u }} />
      <div style={{ overflow: "hidden" }}>
        <div
          style={{
            fontFamily: BODY,
            fontWeight: 600,
            fontSize: 30 * u,
            letterSpacing: "0.22em",
            textTransform: "uppercase",
            color: C.redBright,
            translate: `0px ${interpolate(f, [4, 26], [105, 0], { ...clamp, easing: EASE_OUT })}%`,
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
};

const H: React.CSSProperties = { fontFamily: HEAD, fontWeight: 800, letterSpacing: "-0.035em", lineHeight: 1.04, color: C.white };

/* ----------------------------------------------------------------- scenes */

/** 1. Hook: the pain in one line, before anyone scrolls away. */
const Hook: React.FC = () => {
  const u = useUnit();
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(60% 40% at 50% 52%, rgba(186,54,44,${interpolate(f, [30, 50], [0.12, 0.38], clamp)}), transparent 70%)`,
        }}
      />
      <div style={{ textAlign: "center", padding: `0 ${70 * u}px` }}>
        <Rise at={2} style={{ fontFamily: BODY, fontWeight: 500, fontSize: 58 * u, color: "rgba(255,255,255,.8)", letterSpacing: "-0.01em" }}>
          Vous comprenez l’anglais…
        </Rise>
        <div style={{ ...H, fontSize: 150 * u, marginTop: 40 * u }}>
          <Slam at={30}>mais&nbsp;à</Slam> <Slam at={36}>l’oral,</Slam>
          <br />
          <Slam at={44}>vous</Slam> <Slam at={50} color={C.redBright} shake>bloquez&nbsp;?</Slam>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** 2. Pain: the moments it happens, popping in like notifications. */
const Pain: React.FC = () => {
  const u = useUnit();
  const f = useCurrentFrame();
  const items = [
    { k: "Lundi, 9 h", t: "Réunion avec un client anglais" },
    { k: "Mardi, 14 h", t: "Un appel de l’étranger" },
    { k: "Mercredi, 17 h", t: "Un e-mail à écrire, vite" },
  ];
  return (
    <AbsoluteFill style={{ justifyContent: "center", padding: `0 ${70 * u}px` }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 28 * u }}>
        {items.map((it, i) => {
          const at = 4 + i * 12;
          const p = interpolate(f, [at, at + 14], [0, 1], { ...clamp, easing: EASE_OUT });
          const side = i % 2 ? 1 : -1;
          return (
            <div
              key={it.t}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 26 * u,
                padding: `${30 * u}px ${36 * u}px`,
                borderRadius: 36 * u,
                background: "linear-gradient(180deg, rgba(42,48,82,.92), rgba(20,24,52,.92))",
                border: `${2 * u}px solid rgba(255,255,255,.08)`,
                boxShadow: "0 24px 60px rgba(0,0,0,.45)",
                opacity: p,
                translate: `${(1 - p) * side * 140 * u}px ${(1 - p) * 30 * u}px`,
                scale: 0.94 + 0.06 * p,
              }}
            >
              <div style={{ flex: "none", width: 22 * u, height: 22 * u, borderRadius: "50%", background: C.redBright, boxShadow: `0 0 ${24 * u}px ${C.redBright}` }} />
              <div>
                <div style={{ fontFamily: BODY, fontWeight: 600, fontSize: 26 * u, letterSpacing: "0.14em", textTransform: "uppercase", color: "rgba(255,255,255,.55)" }}>{it.k}</div>
                <div style={{ fontFamily: BODY, fontWeight: 600, fontSize: 44 * u, color: C.white, marginTop: 4 * u }}>{it.t}</div>
              </div>
            </div>
          );
        })}
        <div style={{ ...H, fontSize: 96 * u, textAlign: "center", marginTop: 60 * u }}>
          <Slam at={48}>Le</Slam> <Slam at={52}>stress</Slam> <Slam at={56} color={C.redBright}>monte.</Slam>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** 3. The solution: Antony, on the flag. */
const Meet: React.FC = () => {
  const u = useUnit();
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const lift = interpolate(f, [6, 40], [0, 1], { ...clamp, easing: EASE_OUT });
  const chips = ["Natif britannique", "26 ans en France", "Certifié FPA", "Basé à Fréjus"];
  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          alignItems: "center",
          paddingTop: height * 0.02,
          opacity: 0.42,
          filter: "blur(4px) saturate(1.05) brightness(.8)",
          WebkitMaskImage: "linear-gradient(180deg,#000 0%,#000 14%,transparent 40%)",
          maskImage: "linear-gradient(180deg,#000 0%,#000 14%,transparent 40%)",
          scale: interpolate(f, [0, 165], [1.15, 1.02], clamp),
        }}
      >
        <ClothFlag kind="union" width={width * 1.55} />
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 70 * u, right: 70 * u, top: 150 * u }}>
        <Eyebrow at={4}>La solution</Eyebrow>
        <div style={{ ...H, fontSize: 104 * u, marginTop: 22 * u }}>
          <Rise at={8}>Un formateur</Rise>
          <Rise at={14}>
            <span style={{ color: C.redBright }}>britannique</span>
          </Rise>
          <Rise at={20}>près de chez vous.</Rise>
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: width / 2 - 360 * u,
          top: 720 * u,
          width: 720 * u,
          height: 720 * u,
          borderRadius: 48 * u,
          overflow: "hidden",
          opacity: lift,
          translate: `0px ${(1 - lift) * 90 * u}px`,
          boxShadow: `0 0 0 ${4 * u}px rgba(231,106,93,.85), 0 50px 120px rgba(0,0,0,.6)`,
        }}
      >
        <Img
          src={staticFile(DESK)}
          style={{ width: "100%", height: "128%", objectFit: "cover", objectPosition: "center top", scale: interpolate(f, [0, 165], [1.12, 1.0], clamp), transformOrigin: "50% 30%" }}
        />
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 300 * u, background: "linear-gradient(180deg, rgba(5,7,15,0), rgba(5,7,15,.92))" }} />
        <div style={{ position: "absolute", left: 40 * u, bottom: 34 * u, display: "flex", gap: 16 * u, alignItems: "stretch" }}>
          <div style={{ width: 8 * u, borderRadius: 99, background: C.red, height: interpolate(f, [30, 50], [0, 80], { ...clamp, easing: EASE_OUT }) * u }} />
          <div style={{ overflow: "hidden" }}>
            <div style={{ ...H, fontSize: 76 * u, translate: `${interpolate(f, [34, 60], [-105, 0], { ...clamp, easing: EASE_OUT })}% 0px` }}>Antony Addy</div>
          </div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 60 * u, right: 60 * u, top: 1490 * u, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 18 * u }}>
        {chips.map((c, i) => {
          const at = 62 + i * 9;
          const p = interpolate(f, [at, at + 14], [0, 1], { ...clamp, easing: EASE_OUT });
          return (
            <div
              key={c}
              style={{
                fontFamily: BODY,
                fontWeight: 600,
                fontSize: 36 * u,
                color: C.white,
                padding: `${16 * u}px ${30 * u}px`,
                borderRadius: 99,
                border: `${2 * u}px solid rgba(231,106,93,.7)`,
                background: "rgba(20,24,52,.85)",
                opacity: p,
                scale: 0.7 + 0.3 * p,
              }}
            >
              {c}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/** 4. Benefits as stops on the red line. */
const Benefits: React.FC = () => {
  const u = useUnit();
  const f = useCurrentFrame();
  const stops = [
    { t: "Sur mesure", d: "Vos situations réelles, le vocabulaire de votre métier" },
    { t: "Chez vous ou à distance", d: "En présentiel dans l’Est-Var, en visio partout en France" },
    { t: "Pour tous les profils", d: "Entreprises, cadres, particuliers, étudiants" },
    { t: "Finançable par l’entreprise", d: "Organisme de formation déclaré : convention fournie" },
  ];
  const top = 600 * u;
  const gapY = 270 * u;
  const x = 120 * u;
  const lineLen = interpolate(f, [14, 26 + 36 * (stops.length - 1)], [0, gapY * (stops.length - 1)], { ...clamp, easing: inOut });
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 70 * u, right: 70 * u, top: 170 * u }}>
        <Eyebrow at={2}>Ce qui change tout</Eyebrow>
        <div style={{ ...H, fontSize: 100 * u, marginTop: 22 * u }}>
          <Rise at={6}>Une formation</Rise>
          <Rise at={12}>qui vous ressemble.</Rise>
        </div>
      </div>
      <div style={{ position: "absolute", left: x - 4 * u, top: top + 22 * u, width: 8 * u, height: lineLen, borderRadius: 99, background: `linear-gradient(180deg, ${C.red}, ${C.redBright})`, boxShadow: "0 0 20px rgba(231,106,93,.5)" }} />
      {stops.map((s, i) => {
        const at = 18 + i * 36;
        const p = interpolate(f, [at, at + 12], [0, 1], { ...clamp, easing: Easing.bezier(0.34, 1.56, 0.64, 1) });
        const y = top + i * gapY;
        return (
          <React.Fragment key={s.t}>
            <div
              style={{
                position: "absolute",
                left: x - 26 * u,
                top: y,
                width: 52 * u,
                height: 52 * u,
                borderRadius: "50%",
                background: C.white,
                border: `${11 * u}px solid ${C.red}`,
                boxSizing: "border-box",
                scale: p,
                boxShadow: `0 0 ${30 * u}px rgba(231,106,93,.6)`,
              }}
            />
            <div style={{ position: "absolute", left: x + 64 * u, right: 60 * u, top: y - 14 * u }}>
              <Rise at={at + 2} style={{ ...H, fontSize: 62 * u }}>
                {s.t}
              </Rise>
              <div
                style={{
                  fontFamily: BODY,
                  fontWeight: 500,
                  fontSize: 34 * u,
                  lineHeight: 1.3,
                  color: "rgba(255,255,255,.72)",
                  marginTop: 8 * u,
                  opacity: interpolate(f, [at + 10, at + 22], [0, 1], clamp),
                }}
              >
                {s.d}
              </div>
            </div>
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};

/** 5. Proof: real LinkedIn recommendations, over a real class. */
const QUOTES = [
  { q: "Moi qui ne parlais pas un mot d’anglais… J’ai adoré ses cours, mais également les progrès qui en sont ressortis.", n: "Marine Melkumian", r: "Vendeuse" },
  { q: "Un professeur pédagogue, à l’écoute, qui s’adapte à la demande.", n: "Arnaud Dalmasso", r: "Notaire associé" },
  { q: "Antony est un super professeur. À l’écoute, dans l’échange et très pédagogue.", n: "Audrey Kloczko-Beaudon", r: "Gestionnaire RH" },
];
const Q_LEN = 58;
const Proof: React.FC = () => {
  const u = useUnit();
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Img
        src={staticFile(GROUP)}
        style={{
          position: "absolute",
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: `${interpolate(f, [0, 198], [30, 70], clamp)}% 40%`,
          filter: "blur(6px) brightness(.45) saturate(.9)",
          scale: 1.1,
        }}
      />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,7,15,.7), rgba(5,7,15,.35) 50%, rgba(5,7,15,.8))" }} />
      <div style={{ position: "absolute", left: 70 * u, right: 70 * u, top: 200 * u }}>
        <Eyebrow at={2}>Ils en parlent</Eyebrow>
        <Rise at={6} style={{ ...H, fontSize: 92 * u, marginTop: 22 * u }}>
          Recommandé par ses apprenants.
        </Rise>
      </div>
      {QUOTES.map((x, i) => {
        const a = 20 + i * Q_LEN;
        const b = a + Q_LEN;
        const last = i === QUOTES.length - 1;
        const vis = last ? interpolate(f, [a, a + 10], [0, 1], clamp) : interpolate(f, [a, a + 10, b - 8, b], [0, 1, 1, 0], clamp);
        if (vis <= 0) return null;
        const slide = interpolate(f, [a, a + 18], [60, 0], { ...clamp, easing: EASE_OUT });
        return (
          <div key={x.n} style={{ position: "absolute", left: 70 * u, right: 70 * u, top: 720 * u, opacity: vis, translate: `${slide * u}px 0px` }}>
            <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 220 * u, lineHeight: 0.6, color: C.redBright, height: 110 * u }}>“</div>
            <div style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 66 * u, lineHeight: 1.16, letterSpacing: "-0.02em", color: C.white }}>{x.q}</div>
            <div style={{ marginTop: 40 * u, display: "flex", alignItems: "center", gap: 18 * u }}>
              <div style={{ width: 8 * u, height: 70 * u, borderRadius: 99, background: C.red }} />
              <div>
                <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 36 * u, color: C.white }}>{x.n}</div>
                <div style={{ fontFamily: BODY, fontWeight: 500, fontSize: 30 * u, color: "rgba(255,255,255,.65)" }}>{x.r} · Recommandation LinkedIn</div>
              </div>
            </div>
          </div>
        );
      })}
      {/* Progress ticks, one per quote. */}
      <div style={{ position: "absolute", left: 70 * u, top: 1640 * u, display: "flex", gap: 12 * u }}>
        {QUOTES.map((_, i) => {
          const a = 20 + i * Q_LEN;
          return (
            <div key={i} style={{ width: 90 * u, height: 6 * u, borderRadius: 99, background: "rgba(255,255,255,.2)", overflow: "hidden" }}>
              <div style={{ height: "100%", background: C.redBright, width: `${interpolate(f, [a, a + Q_LEN], [0, 100], clamp)}%` }} />
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/** 6. Local: fast cuts of Saint-Raphaël and Fréjus. */
const PLACES = [
  { src: vieuxPort, pan: [4, 40], tag: "Saint-Raphaël · Vieux-Port" },
  { src: bassin, pan: [52, 30], tag: "Port-Fréjus" },
  { src: quai, pan: [32, 52], tag: "Port-Fréjus" },
  { src: canal, pan: [50, 50], tag: "Fréjus" },
] as const;
const CUT = 40;
const Local: React.FC = () => {
  const u = useUnit();
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      {PLACES.map((p, i) => {
        const a = i * CUT;
        const b = i === PLACES.length - 1 ? 165 : a + CUT + 10;
        if (f < a || f > b) return null;
        const t = interpolate(f, [a, b], [0, 1], clamp);
        const reveal = i === 0 ? 1 : interpolate(f, [a, a + 10], [0, 1], { ...clamp, easing: inOut });
        const edge = (1 - reveal) * 100;
        return (
          <AbsoluteFill key={i} style={{ clipPath: `inset(0 0 0 ${edge}%)` }}>
            <Img
              src={p.src}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: `${interpolate(t, [0, 1], p.pan as unknown as number[])}% 50%`,
                scale: 1.04 + t * 0.06,
                filter: "contrast(1.06) saturate(1.1) brightness(.96)",
              }}
            />
            {reveal < 1 && <div style={{ position: "absolute", top: 0, bottom: 0, left: `calc(${edge}% - ${5 * u}px)`, width: 10 * u, background: C.red, boxShadow: `0 0 ${40 * u}px rgba(231,106,93,.8)` }} />}
          </AbsoluteFill>
        );
      })}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,7,15,.7) 0%, rgba(5,7,15,0) 30%, rgba(5,7,15,0) 55%, rgba(5,7,15,.85) 100%)" }} />
      <div style={{ position: "absolute", left: 70 * u, right: 70 * u, top: 170 * u }}>
        <Eyebrow at={2}>Sur place</Eyebrow>
        <div style={{ ...H, fontSize: 118 * u, marginTop: 22 * u, textShadow: "0 4px 30px rgba(0,0,0,.5)" }}>
          <Rise at={6}>Saint-Raphaël</Rise>
          <Rise at={12}>
            <span style={{ color: C.redBright }}>&</span> Fréjus
          </Rise>
        </div>
      </div>
      <div style={{ position: "absolute", left: 70 * u, right: 70 * u, bottom: 210 * u }}>
        <Rise at={24} style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 60 * u, lineHeight: 1.15, color: C.white, letterSpacing: "-0.02em", textShadow: "0 3px 24px rgba(0,0,0,.6)" }}>
          Je viens chez vous
        </Rise>
        <Rise at={30} style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 60 * u, lineHeight: 1.15, color: C.white, letterSpacing: "-0.02em", textShadow: "0 3px 24px rgba(0,0,0,.6)" }}>
          ou dans vos locaux.
        </Rise>
        {/* Where we are, changing with each cut. */}
        <div style={{ marginTop: 26 * u, fontFamily: BODY, fontWeight: 600, fontSize: 28 * u, letterSpacing: "0.18em", textTransform: "uppercase", color: "rgba(255,255,255,.75)" }}>
          {PLACES[Math.min(PLACES.length - 1, Math.floor(f / CUT))].tag}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** 7. Offer and call to action: the badge lands, 2027, free first call, click. */
const Cta: React.FC = () => {
  const u = useUnit();
  const f = useCurrentFrame();
  const { width } = useVideoConfig();
  const year = 210 * u;
  const roundelW = 400 * u;
  const badge = interpolate(f, [52, 64], [0, 1], { ...clamp, easing: Easing.bezier(0.34, 1.56, 0.64, 1) });
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(70% 45% at 50% 30%, rgba(42,48,82,.9), transparent 75%)" }} />
      <Roundel3D width={roundelW} style={{ left: width / 2 - roundelW / 2, top: 60 * u, filter: "drop-shadow(0 30px 50px rgba(0,0,0,.55))" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 590 * u, display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
        <Eyebrow at={6} center>
          Formations d’anglais
        </Eyebrow>
        <div
          style={{
            ...H,
            display: "flex",
            fontSize: year,
            lineHeight: 1,
            color: C.white,
            marginTop: 18 * u,
            opacity: interpolate(f, [10, 20], [0, 1], clamp),
            scale: interpolate(f, [10, 34], [0.9, 1], { ...clamp, easing: EASE_OUT }),
          }}
        >
          <span>202</span>
          <span style={{ color: C.redBright }}>
            <RollingDigit from={6} to={7} start={26} size={year} />
          </span>
        </div>
        <Rise at={36} style={{ fontFamily: BODY, fontWeight: 600, fontSize: 40 * u, color: "rgba(255,255,255,.85)", marginTop: 14 * u }}>
          Saint-Raphaël · Fréjus · à distance
        </Rise>
        <div
          style={{
            marginTop: 46 * u,
            padding: `${22 * u}px ${46 * u}px`,
            borderRadius: 99,
            background: `linear-gradient(180deg, ${C.redBright}, ${C.red})`,
            fontFamily: HEAD,
            fontWeight: 800,
            fontSize: 58 * u,
            letterSpacing: "-0.02em",
            color: C.white,
            boxShadow: `0 20px 50px rgba(186,54,44,.5), 0 0 ${60 * u}px rgba(231,106,93,.35)`,
            scale: badge,
            rotate: `${(1 - badge) * -6}deg`,
          }}
        >
          Premier échange gratuit
        </div>
        <Rise at={62} style={{ fontFamily: BODY, fontWeight: 500, fontSize: 32 * u, color: "rgba(255,255,255,.7)", marginTop: 24 * u }}>
          Réponse sous 24 h · Test de niveau en ligne
        </Rise>
      </div>
      <AddressStation url="antonyaddy.com" start={56} top={1360 * u} bottom={1640 * u} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------- reel */

export const MarketingReel: React.FC = () => (
  <AbsoluteFill style={{ background: "#05070f" }}>
    <Scene name="hook">
      <Hook />
    </Scene>
    <Scene name="pain">
      <Pain />
    </Scene>
    <Scene name="meet">
      <Meet />
    </Scene>
    <Scene name="benefits">
      <Benefits />
    </Scene>
    <Scene name="proof">
      <Proof />
    </Scene>
    <Scene name="local">
      <Local />
    </Scene>
    <Scene name="cta">
      <Cta />
    </Scene>
    <Grain opacity={0.06} vignette={0.45} />
  </AbsoluteFill>
);
