import React from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, useVideoConfig } from "remotion";
import { C, useUnit } from "../brand";
import last from "../../blender/logo-sting-last.png";
import clip from "../../blender/logo-sting.webm";
import click from "../../sfx/click.wav";

/** Frames in the Blender render (blender/build_logo.py, FRAMES). */
const CLIP_FRAMES = 150;
/** The arrow lands on this frame of the clip (build_logo.py, ARROW_LAND). */
const ARROW_LAND = 78;
export const LOGO_STING_FRAMES = 180;

/**
 * The antony addy wordmark in 3D: the letters flip up into place, the copper
 * arrow shoots in, a glint sweeps across, then it holds. Rendered in Blender
 * with a transparent background (1920×1080), laid on the site's paper here.
 * Works in every format: the clip scales to the frame width.
 */
export const LogoSting: React.FC = () => {
  const { width, height } = useVideoConfig();
  const u = useUnit();
  const landscape = width > height;

  // The clip frame is 1920×1080 with the wordmark ~65% of its width.
  const clipW = landscape ? width : width * 1.25;
  const clipH = (clipW * 1080) / 1920;

  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 45%, ${C.paper} 0%, ${C.paper} 45%, ${C.sand} 100%)` }}>
      <div
        style={{
          position: "absolute",
          left: (width - clipW) / 2,
          top: (height - clipH) / 2,
          width: clipW,
          height: clipH,
          // A soft contact shadow under the letters (the render has none).
          filter: `drop-shadow(0 ${18 * u}px ${22 * u}px rgba(17, 22, 49, 0.16))`,
        }}
      >
        <Sequence durationInFrames={CLIP_FRAMES} layout="none">
          <OffthreadVideo src={clip} transparent muted style={{ width: clipW, height: clipH }} />
        </Sequence>
        <Sequence from={CLIP_FRAMES} layout="none">
          <Img src={last} style={{ width: clipW, height: clipH }} />
        </Sequence>
      </div>

      <Sequence from={ARROW_LAND - 2} layout="none">
        <Audio src={click} volume={0.8} />
      </Sequence>
    </AbsoluteFill>
  );
};
