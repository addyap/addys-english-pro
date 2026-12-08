// Item analysis for the placement test (docs/test-de-positionnement-blueprint.md,
// "Making it accurate"). Merges the anonymous test-items-*.csv files attached
// to the test emails and flags questions to review.
//
//   bun scripts/item-analysis.ts ~/Downloads/test-items          # a folder
//   bun scripts/item-analysis.ts a.csv b.csv                      # or files
//   bun scripts/item-analysis.ts <folder> --all                  # every question, not just flagged ones
//
// Per question:
//   facility        share who got it right (0–100 %)
//   je ne sais pas  share who chose it (grammar only)
//   discrimination  % right among stronger takers minus % right among weaker
//                   ones (split at the median grammar level of those who saw
//                   the question). Near zero or negative: it doesn't separate
//                   levels, or misleads strong learners.
//   choices         how often each option was picked (option 0 is correct)
//
// The test is adaptive, so each question is seen mostly by takers near its
// level: read discrimination as a hint, and wait for about 20 answers per
// question before acting on it.

import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { QUESTIONS, LEVELS } from '../src/data/positioningTest';
import { READING } from '../src/data/positioningReading';
import { LISTENING } from '../src/data/positioningListening';

const MIN_N = 20;
const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const showAll = process.argv.includes('--all');
if (!args.length) {
  console.error('Usage: bun scripts/item-analysis.ts <folder | file.csv …> [--all]');
  process.exit(1);
}

const files = args.flatMap((a) =>
  statSync(a).isDirectory()
    ? readdirSync(a).filter((f) => f.endsWith('.csv')).map((f) => join(a, f))
    : [a],
);

interface Row { test: string; section: string; band: string; q: string; choice: number; correct: boolean; rank: number }

const rankOf = (l: string) => (l === 'pre-A1' ? -1 : (LEVELS as readonly string[]).indexOf(l));
const seen = new Set<string>();
const rows: Row[] = [];
for (const f of files) {
  const [header, ...lines] = readFileSync(f, 'utf8').trim().split(/\r?\n/);
  const cols = header.split(',');
  const at = (name: string) => cols.indexOf(name);
  for (const line of lines) {
    const v = line.split(',');
    const key = `${v[at('test_id')]}|${v[at('question_id')]}`;
    if (seen.has(key)) continue; // the same test saved twice
    seen.add(key);
    rows.push({
      test: v[at('test_id')],
      section: v[at('section')],
      band: v[at('band')],
      q: v[at('question_id')],
      choice: Number(v[at('choice')]),
      correct: v[at('correct')] === '1',
      rank: rankOf(v[at('taker_grammar')]),
    });
  }
}

const prompts = new Map<string, string>([
  ...QUESTIONS.map((q) => [q.id, q.prompt] as [string, string]),
  ...[...READING, ...LISTENING].flatMap((x) => x.questions.map((q) => [q.id, q.prompt] as [string, string])),
]);

const pct = (n: number, d: number) => (d ? Math.round((100 * n) / d) : 0);
const byQ = Map.groupBy(rows, (r) => r.q);

interface Stat { q: string; section: string; band: string; n: number; facility: number; dontKnow: number; disc: number | null; choices: number[]; flags: string[] }
const stats: Stat[] = [...byQ].map(([q, rs]) => {
  const n = rs.length;
  const facility = pct(rs.filter((r) => r.correct).length, n);
  const dontKnow = pct(rs.filter((r) => r.choice === -1).length, n);
  const choices = [0, 1, 2, 3].map((c) => rs.filter((r) => r.choice === c).length);
  const ranks = rs.map((r) => r.rank).sort((a, b) => a - b);
  const median = ranks[Math.floor(ranks.length / 2)];
  const upper = rs.filter((r) => r.rank > median);
  const lower = rs.filter((r) => r.rank <= median);
  const disc = upper.length >= 3 && lower.length >= 3
    ? pct(upper.filter((r) => r.correct).length, upper.length) - pct(lower.filter((r) => r.correct).length, lower.length)
    : null;

  // Below MIN_N answers a percentage is noise: say so and judge nothing.
  const flags: string[] = [];
  if (n < MIN_N) {
    flags.push(`peu de données (${n})`);
  } else {
    if (facility >= 90) flags.push('trop facile');
    if (facility <= 20) flags.push('trop difficile');
    if (disc !== null && disc < 0) flags.push('les plus faibles réussissent mieux');
    else if (disc !== null && disc < 10) flags.push('sépare mal les niveaux');
    choices.slice(1).forEach((c, i) => { if (c === 0) flags.push(`option ${i + 1} jamais choisie`); });
    if (choices.slice(1).some((c) => c > choices[0])) flags.push('une mauvaise réponse attire plus que la bonne');
  }
  return { q, section: rs[0].section, band: rs[0].band, n, facility, dontKnow, disc, choices, flags };
});

const order = ['grammar', 'reading', 'listening'];
stats.sort((a, b) => order.indexOf(a.section) - order.indexOf(b.section) || a.band.localeCompare(b.band) || a.q.localeCompare(b.q));

const tests = new Set(rows.map((r) => r.test)).size;
console.log(`${files.length} fichier(s), ${tests} test(s), ${rows.length} réponses, ${stats.length} questions vues.\n`);

const shown = showAll ? stats : stats.filter((s) => s.flags.some((f) => !f.startsWith('peu de données')));
if (!shown.length) {
  console.log(`Aucune question à revoir${stats.some((s) => s.n < MIN_N) ? ` (encore peu de données : attendre ~${MIN_N} réponses par question)` : ''}.`);
}
for (const s of shown) {
  const prompt = (prompts.get(s.q) ?? '').replace(/\s+/g, ' ').slice(0, 70);
  console.log(`${s.q}  [${s.section} ${s.band}]  n=${s.n}  réussite ${s.facility} %${s.section === 'grammar' ? `  je ne sais pas ${s.dontKnow} %` : ''}  discrimination ${s.disc ?? '—'}  choix ${s.choices.join('/')}`);
  console.log(`   « ${prompt} »`);
  if (s.flags.length) console.log(`   → ${s.flags.join(' · ')}`);
}
if (!showAll && stats.length > shown.length) console.log(`\n(${stats.length - shown.length} autres questions sans alerte : --all pour tout voir.)`);
