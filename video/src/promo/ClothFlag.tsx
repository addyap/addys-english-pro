import React from "react";
import { Loop, OffthreadVideo } from "remotion";
import england from "../../blender/flag-england.webm";
import union from "../../blender/flag-union.webm";
import type { FlagKind } from "./Flag";

/*
 * The flags rendered as cloth in Blender (video/blender/build_flag.py), as
 * transparent 5 s loops. Each clip has padding around the cloth for the folds;
 * BOXES is where the cloth sits in the frame (measured over the whole loop),
 * so `width` sizes the cloth itself.
 */
const CLIPS = { union, england };
const FRAME = { union: [1400, 826], england: [1400, 991] } as const;
const BOXES = { union: [136, 92, 1292, 750], england: [135, 114, 1292, 895] } as const;
const LOOP_FRAMES = 150;

/** Height of the cloth for a given width (for layout). */
export const clothHeight = (kind: FlagKind, width: number) => {
  const [x0, y0, x1, y1] = BOXES[kind];
  return (width * (y1 - y0)) / (x1 - x0);
};

export const ClothFlag: React.FC<{ kind: FlagKind; width: number }> = ({ kind, width }) => {
  const [x0, y0, x1] = BOXES[kind];
  const k = width / (x1 - x0);
  const [fw, fh] = FRAME[kind];
  return (
    <div style={{ position: "relative", width, height: clothHeight(kind, width) }}>
      <div style={{ position: "absolute", left: -x0 * k, top: -y0 * k, width: fw * k, height: fh * k }}>
        <Loop durationInFrames={LOOP_FRAMES} layout="none">
          <OffthreadVideo src={CLIPS[kind]} transparent muted style={{ width: fw * k, height: fh * k }} />
        </Loop>
      </div>
    </div>
  );
};
