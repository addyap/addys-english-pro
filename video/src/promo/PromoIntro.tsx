import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { z } from "zod";
import { BODY, C, EASE_OUT, HEAD, Station, clamp, useUnit } from "../brand";
import { ClothFlag, clothHeight } from "./ClothFlag";
import { Grain } from "./Grain";
import { ROUNDEL_LANDED, Roundel3D } from "./Roundel3D";
import click from "../../sfx/click.wav";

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
  end: 430, // ~14.3 s: the address is clicked at url + 66, then a hold
};
export const promoIntroFrames = (look: "site" | "cinema") =>
  look === "cinema" ? CINEMA.end : PROMO_INTRO_FRAMES;

const PHOTO = "lovable-uploads/4cd831d2-27d6-4dbd-abcf-edcee4b0d28a.png"; // 960×960, smiling at the desk

export const PromoIntro: React.FC<PromoIntroProps> = (props) =>
  props.look === "site" ? <SiteIntro {...props} /> : <CinemaIntro {...props} />;

/** Title words rising in one after another. */
const RisingWords: React.FC<{
  text: string;
  start: number;
  style: React.CSSProperties;
}> = ({ text, start, style }) => {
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
              translate: interpolate(
                frame,
                [s, s + 22],
                ["0px 0.55em", "0px 0em"],
                { ...clamp, easing: EASE_OUT },
              ),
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
  const flagW =
    maxW * Math.min(1, clothHeight("union", maxW) / clothHeight(flag, maxW));
  const flagH = clothHeight(flag, flagW);
  const flagTop = 150 * u;
  const railY = height * 0.885;
  const railW = width - pad * 2;
  const draw = interpolate(frame, [0, 40], [0, 1], {
    ...clamp,
    easing: EASE_OUT,
  });
  const photoTop = flagTop + flagH - 110 * u;
  const photoW = 640 * u;
  const photoH = 700 * u;
  const ROUNDEL_AT = 62;

  return (
    <AbsoluteFill
      style={{ background: C.paper, fontFamily: BODY, color: C.ink }}
    >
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
          translate: interpolate(frame, [34, 70], ["0px 120px", "0px 0px"], {
            ...clamp,
            easing: EASE_OUT,
          }),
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
          style={{
            left: width - pad - 440 * u,
            top: photoTop - 150 * u,
            filter: "drop-shadow(0 26px 34px rgba(17,22,49,.35))",
          }}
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
          translate: interpolate(frame, [150, 172], ["0px 20px", "0px 0px"], {
            ...clamp,
            easing: EASE_OUT,
          }),
        }}
      >
        {url}
      </div>

      {/* The line: draws in first, stations light up, terminus fills at the end. */}
      <div
        style={{
          position: "absolute",
          left: pad,
          top: railY,
          width: railW * draw,
          height: 10 * u,
          borderRadius: 99,
          background: C.red,
        }}
      />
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
            scale={
              end
                ? interpolate(frame, [160, 168, 176], [1, 1.3, 1.1], clamp)
                : pop
            }
          />
        );
      })}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* B. Cinematic: dark, deep, slow.                                     */
/* ------------------------------------------------------------------ */
const CinemaIntro: React.FC<PromoIntroProps> = ({
  flag,
  title,
  url,
  name,
  credentials = [],
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const u = useUnit();
  const T = CINEMA;
  const ROUNDEL_AT = T.roundelAt;
  const lift = interpolate(frame, [T.lift, T.lift + 60], [0, 1], {
    ...clamp,
    easing: EASE_OUT,
  }); // roundel moves up, photo appears

  // A big banner across the upper half: wider than the frame but whole enough
  // to read as the flag, fading into the ink below.
  const flagW = width * 1.55;

  const roundelW = interpolate(lift, [0, 1], [820, 470]) * u;
  const roundelTop = interpolate(lift, [0, 1], [height * 0.25, height * 0.075]);
  // Final layout, top to bottom: badge, the address on its line, photo, title.
  const photoTop = height * 0.455;
  const badgeBottom = height * 0.075 + 470 * u * 1.02; // visible bottom of the landed badge

  return (
    <AbsoluteFill
      style={{
        background: "#05070f",
        fontFamily: BODY,
        color: C.white,
        overflow: "hidden",
      }}
    >
      {/* The flag: slow push-in, dims and softens as the badge takes the stage. */}
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "flex-start",
          paddingTop: height * 0.05,
          WebkitMaskImage:
            "linear-gradient(180deg, #000 0%, #000 38%, transparent 66%)",
          maskImage:
            "linear-gradient(180deg, #000 0%, #000 38%, transparent 66%)",
          opacity: interpolate(
            frame,
            [0, 40, 110, 200],
            [0, 0.85, 0.6, 0.38],
            clamp,
          ),
          scale: interpolate(frame, [0, T.end], [1.18, 1.0], clamp),
          filter: `blur(${interpolate(frame, [80, 190], [0, 7], clamp)}px) saturate(1.1)`,
        }}
      >
        <ClothFlag kind={flag} width={flagW} />
      </AbsoluteFill>
      {/* Ink grade over the flag, darker at the bottom where the text sits. */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(10,13,32,.25) 0%, rgba(10,13,32,.45) 45%, rgba(10,13,32,.0) 100%)",
        }}
      />

      {/* A soft pool of light behind the badge. */}
      <div
        style={{
          position: "absolute",
          left: width / 2 - 520 * u,
          top: roundelTop + roundelW * 0.55 - 520 * u,
          width: 1040 * u,
          height: 1040 * u,
          borderRadius: "50%",
          background:
            "radial-gradient(closest-side, rgba(231,106,93,.28), rgba(231,106,93,0) 70%)",
          opacity: interpolate(
            frame,
            [ROUNDEL_AT + 45, ROUNDEL_AT + ROUNDEL_LANDED],
            [0, 1],
            clamp,
          ),
        }}
      />

      <Sequence from={ROUNDEL_AT} layout="none">
        <Roundel3D
          width={roundelW}
          style={{
            left: width / 2 - roundelW / 2,
            top: roundelTop,
            filter: "drop-shadow(0 40px 60px rgba(0,0,0,.55))",
          }}
        />
      </Sequence>

      {/* Antony, revealed under the badge. */}
      <div
        style={{
          position: "absolute",
          left: width / 2 - 350 * u,
          top: photoTop,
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
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "center 25%",
            scale: interpolate(frame, [T.lift, T.end], [1.15, 1.02], clamp),
          }}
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
                background:
                  "linear-gradient(180deg, rgba(5,7,15,0) 0%, rgba(5,7,15,.75) 40%, rgba(5,7,15,.96) 100%)",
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
                      [
                        T.name,
                        T.name + 26,
                        T.credits,
                        T.credits +
                          30 +
                          14 * Math.max(0, credentials.length - 1),
                      ],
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
                      translate: interpolate(
                        frame,
                        [T.name + 8, T.name + 40],
                        ["-105% 0px", "0% 0px"],
                        { ...clamp, easing: EASE_OUT },
                      ),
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
                        opacity: interpolate(
                          frame,
                          [s0, s0 + 16],
                          [0, 1],
                          clamp,
                        ),
                        translate: interpolate(
                          frame,
                          [s0, s0 + 24],
                          ["0px 14px", "0px 0px"],
                          { ...clamp, easing: EASE_OUT },
                        ),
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
          top: photoTop + 760 * u + 70 * u,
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
            <span
              key={i}
              style={{
                display: "inline-block",
                overflow: "hidden",
                paddingBottom: "0.08em",
              }}
            >
              <span
                style={{
                  display: "inline-block",
                  translate: interpolate(
                    frame,
                    [s, s + 34],
                    ["0px 105%", "0px 0%"],
                    { ...clamp, easing: EASE_OUT },
                  ),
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
      <AddressStation
        url={url}
        start={T.url}
        top={badgeBottom}
        bottom={photoTop}
      />

      <Grain />
    </AbsoluteFill>
  );
};

/**
 * The address as a station on the red line between the badge and the photo:
 * the line draws down from the badge, the pill opens out from its dot, the
 * letters rise in, a light sweeps across, and the dot keeps pulsing.
 */
export const AddressStation: React.FC<{
  url: string;
  start: number;
  top: number;
  bottom: number;
}> = ({ url, start, top, bottom }) => {
  const frame = useCurrentFrame();
  const { width } = useVideoConfig();
  const u = useUnit();
  const f = frame - start;
  const pillH = 116 * u;
  const mid = (top + bottom) / 2;
  const pillTop = mid - pillH / 2;
  const gap = 10 * u;
  const lineIn = interpolate(f, [0, 16], [0, 1], {
    ...clamp,
    easing: EASE_OUT,
  });
  const lineOut = interpolate(f, [14, 30], [0, 1], {
    ...clamp,
    easing: EASE_OUT,
  });
  const open = interpolate(f, [10, 34], [0, 1], { ...clamp, easing: EASE_OUT });
  const dot = interpolate(f, [6, 14], [0, 1], { ...clamp, easing: EASE_OUT });
  // The cursor glides in and clicks; the click sets off the light sweep.
  const CLICK = 66;
  const sweep = interpolate(f, [CLICK + 2, CLICK + 30], [-0.4, 1.4], clamp);
  const press = interpolate(
    f,
    [CLICK - 1, CLICK + 2, CLICK + 14],
    [1, 0.95, 1],
    {
      ...clamp,
      easing: EASE_OUT,
    },
  );
  const flash = interpolate(
    f,
    [CLICK, CLICK + 3, CLICK + 30],
    [0, 1, 0],
    clamp,
  );
  const glide = interpolate(f, [38, CLICK - 3], [0, 1], {
    ...clamp,
    easing: Easing.bezier(0.45, 0, 0.2, 1),
  });
  const tipX = width / 2 + 150 * u;
  const tipY = mid + 34 * u;
  const curX = tipX + (1 - glide) * 330 * u;
  const curY =
    tipY + (1 - glide) * 560 * u - Math.sin(Math.PI * glide) * 70 * u;
  const curScale = interpolate(
    f,
    [CLICK - 1, CLICK + 2, CLICK + 9],
    [1, 0.84, 1],
    clamp,
  );
  const ripple = interpolate(f, [CLICK, CLICK + 22], [0, 1], {
    ...clamp,
    easing: EASE_OUT,
  });
  const dotIdx = url.lastIndexOf(".");
  const chars = [...url];
  const line = (y0: number, len: number): React.CSSProperties => ({
    position: "absolute",
    left: width / 2 - 3 * u,
    top: y0,
    width: 6 * u,
    height: Math.max(0, len),
    borderRadius: 99,
    background: `linear-gradient(180deg, ${C.red}, ${C.redBright})`,
    boxShadow: "0 0 18px rgba(231,106,93,.55)",
  });
  // Pulse rings from the dot, every second once it has landed.
  const pulse = f > 14 ? ((f - 14) % 30) / 30 : -1;

  return (
    <>
      <div style={line(top + gap, (pillTop - gap - (top + gap)) * lineIn)} />
      <div
        style={{
          ...line(
            pillTop + pillH + gap,
            (bottom - gap - (pillTop + pillH + gap)) * lineOut,
          ),
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: pillTop,
          height: pillH,
          display: "flex",
          justifyContent: "center",
        }}
      >
        {/* Opens out from the centre (clipped here, so the border clips with it). */}
        <div
          style={{
            clipPath:
              open < 1
                ? `inset(0 ${(1 - open) * 50}% 0 ${(1 - open) * 50}% round ${pillH / 2}px)`
                : "none",
            opacity: interpolate(f, [10, 18], [0, 1], clamp),
          }}
        >
          <div
            style={{
              position: "relative",
              height: pillH,
              display: "flex",
              alignItems: "center",
              gap: 26 * u,
              padding: `0 ${52 * u}px 0 ${36 * u}px`,
              borderRadius: 99,
              background:
                "linear-gradient(180deg, rgba(30,36,70,.85), rgba(12,15,34,.85))",
              border: `${2 * u}px solid rgba(231,106,93,${0.35 + 0.5 * open + 0.15 * flash})`,
              boxShadow: `0 20px 60px rgba(0,0,0,.5), 0 0 ${60 * open + 70 * flash}px rgba(231,106,93,${0.3 + 0.35 * flash}), inset 0 1px 0 rgba(255,255,255,.12)`,
              scale: press,
              overflow: "hidden",
              boxSizing: "border-box",
            }}
          >
            {/* Station dot with a pulse. */}
            <div
              style={{
                position: "relative",
                width: 32 * u,
                height: 32 * u,
                flex: "none",
                scale: dot,
              }}
            >
              {pulse >= 0 && (
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    borderRadius: "50%",
                    border: `${3 * u}px solid ${C.redBright}`,
                    scale: 1 + pulse * 1.6,
                    opacity: 0.8 * (1 - pulse),
                  }}
                />
              )}
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  borderRadius: "50%",
                  background: C.white,
                  border: `${8 * u}px solid ${C.red}`,
                }}
              />
            </div>
            <div
              style={{
                display: "flex",
                fontFamily: BODY,
                fontWeight: 600,
                fontSize: 56 * u,
                letterSpacing: "0.005em",
                whiteSpace: "pre",
              }}
            >
              {chars.map((ch, i) => {
                const s0 = 16 + i * 1.3;
                return (
                  <span
                    key={i}
                    style={{
                      display: "inline-block",
                      overflow: "hidden",
                      lineHeight: 1.2,
                    }}
                  >
                    <span
                      style={{
                        display: "inline-block",
                        color:
                          dotIdx >= 0 && i >= dotIdx ? C.redBright : C.white,
                        translate: interpolate(
                          f,
                          [s0, s0 + 16],
                          ["0px 110%", "0px 0%"],
                          { ...clamp, easing: EASE_OUT },
                        ),
                        opacity: interpolate(f, [s0, s0 + 8], [0, 1], clamp),
                      }}
                    >
                      {ch}
                    </span>
                  </span>
                );
              })}
            </div>
            {/* Light sweep across the glass. */}
            <div
              style={{
                position: "absolute",
                top: 0,
                bottom: 0,
                left: `${sweep * 100}%`,
                width: "30%",
                translate: "-50% 0",
                background:
                  "linear-gradient(100deg, rgba(255,255,255,0) 0%, rgba(255,255,255,.28) 50%, rgba(255,255,255,0) 100%)",
                pointerEvents: "none",
              }}
            />
          </div>
        </div>
      </div>

      {/* Click ripple. */}
      {f >= CLICK && ripple < 1 && (
        <div
          style={{
            position: "absolute",
            left: tipX - 60 * u,
            top: tipY - 60 * u,
            width: 120 * u,
            height: 120 * u,
            borderRadius: "50%",
            border: `${4 * u}px solid ${C.redBright}`,
            background: "rgba(231,106,93,.18)",
            scale: 0.2 + ripple * 1.6,
            opacity: 0.9 * (1 - ripple),
          }}
        />
      )}
      {/* The pointer (its tip is the hotspot). */}
      <svg
        viewBox="0 0 24 24"
        style={{
          position: "absolute",
          left: curX - 4 * u,
          top: curY - 2 * u,
          width: 72 * u,
          height: 72 * u,
          overflow: "visible",
          opacity: interpolate(f, [38, 46], [0, 1], clamp),
          scale: curScale,
          transformOrigin: "6% 3%",
          filter: "drop-shadow(0 6px 10px rgba(0,0,0,.55))",
        }}
      >
        <path
          d="M2 1 L2 19.5 L6.6 15.2 L9.6 22 L12.8 20.6 L9.9 13.9 L16.2 13.9 Z"
          fill="#fff"
          stroke="#111"
          strokeWidth={1.3}
          strokeLinejoin="round"
        />
      </svg>
      <Sequence from={start + CLICK} layout="none">
        <Audio src={click} volume={1} />
      </Sequence>
    </>
  );
};
