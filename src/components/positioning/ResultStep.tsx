import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle, Mail, Mic, RotateCcw } from 'lucide-react';
import { LEVEL_INFO } from '@/data/positioningTest';
import { COMP_LABELS, recommendation, recommendationText, type CompLabel } from '@/data/positioningLogic';
import { usePositioningSender, SendError } from '@/lib/positioningSend';
import { trackEvent } from '@/lib/analytics';
import { resultsOf } from './results';
import { card } from './shared';
import type { TestState } from './state';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const CompRow: React.FC<{ title: string; label: CompLabel }> = ({ title, label }) => (
  <div className="rounded-xl border border-border bg-white p-4">
    <p className="text-sm text-muted-foreground font-body">{title}</p>
    <p className="mt-0.5 font-heading text-lg font-bold text-primary">{COMP_LABELS[label].title}</p>
    <p className="mt-1 text-sm text-foreground font-body">{COMP_LABELS[label].line}</p>
  </div>
);

const ResultStep: React.FC<{ state: TestState; onEmailed: () => void; onRestart: () => void }> = ({ state, onEmailed, onRestart }) => {
  const r = React.useMemo(() => resultsOf(state), [state]);
  const level = r.grammar.level;
  const levelKey = level ?? 'pre-A1';
  const enrolled = !!state.profile.enrolled;
  const rec = recommendation(level, state.profile.certification);
  const recText = recommendationText(rec, state.profile.certification);
  const headingRef = React.useRef<HTMLHeadingElement>(null);
  // Decided once, so the form stays to show "C'est envoyé" after it saves emailSent.
  const [showEmailForm] = React.useState(!state.emailSent);

  React.useEffect(() => { headingRef.current?.focus(); }, []);

  return (
    <div className={card}>
      <h2 ref={headingRef} tabIndex={-1} className="text-sm font-semibold uppercase tracking-wider text-accent font-body mb-2 outline-none">
        Votre résultat
      </h2>

      <p className="text-muted-foreground font-body">Grammaire et vocabulaire</p>
      <p className="text-3xl sm:text-4xl font-bold text-primary font-heading">
        {level ?? 'A1 en cours'} <span className="text-xl sm:text-2xl font-semibold text-muted-foreground">— {level ? LEVEL_INFO[level].label : 'Débutant'}</span>
      </p>
      <p className="mt-3 text-foreground font-body leading-relaxed">
        {level
          ? LEVEL_INFO[level].summary
          : "Les bases sont encore à construire, et c'est un très bon point de départ : un programme progressif vous fera gagner en confiance rapidement."}
      </p>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <CompRow title="Compréhension écrite" label={r.readingLabel} />
        <CompRow title="Compréhension orale" label={r.listeningLabel} />
      </div>
      <p className="mt-2 text-xs text-muted-foreground font-body italic">
        Indicatif : 6 questions donnent une tendance, pas un niveau certifié.
      </p>

      <div className="mt-5 flex gap-3 rounded-xl border border-border bg-muted/60 p-4 font-body">
        <Mic className="h-5 w-5 shrink-0 text-primary mt-0.5" aria-hidden="true" />
        <p className="text-sm text-foreground">
          {state.oralStatus === 'sent'
            ? "Antony écoute votre oral et vous répond sous 48 h, à l'adresse que vous avez indiquée."
            : "Oral non évalué. Vous pourrez le faire lors d'un premier échange avec Antony."}
        </p>
      </div>

      {enrolled ? (
        <p className="mt-6 rounded-xl bg-emerald-50 border border-emerald-200 p-5 text-emerald-900 font-body">
          Merci ! Antony a bien reçu votre test. Il s'en servira pour préparer votre formation.
        </p>
      ) : (
        <div className="mt-6 rounded-xl border-2 border-accent/40 p-5 sm:p-6">
          <p className="text-sm font-semibold uppercase tracking-wider text-accent font-body">Ce que je vous propose</p>
          <h3 className="mt-1 font-heading text-xl font-bold text-primary">{recText.title}</h3>
          <p className="mt-1 text-foreground font-body">{recText.line}</p>
          {rec === 'groupe' && (
            <Link to={recText.href} className="mt-2 inline-block text-sm font-semibold text-primary underline underline-offset-2 font-body"
              onClick={() => trackEvent('positioning_test_result_cta', { target: 'groupe', level: levelKey })}>
              Découvrir le cours en petit groupe
            </Link>
          )}
          <p className="mt-3 text-sm text-muted-foreground font-body">Tarif sur devis, selon votre projet.</p>
          <Link to={`/contact?sujet=anglais&test=1&niveau=${encodeURIComponent(levelKey)}`}
            onClick={() => trackEvent('positioning_test_result_cta', { target: 'contact', level: levelKey, rec })}
            className="btn-quiz-primary mt-5">
            Réserver un appel avec Antony <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </Link>
        </div>
      )}

      {showEmailForm && (
        <div className="mt-8">
          <ResultEmail state={state} enrolled={enrolled} onEmailed={onEmailed} />
        </div>
      )}

      <div className="mt-8">
        <button type="button" onClick={onRestart} className="btn-quiz-secondary">
          <RotateCcw className="h-4 w-4" aria-hidden="true" /> Refaire le test
        </button>
      </div>
    </div>
  );
};

const ResultEmail: React.FC<{ state: TestState; enrolled: boolean; onEmailed: () => void }> = ({ state, enrolled, onEmailed }) => {
  const send = usePositioningSender();
  const [email, setEmail] = React.useState('');
  const [recontact, setRecontact] = React.useState(false);
  const [honeypot, setHoneypot] = React.useState('');
  const [status, setStatus] = React.useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [error, setError] = React.useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!EMAIL_RE.test(email.trim())) return setError('Vérifiez votre adresse email.');
    setStatus('sending');
    setError('');
    try {
      await send({
        email,
        recontact: !enrolled && recontact,
        honeypot,
        enrolledCode: state.enrolledCode,
        profile: state.profile,
        results: resultsOf(state),
        answers: { grammar: state.grammarAnswers, comp: state.compAnswers },
        oral: [],
      });
      setStatus('sent');
      onEmailed();
      trackEvent('positioning_test_email', { level: resultsOf(state).grammar.level ?? 'pre-A1', recontact, enrolled });
    } catch (err) {
      setStatus('error');
      setError(err instanceof SendError || err instanceof Error ? err.message : "L'envoi a échoué.");
    }
  };

  if (status === 'sent') {
    return (
      <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-5 flex gap-3 font-body" role="status">
        <CheckCircle className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
        <p className="text-sm text-emerald-900">
          C'est envoyé. Vérifiez votre boîte de réception (et les indésirables, au cas où).
          {recontact && !enrolled && ' Antony vous recontacte sous 24 h ouvrées.'}
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="rounded-xl bg-muted/60 border border-border p-5 sm:p-6" noValidate>
      <h3 className="flex items-center gap-2 text-lg font-semibold text-primary font-heading mb-1">
        <Mail className="h-5 w-5" aria-hidden="true" /> {enrolled ? 'Envoyer mon test à Antony' : 'Recevoir mon résultat par email'}
      </h3>
      <p className="text-sm text-muted-foreground font-body mb-4">
        {enrolled
          ? 'Antony reçoit votre profil et vos résultats pour préparer votre formation ; vous en recevez une copie.'
          : 'Votre niveau, le détail de vos résultats et des conseils pour passer au palier suivant.'}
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
      {!enrolled && (
        <label className="mt-3 flex items-start gap-2 text-sm text-foreground font-body cursor-pointer">
          <input type="checkbox" checked={recontact} onChange={(e) => setRecontact(e.target.checked)} className="mt-1 h-4 w-4 accent-[hsl(var(--accent))]" />
          <span>J'aimerais qu'Antony me recontacte pour en parler (facultatif).</span>
        </label>
      )}
      {error && <p className="mt-3 text-sm text-red-700 font-body" role="alert">{error}</p>}
      <p className="mt-3 text-xs text-muted-foreground font-body">
        Votre adresse sert uniquement à vous envoyer ce résultat
        {enrolled ? ' et à le transmettre à Antony' : ' (et à vous recontacter si vous avez coché la case)'}. Voir la{' '}
        <Link to="/politique-confidentialite" className="underline underline-offset-2">politique de confidentialité</Link>.
      </p>
    </form>
  );
};

export default ResultStep;
