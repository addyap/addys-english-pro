// Scoring and flow rules for the positioning test, as pure functions so they
// can be tested (tests/unit/positioningLogic.test.ts) and shared with the API.
// See docs/test-de-positionnement-blueprint.md for the reasoning.
//
// Plain data, no '@/' imports: the API imports it too.

import { LEVELS, PASS_MARK, QUESTIONS, type Level, type LevelScores } from './positioningTest';
import { BANDS, READING, type Band } from './positioningReading';
import { LISTENING } from './positioningListening';
import { ORAL_TASKS, type OralTask } from './positioningOral';
import { SELF_ASSESSMENT } from './positioningProfile';

// ── Grammar and vocabulary: adaptive, one level (10 questions) at a time ────

/** Answer value for "Je ne sais pas": scores as wrong. */
export const DONT_KNOW = -1;
/** Where the grammar section starts when the learner skipped the self-assessment. */
export const DEFAULT_START: Level = 'B1';

export type PartialScores = Partial<Record<Level, number>>;

export function startLevel(selfAssessmentId: string | null | undefined): Level {
  return SELF_ASSESSMENT.find((s) => s.id === selfAssessmentId)?.start ?? DEFAULT_START;
}

/** Correct answers per level, for the levels whose 10 questions are all answered. */
export function grammarScores(answers: Record<string, number>): PartialScores {
  const out: PartialScores = {};
  for (const level of LEVELS) {
    const qs = QUESTIONS.filter((q) => q.level === level);
    if (qs.length && qs.every((q) => answers[q.id] !== undefined)) {
      out[level] = qs.filter((q) => answers[q.id] === 0).length;
    }
  }
  return out;
}

/**
 * The level to test next, or null when the ceiling is found:
 * passed (7+) → go up; not passed → go down; stop when the next level is
 * already tested, or when C1 is passed or A1 failed.
 */
export function nextGrammarLevel(scores: PartialScores, last: Level): Level | null {
  const s = scores[last];
  if (s === undefined) return last;
  const i = LEVELS.indexOf(last);
  const next = s >= PASS_MARK ? LEVELS[i + 1] : LEVELS[i - 1];
  if (!next || scores[next] !== undefined) return null;
  return next;
}

/**
 * The level reached: the highest level passed, with no tested level below it
 * failed. Levels below the starting point count as passed. null = below A1.
 */
export function grammarLevel(scores: PartialScores): Level | null {
  let reached: Level | null = null;
  for (const level of LEVELS) {
    const s = scores[level];
    if (s === undefined) {
      // Untested: below the first tested level it counts as passed, above it ends the climb.
      if (LEVELS.slice(0, LEVELS.indexOf(level)).some((l) => scores[l] !== undefined)) break;
      continue;
    }
    if (s < PASS_MARK) break;
    reached = level;
  }
  return reached;
}

export function toLevelScores(scores: PartialScores): LevelScores {
  const out = {} as LevelScores;
  for (const l of LEVELS) out[l] = scores[l] ?? null;
  return out;
}

// ── Reading and listening: one item at the learner's band, one above ───────

export function bandFor(level: Level | null): Band {
  if (level === null || level === 'A1' || level === 'A2') return 'A2';
  if (level === 'B1' || level === 'B1+') return 'B1';
  return level;
}

/**
 * Picks two item ids from a bank of two items per band: one at the band of
 * the grammar level and one at the band above. Below A2 both are A2 (the band
 * above would be out of reach) and at C1 both are C1 (there is no band above).
 * `rand` returns a number in [0, 1).
 */
export function pickPair(
  bank: { id: string; band: Band }[],
  level: Level | null,
  rand: () => number = Math.random,
): [string, string] {
  const band = bandFor(level);
  const at = bank.filter((x) => x.band === band);
  const bothAtBand = level === null || level === 'A1' || band === 'C1';
  if (bothAtBand) {
    const first = rand() < 0.5 ? 0 : 1;
    return [at[first].id, at[1 - first].id];
  }
  const above = bank.filter((x) => x.band === BANDS[BANDS.indexOf(band) + 1]);
  return [at[Math.floor(rand() * at.length)].id, above[Math.floor(rand() * above.length)].id];
}

export const pickReading = (level: Level | null, rand?: () => number) => pickPair(READING, level, rand);
export const pickListening = (level: Level | null, rand?: () => number) => pickPair(LISTENING, level, rand);

export type CompLabel = 'au-niveau' | 'en-progression' | 'a-travailler';

/** 5–6 / 6 au niveau, 3–4 en progression, 0–2 à travailler (scaled for other totals). */
export function compLabel(correct: number, total: number): CompLabel {
  const ratio = total > 0 ? correct / total : 0;
  if (ratio >= 5 / 6) return 'au-niveau';
  if (ratio >= 3 / 6) return 'en-progression';
  return 'a-travailler';
}

export const COMP_LABELS: Record<CompLabel, { title: string; line: string }> = {
  'au-niveau': { title: 'Au niveau', line: 'Vous comprenez bien les textes de votre niveau.' },
  'en-progression': { title: 'En progression', line: "Vous saisissez l'essentiel, mais des détails vous échappent." },
  'a-travailler': { title: 'À travailler', line: "C'est un point à renforcer en priorité." },
};

/** Correct answers in one reading text or listening clip (answers: question id → option index). */
export function itemScore(item: { questions: { id: string }[] }, answers: Record<string, number>): number {
  return item.questions.filter((q) => answers[q.id] === 0).length;
}

// ── Estimated overall level (Antony's email only) ─────────────────────────

export type OverallNote = 'confirme' | 'coherent' | 'fragile' | 'abaisse';

export interface OverallEstimate {
  /** null = below A1. */
  level: Level | null;
  note: OverallNote;
  /** One line, in French, saying how the estimate was reached. */
  reason: string;
}

const SKILL_NAMES = { reading: 'la lecture', listening: "l'écoute" } as const;

/**
 * A starting point for Antony, not a result shown to the learner. The grammar
 * level is the only one whose ceiling is tested, so it is the base. Reading
 * and listening (6 questions each) can pull it down a notch when both are
 * weak, or flag it as fragile when one is, but never raise it.
 * Unvalidated until the pilot (see the blueprint).
 */
export function overallEstimate(level: Level | null, reading: CompLabel, listening: CompLabel): OverallEstimate {
  const name = level ?? 'pré-A1';
  const weak = (['reading', 'listening'] as const).filter((s) => (s === 'reading' ? reading : listening) === 'a-travailler');

  if (weak.length === 2) {
    const i = level === null ? -1 : LEVELS.indexOf(level);
    const lower = i > 0 ? LEVELS[i - 1] : null;
    return {
      level: lower,
      note: 'abaisse',
      reason: level === null
        ? 'Grammaire pré-A1, et lecture et écoute à travailler.'
        : `Grammaire ${name}, mais lecture et écoute à travailler : un niveau en dessous.`,
    };
  }
  if (weak.length === 1) {
    return {
      level,
      note: 'fragile',
      reason: `Grammaire ${name}, mais ${SKILL_NAMES[weak[0]]} est à travailler : niveau fragile, à vérifier à l'oral.`,
    };
  }
  if (reading === 'au-niveau' && listening === 'au-niveau') {
    return { level, note: 'confirme', reason: `Grammaire ${name}, confirmée par la lecture et l'écoute.` };
  }
  return { level, note: 'coherent', reason: `Grammaire ${name} ; lecture et écoute en progression ou au niveau.` };
}

// ── Oral ────────────────────────────────────────────────────────────────────

/** Task 3 (opinion) is skipped below A2; French help is shown below B1. */
export function oralPlan(level: Level | null): { tasks: OralTask[]; support: boolean } {
  const rank = level === null ? -1 : LEVELS.indexOf(level);
  return {
    tasks: ORAL_TASKS.filter((t) => t.n < 3 || rank >= LEVELS.indexOf('A2')),
    support: rank < LEVELS.indexOf('B1'),
  };
}

export function pickPrompts(rand: () => number = Math.random): Record<1 | 2 | 3, string> {
  const pick = (t: OralTask) => t.prompts[Math.floor(rand() * t.prompts.length)].id;
  return { 1: pick(ORAL_TASKS[0]), 2: pick(ORAL_TASKS[1]), 3: pick(ORAL_TASKS[2]) };
}

// ── Recommendation (no prices: "sur devis", like the rest of the site) ─────

export type Recommendation = 'individuel' | 'groupe' | 'coaching' | 'certification';

const CERT_NAMES: Record<string, string> = {
  toeic: 'TOEIC',
  linguaskill: 'Linguaskill',
  cloe: 'CLOE',
  bright: 'Bright',
  cambridge: 'Cambridge',
};

export function recommendation(level: Level | null, certification: string | null): Recommendation {
  if (certification && certification !== 'aucune') return 'certification';
  const rank = level === null ? -1 : LEVELS.indexOf(level);
  if (rank < LEVELS.indexOf('B1')) return 'individuel';
  if (rank < LEVELS.indexOf('B2')) return 'groupe';
  return 'coaching';
}

/** [à confirmer] The formats and their names are drafts. */
export function recommendationText(rec: Recommendation, certification: string | null) {
  switch (rec) {
    case 'individuel':
      return { title: 'Cours individuels', line: 'Des cours individuels pour poser des bases solides, à votre rythme.', href: '/contact?sujet=anglais&test=1' };
    case 'groupe':
      return { title: 'Cours en petit groupe', line: "Le cours en petit groupe : pratiquer l'oral avec d'autres professionnels.", href: '/cours-anglais-petit-groupe' };
    case 'coaching':
      return { title: 'Coaching ciblé', line: 'Un coaching ciblé sur vos situations : réunions, négociation, présentations.', href: '/contact?sujet=anglais&test=1' };
    case 'certification': {
      const name = CERT_NAMES[certification ?? ''];
      return {
        title: name ? `Préparation ${name}` : 'Préparation à la certification',
        line: `Une préparation ${name ? `au ${name}` : 'à votre certification'} adaptée à votre date d'examen.`,
        href: '/contact?sujet=anglais&test=1',
      };
    }
  }
}

// ── Enrolled learners: Antony sends a link with ?inscrit=<code> ────────────

export interface Enrolled { name: string; company: string; course: string }

function b64urlEncode(s: string): string {
  const bytes = new TextEncoder().encode(s);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function b64urlDecode(s: string): string {
  const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/'));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

/** The code in Antony's link: his learner's name, company and course. */
export function encodeEnrolled(e: Enrolled): string {
  return b64urlEncode(JSON.stringify({ n: e.name, c: e.company, f: e.course }));
}

export function decodeEnrolled(code: string | null | undefined): Enrolled | null {
  if (!code || code.length > 600) return null;
  try {
    const raw = JSON.parse(b64urlDecode(code)) as Record<string, unknown>;
    const str = (v: unknown) => (typeof v === 'string' ? v.trim().slice(0, 120) : '');
    const e = { name: str(raw.n), company: str(raw.c), course: str(raw.f) };
    return e.name ? e : null;
  } catch {
    return null;
  }
}
