import React from "react";
import { Img, OffthreadVideo, Sequence } from "remotion";
import last from "../../blender/roundel-intro-last.png";
import clip from "../../blender/roundel-intro.webm";

/** Frames in the Blender entrance render (build_roundel.py --intro). */
export const ROUNDEL_FRAMES = 180;
/** The badge has landed face-on by this frame of the clip. */
export const ROUNDEL_LANDED = 105;

/**
 * The 3D Formations roundel turning in (rendered in video/blender/ with a
 * transparent background), then holding on its last frame. Size and placement
 * come from the parent; the clip's own frame is 900×1028.
 */
export const Roundel3D: React.FC<{ width: number; style?: React.CSSProperties; rate?: number }> = ({ width, style, rate = 1 }) => {
  const height = (width * 1028) / 900;
  const frames = Math.round(ROUNDEL_FRAMES / rate); // lands at ROUNDEL_LANDED / rate
  return (
    <div style={{ position: "absolute", width, height, ...style }}>
      <Sequence durationInFrames={frames} layout="none">
        <OffthreadVideo src={clip} transparent muted playbackRate={rate} style={{ width, height }} />
      </Sequence>
      <Sequence from={frames} layout="none">
        <Img src={last} style={{ width, height }} />
      </Sequence>
    </div>
  );
};
