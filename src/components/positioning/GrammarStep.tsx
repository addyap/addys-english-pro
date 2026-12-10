import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { QUESTIONS, QUESTIONS_PER_LEVEL, type Level } from '@/data/positioningTest';
import { DONT_KNOW } from '@/data/positioningLogic';
import { SectionSteps, card } from './shared';
import { optionClass, seededOrder } from './choices';

/** One question of the adaptive grammar section; the parent decides what comes next. */
const GrammarStep: React.FC<{
  level: Level;
  index: number;
  /** How many levels the learner has already finished, for the help line. */
  levelsDone: number;
  selected: number | undefined;
  onChoose: (optionIndex: number) => void;
  onBack: () => void;
}> = ({ level, index, levelsDone, selected, onChoose, onBack }) => {
  const q = QUESTIONS.filter((x) => x.level === level)[index];
  const order = React.useMemo(() => seededOrder(q.id), [q.id]);
  const headingRef = React.useRef<HTMLParagraphElement>(null);
  const [before, after] = q.prompt.split('___');
  const first = levelsDone === 0 && index === 0;

  // Move focus to each new question so keyboard and screen-reader users follow. The first
  // one arrives with the section, while the card scrolls smoothly into view: don't jump it.
  React.useEffect(() => { headingRef.current?.focus({ preventScroll: first }); }, [q.id, first]);

  return (
    <div className={card}>
      <SectionSteps current="grammar" />
      <div className="flex items-center justify-between text-xs sm:text-sm text-muted-foreground font-body mb-2">
        <span>Question {index + 1} / {QUESTIONS_PER_LEVEL}</span>
        <span className="font-semibold text-primary">Niveau {level}</span>
      </div>
      <div className="h-2 rounded-full bg-muted overflow-hidden mb-6" role="progressbar"
        aria-valuemin={0} aria-valuemax={QUESTIONS_PER_LEVEL} aria-valuenow={index}
        aria-label={`Progression dans le niveau ${level}`}>
        <div className="h-full bg-accent transition-all duration-300" style={{ width: `${(index / QUESTIONS_PER_LEVEL) * 100}%` }} />
      </div>

      <p ref={headingRef} tabIndex={-1} className="text-xl sm:text-2xl font-semibold text-primary font-heading mb-6 leading-snug outline-none" lang="en">
        {before}
        <span className="inline-block min-w-[4.5rem] border-b-2 border-accent mx-1 align-baseline" aria-hidden="true">&nbsp;</span>
        <span className="sr-only" lang="fr">(blanc à compléter)</span>
        {after}
      </p>

      {/* Keyed by question so each one gets fresh buttons: reused ones carried the
          last tap's hover/focus look onto the next question, like a pre-selected answer. */}
      <div key={q.id} className="grid sm:grid-cols-2 gap-3" role="group" aria-label="Choisissez la bonne réponse">
        {order.map((optIdx) => (
          <button key={optIdx} type="button" lang="en" aria-pressed={selected === optIdx}
            onClick={() => onChoose(optIdx)} className={optionClass(selected === optIdx)}>
            {q.options[optIdx]}
          </button>
        ))}
      </div>
      <button type="button" aria-pressed={selected === DONT_KNOW} onClick={() => onChoose(DONT_KNOW)}
        className={`mt-3 w-full rounded-xl border-2 border-dashed px-4 py-3 text-sm font-body transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
          selected === DONT_KNOW ? 'border-accent bg-accent/10 font-semibold text-primary' : 'border-border text-muted-foreground hover:border-primary/40 hover:text-primary'
        }`}>
        Je ne sais pas
      </button>
      {first && (
        <p className="mt-3 text-sm text-muted-foreground font-body">Si vous ne savez pas, dites-le : c'est plus utile que deviner.</p>
      )}

      <div className="mt-6 flex items-center justify-between">
        <button type="button" onClick={onBack} disabled={index === 0}
          className="inline-flex min-h-[44px] items-center gap-1.5 text-sm text-muted-foreground hover:text-primary disabled:invisible font-body">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Question précédente
        </button>
        <span className="text-xs text-muted-foreground font-body">Cliquez sur une réponse pour continuer</span>
      </div>
    </div>
  );
};

export default GrammarStep;
