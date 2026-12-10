import React from 'react';
import { ArrowRight } from 'lucide-react';
import {
  BLOCKERS,
  CERTIFICATIONS,
  CERT_WHEN,
  GOALS,
  MAX_BLOCKERS,
  MAX_TEXT,
  SELF_ASSESSMENT,
  SITUATIONS,
  type Profile,
} from '@/data/positioningProfile';
import { Pill, SectionSteps, card } from './shared';

const Question: React.FC<{ n: number; title: string; hint?: string; children: React.ReactNode; id: string }> = ({ n, title, hint, children, id }) => (
  <section className="border-t border-border pt-6 mt-6 first:border-0 first:pt-0 first:mt-0" aria-labelledby={id}>
    <h3 id={id} className="font-heading text-lg font-semibold text-primary">
      <span className="mr-1.5 text-accent" aria-hidden="true">{n}.</span>{title}
    </h3>
    {hint && <p className="mt-0.5 text-sm text-muted-foreground font-body">{hint}</p>}
    <div className="mt-3">{children}</div>
  </section>
);

const TextField: React.FC<{ id: string; label: string; value: string; onChange: (v: string) => void; autoComplete?: string }> = ({ id, label, value, onChange, autoComplete = 'off' }) => (
  <label htmlFor={id} className="block text-sm font-body text-foreground">
    {label}
    <input
      id={id}
      type="text"
      value={value}
      maxLength={MAX_TEXT}
      autoComplete={autoComplete}
      onChange={(e) => onChange(e.target.value)}
      className="mt-1 w-full rounded-lg border border-border bg-white px-3.5 py-2.5 font-body text-base focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    />
  </label>
);

const toggle = (list: string[], id: string, max = Infinity) =>
  list.includes(id) ? list.filter((x) => x !== id) : list.length >= max ? [...list.slice(1), id] : [...list, id];

const ProfileStep: React.FC<{
  profile: Profile;
  enrolledName: string | null;
  onChange: (p: Profile) => void;
  onDone: () => void;
}> = ({ profile: p, enrolledName, onChange, onDone }) => {
  const set = (patch: Partial<Profile>) => onChange({ ...p, ...patch });
  const [missing, setMissing] = React.useState(false);
  const selfRef = React.useRef<HTMLDivElement>(null);
  const headingRef = React.useRef<HTMLHeadingElement>(null);
  // "Commencer le test" disappears with the intro; give focus to the new section instead of <body>.
  React.useEffect(() => { headingRef.current?.focus({ preventScroll: true }); }, []);
  const hasCert = p.certification !== null && p.certification !== 'aucune';

  const submit = () => {
    if (!p.selfAssessment) {
      setMissing(true);
      selfRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      selfRef.current?.querySelector('button')?.focus();
      return;
    }
    onDone();
  };

  return (
    <div className={card}>
      <SectionSteps current="profile" />
      <h2 ref={headingRef} tabIndex={-1} className="font-heading text-2xl font-bold text-primary outline-none">
        {enrolledName ? `Bonjour ${enrolledName}` : 'Votre profil'}
      </h2>
      <p className="mt-1 mb-6 text-muted-foreground font-body">Quelques questions rapides pour adapter le test à votre situation.</p>

      <Question n={1} id="pq-situation" title="Votre situation">
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-labelledby="pq-situation">
          {SITUATIONS.map((c) => (
            <Pill key={c.id} selected={p.situation === c.id} onClick={() => set({ situation: p.situation === c.id ? null : c.id })}>{c.label}</Pill>
          ))}
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <TextField id="pq-poste" label="Votre poste (facultatif)" value={p.poste} onChange={(v) => set({ poste: v })} autoComplete="organization-title" />
          <TextField id="pq-secteur" label="Votre secteur d'activité (facultatif)" value={p.secteur} onChange={(v) => set({ secteur: v })} />
        </div>
      </Question>

      <Question n={2} id="pq-goals" title="Pourquoi l'anglais maintenant ?" hint="Plusieurs réponses possibles.">
        <div className="flex flex-wrap gap-2" role="group" aria-labelledby="pq-goals">
          {GOALS.map((c) => (
            <Pill key={c.id} role="checkbox" selected={p.goals.includes(c.id)} onClick={() => set({ goals: toggle(p.goals, c.id) })}>{c.label}</Pill>
          ))}
        </div>
      </Question>

      <Question n={3} id="pq-cert" title="Une certification en vue ?">
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-labelledby="pq-cert">
          {CERTIFICATIONS.map((c) => (
            <Pill key={c.id} selected={p.certification === c.id} onClick={() => set({ certification: c.id, certWhen: c.id === 'aucune' ? null : p.certWhen })}>{c.label}</Pill>
          ))}
        </div>
        {hasCert && (
          <div className="mt-4">
            <p id="pq-certwhen" className="text-sm font-semibold text-primary font-body">Pour quand ?</p>
            <div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-labelledby="pq-certwhen">
              {CERT_WHEN.map((c) => (
                <Pill key={c.id} selected={p.certWhen === c.id} onClick={() => set({ certWhen: c.id })}>{c.label}</Pill>
              ))}
            </div>
          </div>
        )}
      </Question>

      <Question n={4} id="pq-self" title="Laquelle de ces phrases vous ressemble le plus ?" hint="Le test commence à ce niveau, puis s'adapte à vos réponses.">
        <div ref={selfRef} className="grid gap-2" role="radiogroup" aria-labelledby="pq-self" aria-describedby={missing ? 'pq-self-error' : undefined}>
          {SELF_ASSESSMENT.map((c) => (
            <Pill key={c.id} selected={p.selfAssessment === c.id} onClick={() => { set({ selfAssessment: c.id }); setMissing(false); }}>« {c.label} »</Pill>
          ))}
        </div>
        {missing && <p id="pq-self-error" className="mt-2 text-sm text-red-700 font-body" role="alert">Choisissez la phrase qui vous ressemble le plus.</p>}
      </Question>

      <Question n={5} id="pq-block" title="Qu'est-ce qui vous bloque le plus ?" hint="Une ou deux réponses.">
        <div className="flex flex-wrap gap-2" role="group" aria-labelledby="pq-block">
          {BLOCKERS.map((c) => (
            <Pill key={c.id} role="checkbox" selected={p.blockers.includes(c.id)} onClick={() => set({ blockers: toggle(p.blockers, c.id, MAX_BLOCKERS) })}>{c.label}</Pill>
          ))}
        </div>
      </Question>

      {!enrolledName && (
        <Question n={6} id="pq-enrolled" title="Vous êtes déjà inscrit(e) à une formation avec Antony ?">
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-labelledby="pq-enrolled">
            <Pill selected={p.enrolled === false} onClick={() => set({ enrolled: false })}>Non, je découvre</Pill>
            <Pill selected={p.enrolled === true} onClick={() => set({ enrolled: true })}>Oui</Pill>
          </div>
          {p.enrolled && (
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <TextField id="pq-name" label="Nom et prénom" value={p.enrolledName} onChange={(v) => set({ enrolledName: v })} autoComplete="name" />
              <TextField id="pq-company" label="Entreprise" value={p.enrolledCompany} onChange={(v) => set({ enrolledCompany: v })} autoComplete="organization" />
              <TextField id="pq-course" label="Formation suivie" value={p.enrolledCourse} onChange={(v) => set({ enrolledCourse: v })} />
            </div>
          )}
        </Question>
      )}

      <div className="mt-8 flex justify-end">
        <button type="button" onClick={submit} className="btn-quiz-primary">
          Passer à la grammaire <ArrowRight className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};

export default ProfileStep;
