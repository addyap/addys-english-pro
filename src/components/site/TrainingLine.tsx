import React, { useEffect, useRef, useState } from 'react';
import { Reveal } from '@/components/motion/Reveal';
import LazyVideo from '@/components/site/LazyVideo';
import { Train } from '@/components/HeroMindTheGap';
import { TRAINING_STEPS } from '@/data/trainingSteps';

/*
 * The homepage's "cinq arrêts": the five steps on the line, and the film of
 * the same five steps. On wide screens a train (the hero's) runs the line in
 * step with the film: it pulls into stop 1 when the line comes into view,
 * then into each stop as the film reaches that step, and parks at the last
 * one when the film ends. Scrubbing the film moves it too. Hidden on phones,
 * where the line is vertical and the film sits below it.
 */

// The film's timing (video/src/training): a 3 s intro, then 4 s per step.
const FILM_INTRO_S = 3;
const FILM_STEP_S = 4;

const stepAt = (t: number) =>
  Math.max(0, Math.min(TRAINING_STEPS.length - 1, Math.floor((t - FILM_INTRO_S) / FILM_STEP_S)));

export default function TrainingLine() {
  const line = useRef<HTMLDivElement>(null);
  // -1: waiting off the line, until it comes into view.
  const [at, setAt] = useState(-1);

  useEffect(() => {
    const el = line.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setAt((a) => (a < 0 ? 0 : a)); io.disconnect(); }
    }, { threshold: 0.6 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const follow = (e: React.SyntheticEvent<HTMLVideoElement>) => setAt(stepAt(e.currentTarget.currentTime));

  return (
    <>
      <div ref={line} className="steps-rails">
        <ol className="line-steps line-steps--row">
          {TRAINING_STEPS.map((step, i) => (
            <li key={step.title} className={i === at ? 'is-here' : undefined}>
              <span className="step-num">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="h3 mt-2">{step.title}</h3>
              <p className="mt-2 text-[.9375rem] leading-relaxed body-muted">{step.body}</p>
            </li>
          ))}
        </ol>
        <Train className={`steps-train${at < 0 ? ' is-waiting' : ''}`} style={{ ['--at' as string]: Math.max(at, 0) }} />
      </div>
      {/* The same five steps as a short film (rendered from src/data/trainingSteps.ts in video/). */}
      <Reveal as="figure" className="mx-auto mt-14 max-w-4xl">
        <div className="photo aspect-video shadow-[var(--shadow-floating)]">
          <LazyVideo
            src="/video/formation-5-etapes.mp4"
            poster="/video/formation-5-etapes.webp"
            width={1280}
            height={720}
            label="Film de 26 secondes : les cinq étapes d'une formation, du premier appel au bilan"
            className="h-full w-full"
            onTimeUpdate={follow}
            onSeeked={follow}
            onEnded={() => setAt(TRAINING_STEPS.length - 1)}
          />
        </div>
        <figcaption className="photo-caption">Le trajet en 26 secondes</figcaption>
      </Reveal>
    </>
  );
}
