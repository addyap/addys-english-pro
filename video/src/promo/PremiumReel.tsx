import React from "react";
import { AbsoluteFill, Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BODY, C, EASE_OUT, HEAD, clamp, useUnit } from "../brand";
import { ClothFlag } from "./ClothFlag";
import { Grain } from "./Grain";
import { AddressStation } from "./PromoIntro";
import { Roundel3D } from "./Roundel3D";
import vieuxPort from "../../assets/lieux/saint-raphael-vieux-port.jpg";
import canal from "../../assets/lieux/port-frejus-canal.jpg";

/**
 * The premium reel (9:16, ~21 s): the cinematic intro's language, slowed
 * down. Places, then the man, then the mark. Dissolves only, few words.
 */
const XF = 30; // dissolve length
const A = { from: 0, dur: 150 }; // Saint-Raphaël
const B = { from: 120, dur: 150 }; // Fréjus
const P = { from: 240, dur: 180 }; // Antony
const D = { from: 390, dur: 245 }; // the mark + offer
export const PREMIUM_FRAMES = D.from + D.dur; // 635 ≈ 21 s

const PHOTO = "lovable-uploads/4cd831d2-27d6-4dbd-abcf-edcee4b0d28a.png";

/** Fades in over XF frames and out over the last XF (unless last). */
const Dissolve: React.FC<{ dur: number; last?: boolean; first?: boolean; children: React.ReactNode }> = ({ dur, last, first, children }) => {
  const f = useCurrentFrame();
  const o = Math.min(
    interpolate(f, [0, first ? 24 : XF], [0, 1], clamp),
    last ? 1 : interpolate(f, [dur - XF, dur], [1, 0], clamp),
  );
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};

/** Quiet text: fades and rises a little. */
const Line: React.FC<{ at: number; style: React.CSSProperties; children: React.ReactNode; out?: number }> = ({ at, style, children, out }) => {
  const f = useCurrentFrame();
  const o = Math.min(interpolate(f, [at, at + 24], [0, 1], clamp), out ? interpolate(f, [out, out + 18], [1, 0], clamp) : 1);
  return <div style={{ ...style, opacity: o, translate: `0px ${interpolate(f, [at, at + 40], [18, 0], { ...clamp, easing: EASE_OUT })}px` }}>{children}</div>;
};

const caps = (u: number): React.CSSProperties => ({
  fontFamily: BODY,
  fontWeight: 600,
  fontSize: 30 * u,
  letterSpacing: "0.34em",
  textTransform: "uppercase",
  color: "rgba(255,255,255,.9)",
  textShadow: "0 2px 20px rgba(0,0,0,.5)",
});

const Place: React.FC<{ src: string; pan: [number, number]; zoom: [number, number]; dur: number; name: string; sub: string }> = ({ src, pan, zoom, dur, name, sub }) => {
  const f = useCurrentFrame();
  const u = useUnit();
  const t = interpolate(f, [0, dur], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Img
        src={src}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: `${interpolate(t, [0, 1], pan)}% 50%`,
          scale: interpolate(t, [0, 1], zoom),
          filter: "contrast(1.05) saturate(1.05) brightness(.92)",
        }}
      />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,7,15,.25) 0%, rgba(5,7,15,0) 30%, rgba(5,7,15,0) 60%, rgba(5,7,15,.7) 100%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 260 * u, textAlign: "center" }}>
        <Line at={26} style={caps(u)}>
          {sub}
        </Line>
        <Line at={34} style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 104 * u, letterSpacing: "-0.03em", color: C.white, marginTop: 14 * u, textShadow: "0 4px 30px rgba(0,0,0,.45)" }}>
          {name}
        </Line>
      </div>
    </AbsoluteFill>
  );
};

const Portrait: React.FC = () => {
  const f = useCurrentFrame();
  const u = useUnit();
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "#05070f" }}>
      <AbsoluteFill
        style={{
          alignItems: "center",
          paddingTop: height * 0.03,
          opacity: 0.5,
          filter: "blur(5px) brightness(.8)",
          WebkitMaskImage: "linear-gradient(180deg,#000 0%,#000 20%,transparent 48%)",
          maskImage: "linear-gradient(180deg,#000 0%,#000 20%,transparent 48%)",
          scale: interpolate(f, [0, P.dur], [1.12, 1.02], clamp),
        }}
      >
        <ClothFlag kind="union" width={width * 1.55} />
      </AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: width / 2 - 360 * u,
          top: 330 * u,
          width: 720 * u,
          height: 860 * u,
          borderRadius: 48 * u,
          overflow: "hidden",
          boxShadow: `0 0 0 ${3 * u}px rgba(231,106,93,.8), 0 50px 120px rgba(0,0,0,.6)`,
        }}
      >
        <Img src={staticFile(PHOTO)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 25%", scale: interpolate(f, [0, P.dur], [1.14, 1.02], clamp) }} />
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 360 * u, background: "linear-gradient(180deg, rgba(5,7,15,0), rgba(5,7,15,.9) 70%)" }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1250 * u, textAlign: "center" }}>
        <Line at={30} style={{ fontFamily: HEAD, fontWeight: 700, fontSize: 92 * u, letterSpacing: "-0.03em", color: C.white }}>
          Antony Addy
        </Line>
        <Line at={44} style={{ ...caps(u), marginTop: 22 * u, color: C.redBright }}>
          Formateur d’anglais
        </Line>
        <Line at={56} style={{ fontFamily: BODY, fontWeight: 500, fontSize: 34 * u, color: "rgba(255,255,255,.78)", marginTop: 26 * u, lineHeight: 1.5 }}>
          Natif britannique · 26 ans en France
          <br />
          Certifié Formateur Professionnel d’Adultes
        </Line>
      </div>
    </AbsoluteFill>
  );
};

/**
 * The end card. Everything sits between y ≈ 200 and 1500 (of 1920) so the
 * Instagram Reels header and the caption/buttons overlay never cover it.
 */
export const Mark: React.FC<{ places?: string }> = ({ places = "Fréjus · Saint-Raphaël · à distance" }) => {
  const f = useCurrentFrame();
  const u = useUnit();
  const { width } = useVideoConfig();
  const rw = 340 * u;
  const rTop = 180 * u;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #fdfaf4 0%, #f3ebdd 100%)" }}>
      <AbsoluteFill style={{ background: "radial-gradient(60% 40% at 50% 30%, rgba(231,106,93,.13), transparent 75%)" }} />
      <div
        style={{
          position: "absolute",
          left: width / 2 - 420 * u,
          top: rTop + rw * 0.6 - 420 * u,
          width: 840 * u,
          height: 840 * u,
          borderRadius: "50%",
          background: "radial-gradient(closest-side, rgba(231,106,93,.22), rgba(231,106,93,0) 70%)",
          opacity: interpolate(f, [40, 75], [0, 1], clamp),
        }}
      />
      <Roundel3D width={rw} rate={1.5} style={{ left: width / 2 - rw / 2, top: rTop, filter: "drop-shadow(0 30px 40px rgba(17,22,49,.25))" }} />
      <div style={{ position: "absolute", left: 60 * u, right: 60 * u, top: 600 * u, textAlign: "center" }}>
        <Line at={62} style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 80 * u, lineHeight: 1.05, letterSpacing: "-0.03em", color: C.ink }}>
          Parlez anglais
          <br />
          avec assurance.
        </Line>
        <div style={{ marginTop: 26 * u }}>
          <Stamp at={78} size={76 * u} />
        </div>
        <Line at={88} style={{ fontFamily: BODY, fontWeight: 600, fontSize: 40 * u, color: C.inkSoft, marginTop: 22 * u }}>
          {places}
        </Line>
        <Line at={100} style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 76 * u, lineHeight: 1.05, letterSpacing: "-0.03em", color: C.red, marginTop: 34 * u }}>
          Intéressé(e) ?
        </Line>
        <Line at={108} style={{ fontFamily: BODY, fontWeight: 700, fontSize: 46 * u, color: C.ink, marginTop: 8 * u }}>
          Le premier échange est offert.
        </Line>
        <Line at={116} style={{ fontFamily: BODY, fontWeight: 500, fontSize: 34 * u, color: C.muted, marginTop: 6 * u }}>
          Financement entreprise : on en parle
        </Line>
      </div>
      <AddressStation url="antonyaddy.com" start={120} top={1235 * u} bottom={1375 * u} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1380 * u, textAlign: "center" }}>
        <Line at={162} style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 66 * u, color: C.ink, letterSpacing: "0.01em" }}>
          {"06\u00a049\u00a082\u00a098\u00a026"}
        </Line>
        <Line at={174} style={{ fontFamily: BODY, fontWeight: 600, fontSize: 44 * u, color: C.ink, letterSpacing: "0.01em", marginTop: 4 * u }}>
          formations<span style={{ color: C.red }}>@</span>antonyaddy.com
        </Line>
      </div>
    </AbsoluteFill>
  );
};

export const PremiumReel: React.FC = () => (
  <AbsoluteFill style={{ background: "#05070f" }}>
    <Sequence from={A.from} durationInFrames={A.dur}>
      <Dissolve dur={A.dur} first>
        <Place src={vieuxPort} pan={[4, 46]} zoom={[1.08, 1.0]} dur={A.dur} name="Saint-Raphaël" sub="Le Vieux-Port" />
      </Dissolve>
    </Sequence>
    <Sequence from={B.from} durationInFrames={B.dur}>
      <Dissolve dur={B.dur}>
        <Place src={canal} pan={[50, 50]} zoom={[1.0, 1.12]} dur={B.dur} name="Fréjus" sub="Port-Fréjus" />
      </Dissolve>
    </Sequence>
    <Sequence from={P.from} durationInFrames={P.dur}>
      <Dissolve dur={P.dur}>
        <Portrait />
      </Dissolve>
    </Sequence>
    <Sequence from={D.from} durationInFrames={D.dur}>
      <Dissolve dur={D.dur} last>
        <Mark />
      </Dissolve>
    </Sequence>
    <Grain opacity={0.06} vignette={0.5} />
  </AbsoluteFill>
);

/**
 * "Dès janvier 2027" as a red sticker: pops in with a little overshoot and
 * tilt, then glows gently. `at` is the frame it appears (scene-relative).
 */
export const Stamp: React.FC<{ at: number; size: number; text?: string; tilt?: number }> = ({ at, size, text = "Dès janvier 2027", tilt = -3 }) => {
  const f = useCurrentFrame();
  const u = useUnit();
  const p = interpolate(f, [at, at + 14], [0, 1], { ...clamp, easing: Easing.bezier(0.34, 1.7, 0.64, 1) });
  const glow = 0.35 + 0.15 * Math.sin((f - at) / 9);
  return (
    <div
      style={{
        display: "inline-block",
        padding: `${size * 0.28}px ${size * 0.6}px`,
        borderRadius: size * 0.36,
        background: `linear-gradient(180deg, ${C.redBright}, ${C.red})`,
        fontFamily: HEAD,
        fontWeight: 800,
        fontSize: size,
        lineHeight: 1,
        letterSpacing: "-0.02em",
        color: C.white,
        whiteSpace: "nowrap",
        boxShadow: `0 ${16 * u}px ${36 * u}px rgba(17,22,49,.3), 0 0 ${70 * u}px rgba(231,106,93,${glow}), inset 0 ${2 * u}px 0 rgba(255,255,255,.25)`,
        opacity: interpolate(f, [at, at + 4], [0, 1], clamp),
        scale: 0.4 + 0.6 * p,
        rotate: `${tilt + (1 - p) * -8}deg`,
      }}
    >
      {text}
    </div>
  );
};
