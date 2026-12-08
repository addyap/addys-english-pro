import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Mic, RotateCcw, Square } from 'lucide-react';
import { KEEP_MONTHS, ORAL_PROMPTS, PREP_SECONDS, REDOS, type OralTask } from '@/data/positioningOral';
import { oralPlan } from '@/data/positioningLogic';
import { SendError, usePositioningSender, type OralRecording } from '@/lib/positioningSend';
import { trackEvent } from '@/lib/analytics';
import { resultsOf } from './results';
import { SectionSteps, card } from './shared';
import type { TestState } from './state';

/*
 * Section 5: three short recorded answers, sent to Antony by email. The
 * microphone is opened once and reused; recordings stay in memory and are
 * never stored anywhere but the email.
 */

const MIME_TYPES = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus'];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/** Server errors worth showing as they are (the rest get the generic "réessayez"). */
const SPECIFIC_ERRORS = ['email_domain', 'invalid_email', 'rate_limited'];

type MicError = 'denied' | 'nomic' | 'unsupported';
type Screen = 'intro' | 'opening' | 'mic-error' | 'tasks' | 'sending' | 'send-error';
type TaskPhase = 'prep' | 'recording' | 'review';

interface Take extends OralRecording { url: string }

const pickMime = () =>
  typeof MediaRecorder !== 'undefined' && typeof MediaRecorder.isTypeSupported === 'function'
    ? MIME_TYPES.find((t) => MediaRecorder.isTypeSupported(t)) ?? ''
    : '';

const fmt = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;

const OralStep: React.FC<{
  state: TestState;
  onSent: () => void;
  onSkip: (reason: string) => void;
}> = ({ state, onSent, onSkip }) => {
  const level = resultsOf(state).grammar.level;
  const plan = React.useMemo(() => oralPlan(level), [level]);
  const send = usePositioningSender();

  const [screen, setScreen] = React.useState<Screen>('intro');
  const [email, setEmail] = React.useState('');
  const [consent, setConsent] = React.useState(false);
  const [honeypot, setHoneypot] = React.useState('');
  const [formError, setFormError] = React.useState('');
  const [micError, setMicError] = React.useState<MicError>('denied');
  const [sendError, setSendError] = React.useState('');

  const [taskIdx, setTaskIdx] = React.useState(0);
  const [taskPhase, setTaskPhase] = React.useState<TaskPhase>('prep');
  const [prepLeft, setPrepLeft] = React.useState(PREP_SECONDS);
  const [elapsed, setElapsed] = React.useState(0);
  const [takes, setTakes] = React.useState<Take[]>([]);
  const [redos, setRedos] = React.useState<Record<number, number>>({});

  const streamRef = React.useRef<MediaStream | null>(null);
  const recorderRef = React.useRef<MediaRecorder | null>(null);
  const startedRef = React.useRef(0);
  const takesRef = React.useRef<Take[]>([]);
  takesRef.current = takes;
  const headingRef = React.useRef<HTMLHeadingElement>(null);

  const task: OralTask | undefined = plan.tasks[taskIdx];
  const prompt = task && state.oralPrompts ? ORAL_PROMPTS.find((p) => p.id === state.oralPrompts![task.n]) : undefined;
  const take = task ? takes.find((t) => t.task === task.n) : undefined;

  // Release the microphone and the playback URLs when leaving the section.
  React.useEffect(() => () => {
    if (recorderRef.current?.state === 'recording') recorderRef.current.stop();
    streamRef.current?.getTracks().forEach((t) => t.stop());
    takesRef.current.forEach((t) => URL.revokeObjectURL(t.url));
  }, []);

  React.useEffect(() => { headingRef.current?.focus(); }, [screen, taskIdx, taskPhase]);

  // ── Microphone ──
  const openMic = async () => {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setMicError('unsupported');
      setScreen('mic-error');
      return;
    }
    setScreen('opening');
    try {
      streamRef.current ??= await navigator.mediaDevices.getUserMedia({ audio: true });
      trackEvent('positioning_test_mic', { ok: true });
      setTaskIdx(0);
      setPrepLeft(PREP_SECONDS);
      setTaskPhase('prep');
      setScreen('tasks');
    } catch (err) {
      const name = err instanceof DOMException ? err.name : '';
      const kind: MicError = name === 'NotFoundError' || name === 'OverconstrainedError' ? 'nomic' : 'denied';
      trackEvent('positioning_test_mic', { ok: false, error: name || 'unknown' });
      setMicError(kind);
      setScreen('mic-error');
    }
  };

  const begin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!EMAIL_RE.test(email.trim())) return setFormError('Vérifiez votre adresse email.');
    if (!consent) return setFormError("Cochez la case pour accepter l'envoi de vos enregistrements.");
    setFormError('');
    void openMic();
  };

  // ── Recording ──
  const startRecording = React.useCallback(() => {
    const stream = streamRef.current;
    if (!stream || !task || !prompt) return;
    const mimeType = pickMime();
    let rec: MediaRecorder;
    try {
      rec = new MediaRecorder(stream, { ...(mimeType ? { mimeType } : {}), audioBitsPerSecond: 32000 });
    } catch {
      setMicError('unsupported');
      setScreen('mic-error');
      return;
    }
    const chunks: Blob[] = [];
    rec.ondataavailable = (ev) => { if (ev.data.size) chunks.push(ev.data); };
    rec.onstop = () => {
      const seconds = Math.max(1, Math.round((Date.now() - startedRef.current) / 1000));
      const mime = (rec.mimeType || mimeType || 'audio/webm').split(';')[0];
      const blob = new Blob(chunks, { type: mime });
      const next: Take = { task: task.n, promptId: prompt.id, seconds, mime, blob, url: URL.createObjectURL(blob) };
      setTakes((cur) => {
        cur.filter((t) => t.task === task.n).forEach((t) => URL.revokeObjectURL(t.url));
        return [...cur.filter((t) => t.task !== task.n), next];
      });
      setTaskPhase('review');
    };
    recorderRef.current = rec;
    startedRef.current = Date.now();
    setElapsed(0);
    rec.start(1000);
    setTaskPhase('recording');
  }, [task, prompt]);

  const stopRecording = () => {
    if (recorderRef.current?.state === 'recording') recorderRef.current.stop();
  };

  // Preparation countdown; recording starts by itself at zero.
  React.useEffect(() => {
    if (screen !== 'tasks' || taskPhase !== 'prep') return;
    if (prepLeft <= 0) {
      startRecording();
      return;
    }
    const id = window.setTimeout(() => setPrepLeft((n) => n - 1), 1000);
    return () => window.clearTimeout(id);
  }, [screen, taskPhase, prepLeft, startRecording]);

  // Recording timer; stops by itself at the task's limit.
  React.useEffect(() => {
    if (taskPhase !== 'recording' || !task) return;
    const id = window.setInterval(() => {
      const sec = (Date.now() - startedRef.current) / 1000;
      setElapsed(sec);
      if (sec >= task.maxSeconds) stopRecording();
    }, 250);
    return () => window.clearInterval(id);
  }, [taskPhase, task]);

  const redo = () => {
    if (!task) return;
    setRedos((r) => ({ ...r, [task.n]: (r[task.n] ?? 0) + 1 }));
    setPrepLeft(PREP_SECONDS);
    setTaskPhase('prep');
  };

  // ── Sending ──
  const submit = async (all: Take[]) => {
    setScreen('sending');
    setSendError('');
    try {
      await send({
        email,
        recontact: false,
        honeypot,
        enrolledCode: state.enrolledCode,
        profile: state.profile,
        results: resultsOf(state),
        answers: { grammar: state.grammarAnswers, comp: state.compAnswers },
        oral: [...all].sort((a, b) => a.task - b.task),
      });
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      onSent();
    } catch (err) {
      const code = err instanceof SendError ? err.code : 'unknown';
      trackEvent('positioning_test_oral_send_error', { error: code });
      setSendError(SPECIFIC_ERRORS.includes(code) && err instanceof Error
        ? err.message
        : "L'envoi n'a pas abouti. Vos enregistrements sont toujours là : réessayez dans un instant.");
      setScreen('send-error');
    }
  };

  const validate = () => {
    if (taskIdx + 1 < plan.tasks.length) {
      setTaskIdx(taskIdx + 1);
      setPrepLeft(PREP_SECONDS);
      setTaskPhase('prep');
      return;
    }
    void submit(takes);
  };

  const skip = (reason: string) => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    onSkip(reason);
  };

  const headingCls = 'font-heading text-2xl font-bold text-primary outline-none';

  // ── Screens ──
  if (screen === 'intro' || screen === 'opening') {
    return (
      <div className={card}>
        <SectionSteps current="oral" />
        <h2 ref={headingRef} tabIndex={-1} className={headingCls}>Dernière partie : l'oral</h2>
        <p className="mt-2 text-foreground font-body leading-relaxed">
          Vous allez répondre à voix haute à {plan.tasks.length === 3 ? 'trois' : 'deux'} questions. Antony écoute vos
          réponses et vous envoie votre niveau à l'oral sous 48&nbsp;h.
        </p>
        <ul className="mt-4 space-y-1.5 text-foreground font-body list-disc pl-5">
          <li>{PREP_SECONDS} secondes pour préparer avant chaque question.</li>
          <li>Vous pouvez réécouter et recommencer une fois.</li>
          <li>Pas de panique : on évalue votre aisance, pas la perfection.</li>
        </ul>

        <form onSubmit={begin} noValidate className="mt-6 rounded-xl border border-border bg-muted/60 p-5 sm:p-6">
          <label htmlFor="oral-email" className="block font-semibold text-primary font-body">Votre adresse email</label>
          <p id="oral-email-hint" className="text-sm text-muted-foreground font-body">Pour recevoir votre niveau à l'oral.</p>
          <input id="oral-email" type="email" autoComplete="email" required value={email}
            aria-describedby="oral-email-hint" onChange={(e) => setEmail(e.target.value)} placeholder="vous@exemple.fr"
            className="mt-2 w-full rounded-lg border border-border bg-white px-4 py-3 font-body text-base focus:outline-none focus-visible:ring-2 focus-visible:ring-accent" />
          <input type="text" name="website" tabIndex={-1} autoComplete="off" value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)} className="hidden" aria-hidden="true" />
          <label className="mt-4 flex items-start gap-2.5 text-sm text-foreground font-body cursor-pointer">
            <input type="checkbox" required checked={consent} onChange={(e) => setConsent(e.target.checked)}
              className="mt-0.5 h-5 w-5 shrink-0 accent-[hsl(var(--accent))]" />
            <span>
              J'accepte que mes enregistrements soient envoyés à Antony Addy pour évaluer mon niveau à l'oral.
              Ils sont supprimés au bout de {KEEP_MONTHS} mois.
            </span>
          </label>
          {formError && <p className="mt-3 text-sm text-red-700 font-body" role="alert">{formError}</p>}
          <p className="mt-4 text-sm text-muted-foreground font-body">
            <Mic className="mr-1 inline h-4 w-4 align-[-2px]" aria-hidden="true" />
            Votre navigateur va vous demander l'accès au micro. Il ne sert qu'à enregistrer vos réponses.
          </p>
          <div className="mt-5 flex flex-col sm:flex-row gap-3">
            <button type="submit" disabled={screen === 'opening'} className="btn-quiz-primary disabled:opacity-60">
              {screen === 'opening' ? 'Ouverture du micro…' : <>Commencer l'oral <ArrowRight className="h-5 w-5" aria-hidden="true" /></>}
            </button>
            <button type="button" onClick={() => skip('intro')} className="btn-quiz-secondary">Passer l'oral</button>
          </div>
          <p className="mt-4 text-xs text-muted-foreground font-body">
            Voir la <Link to="/politique-confidentialite" className="underline underline-offset-2">politique de confidentialité</Link>.
          </p>
        </form>
      </div>
    );
  }

  if (screen === 'mic-error') {
    const text = micError === 'denied'
      ? "Le micro n'est pas autorisé. Autorisez-le dans les réglages de votre navigateur, ou passez cette partie : votre résultat indiquera que l'oral n'a pas été évalué."
      : micError === 'nomic'
        ? 'Aucun micro détecté. Branchez un casque ou un micro, ou passez cette partie.'
        : "Votre navigateur ne permet pas d'enregistrer. Essayez avec un autre navigateur, ou passez cette partie.";
    return (
      <div className={card}>
        <SectionSteps current="oral" />
        <h2 ref={headingRef} tabIndex={-1} className={headingCls}>Le micro ne répond pas</h2>
        <p className="mt-3 text-foreground font-body leading-relaxed" role="alert">{text}</p>
        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <button type="button" onClick={() => void openMic()} className="btn-quiz-primary">
            <RotateCcw className="h-4 w-4" aria-hidden="true" /> Réessayer
          </button>
          <button type="button" onClick={() => skip(micError)} className="btn-quiz-secondary">Passer l'oral</button>
        </div>
      </div>
    );
  }

  if (screen === 'sending' || screen === 'send-error') {
    return (
      <div className={card}>
        <SectionSteps current="oral" />
        <h2 ref={headingRef} tabIndex={-1} className={headingCls}>
          {screen === 'sending' ? 'Envoi de votre test…' : "L'envoi n'a pas abouti"}
        </h2>
        {screen === 'sending' ? (
          <p className="mt-3 text-muted-foreground font-body" role="status">Quelques secondes, le temps d'envoyer vos enregistrements à Antony.</p>
        ) : (
          <>
            <p className="mt-3 text-foreground font-body" role="alert">{sendError}</p>
            <label htmlFor="oral-email-retry" className="mt-5 block text-sm font-semibold text-primary font-body">Votre adresse email</label>
            <input id="oral-email-retry" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-lg border border-border bg-white px-4 py-3 font-body text-base focus:outline-none focus-visible:ring-2 focus-visible:ring-accent" />
            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <button type="button" disabled={!EMAIL_RE.test(email.trim())} onClick={() => void submit(takes)} className="btn-quiz-primary disabled:opacity-50">
                <RotateCcw className="h-4 w-4" aria-hidden="true" /> Réessayer
              </button>
              <button type="button" onClick={() => skip('send-failed')} className="btn-quiz-secondary">Passer l'oral</button>
            </div>
          </>
        )}
      </div>
    );
  }

  if (!task || !prompt) return null;
  const redosLeft = REDOS - (redos[task.n] ?? 0);
  const last = taskIdx + 1 >= plan.tasks.length;

  return (
    <div className={card}>
      <SectionSteps current="oral" />
      <p className="text-xs sm:text-sm text-muted-foreground font-body">
        Question {taskIdx + 1} / {plan.tasks.length} · {task.title} · {task.target}
      </p>
      <h2 ref={headingRef} tabIndex={-1} className="mt-2 font-heading text-xl sm:text-2xl font-semibold leading-snug text-primary outline-none" lang="en">
        {prompt.en}
      </h2>
      {plan.support && (
        <div className="mt-2 font-body">
          <p className="text-muted-foreground italic">{prompt.fr}</p>
          {prompt.hints && <p className="mt-1 text-sm text-muted-foreground">Pistes : {prompt.hints}.</p>}
        </div>
      )}

      <div className="mt-6 rounded-xl border border-border bg-muted/60 p-5 text-center">
        {taskPhase === 'prep' && (
          <>
            <p className="text-sm text-muted-foreground font-body">Préparez votre réponse. L'enregistrement commence dans</p>
            <p className="my-2 font-heading text-5xl font-bold tabular-nums text-primary" aria-live="off">{prepLeft}</p>
            <p className="sr-only" aria-live="polite">{prepLeft === PREP_SECONDS ? `${PREP_SECONDS} secondes pour préparer.` : prepLeft === 5 ? '5 secondes.' : ''}</p>
            <button type="button" onClick={startRecording} className="btn-quiz-primary mt-2">
              <Mic className="h-5 w-5" aria-hidden="true" /> Je suis prêt(e)
            </button>
          </>
        )}
        {taskPhase === 'recording' && (
          <>
            <p className="inline-flex items-center gap-2 text-sm font-semibold text-red-700 font-body" role="status">
              <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-red-600" aria-hidden="true" /> Enregistrement en cours
            </p>
            <p className="my-2 font-heading text-4xl font-bold tabular-nums text-primary">
              {fmt(elapsed)} <span className="text-base font-normal text-muted-foreground">/ {fmt(task.maxSeconds)}</span>
            </p>
            <button type="button" onClick={stopRecording} className="btn-quiz-primary mt-2">
              <Square className="h-4 w-4" aria-hidden="true" /> J'ai terminé
            </button>
          </>
        )}
        {taskPhase === 'review' && take && (
          <>
            <p className="text-sm text-muted-foreground font-body" role="status">Votre réponse ({fmt(take.seconds)}). Réécoutez-la si vous voulez.</p>
            <audio controls src={take.url} className="mx-auto mt-3 w-full max-w-sm" />
            <div className="mt-4 flex flex-col sm:flex-row gap-3 justify-center">
              {redosLeft > 0 && (
                <button type="button" onClick={redo} className="btn-quiz-secondary">
                  <RotateCcw className="h-4 w-4" aria-hidden="true" /> Recommencer
                </button>
              )}
              <button type="button" onClick={validate} className="btn-quiz-primary">
                <Check className="h-5 w-5" aria-hidden="true" /> {last ? 'Valider et envoyer' : 'Valider'}
              </button>
            </div>
            {redosLeft <= 0 && <p className="mt-3 text-xs text-muted-foreground font-body">Vous avez déjà recommencé cette réponse une fois.</p>}
          </>
        )}
      </div>
    </div>
  );
};

export default OralStep;
