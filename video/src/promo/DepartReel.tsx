import React from "react";
import { AbsoluteFill, Audio, Freeze, OffthreadVideo, Sequence, interpolate, useCurrentFrame } from "remotion";
import { C, EASE_OUT, HEAD, clamp, useUnit } from "../brand";
import station from "../../blender/tube/station.mp4";
import ride from "../../blender/tube/ride.mp4";
import score from "../../sfx/depart-score.wav";

/**
 * The departure reel (9:16, 25.5 s): an ad with one question and one answer.
 * "Vous voulez apprendre l'anglais en 2027 ?" -> the train comes in, the doors
 * open -> three ways to learn, where, with whom -> "Contactez-moi".
 *
 * Almost every word is part of the 3D set (blender/tube.py): the departure
 * board, the station walls, the poster. 120 bpm: 15 frames a beat, and each
 * stop of the ride is one bar.
 */
const RIDE = 270;
const RIDE_FRAMES = 450;
export const DEPART_FRAMES = 765;

const fill: React.CSSProperties = { width: "100%", height: "100%", objectFit: "cover" };

/** Reasons to get on, one per beat, while the doors open. */
const REASONS = [
  { at: 195, text: "Pour le travail" },
  { at: 210, text: "Pour voyager" },
  { at: 225, text: "Pour un examen" },
];

const Reasons: React.FC = () => {
  const f = useCurrentFrame();
  const u = useUnit();
  const out = interpolate(f, [262, 274], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 640 * u, display: "flex", flexDirection: "column", alignItems: "center", gap: 26 * u, opacity: 1 - out, scale: 1 + 0.25 * out }}>
      {REASONS.map((r, i) => {
        const p = interpolate(f, [r.at, r.at + 11], [0, 1], { ...clamp, easing: EASE_OUT });
        return (
          <div
            key={r.text}
            style={{
              padding: `${22 * u}px ${46 * u}px ${28 * u}px`,
              borderRadius: 18 * u,
              background: i === 1 ? C.red : C.ink,
              color: C.white,
              fontFamily: HEAD,
              fontWeight: 800,
              fontSize: 104 * u,
              lineHeight: 1,
              letterSpacing: "-0.03em",
              whiteSpace: "nowrap",
              boxShadow: `0 ${18 * u}px ${46 * u}px rgba(10,12,30,.35)`,
              opacity: interpolate(f, [r.at, r.at + 3], [0, 1], clamp),
              translate: `${(1 - p) * (i % 2 ? -260 : 260) * u}px 0px`,
            }}
          >
            {r.text}
          </div>
        );
      })}
    </div>
  );
};

const RideShot: React.FC = () => {
  const f = useCurrentFrame();
  const clip = <OffthreadVideo src={ride} muted style={fill} />;
  // Boarding: we arrive at the window as the station dissolves.
  return (
    <AbsoluteFill style={{ opacity: interpolate(f, [0, 12], [0, 1], clamp), scale: interpolate(f, [0, 20], [0.86, 1], { ...clamp, easing: EASE_OUT }) }}>
      {f < RIDE_FRAMES ? clip : <Freeze frame={RIDE_FRAMES - 1}>{clip}</Freeze>}
    </AbsoluteFill>
  );
};

export const DepartReel: React.FC = () => (
  <AbsoluteFill style={{ background: C.ink }}>
    <Audio src={score} />
    <Sequence durationInFrames={RIDE + 24} name="Station">
      <OffthreadVideo src={station} muted style={fill} />
      <Reasons />
    </Sequence>
    <Sequence from={RIDE} name="Ride">
      <RideShot />
    </Sequence>
  </AbsoluteFill>
);
