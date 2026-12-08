import React from 'react';
import { ArrowRight } from 'lucide-react';
import { QUESTIONS, QUESTIONS_PER_LEVEL } from '@/data/positioningTest';
import {
  decodeEnrolled,
  grammarLevel,
  grammarScores,
  nextGrammarLevel,
  pickListening,
  pickPrompts,
  pickReading,
  startLevel,
} from '@/data/positioningLogic';
import { trackEvent } from '@/lib/analytics';
import ProfileStep from './ProfileStep';
import GrammarStep from './GrammarStep';
import ComprehensionStep from './ComprehensionStep';
import OralStep from './OralStep';
import ResultStep from './ResultStep';
import { card } from './shared';
import { initialState, loadState, saveState, type Phase, type TestState } from './state';

/*
 * The free positioning test, v2: profile, adaptive grammar, reading,
 * listening and a recorded oral that Antony reviews. Progress is saved in the
 * browser so a reload doesn't lose answers; recordings live in memory only.
 * See docs/test-de-positionnement-blueprint.md.
 */

const ADVANCE_MS = 280;

const PHASE_LABEL: Partial<Record<Phase, string>> = {
  profile: 'au profil',
  grammar: 'à la grammaire',
  reading: 'à la lecture',
  listening: "à l'écoute",
  oral: "à l'oral",
};

/** Fills in the learner's details from Antony's ?inscrit= link. */
function withEnrolled(s: TestState, code: string | null): TestState {
  const e = decodeEnrolled(code);
  if (!e) return s;
  return {
    ...s,
    enrolledCode: code,
    profile: { ...s.profile, enrolled: true, enrolledName: e.name, enrolledCompany: e.company, enrolledCourse: e.course },
  };
}

const PositioningQuiz: React.FC = () => {
  const [s, setS] = React.useState<TestState>(initialState);
  const [resumable, setResumable] = React.useState<TestState | null>(null);
  const enrolledCode = React.useRef<string | null>(null);
  const stateRef = React.useRef(s);
  stateRef.current = s;
  const topRef = React.useRef<HTMLDivElement>(null);
  const advanceTimer = React.useRef<number | null>(null);

  React.useEffect(() => {
    const code = new URLSearchParams(window.location.search).get('inscrit');
    enrolledCode.current = decodeEnrolled(code) ? code : null;
    const saved = loadState();
    if (saved?.phase === 'result') setS(withEnrolled(saved, enrolledCode.current));
    else if (saved && saved.phase !== 'intro') setResumable(saved);
    return () => { if (advanceTimer.current) window.clearTimeout(advanceTimer.current); };
  }, []);

  React.useEffect(() => {
    if (s.phase !== 'intro') saveState(s);
  }, [s]);

  const scrollTop = () => topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const go = (next: TestState) => {
    setS(next);
    scrollTop();
  };

  const start = (resume?: TestState) => {
    if (resume) {
      trackEvent('positioning_test_resume', { phase: resume.phase });
      go(withEnrolled(resume, enrolledCode.current));
    } else {
      trackEvent('positioning_test_start', { enrolled: !!enrolledCode.current });
      go(withEnrolled({ ...initialState(), phase: 'profile', startedAt: Date.now() }, enrolledCode.current));
    }
    setResumable(null);
  };

  const restart = () => {
    saveState(null);
    setS(initialState());
    setResumable(null);
    scrollTop();
  };

  const section = (name: string, extra: Record<string, unknown> = {}) =>
    trackEvent('positioning_test_section', { section: name, ...extra });

  // ── Profile ──
  const profileDone = () => {
    section('profile', { selfAssessment: s.profile.selfAssessment, enrolled: s.profile.enrolled });
    go({ ...s, phase: 'grammar', grammarPath: [startLevel(s.profile.selfAssessment)], grammarIndex: 0, grammarAnswers: {} });
  };

  // ── Grammar: one level of 10 at a time, then up or down ──
  const grammarLvl = s.grammarPath[s.grammarPath.length - 1];

  const chooseGrammar = (optionIndex: number) => {
    const cur = stateRef.current;
    const level = cur.grammarPath[cur.grammarPath.length - 1];
    const q = QUESTIONS.filter((x) => x.level === level)[cur.grammarIndex];
    setS({ ...cur, grammarAnswers: { ...cur.grammarAnswers, [q.id]: optionIndex } });
    if (advanceTimer.current) window.clearTimeout(advanceTimer.current);
    advanceTimer.current = window.setTimeout(() => {
      const now = stateRef.current;
      if (now.grammarIndex + 1 < QUESTIONS_PER_LEVEL) {
        setS({ ...now, grammarIndex: now.grammarIndex + 1 });
        return;
      }
      const scores = grammarScores(now.grammarAnswers);
      trackEvent('positioning_test_level', { level, score: scores[level] ?? 0 });
      const next = nextGrammarLevel(scores, level);
      if (next) {
        setS({ ...now, grammarPath: [...now.grammarPath, next], grammarIndex: 0 });
        return;
      }
      const reached = grammarLevel(scores);
      section('grammar', { level: reached ?? 'pre-A1', levels: now.grammarPath.length });
      go({
        ...now,
        phase: 'reading',
        readingIds: pickReading(reached),
        listeningIds: pickListening(reached),
        compStep: 0,
        compAnswers: {},
        plays: {},
      });
    }, ADVANCE_MS);
  };

  const grammarBack = () => {
    if (advanceTimer.current) window.clearTimeout(advanceTimer.current);
    if (s.grammarIndex > 0) setS({ ...s, grammarIndex: s.grammarIndex - 1 });
  };

  // ── Reading and listening: two items each ──
  const compNext = (skill: 'reading' | 'listening') => {
    if (s.compStep === 0) return go({ ...s, compStep: 1 });
    section(skill);
    if (skill === 'reading') return go({ ...s, phase: 'listening', compStep: 0 });
    go({ ...s, phase: 'oral', oralPrompts: s.oralPrompts ?? pickPrompts() });
  };

  const compIds = s.phase === 'reading' ? s.readingIds : s.phase === 'listening' ? s.listeningIds : null;

  return (
    <div ref={topRef} className="scroll-mt-24">
      {s.phase === 'intro' && <Intro resumable={resumable} onStart={() => start()} onResume={start} />}

      {s.phase === 'profile' && (
        <ProfileStep
          profile={s.profile}
          enrolledName={s.enrolledCode ? s.profile.enrolledName : null}
          onChange={(profile) => setS({ ...s, profile })}
          onDone={profileDone}
        />
      )}

      {s.phase === 'grammar' && grammarLvl && (
        <GrammarStep
          level={grammarLvl}
          index={s.grammarIndex}
          levelsDone={s.grammarPath.length - 1}
          selected={s.grammarAnswers[QUESTIONS.filter((x) => x.level === grammarLvl)[s.grammarIndex]?.id]}
          onChoose={chooseGrammar}
          onBack={grammarBack}
        />
      )}

      {(s.phase === 'reading' || s.phase === 'listening') && compIds && (
        <ComprehensionStep
          key={`${s.phase}-${s.compStep}`}
          skill={s.phase}
          itemId={compIds[s.compStep]}
          step={s.compStep}
          answers={s.compAnswers}
          plays={s.plays[compIds[s.compStep]] ?? 0}
          onAnswer={(qid, o) => setS((cur) => ({ ...cur, compAnswers: { ...cur.compAnswers, [qid]: o } }))}
          onPlayStart={() => setS((cur) => {
            const id = compIds[cur.compStep];
            return { ...cur, plays: { ...cur.plays, [id]: (cur.plays[id] ?? 0) + 1 } };
          })}
          onNext={() => compNext(s.phase as 'reading' | 'listening')}
        />
      )}

      {s.phase === 'oral' && (
        <OralStep
          state={s}
          onSent={() => {
            section('oral', { status: 'sent' });
            go({ ...s, phase: 'result', oralStatus: 'sent', emailSent: true });
          }}
          onSkip={(reason) => {
            section('oral', { status: 'skipped', reason });
            go({ ...s, phase: 'result', oralStatus: 'skipped' });
          }}
        />
      )}

      {s.phase === 'result' && (
        <ResultStep state={s} onEmailed={() => setS({ ...s, emailSent: true })} onRestart={restart} />
      )}
    </div>
  );
};

const Intro: React.FC<{ resumable: TestState | null; onStart: () => void; onResume: (s: TestState) => void }> = ({ resumable, onStart, onResume }) => (
  <div className={`${card} text-center`}>
    <h2 className="text-2xl sm:text-3xl font-bold text-primary font-heading mb-3">Prêt à commencer ?</h2>
    <p className="text-muted-foreground font-body mb-6 max-w-lg mx-auto">
      Environ 20 minutes, en cinq parties&nbsp;: votre profil, la grammaire et le vocabulaire (le test
      s'adapte à vos réponses), un peu de lecture, deux extraits audio, puis trois questions à l'oral.
      Répondez sans dictionnaire&nbsp;: si vous ne savez pas, dites-le.
    </p>
    <div className="flex flex-col sm:flex-row gap-3 justify-center">
      {resumable ? (
        <>
          <button type="button" onClick={() => onResume(resumable)} className="btn-quiz-primary">
            Reprendre {PHASE_LABEL[resumable.phase] ?? ''} <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </button>
          <button type="button" onClick={onStart} className="btn-quiz-secondary">
            Recommencer depuis le début
          </button>
        </>
      ) : (
        <button type="button" onClick={onStart} className="btn-quiz-primary">
          Commencer le test <ArrowRight className="h-5 w-5" aria-hidden="true" />
        </button>
      )}
    </div>
    <p className="mt-5 text-xs text-muted-foreground font-body">
      Gratuit · Sans inscription · Vous pouvez interrompre et reprendre sur le même appareil
    </p>
  </div>
);

export default PositioningQuiz;
