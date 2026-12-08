import type { Level } from '@/data/positioningTest';
import { EMPTY_PROFILE, type Profile } from '@/data/positioningProfile';

/*
 * The whole test's progress, saved in the browser so a reload doesn't lose
 * answers. Recordings are the exception: they live in memory only until sent.
 */

export const STORAGE_KEY = 'aa-positioning-test-v2';
/** The v1 test's key, cleared when the new test starts. */
const OLD_KEY = 'aa-positioning-test-v1';

export type Phase = 'intro' | 'profile' | 'grammar' | 'reading' | 'listening' | 'oral' | 'result';
export type OralStatus = 'pending' | 'sent' | 'skipped';

export interface TestState {
  phase: Phase;
  profile: Profile;
  /** Set when the learner came from Antony's ?inscrit= link. */
  enrolledCode: string | null;
  /** Question id → option index (0 = correct, -1 = "Je ne sais pas"). */
  grammarAnswers: Record<string, number>;
  /** Levels visited, in order; the last one is the level being answered. */
  grammarPath: Level[];
  /** Position within the current level's 10 questions. */
  grammarIndex: number;
  readingIds: [string, string] | null;
  listeningIds: [string, string] | null;
  /** Which of the two texts/clips is on screen. */
  compStep: 0 | 1;
  compAnswers: Record<string, number>;
  /** Clip id → times started. */
  plays: Record<string, number>;
  oralPrompts: Record<1 | 2 | 3, string> | null;
  oralStatus: OralStatus;
  /** True once the results were emailed (with the oral, or from the result page). */
  emailSent: boolean;
  startedAt: number;
}

export const initialState = (): TestState => ({
  phase: 'intro',
  profile: EMPTY_PROFILE,
  enrolledCode: null,
  grammarAnswers: {},
  grammarPath: [],
  grammarIndex: 0,
  readingIds: null,
  listeningIds: null,
  compStep: 0,
  compAnswers: {},
  plays: {},
  oralPrompts: null,
  oralStatus: 'pending',
  emailSent: false,
  startedAt: 0,
});

export function loadState(): TestState | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw) as TestState;
    if (!s || typeof s.phase !== 'string' || !s.profile || !Array.isArray(s.grammarPath)) return null;
    return { ...initialState(), ...s, profile: { ...EMPTY_PROFILE, ...s.profile } };
  } catch {
    return null;
  }
}

export function saveState(s: TestState | null) {
  try {
    window.localStorage.removeItem(OLD_KEY);
    if (s) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
    else window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* private mode or blocked storage: the test still works, it just won't resume */
  }
}
