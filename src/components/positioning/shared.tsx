import React from 'react';
import { optionClass, seededOrder } from './choices';

export const card = 'card p-6 sm:p-8';

export const SECTIONS = [
  { id: 'profile', label: 'Profil' },
  { id: 'grammar', label: 'Grammaire' },
  { id: 'reading', label: 'Lecture' },
  { id: 'listening', label: 'Écoute' },
  { id: 'oral', label: 'Oral' },
] as const;
export type SectionId = (typeof SECTIONS)[number]['id'];

/** The five sections as a row of stops, the current one highlighted. */
export const SectionSteps: React.FC<{ current: SectionId }> = ({ current }) => {
  const at = SECTIONS.findIndex((s) => s.id === current);
  return (
    <ol className="mb-5 flex gap-1.5 sm:gap-2" aria-label="Étapes du test">
      {SECTIONS.map((s, i) => (
        <li key={s.id} className="flex-1 min-w-0" aria-current={i === at ? 'step' : undefined}>
          <span className={`block h-1.5 rounded-full ${i < at ? 'bg-ink' : i === at ? 'bg-accent' : 'bg-muted'}`} />
          <span className={`mt-1.5 block truncate text-[11px] sm:text-xs font-body ${i === at ? 'font-semibold text-primary' : 'text-muted-foreground'}`}>
            {s.label}
          </span>
        </li>
      ))}
    </ol>
  );
};

/** A small selectable pill, for one-click profile answers. */
export const Pill: React.FC<{
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
  role?: 'radio' | 'checkbox';
}> = ({ selected, onClick, children, role = 'radio' }) => (
  <button
    type="button"
    role={role}
    aria-checked={selected}
    onClick={onClick}
    className={`min-h-[44px] rounded-xl border-2 px-3.5 py-2 text-left text-sm font-body transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 ${
      selected ? 'border-accent bg-accent/10 font-semibold text-primary' : 'border-border text-foreground hover:border-primary/40 hover:bg-muted/60'
    }`}
  >
    {children}
  </button>
);

/** A multiple-choice question whose options are shown as a radio group (reading, listening). */
export const ChoiceQuestion: React.FC<{
  id: string;
  n: number;
  prompt: string;
  options: string[];
  selected: number | undefined;
  onChoose: (optionIndex: number) => void;
}> = ({ id, n, prompt, options, selected, onChoose }) => {
  const order = React.useMemo(() => seededOrder(id, options.length), [id, options.length]);
  const labelId = `${id}-label`;
  return (
    <fieldset className="mt-6 first:mt-0">
      <legend id={labelId} className="mb-3 font-semibold text-primary font-heading text-lg leading-snug" lang="en">
        <span className="sr-only">Question {n} : </span>
        <span aria-hidden="true" className="mr-1.5 text-accent">{n}.</span>
        {prompt}
      </legend>
      <div className="grid gap-2.5" role="radiogroup" aria-labelledby={labelId}>
        {order.map((optIdx) => (
          <button
            key={optIdx}
            type="button"
            role="radio"
            aria-checked={selected === optIdx}
            lang="en"
            onClick={() => onChoose(optIdx)}
            className={optionClass(selected === optIdx)}
          >
            {options[optIdx]}
          </button>
        ))}
      </div>
    </fieldset>
  );
};
