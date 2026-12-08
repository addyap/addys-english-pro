// Unit tests for the positioning test's rules. Run: npm run test:unit
import { describe, expect, test } from 'bun:test';
import { LEVELS, QUESTIONS } from '../../src/data/positioningTest';
import { READING } from '../../src/data/positioningReading';
import { LISTENING } from '../../src/data/positioningListening';
import { ORAL_TASKS } from '../../src/data/positioningOral';
import {
  DONT_KNOW,
  bandFor,
  compLabel,
  decodeEnrolled,
  encodeEnrolled,
  grammarLevel,
  grammarScores,
  nextGrammarLevel,
  oralPlan,
  overallEstimate,
  pickPair,
  recommendation,
  startLevel,
  type PartialScores,
} from '../../src/data/positioningLogic';
import type { Level } from '../../src/data/positioningTest';

/** Runs the adaptive section for a learner whose true score at each level is given. */
function simulate(start: Level, trueScores: Record<Level, number>) {
  const scores: PartialScores = {};
  let level: Level | null = start;
  const path: Level[] = [];
  while (level) {
    path.push(level);
    scores[level] = trueScores[level];
    level = nextGrammarLevel(scores, level);
  }
  return { path, level: grammarLevel(scores) };
}

const learner = (passUpTo: Level | null, fail = 4): Record<Level, number> =>
  Object.fromEntries(
    LEVELS.map((l) => [l, passUpTo && LEVELS.indexOf(l) <= LEVELS.indexOf(passUpTo) ? 9 : fail]),
  ) as Record<Level, number>;

describe('grammar section', () => {
  test('starts at the self-assessed level, B1 by default', () => {
    expect(startLevel('sa1')).toBe('A1');
    expect(startLevel('sa3')).toBe('A2');
    expect(startLevel('sa6')).toBe('B2');
    expect(startLevel(null)).toBe('B1');
    expect(startLevel('nonsense')).toBe('B1');
  });

  test('finds the true level from any starting point', () => {
    for (const truth of [null, ...LEVELS] as (Level | null)[]) {
      for (const start of ['A1', 'A2', 'B1', 'B1+', 'B2'] as Level[]) {
        expect(simulate(start, learner(truth)).level).toBe(truth);
      }
    }
  });

  test('a learner who starts at their level answers two levels', () => {
    expect(simulate('B1', learner('B1')).path).toEqual(['B1', 'B1+']);
    expect(simulate('B1+', learner('B1')).path).toEqual(['B1+', 'B1']);
  });

  test('6/10 is not a pass', () => {
    expect(simulate('B1', learner('A2', 6)).level).toBe('A2');
  });

  test('C1 passed or A1 failed ends the section', () => {
    expect(nextGrammarLevel({ C1: 8 }, 'C1')).toBeNull();
    expect(nextGrammarLevel({ A1: 3 }, 'A1')).toBeNull();
  });

  test('never asks the same level twice', () => {
    for (const truth of [null, ...LEVELS] as (Level | null)[]) {
      const { path } = simulate('B1', learner(truth));
      expect(new Set(path).size).toBe(path.length);
    }
  });

  test('"Je ne sais pas" scores as wrong, and unfinished levels do not count', () => {
    const a1 = QUESTIONS.filter((q) => q.level === 'A1');
    const answers: Record<string, number> = {};
    a1.forEach((q, i) => (answers[q.id] = i < 7 ? 0 : DONT_KNOW));
    expect(grammarScores(answers)).toEqual({ A1: 7 });
    delete answers[a1[9].id];
    expect(grammarScores(answers)).toEqual({});
  });
});

describe('reading and listening', () => {
  test('banks have two items per band, three questions each, ids unique', () => {
    for (const bank of [READING, LISTENING]) {
      for (const band of ['A2', 'B1', 'B2', 'C1']) expect(bank.filter((x) => x.band === band)).toHaveLength(2);
      const ids = bank.flatMap((x) => [x.id, ...x.questions.map((q) => q.id)]);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  test('every question has four different options', () => {
    for (const item of [...READING, ...LISTENING]) {
      for (const q of item.questions) expect(new Set(q.options).size).toBe(4);
    }
  });

  test('picks one item at the band and one above', () => {
    const byId = new Map(READING.map((r) => [r.id, r.band]));
    const bands = (level: Level | null, r: number) => pickPair(READING, level, () => r).map((id) => byId.get(id));
    expect(bands('A2', 0.1)).toEqual(['A2', 'B1']);
    expect(bands('B1', 0.9)).toEqual(['B1', 'B2']);
    expect(bands('B1+', 0.5)).toEqual(['B1', 'B2']);
    expect(bands('B2', 0.5)).toEqual(['B2', 'C1']);
    // Below A2 and at C1, both items come from the same band, and differ.
    for (const level of [null, 'A1', 'C1'] as (Level | null)[]) {
      const pair = pickPair(READING, level, () => 0.7);
      expect(pair[0]).not.toBe(pair[1]);
      expect(byId.get(pair[0])).toBe(bandFor(level));
      expect(byId.get(pair[1])).toBe(bandFor(level));
    }
  });

  test('labels: 5–6 au niveau, 3–4 en progression, 0–2 à travailler', () => {
    expect([0, 1, 2, 3, 4, 5, 6].map((n) => compLabel(n, 6))).toEqual([
      'a-travailler', 'a-travailler', 'a-travailler', 'en-progression', 'en-progression', 'au-niveau', 'au-niveau',
    ]);
  });
});

describe('oral', () => {
  test('task 3 is skipped below A2, French help below B1', () => {
    expect(oralPlan(null).tasks.map((t) => t.n)).toEqual([1, 2]);
    expect(oralPlan('A1').tasks.map((t) => t.n)).toEqual([1, 2]);
    expect(oralPlan('A2')).toMatchObject({ support: true });
    expect(oralPlan('A2').tasks.map((t) => t.n)).toEqual([1, 2, 3]);
    expect(oralPlan('B1').support).toBe(false);
  });

  test('every task has prompts with unique ids', () => {
    const ids = ORAL_TASKS.flatMap((t) => t.prompts.map((p) => p.id));
    expect(new Set(ids).size).toBe(ids.length);
    for (const t of ORAL_TASKS) expect(t.prompts.length).toBeGreaterThan(0);
  });
});

describe('estimated overall level', () => {
  test('starts from grammar, drops a notch only when both comprehension skills are weak', () => {
    expect(overallEstimate('B1+', 'a-travailler', 'a-travailler')).toMatchObject({ level: 'B1', note: 'abaisse' });
    expect(overallEstimate('A1', 'a-travailler', 'a-travailler')).toMatchObject({ level: null, note: 'abaisse' });
    expect(overallEstimate(null, 'a-travailler', 'a-travailler')).toMatchObject({ level: null, note: 'abaisse' });
    const fragile = overallEstimate('B2', 'au-niveau', 'a-travailler');
    expect(fragile).toMatchObject({ level: 'B2', note: 'fragile' });
    expect(fragile.reason).toContain("l'écoute");
    expect(overallEstimate('B1', 'au-niveau', 'au-niveau')).toMatchObject({ level: 'B1', note: 'confirme' });
    expect(overallEstimate('B1', 'en-progression', 'au-niveau')).toMatchObject({ level: 'B1', note: 'coherent' });
  });

  test('never goes above the grammar level', () => {
    const labels = ['au-niveau', 'en-progression', 'a-travailler'] as const;
    for (const level of [null, ...LEVELS]) {
      for (const r of labels) for (const l of labels) {
        const est = overallEstimate(level, r, l).level;
        const rank = (x: Level | null) => (x === null ? -1 : LEVELS.indexOf(x));
        expect(rank(est)).toBeLessThanOrEqual(rank(level));
        expect(rank(level) - rank(est)).toBeLessThanOrEqual(1);
      }
    }
  });
});

describe('recommendation', () => {
  test('a certification wins, then the level decides', () => {
    expect(recommendation('B1', 'toeic')).toBe('certification');
    expect(recommendation('A2', 'aucune')).toBe('individuel');
    expect(recommendation(null, null)).toBe('individuel');
    expect(recommendation('B1+', null)).toBe('groupe');
    expect(recommendation('C1', null)).toBe('coaching');
  });
});

describe('enrolled link', () => {
  test('round-trips accents, rejects junk', () => {
    const e = { name: 'Hélène Dupré', company: 'Société Générale', course: 'Anglais pro — 30 h' };
    expect(decodeEnrolled(encodeEnrolled(e))).toEqual(e);
    expect(decodeEnrolled('not-base64!')).toBeNull();
    expect(decodeEnrolled('')).toBeNull();
    expect(decodeEnrolled(encodeEnrolled({ name: '', company: 'x', course: 'y' }))).toBeNull();
  });
});
