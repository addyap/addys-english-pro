import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import music from "../../audio/intro-music.wav";
import sfx from "../../audio/intro-sfx.wav";
import { z } from "zod";
import { BODY, C, EASE_OUT, HEAD, Station, clamp, useUnit } from "../brand";
import { ClothFlag, clothHeight } from "./ClothFlag";
import { Grain } from "./Grain";
import { ROUNDEL_LANDED, Roundel3D } from "./Roundel3D";

export const promoIntroSchema = z.object({
  look: z.enum(["site", "cinema"]),
  flag: z.enum(["union", "england"]),
  title: z.string(),
  /** Shown as a lower-third on the photo (cinematic look). */
  name: z.string().optional(),
  /** Smaller lines under the name, one after another. */
  credentials: z.array(z.string()).optional(),
  url: z.string(),
});
export type PromoIntroProps = z.infer<typeof promoIntroSchema>;

export const PROMO_INTRO_FRAMES = 210; // site look: 7 s at 30 fps

/**
 * Cinematic timeline (frames at 30 fps). One beat at a time, each with room:
 * the flag establishes, the roundel turns in slowly and lands, then lifts as
 * the photo appears; name, title and address follow; a full second's hold.
 */
export const CINEMA = {
  roundelAt: 40, // badge starts turning in (lands ROUNDEL_LANDED frames later)
  lift: 160, // badge rises, photo revealed (2 s)
  name: 200, // name lower-third
  credits: 234, // credential lines under the name
  title: 290, // "Formations d'Anglais"
  url: 326, // antonyaddy.com + underline
  end: 404, // ~13.5 s, holding from ~374
};
export const promoIntroFrames = (look: "site" | "cinema") => (look === "cinema" ? CINEMA.end : PROMO_INTRO_FRAMES);

const PHOTO = "lovable-uploads/4cd831d2-27d6-4dbd-abcf-edcee4b0d28a.png"; // 960×960, smiling at the desk

export const PromoIntro: React.FC<PromoIntroProps> = (props) =>
  props.look === "site" ? <SiteIntro {...props} /> : <CinemaIntro {...props} />;

/** Title words rising in one after another. */
const RisingWords: React.FC<{ text: string; start: number; style: React.CSSProperties }> = ({ text, start, style }) => {
  const frame = useCurrentFrame();
  return (
    <div style={style}>
      {text.split(" ").map((w, i) => {
        const s = start + i * 6;
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              marginRight: "0.25em",
              opacity: interpolate(frame, [s, s + 12], [0, 1], clamp),
              translate: interpolate(frame, [s, s + 22], ["0px 0.55em", "0px 0em"], { ...clamp, easing: EASE_OUT }),
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* A. The site's look: paper, ink, the red line.                       */
/* ------------------------------------------------------------------ */
const SiteIntro: React.FC<PromoIntroProps> = ({ flag, title, url }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const u = useUnit();
  const pad = 90 * u;

  // Both flags take the same height (St George's 3:5 is taller than the Union
  // Jack's 1:2), so the photo, title and address sit in the same place.
  const maxW = width - pad * 2;
  const flagW = maxW * Math.min(1, clothHeight("union", maxW) / clothHeight(flag, maxW));
  const flagH = clothHeight(flag, flagW);
  const flagTop = 150 * u;
  const railY = height * 0.885;
  const railW = width - pad * 2;
  const draw = interpolate(frame, [0, 40], [0, 1], { ...clamp, easing: EASE_OUT });
  const photoTop = flagTop + flagH - 110 * u;
  const photoW = 640 * u;
  const photoH = 700 * u;
  const ROUNDEL_AT = 62;

  return (
    <AbsoluteFill style={{ background: C.paper, fontFamily: BODY, color: C.ink }}>
      {/* Flag, revealed left to right like a curtain. */}
      <div
        style={{
          position: "absolute",
          left: pad,
          top: flagTop,
          width: flagW,
          height: flagH + 80 * u,
          clipPath: `inset(-10% ${interpolate(frame, [8, 44], [100, 0], { ...clamp, easing: EASE_OUT })}% -10% 0)`,
          filter: "drop-shadow(0 24px 40px rgba(17,22,49,.18))",
        }}
      >
        <ClothFlag kind={flag} width={flagW} />
      </div>

      {/* Antony. */}
      <div
        style={{
          position: "absolute",
          left: pad,
          top: photoTop,
          width: photoW,
          height: photoH,
          borderRadius: 44 * u,
          overflow: "hidden",
          boxShadow: "0 40px 90px rgba(17,22,49,.28)",
          opacity: interpolate(frame, [34, 52], [0, 1], clamp),
          translate: interpolate(frame, [34, 70], ["0px 120px", "0px 0px"], { ...clamp, easing: EASE_OUT }),
        }}
      >
        <Img
          src={staticFile(PHOTO)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "center 25%",
            scale: interpolate(frame, [34, 210], [1.12, 1.0], clamp),
          }}
        />
      </div>

      {/* The 3D roundel turns in and lands on the photo's corner. */}
      <Sequence from={ROUNDEL_AT} layout="none">
        <Roundel3D
          width={560 * u}
          style={{ left: width - pad - 440 * u, top: photoTop - 150 * u, filter: "drop-shadow(0 26px 34px rgba(17,22,49,.35))" }}
        />
      </Sequence>

      {/* Title and address. */}
      <RisingWords
        text={title}
        start={ROUNDEL_AT + ROUNDEL_LANDED - 20}
        style={{
          position: "absolute",
          left: pad,
          right: pad,
          top: photoTop + photoH + 64 * u,
          fontFamily: HEAD,
          fontWeight: 800,
          fontSize: 116 * u,
          lineHeight: 1.0,
          letterSpacing: "-0.04em",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: pad,
          top: photoTop + photoH + 64 * u + 270 * u,
          display: "flex",
          alignItems: "center",
          gap: 18 * u,
          fontFamily: BODY,
          fontWeight: 600,
          fontSize: 46 * u,
          color: C.red,
          opacity: interpolate(frame, [150, 166], [0, 1], clamp),
          translate: interpolate(frame, [150, 172], ["0px 20px", "0px 0px"], { ...clamp, easing: EASE_OUT }),
        }}
      >
        {url}
      </div>

      {/* The line: draws in first, stations light up, terminus fills at the end. */}
      <div style={{ position: "absolute", left: pad, top: railY, width: railW * draw, height: 10 * u, borderRadius: 99, background: C.red }} />
      {[0, 1, 2, 3, 4].map((i) => {
        const pop = interpolate(draw, [i / 4 - 0.06, i / 4], [0, 1], clamp);
        const end = i === 4 && frame > 160;
        return (
          <Station
            key={i}
            x={pad + (railW * i) / 4}
            y={railY + 5 * u}
            size={(i === 4 ? 52 : 42) * u}
            filled={end}
            scale={end ? interpolate(frame, [160, 168, 176], [1, 1.3, 1.1], clamp) : pop}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* B. Cinematic: dark, deep, slow.                                     */
/* ------------------------------------------------------------------ */
const CinemaIntro: React.FC<PromoIntroProps> = ({ flag, title, url, name, credentials = [] }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const u = useUnit();
  const T = CINEMA;
  const ROUNDEL_AT = T.roundelAt;
  const lift = interpolate(frame, [T.lift, T.lift + 60], [0, 1], { ...clamp, easing: EASE_OUT }); // roundel moves up, photo appears

  // A big banner across the upper half: wider than the frame but whole enough
  // to read as the flag, fading into the ink below.
  const flagW = width * 1.55;

  const roundelW = interpolate(lift, [0, 1], [820, 470]) * u;
  const roundelTop = interpolate(lift, [0, 1], [height * 0.25, height * 0.1]);

  return (
    <AbsoluteFill style={{ background: "#05070f", fontFamily: BODY, color: C.white, overflow: "hidden" }}>
      {/* The flag: slow push-in, dims and softens as the badge takes the stage. */}
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "flex-start",
          paddingTop: height * 0.05,
          WebkitMaskImage: "linear-gradient(180deg, #000 0%, #000 38%, transparent 66%)",
          maskImage: "linear-gradient(180deg, #000 0%, #000 38%, transparent 66%)",
          opacity: interpolate(frame, [0, 40, 110, 200], [0, 0.85, 0.6, 0.38], clamp),
          scale: interpolate(frame, [0, T.end], [1.18, 1.0], clamp),
          filter: `blur(${interpolate(frame, [80, 190], [0, 7], clamp)}px) saturate(1.1)`,
        }}
      >
        <ClothFlag kind={flag} width={flagW} />
      </AbsoluteFill>
      {/* Ink grade over the flag, darker at the bottom where the text sits. */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,13,32,.25) 0%, rgba(10,13,32,.45) 45%, rgba(10,13,32,.0) 100%)" }} />

      {/* A soft pool of light behind the badge. */}
      <div
        style={{
          position: "absolute",
          left: width / 2 - 520 * u,
          top: roundelTop + roundelW * 0.55 - 520 * u,
          width: 1040 * u,
          height: 1040 * u,
          borderRadius: "50%",
          background: "radial-gradient(closest-side, rgba(231,106,93,.28), rgba(231,106,93,0) 70%)",
          opacity: interpolate(frame, [ROUNDEL_AT + 45, ROUNDEL_AT + ROUNDEL_LANDED], [0, 1], clamp),
        }}
      />

      <Sequence from={ROUNDEL_AT} layout="none">
        <Roundel3D
          width={roundelW}
          style={{ left: width / 2 - roundelW / 2, top: roundelTop, filter: "drop-shadow(0 40px 60px rgba(0,0,0,.55))" }}
        />
      </Sequence>

      {/* Antony, revealed under the badge. */}
      <div
        style={{
          position: "absolute",
          left: width / 2 - 350 * u,
          top: height * 0.42,
          width: 700 * u,
          height: 760 * u,
          borderRadius: 48 * u,
          overflow: "hidden",
          opacity: lift,
          translate: `0px ${(1 - lift) * 80}px`,
          boxShadow: `0 0 0 ${4 * u}px rgba(231,106,93,.85), 0 50px 120px rgba(0,0,0,.6), 0 0 140px rgba(231,106,93,.25)`,
        }}
      >
        <Img
          src={staticFile(PHOTO)}
          style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 25%", scale: interpolate(frame, [T.lift, T.end], [1.15, 1.02], clamp) }}
        />
        {/* Lower-third: name and credentials over a soft gradient, with the red bar. */}
        {name && (
          <>
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                bottom: 0,
                height: 420 * u,
                background: "linear-gradient(180deg, rgba(5,7,15,0) 0%, rgba(5,7,15,.75) 40%, rgba(5,7,15,.96) 100%)",
                // Always on: part of the photo, so the laptop logo never shows.
              }}
            />
            <div
              style={{
                position: "absolute",
                left: 36 * u,
                right: 18 * u,
                bottom: 36 * u,
                display: "flex",
                alignItems: "stretch",
                gap: 16 * u,
              }}
            >
              {/* The red bar grows to span the name, then the credentials. */}
              <div
                style={{
                  flex: "none",
                  width: 8 * u,
                  alignSelf: "flex-start",
                  height:
                    interpolate(
                      frame,
                      [T.name, T.name + 26, T.credits, T.credits + 30 + 14 * Math.max(0, credentials.length - 1)],
                      [0, 70, 70, 74 + 41 * credentials.length],
                      { ...clamp, easing: EASE_OUT },
                    ) * u,
                  borderRadius: 99,
                  background: C.red,
                }}
              />
              <div>
                <div style={{ overflow: "hidden" }}>
                  <div
                    style={{
                      fontFamily: HEAD,
                      fontWeight: 800,
                      fontSize: 72 * u,
                      lineHeight: 1.1,
                      letterSpacing: "-0.03em",
                      color: C.white,
                      textShadow: "0 2px 18px rgba(0,0,0,.45)",
                      translate: interpolate(frame, [T.name + 8, T.name + 40], ["-105% 0px", "0% 0px"], { ...clamp, easing: EASE_OUT }),
                    }}
                  >
                    {name}
                  </div>
                </div>
                {credentials.map((line, i) => {
                  const s0 = T.credits + i * 14;
                  return (
                    <div
                      key={line}
                      style={{
                        marginTop: (i === 0 ? 8 : 4) * u,
                        fontFamily: BODY,
                        fontWeight: 500,
                        fontSize: 28 * u,
                        lineHeight: 1.3,
                        whiteSpace: "nowrap",
                        color: "rgba(255,255,255,.88)",
                        textShadow: "0 2px 12px rgba(0,0,0,.5)",
                        opacity: interpolate(frame, [s0, s0 + 16], [0, 1], clamp),
                        translate: interpolate(frame, [s0, s0 + 24], ["0px 14px", "0px 0px"], { ...clamp, easing: EASE_OUT }),
                      }}
                    >
                      {line}
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Title: locked to one line at its final spacing (nothing can reflow);
          each word rises out of a mask, sharpening as it settles. */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: height * 0.42 + 760 * u + 70 * u,
          display: "flex",
          justifyContent: "center",
          gap: "0.26em",
          whiteSpace: "nowrap",
          fontFamily: HEAD,
          fontWeight: 800,
          fontSize: 96 * u,
          lineHeight: 1.15,
          letterSpacing: "-0.035em",
        }}
      >
        {title.split(" ").map((word, i) => {
          const s = T.title + i * 9;
          return (
            <span key={i} style={{ display: "inline-block", overflow: "hidden", paddingBottom: "0.08em" }}>
              <span
                style={{
                  display: "inline-block",
                  translate: interpolate(frame, [s, s + 34], ["0px 105%", "0px 0%"], { ...clamp, easing: EASE_OUT }),
                  filter: `blur(${interpolate(frame, [s, s + 26], [6, 0], clamp) * u}px)`,
                  opacity: interpolate(frame, [s, s + 14], [0, 1], clamp),
                }}
              >
                {word}
              </span>
            </span>
          );
        })}
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: height * 0.42 + 760 * u + 200 * u,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 22 * u,
          opacity: interpolate(frame, [T.url, T.url + 20], [0, 1], clamp),
        }}
      >
        <div style={{ fontFamily: BODY, fontWeight: 600, fontSize: 46 * u, color: C.redBright, letterSpacing: "0.02em" }}>{url}</div>
        <div
          style={{
            height: 6 * u,
            borderRadius: 99,
            background: C.red,
            width: interpolate(frame, [T.url + 8, T.url + 48], [0, 420], { ...clamp, easing: EASE_OUT }) * u,
          }}
        />
      </div>

      <Grain />

      {/* Sound (audio/make_intro_audio.py, timed to CINEMA): music bed under the effects. */}
      <Audio src={music} volume={0.55} />
      <Audio src={sfx} volume={0.95} />
    </AbsoluteFill>
  );
};
