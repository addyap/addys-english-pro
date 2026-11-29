// Question bank for the free CECRL positioning test (/test-de-positionnement).
//
// ─── STATUS: reviewed by Antony, 2026-11-29 ─────────────────────────────────
//
// HOW TO EDIT: in every question the CORRECT answer is the FIRST option.
// The quiz shuffles the options on screen (stably, per question id), so the
// order here never leaks the answer to the visitor. Each level must keep
// exactly QUESTIONS_PER_LEVEL questions, or the scoring below goes wrong.
//
// Plain data, no '@/' imports: the API (api/send-test-result.ts) imports the
// level metadata too, and runs outside Vite's alias resolution.

export const LEVELS = ['A1', 'A2', 'B1', 'B1+', 'B2', 'C1'] as const;
export type Level = (typeof LEVELS)[number];

export const QUESTIONS_PER_LEVEL = 10;
/** A level counts as reached at this score out of QUESTIONS_PER_LEVEL. */
export const PASS_MARK = 7;
/** Below this, the visitor has hit their ceiling and the test stops early. */
export const CONTINUE_MARK = 6;

export const LEVEL_INFO: Record<Level, { label: string; summary: string }> = {
  A1: {
    label: 'Débutant',
    summary: "Vous comprenez et utilisez des expressions familières et des phrases très simples : vous présenter, poser des questions simples, parler de votre quotidien.",
  },
  A2: {
    label: 'Élémentaire',
    summary: "Vous échangez sur des sujets familiers et habituels : décrire votre travail, organiser un rendez-vous, raconter simplement ce que vous avez fait.",
  },
  B1: {
    label: 'Pré-intermédiaire',
    summary: "Vous vous débrouillez dans la plupart des situations courantes au travail et en voyage, et vous exprimez une opinion simplement, avec encore des hésitations.",
  },
  'B1+': {
    label: 'Intermédiaire',
    summary: "Vous suivez une réunion sur un sujet connu et défendez votre point de vue, mais la précision et l'aisance manquent encore dès que le rythme s'accélère.",
  },
  B2: {
    label: 'Intermédiaire avancé',
    summary: "Vous communiquez avec aisance et spontanéité avec des anglophones : réunions, négociations, présentations. Il reste à gagner en finesse et en naturel.",
  },
  C1: {
    label: 'Avancé',
    summary: "Vous vous exprimez couramment et avec précision, y compris sur des sujets complexes. Le travail porte désormais sur les nuances, le registre et l'idiomatique.",
  },
};

export interface Question {
  id: string;
  level: Level;
  /** `___` marks the gap. */
  prompt: string;
  /** options[0] is the correct answer. */
  options: [string, string, string, string];
}

const q = (level: Level, n: number, prompt: string, options: Question['options']): Question => ({
  id: `${level.replace('+', 'p')}-${String(n).padStart(2, '0')}`,
  level,
  prompt,
  options,
});

export const QUESTIONS: Question[] = [
  // ── A1 ──
  q('A1', 1, 'My name ___ Sarah.', ['is', 'are', 'am', 'be']),
  q('A1', 2, '___ you from France?', ['Are', 'Is', 'Do', 'Does']),
  q('A1', 3, 'She ___ in an office in Nice.', ['works', 'work', 'working', 'is work']),
  q('A1', 4, 'There ___ two meeting rooms on this floor.', ['are', 'is', 'be', 'has']),
  q('A1', 5, 'She is ___ engineer.', ['an', 'a', 'any', "(pas d'article)"]),
  q('A1', 6, 'What time ___ the train leave?', ['does', 'do', 'is', 'are']),
  q('A1', 7, 'We ___ lunch at 12:30 every day.', ['have', 'has', 'having', 'are have']),
  q('A1', 8, 'This is Tom. ___ is my colleague.', ['He', 'His', 'Him', 'They']),
  q('A1', 9, 'The meeting is ___ Monday.', ['on', 'in', 'at', 'to']),
  q('A1', 10, "The opposite of 'cheap' is ___.", ['expensive', 'small', 'easy', 'late']),

  // ── A2 ──
  q('A2', 1, 'I ___ to London last year.', ['went', 'go', 'have gone', 'was go']),
  q('A2', 2, "She can't come to the phone right now. She ___ another call.", ['is taking', 'takes', 'take', 'has take']),
  q('A2', 3, 'This hotel is ___ than the one we stayed in last time.', ['more comfortable', 'comfortabler', 'most comfortable', 'as comfortable']),
  q('A2', 4, 'How ___ people work in your company?', ['many', 'much', 'long', 'often']),
  q('A2', 5, 'Next week we ___ the new office in Cannes.', ['are going to visit', 'visited', 'have visited', 'visiting']),
  q('A2', 6, 'Did you ___ the email I sent you?', ['get', 'got', 'getting', 'gets']),
  q('A2', 7, "I've worked here ___ 2019.", ['since', 'for', 'from', 'during']),
  q('A2', 8, "You ___ wear a suit: the dress code is casual.", ["don't have to", "mustn't", "can't", "haven't"]),
  q('A2', 9, 'Could you ___ me your phone number, please?', ['give', 'take', 'borrow', 'say']),
  q('A2', 10, "I'm calling to ___ a table for four at 8 pm.", ['book', 'rent', 'hire', 'order']),

  // ── B1 ──
  q('B1', 1, 'If it rains tomorrow, we ___ the event indoors.', ['will hold', 'would hold', 'held', 'had held']),
  q('B1', 2, 'I ___ for this company for five years now.', ['have been working', 'am working', 'work', 'was working']),
  q('B1', 3, 'The new software ___ by the IT team last week.', ['was installed', 'installed', 'has installed', 'is installing']),
  q('B1', 4, 'She asked me where I ___.', ['worked', 'did work', 'do I work', 'work I']),
  q('B1', 5, "I'm not used to ___ English on the phone.", ['speaking', 'speak', 'spoke', 'have spoken']),
  q('B1', 6, 'This is the client ___ ordered 500 units.', ['who', 'which', 'whose', 'what']),
  q('B1', 7, 'By the time we arrived, the presentation ___.', ['had already started', 'already starts', 'has already started', 'was already start']),
  q('B1', 8, 'You ___ have told me about the change: I could have prepared.', ['should', 'must', 'can', 'will']),
  q('B1', 9, "Can we ___ the meeting until next week? I'm away on Thursday.", ['postpone', 'prevent', 'prolong', 'propose']),
  q('B1', 10, 'Please ___ the form and send it back by Friday.', ['fill in', 'fill up', 'fill on', 'fill at']),

  // ── B1+ ──
  q('B1+', 1, 'If I ___ more time, I would take an evening course.', ['had', 'have', 'would have', 'will have']),
  q('B1+', 2, 'He suggested ___ the meeting to the afternoon.', ['moving', 'to move', 'move', 'us to move']),
  q('B1+', 3, "I'd rather you ___ the client yourself.", ['called', 'call', 'will call', 'calling']),
  q('B1+', 4, 'The report needs ___ before it goes to the board.', ['checking', 'to check', 'check', 'checked']),
  q('B1+', 5, 'Neither the manager ___ his assistant was available.', ['nor', 'or', 'and', 'but']),
  q('B1+', 6, "We're looking forward to ___ from you.", ['hearing', 'hear', 'heard', 'be hearing']),
  q('B1+', 7, "She's been promoted, ___ is great news for the team.", ['which', 'that', 'what', 'who']),
  q('B1+', 8, 'Sales have risen ___ 12% compared with last year.', ['by', 'of', 'with', 'at']),
  q('B1+', 9, 'We need to ___ a decision by the end of the day.', ['make', 'do', 'have', 'put']),
  q('B1+', 10, "The French word « actuellement » means ___ in English.", ['currently', 'actually', 'really', 'in fact']),

  // ── B2 ──
  q('B2', 1, 'Had I known about the delay, I ___ the client.', ['would have warned', 'would warn', 'had warned', 'will have warned']),
  q('B2', 2, 'The contract is ___ to be signed next week.', ['expected', 'expecting', 'expects', 'to expect']),
  q('B2', 3, 'Not only ___ the deadline, but we also came in under budget.', ['did we meet', 'we met', 'we did meet', 'met we']),
  q('B2', 4, 'I wish I ___ that comment in yesterday’s meeting.', ["hadn't made", "didn't make", "wouldn't make", "haven't made"]),
  q('B2', 5, "It's high time we ___ our pricing strategy.", ['reviewed', 'review', 'will review', 'are reviewing']),
  q('B2', 6, 'She denied ___ the confidential file.', ['having shared', 'to have shared', 'to share', 'share']),
  q('B2', 7, 'The project, ___ budget was cut twice, was finally delivered.', ['whose', 'which', 'of which', "that's"]),
  q('B2', 8, "You'd better ___ the figures before the audit.", ['double-check', 'to double-check', 'double-checking', 'double-checked']),
  q('B2', 9, 'The negotiations ___ when neither side would compromise.', ['broke down', 'broke up', 'broke out', 'broke in']),
  q('B2', 10, 'Our competitor has a strong ___ in the local market.', ['foothold', 'footstep', 'footnote', 'footage']),

  // ── C1 ──
  q('C1', 1, 'Under no circumstances ___ to share these figures outside the team.', ['are you', 'you are', 'you were', 'do you']),
  q('C1', 2, '___ the merger go ahead, around 200 jobs could be affected.', ['Should', 'Would', 'Had', 'If']),
  q('C1', 3, 'The proposal was rejected, ___ we had spent months preparing it.', ['even though', 'despite', 'however', 'in spite']),
  q('C1', 4, 'Little ___ that the deal would collapse within a week.', ['did they realise', 'they realised', 'had they realise', 'they did realise']),
  q('C1', 5, 'The figures, ___ preliminary, point to a strong quarter.', ['albeit', 'despite', 'whereas', 'notwithstanding of']),
  q('C1', 6, 'She is widely ___ as the most effective negotiator in the firm.', ['regarded', 'estimated', 'thought', 'seen like']),
  q('C1', 7, 'We need to ___ the risks against the potential benefits.', ['weigh up', 'weigh in', 'weigh down', 'weigh on']),
  q('C1', 8, "The CEO's statement was deliberately ___, leaving room for several interpretations.", ['ambiguous', 'ambivalent', 'ambitious', 'ambient']),
  q('C1', 9, "Let's not ___ the boat until the contract is signed.", ['rock', 'shake', 'tip', 'push']),
  q('C1', 10, 'Were the board ___ the plan, the launch would be delayed.', ['to reject', 'rejecting', 'rejected', 'reject']),
];

export type LevelScores = Record<Level, number | null>;

/**
 * The level reached: the highest level scored at PASS_MARK or more, with
 * every level below it at CONTINUE_MARK or more. null = A1 not yet reached.
 */
export function levelReached(scores: LevelScores): Level | null {
  let reached: Level | null = null;
  for (const level of LEVELS) {
    const s = scores[level];
    if (s === null || s < CONTINUE_MARK) break;
    if (s >= PASS_MARK) reached = level;
  }
  return reached;
}

/** True once a finished level shows the visitor has hit their ceiling. */
export function shouldStopAfter(score: number): boolean {
  return score < CONTINUE_MARK;
}
