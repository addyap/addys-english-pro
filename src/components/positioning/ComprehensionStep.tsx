import React from 'react';
import { ArrowRight } from 'lucide-react';
import { READING, type ReadingText } from '@/data/positioningReading';
import { LISTENING, clipUrl, type ListeningClip } from '@/data/positioningListening';
import ClipPlayer from './ClipPlayer';
import { ChoiceQuestion, SectionSteps, card } from './shared';

/** One reading text or listening clip with its three questions. */
const ComprehensionStep: React.FC<{
  skill: 'reading' | 'listening';
  itemId: string;
  step: 0 | 1;
  answers: Record<string, number>;
  plays: number;
  onAnswer: (questionId: string, optionIndex: number) => void;
  onPlayStart: () => void;
  onNext: () => void;
}> = ({ skill, itemId, step, answers, plays, onAnswer, onPlayStart, onNext }) => {
  const item = skill === 'reading'
    ? READING.find((r) => r.id === itemId) as ReadingText
    : LISTENING.find((l) => l.id === itemId) as ListeningClip;
  const headingRef = React.useRef<HTMLHeadingElement>(null);
  const done = item.questions.every((q) => answers[q.id] !== undefined);

  React.useEffect(() => { headingRef.current?.focus(); }, [itemId]);

  return (
    <div className={card}>
      <SectionSteps current={skill} />
      <p className="text-xs sm:text-sm text-muted-foreground font-body">
        {skill === 'reading' ? 'Texte' : 'Extrait'} {step + 1} / 2 · {item.kind}
      </p>
      <h2 ref={headingRef} tabIndex={-1} className="mt-1 font-heading text-2xl font-bold text-primary outline-none">
        {skill === 'reading' ? 'Compréhension écrite' : 'Compréhension orale'}
      </h2>
      <p className="mt-1 mb-5 text-muted-foreground font-body">
        {skill === 'reading'
          ? 'Lisez le texte, puis répondez aux questions.'
          : 'Lisez les questions, puis écoutez. Vous pouvez écouter deux fois.'}
      </p>

      {skill === 'reading' ? (
        <article lang="en" className="rounded-xl border border-border bg-white p-5 sm:p-6 font-body text-[15px] leading-relaxed text-foreground">
          <h3 className="mb-3 font-semibold text-primary">{(item as ReadingText).title}</h3>
          {(item as ReadingText).body.split('\n\n').map((para, i) => (
            <p key={i} className="mt-3 first:mt-0 whitespace-pre-line">{para}</p>
          ))}
        </article>
      ) : (
        <>
          <p className="mb-3 text-sm text-foreground font-body">{(item as ListeningClip).context}</p>
          <ClipPlayer key={item.id} src={clipUrl(item.id)} plays={plays} onPlayStart={onPlayStart} />
        </>
      )}

      <div className="mt-8">
        {item.questions.map((q, i) => (
          <ChoiceQuestion key={q.id} id={q.id} n={i + 1} prompt={q.prompt} options={q.options}
            selected={answers[q.id]} onChoose={(o) => onAnswer(q.id, o)} />
        ))}
      </div>

      <div className="mt-8 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
        <p className="text-xs text-muted-foreground font-body" aria-live="polite">
          {done ? '' : 'Répondez aux trois questions pour continuer.'}
        </p>
        <button type="button" onClick={onNext} disabled={!done} className="btn-quiz-primary disabled:opacity-50 disabled:cursor-not-allowed">
          Continuer <ArrowRight className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};

export default ComprehensionStep;
