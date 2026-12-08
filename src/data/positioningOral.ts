// Oral prompts for the positioning test (/test-de-positionnement).
//
// ─── STATUS: draft by Claude, 2026-12-08, for Antony's review ──────────────
//
// Each task picks one of its prompts at random. A prompt's id must not
// change once people have taken the test (it is sent in Antony's email).
//
// Plain data, no '@/' imports: the API imports it too.

export interface OralPrompt {
  id: string;
  en: string;
  /** Shown under the English prompt for learners below B1. */
  fr: string;
  /** Shown for learners below B1, in French. */
  hints?: string;
}

export interface OralTask {
  n: 1 | 2 | 3;
  title: string;
  /** Suggested speaking time, shown to the learner. */
  target: string;
  /** Recording stops by itself after this many seconds. */
  maxSeconds: number;
  prompts: OralPrompt[];
}

/** Seconds to prepare before each recording. */
export const PREP_SECONDS = 20;
/** Each recording can be redone this many times. */
export const REDOS = 1;
/** Months the recordings are kept before deletion. */
export const KEEP_MONTHS = 3;

export const ORAL_TASKS: OralTask[] = [
  {
    n: 1,
    title: 'Présentez-vous',
    target: '30 à 45 secondes',
    maxSeconds: 75,
    prompts: [
      { id: 'O1-1', en: 'Tell me about yourself and your job.', fr: 'Présentez-vous et parlez de votre travail.', hints: 'votre nom, votre métier, votre entreprise, depuis combien de temps' },
      { id: 'O1-2', en: 'What do you do on a normal day at work?', fr: 'Que faites-vous pendant une journée de travail habituelle ?', hints: "le matin, l'après-midi, vos tâches, vos collègues" },
      { id: 'O1-3', en: 'Tell me about where you live and what you like doing outside work.', fr: "Parlez de l'endroit où vous vivez et de ce que vous aimez faire en dehors du travail.", hints: 'votre ville, votre maison, vos loisirs, le week-end' },
    ],
  },
  {
    n: 2,
    title: 'Racontez',
    target: 'environ 1 minute',
    maxSeconds: 105,
    prompts: [
      { id: 'O2-1', en: 'Tell me about a problem you solved at work recently. What happened, and what did you do?', fr: "Racontez un problème que vous avez résolu récemment au travail. Que s'est-il passé, et qu'avez-vous fait ?" },
      { id: 'O2-2', en: "Tell me about a project or a task you're proud of. What did you do?", fr: "Parlez d'un projet ou d'une tâche dont vous êtes fier ou fière. Qu'avez-vous fait ?" },
      { id: 'O2-3', en: 'Tell me about a business trip, an event or a training course you went to. How did it go?', fr: "Racontez un déplacement, un événement ou une formation auquel vous avez participé. Comment cela s'est-il passé ?" },
    ],
  },
  {
    n: 3,
    title: 'Donnez votre avis',
    target: '1 minute à 1 minute 30',
    maxSeconds: 120,
    prompts: [
      { id: 'O3-1', en: 'Your company wants everyone to work from home full-time. Are you for or against it? Why?', fr: 'Votre entreprise veut que tout le monde passe en télétravail à 100 %. Êtes-vous pour ou contre ? Pourquoi ?' },
      { id: 'O3-2', en: 'Some people say most meetings are a waste of time. Do you agree? What would you change?', fr: "Certains disent que la plupart des réunions sont une perte de temps. Êtes-vous d'accord ? Que changeriez-vous ?" },
      { id: 'O3-3', en: 'Should employees be allowed to use AI tools in their work? What are the advantages and the risks?', fr: "Les salariés devraient-ils pouvoir utiliser des outils d'IA dans leur travail ? Quels sont les avantages et les risques ?" },
    ],
  },
];

export const ORAL_PROMPTS: OralPrompt[] = ORAL_TASKS.flatMap((t) => t.prompts);

/** Antony's marking grid, shown in his email next to the recordings. */
export const MARKING_GRID: { criterion: string; listenFor: string }[] = [
  { criterion: 'Range', listenFor: 'Variety of vocabulary and structures; can they say what they mean?' },
  { criterion: 'Accuracy', listenFor: 'Grammar control; do errors get in the way of meaning?' },
  { criterion: 'Fluency', listenFor: 'Length of turns, pauses, hesitation, self-correction' },
  { criterion: 'Coherence', listenFor: 'Linking ideas, giving reasons and examples, structure of the answer' },
  { criterion: 'Pronunciation', listenFor: 'Intelligibility, word stress, sounds that cause confusion' },
];
