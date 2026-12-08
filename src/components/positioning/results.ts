import type { Level } from '@/data/positioningTest';
import { READING } from '@/data/positioningReading';
import { LISTENING } from '@/data/positioningListening';
import {
  compLabel,
  grammarLevel,
  grammarScores,
  itemScore,
  toLevelScores,
  type CompLabel,
} from '@/data/positioningLogic';
import type { LevelScores } from '@/data/positioningTest';
import type { TestState } from './state';

export interface ItemResult { id: string; score: number }

export interface TestResults {
  grammar: { level: Level | null; scores: LevelScores };
  reading: ItemResult[];
  listening: ItemResult[];
  readingLabel: CompLabel;
  listeningLabel: CompLabel;
}

const items = (ids: [string, string] | null, bank: { id: string; questions: { id: string }[] }[], answers: Record<string, number>) =>
  (ids ?? []).flatMap((id) => {
    const item = bank.find((x) => x.id === id);
    return item ? [{ id, score: itemScore(item, answers) }] : [];
  });

const sum = (xs: ItemResult[]) => xs.reduce((n, x) => n + x.score, 0);

/** Everything the result page and the emails need, from the saved state. */
export function resultsOf(s: TestState): TestResults {
  const partial = grammarScores(s.grammarAnswers);
  const reading = items(s.readingIds, READING, s.compAnswers);
  const listening = items(s.listeningIds, LISTENING, s.compAnswers);
  return {
    grammar: { level: grammarLevel(partial), scores: toLevelScores(partial) },
    reading,
    listening,
    readingLabel: compLabel(sum(reading), reading.length * 3),
    listeningLabel: compLabel(sum(listening), listening.length * 3),
  };
}
