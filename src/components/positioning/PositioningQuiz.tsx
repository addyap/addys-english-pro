import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle, Mail, RotateCcw } from 'lucide-react';
import {
  LEVELS,
  LEVEL_INFO,
  QUESTIONS,
  QUESTIONS_PER_LEVEL,
  levelReached,
  shouldStopAfter,
  type Level,
  type LevelScores,
} from '@/data/positioningTest';
import { solveFormChallenge, type PowSolution } from '@/lib/formPow';
import { trackEvent } from '@/lib/analytics';

/*
 * The free CECRL positioning test, self-hosted (it replaced a Kahoot challenge
 * that kept expiring). Runs entirely in the browser: answers never leave the
 * page unless the visitor asks for their result by email.
 */

const STORAGE_KEY = 'aa-positioning-test-v1';
const POW_MIN_WAIT_MS = 2500;

type Phase = 'intro' | 'quiz' | 'result';
interface Saved { phase: Phase; index: number; answers: Record<string, number> }

// Stable per-question shuffle, so the correct answer (options[0] in the data)
// lands in a different place each time but identically on server and client.
function seededOrder(id: string): number[] {
  let h = 2166136261;
  for (const ch of id) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const order = [0, 1, 2, 3];
  for (let i = order.length - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
    const j = h % (i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

function load(): Saved | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw) as Saved;
    return s && typeof s.index === 'number' && s.answers ? s : null;
  } catch {
    return null;
  }
}
function save(s: Saved | null) {
  try {
    if (s) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
    else window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* private mode or blocked storage: the test still works, it just won't resume */
  }
}

/** Score per level; null for levels the visitor never reached. */
function scoresFrom(answers: Record<string, number>): LevelScores {
  const out = {} as LevelScores;
  for (const level of LEVELS) {
    const qs = QUESTIONS.filter((q) => q.level === level);
    const answered = qs.filter((q) => answers[q.id] !== undefined);
    out[level] = answered.length < qs.length ? null : answered.filter((q) => answers[q.id] === 0).length;
  }
  return out;
}

const PositioningQuiz: React.FC = () => {
  const [phase, setPhase] = React.useState<Phase>('intro');
  const [index, setIndex] = React.useState(0);
  // Map of question id → index into that question's options (0 = correct).
  const [answers, setAnswers] = React.useState<Record<string, number>>({});
  const [resumable, setResumable] = React.useState<Saved | null>(null);
  const topRef = React.useRef<HTMLDivElement>(null);
  const advanceTimer = React.useRef<number | null>(null);

  React.useEffect(() => {
    const s = load();
    if (s && s.phase === 'result') {
      setPhase('result');
      setAnswers(s.answers);
      setIndex(s.index);
    } else if (s && s.phase === 'quiz' && Object.keys(s.answers).length > 0) {
      setResumable(s);
    }
    return () => { if (advanceTimer.current) window.clearTimeout(advanceTimer.current); };
  }, []);

  React.useEffect(() => {
    if (phase !== 'intro') save({ phase, index, answers });
  }, [phase, index, answers]);

  const scrollTop = () => topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const start = (resume?: Saved) => {
    if (resume) {
      setAnswers(resume.answers);
      setIndex(resume.index);
      trackEvent('positioning_test_resume', { index: resume.index });
    } else {
      setAnswers({});
      setIndex(0);
      trackEvent('positioning_test_start');
    }
    setResumable(null);
    setPhase('quiz');
    scrollTop();
  };

  const restart = () => {
    save(null);
    setAnswers({});
    setIndex(0);
    setPhase('intro');
    scrollTop();
  };

  const finish = (final: Record<string, number>) => {
    const level = levelReached(scoresFrom(final));
    trackEvent('positioning_test_finish', { level: level ?? 'pre-A1', answered: Object.keys(final).length });
    setPhase('result');
    scrollTop();
  };

  const choose = (optionIndex: number) => {
    const q = QUESTIONS[index];
    const next = { ...answers, [q.id]: optionIndex };
    setAnswers(next);
    if (advanceTimer.current) window.clearTimeout(advanceTimer.current);
    advanceTimer.current = window.setTimeout(() => {
      const endOfLevel = (index + 1) % QUESTIONS_PER_LEVEL === 0;
      if (endOfLevel) {
        const score = scoresFrom(next)[q.level] ?? 0;
        trackEvent('positioning_test_level', { level: q.level, score });
        if (shouldStopAfter(score) || index + 1 >= QUESTIONS.length) return finish(next);
      }
      setIndex(index + 1);
    }, 280);
  };

  const back = () => { if (index > 0) setIndex(index - 1); };

  return (
    <div ref={topRef} className="scroll-mt-24">
      {phase === 'intro' && <Intro onStart={() => start()} resumable={resumable} onResume={start} />}
      {phase === 'quiz' && (
        <QuestionCard index={index} selected={answers[QUESTIONS[index].id]} onChoose={choose} onBack={back} />
      )}
      {phase === 'result' && <Result answers={answers} onRestart={restart} />}
    </div>
  );
};

const card = 'bg-card border border-border rounded-2xl p-6 sm:p-8 shadow-sm';

const Intro: React.FC<{ onStart: () => void; resumable: Saved | null; onResume: (s: Saved) => void }> = ({ onStart, resumable, onResume }) => (
  <div className={`${card} text-center`}>
    <h2 className="text-2xl sm:text-3xl font-bold text-primary font-heading mb-3">Prêt à commencer ?</h2>
    <p className="text-muted-foreground font-body mb-6 max-w-lg mx-auto">
      {QUESTIONS.length} questions à choix multiples, de plus en plus difficiles. Le test s'arrête
      de lui-même quand les questions dépassent votre niveau. Répondez sans dictionnaire&nbsp;:
      si vous ne savez pas, choisissez la réponse qui vous semble la plus naturelle.
    </p>
    <div className="flex flex-col sm:flex-row gap-3 justify-center">
      {resumable ? (
        <>
          <button type="button" onClick={() => onResume(resumable)} className="btn-quiz-primary">
            Reprendre à la question {resumable.index + 1} <ArrowRight className="h-5 w-5" aria-hidden="true" />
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
      Gratuit · Sans inscription · Résultat immédiat · Vos réponses restent sur votre appareil
    </p>
  </div>
);

const QuestionCard: React.FC<{
  index: number;
  selected: number | undefined;
  onChoose: (i: number) => void;
  onBack: () => void;
}> = ({ index, selected, onChoose, onBack }) => {
  const q = QUESTIONS[index];
  const order = React.useMemo(() => seededOrder(q.id), [q.id]);
  const headingRef = React.useRef<HTMLParagraphElement>(null);
  const [before, after] = q.prompt.split('___');
  const progress = Math.round((index / QUESTIONS.length) * 100);

  // Move focus to each new question so keyboard and screen-reader users follow.
  React.useEffect(() => { headingRef.current?.focus(); }, [index]);

  return (
    <div className={card}>
      <div className="flex items-center justify-between text-xs sm:text-sm text-muted-foreground font-body mb-2">
        <span>Question {index + 1} / {QUESTIONS.length}</span>
        <span className="font-semibold text-primary">Niveau {q.level}</span>
      </div>
      <div className="h-2 rounded-full bg-muted overflow-hidden mb-6" role="progressbar"
        aria-valuemin={0} aria-valuemax={QUESTIONS.length} aria-valuenow={index}
        aria-label="Progression du test">
        <div className="h-full bg-accent transition-all duration-300" style={{ width: `${progress}%` }} />
      </div>

      <p ref={headingRef} tabIndex={-1} className="text-xl sm:text-2xl font-semibold text-primary font-heading mb-6 leading-snug outline-none" lang="en">
        {before}
        <span className="inline-block min-w-[4.5rem] border-b-2 border-accent mx-1 align-baseline" aria-label="blanc à compléter">&nbsp;</span>
        {after}
      </p>

      <div className="grid sm:grid-cols-2 gap-3" role="group" aria-label="Choisissez la bonne réponse">
        {order.map((optIdx) => {
          const isSel = selected === optIdx;
          return (
            <button
              key={optIdx}
              type="button"
              lang="en"
              aria-pressed={isSel}
              onClick={() => onChoose(optIdx)}
              className={`text-left px-4 py-3.5 rounded-xl border-2 font-body text-base transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 ${
                isSel ? 'border-accent bg-accent/10 text-primary font-semibold' : 'border-border hover:border-primary/40 hover:bg-muted/60 text-foreground'
              }`}
            >
              {q.options[optIdx]}
            </button>
          );
        })}
      </div>

      <div className="mt-6 flex items-center justify-between">
        <button type="button" onClick={onBack} disabled={index === 0}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary disabled:opacity-0 font-body">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Question précédente
        </button>
        <span className="text-xs text-muted-foreground font-body">Cliquez sur une réponse pour continuer</span>
      </div>
    </div>
  );
};

const Result: React.FC<{ answers: Record<string, number>; onRestart: () => void }> = ({ answers, onRestart }) => {
  const scores = React.useMemo(() => scoresFrom(answers), [answers]);
  const level = levelReached(scores);
  const nextLevel: Level | null = level === null ? 'A1' : (LEVELS[LEVELS.indexOf(level) + 1] ?? null);
  const contactHref = `/contact?sujet=anglais&test=1&niveau=${encodeURIComponent(level ?? 'pre-A1')}`;

  return (
    <div className={card}>
      <p className="text-sm font-semibold uppercase tracking-wider text-accent font-body mb-2">Votre résultat</p>
      <h2 className="text-3xl sm:text-4xl font-bold text-primary font-heading mb-1">
        {level ? `Niveau ${level}` : 'Niveau A1 en cours'}
      </h2>
      <p className="text-lg text-muted-foreground font-body mb-4">
        {level ? LEVEL_INFO[level].label : 'Débutant'}
      </p>
      <p className="text-foreground font-body leading-relaxed mb-6">
        {level
          ? LEVEL_INFO[level].summary
          : "Les bases sont encore à construire, et c'est un très bon point de départ : un programme progressif vous fera gagner en confiance rapidement."}
        {nextLevel && <> Prochaine étape&nbsp;: <strong>{nextLevel}</strong>.</>}
      </p>

      <ul className="space-y-2 mb-6" aria-label="Score par niveau">
        {LEVELS.map((l) => {
          const s = scores[l];
          return (
            <li key={l} className="flex items-center gap-3 text-sm font-body">
              <span className="w-10 font-semibold text-primary">{l}</span>
              <span className="flex-1 h-2.5 rounded-full bg-muted overflow-hidden">
                <span className={`block h-full ${s !== null && s >= 7 ? 'bg-emerald-500' : 'bg-accent/70'}`}
                  style={{ width: `${((s ?? 0) / QUESTIONS_PER_LEVEL) * 100}%` }} />
              </span>
              <span className="w-24 text-right text-muted-foreground">
                {s === null ? 'non abordé' : `${s} / ${QUESTIONS_PER_LEVEL}`}
              </span>
            </li>
          );
        })}
      </ul>

      <p className="text-xs text-muted-foreground font-body italic mb-6">
        Ce test mesure la grammaire et le vocabulaire. Il donne une indication fiable de votre niveau,
        mais pas de votre aisance à l'oral : c'est ce que j'évalue lors du premier échange.
      </p>

      <div className="flex flex-col sm:flex-row gap-3 mb-8">
        <Link to={contactHref} onClick={() => trackEvent('positioning_test_result_cta', { target: 'contact', level: level ?? 'pre-A1' })}
          className="btn-quiz-primary">
          Faire le point avec moi, gratuitement <ArrowRight className="h-5 w-5" aria-hidden="true" />
        </Link>
        <button type="button" onClick={onRestart} className="btn-quiz-secondary">
          <RotateCcw className="h-4 w-4" aria-hidden="true" /> Refaire le test
        </button>
      </div>

      <ResultEmail level={level} scores={scores} />
    </div>
  );
};

const ResultEmail: React.FC<{ level: Level | null; scores: LevelScores }> = ({ level, scores }) => {
  const [email, setEmail] = React.useState('');
  const [recontact, setRecontact] = React.useState(false);
  const [honeypot, setHoneypot] = React.useState('');
  const [status, setStatus] = React.useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [error, setError] = React.useState('');
  const powRef = React.useRef<Promise<PowSolution | null> | null>(null);
  const powStarted = React.useRef(0);

  const startPow = () => {
    if (powRef.current) return powRef.current;
    powStarted.current = Date.now();
    powRef.current = solveFormChallenge();
    powRef.current.catch(() => undefined);
    return powRef.current;
  };
  // Solve in the background while the visitor reads their result.
  React.useEffect(() => { startPow(); }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Vérifiez votre adresse email.');
      return;
    }
    setStatus('sending');
    setError('');
    try {
      const pow = await startPow().catch(() => null);
      const wait = powStarted.current + POW_MIN_WAIT_MS - Date.now();
      if (wait > 0) await new Promise((r) => setTimeout(r, wait));
      const res = await fetch('/api/send-test-result', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), level: level ?? 'pre-A1', scores, recontact, _gotcha: honeypot, pow }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        powRef.current = null; // a challenge is single-use
        throw new Error(
          data.error === 'email_domain' ? "Cette adresse ne semble pas pouvoir recevoir d'email."
          : data.error === 'rate_limited' ? 'Trop de tentatives : réessayez dans une minute.'
          : "L'envoi a échoué. Réessayez, ou écrivez-moi à formations@antonyaddy.com.",
        );
      }
      setStatus('sent');
      trackEvent('positioning_test_email', { level: level ?? 'pre-A1', recontact });
    } catch (err) {
      setStatus('error');
      setError(err instanceof Error ? err.message : "L'envoi a échoué.");
    }
  };

  if (status === 'sent') {
    return (
      <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-5 flex gap-3 font-body" role="status">
        <CheckCircle className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
        <p className="text-sm text-emerald-900">
          C'est envoyé. Vérifiez votre boîte de réception (et les indésirables, au cas où).
          {recontact && ' Je vous recontacte sous 24 h ouvrées.'}
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="rounded-xl bg-muted/60 border border-border p-5 sm:p-6" noValidate>
      <h3 className="flex items-center gap-2 text-lg font-semibold text-primary font-heading mb-1">
        <Mail className="h-5 w-5" aria-hidden="true" /> Recevoir mon résultat par email
      </h3>
      <p className="text-sm text-muted-foreground font-body mb-4">
        Votre niveau, le détail par palier et des conseils pour passer au suivant.
      </p>
      <div className="flex flex-col sm:flex-row gap-3">
        <label className="sr-only" htmlFor="pt-email">Adresse email</label>
        <input id="pt-email" type="email" autoComplete="email" required value={email}
          onChange={(e) => setEmail(e.target.value)} placeholder="vous@exemple.fr"
          className="flex-1 rounded-lg border border-border bg-white px-4 py-3 font-body text-base focus:outline-none focus-visible:ring-2 focus-visible:ring-accent" />
        <button type="submit" disabled={status === 'sending'} className="btn-quiz-primary whitespace-nowrap disabled:opacity-60">
          {status === 'sending' ? 'Envoi…' : 'Envoyer'}
        </button>
      </div>
      {/* Honeypot: hidden from people, filled in by bots. */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)} className="hidden" aria-hidden="true" />
      <label className="mt-3 flex items-start gap-2 text-sm text-foreground font-body cursor-pointer">
        <input type="checkbox" checked={recontact} onChange={(e) => setRecontact(e.target.checked)} className="mt-1 h-4 w-4 accent-[hsl(var(--accent))]" />
        <span>J'aimerais qu'Antony me recontacte pour en parler (facultatif).</span>
      </label>
      {error && <p className="mt-3 text-sm text-red-700 font-body" role="alert">{error}</p>}
      <p className="mt-3 text-xs text-muted-foreground font-body">
        Votre adresse sert uniquement à vous envoyer ce résultat{' '}
        (et à vous recontacter si vous avez coché la case). Voir la{' '}
        <Link to="/politique-confidentialite" className="underline underline-offset-2">politique de confidentialité</Link>.
      </p>
    </form>
  );
};

export default PositioningQuiz;
