import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import React from "react";
import data from "../data.json";
import { Intro } from "./Intro";
import { Outro } from "./Outro";
import { STEP_FRAMES, Steps } from "./Steps";

export const INTRO_FRAMES = 90;
export const OUTRO_FRAMES = 120;
export const STEPS_FRAMES = data.steps.length * STEP_FRAMES;
const FADE = 15;

/** Intro hard-cuts into the steps (the rail carries over); steps fade to the terminus. */
export const TRAINING_FRAMES = INTRO_FRAMES + STEPS_FRAMES + OUTRO_FRAMES - FADE;

export const TrainingFilm: React.FC = () => (
  <TransitionSeries>
    <TransitionSeries.Sequence name="Intro" durationInFrames={INTRO_FRAMES}>
      <Intro />
    </TransitionSeries.Sequence>
    <TransitionSeries.Sequence name="Steps" durationInFrames={STEPS_FRAMES}>
      <Steps />
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: FADE })} />
    <TransitionSeries.Sequence name="Terminus" durationInFrames={OUTRO_FRAMES}>
      <Outro />
    </TransitionSeries.Sequence>
  </TransitionSeries>
);
