// Anonymous per-question data for the placement test's item analysis
// (docs/test-de-positionnement-blueprint.md, "Making it accurate").
//
// The site has no analytics and no database, so each test's answers travel
// as a small CSV attached to an email to Antony. scripts/item-analysis.ts
// merges the CSVs and flags weak questions.
//
// Anonymous by construction: a random test id, the date (no time), question
// ids, the option chosen, and the taker's levels for comparison. No email,
// name, profile answer or free text ever goes in.

import { LEVELS, QUESTIONS } from "../../src/data/positioningTest";
import { READING } from "../../src/data/positioningReading";
import { LISTENING } from "../../src/data/positioningListening";
import { DONT_KNOW } from "../../src/data/positioningLogic";

export const ITEM_COLUMNS = [
  "test_id", "date", "section", "band", "question_id", "choice", "correct",
  "taker_grammar", "taker_reading", "taker_listening", "enrolled",
] as const;

export interface ItemAnswers { grammar: Record<string, number>; comp: Record<string, number> }

const GRAMMAR_IDS = new Set(QUESTIONS.map((q) => q.id));
const COMP_BAND = new Map<string, { section: "reading" | "listening"; band: string }>();
for (const t of READING) for (const q of t.questions) COMP_BAND.set(q.id, { section: "reading", band: t.band });
for (const c of LISTENING) for (const q of c.questions) COMP_BAND.set(q.id, { section: "listening", band: c.band });

const choiceOk = (v: unknown, allowDontKnow: boolean): v is number =>
  Number.isInteger(v) && ((v as number) >= 0 && (v as number) <= 3 || (allowDontKnow && v === DONT_KNOW));

/**
 * Keeps only known question ids with a valid choice; anything else is
 * dropped rather than rejected, so a stale page never blocks the email.
 * Comprehension answers must belong to the items the taker was given.
 */
export function parseItemAnswers(raw: unknown, givenItems: string[]): ItemAnswers {
  const obj = (v: unknown) => (v && typeof v === "object" && !Array.isArray(v) ? v as Record<string, unknown> : {});
  const r = obj(raw);
  const given = new Set(
    [...READING, ...LISTENING].filter((x) => givenItems.includes(x.id)).flatMap((x) => x.questions.map((q) => q.id)),
  );
  const grammar: Record<string, number> = {};
  for (const [id, v] of Object.entries(obj(r.grammar)).slice(0, QUESTIONS.length)) {
    if (GRAMMAR_IDS.has(id) && choiceOk(v, true)) grammar[id] = v;
  }
  const comp: Record<string, number> = {};
  for (const [id, v] of Object.entries(obj(r.comp)).slice(0, 24)) {
    if (given.has(id) && choiceOk(v, false)) comp[id] = v;
  }
  return { grammar, comp };
}

export function itemCsv(d: {
  testId: string;
  date: string;
  answers: ItemAnswers;
  takerGrammar: string;
  takerReading: number;
  takerListening: number;
  enrolled: boolean;
}): { csv: string; rows: number } {
  const lines: string[][] = [];
  const taker = [d.takerGrammar, String(d.takerReading), String(d.takerListening), d.enrolled ? "1" : "0"];
  const grammarOrder = QUESTIONS.filter((q) => d.answers.grammar[q.id] !== undefined);
  for (const q of grammarOrder) {
    const c = d.answers.grammar[q.id];
    lines.push([d.testId, d.date, "grammar", q.level, q.id, String(c), c === 0 ? "1" : "0", ...taker]);
  }
  for (const [id, c] of Object.entries(d.answers.comp)) {
    const meta = COMP_BAND.get(id)!;
    lines.push([d.testId, d.date, meta.section, meta.band, id, String(c), c === 0 ? "1" : "0", ...taker]);
  }
  // Every value is an id, a number or a level from a fixed list: no quoting needed.
  const csv = [ITEM_COLUMNS.join(","), ...lines.map((l) => l.join(","))].join("\n") + "\n";
  return { csv, rows: lines.length };
}

/** "B1+" → 3, "pre-A1" → -1: lets the analysis rank takers. */
export const levelRank = (l: string) => (l === "pre-A1" ? -1 : (LEVELS as readonly string[]).indexOf(l));
