// Turns the placement test's oral recordings into text, on this computer,
// as the first step of a draft assessment. Antony still listens, judges
// pronunciation and decides the level: the transcript only gives evidence.
//
//   npm run oral:transcribe ~/Downloads/test-oral        # a folder of attachments
//   npm run oral:transcribe oral-1-O1-2.webm oral-2-O2-1.webm
//
// Writes oral-transcripts.md in the recordings' folder: for each recording,
// the question, the text with long pauses marked, and fluency measures.
// Nothing leaves the computer: ffmpeg and whisper-cli run locally.
//
// Needs ffmpeg and whisper-cli (brew install ffmpeg whisper-cpp) and a
// whisper model. Set WHISPER_MODEL to its path, or keep one of the defaults below.
//
// Limits, to keep in mind when reading the transcript:
// - whisper tends to tidy speech: small grammar slips (a dropped -s, a wrong
//   tense) can come out corrected, and some hesitations ("um", "euh") vanish.
//   Accuracy errors are undercounted; check them by ear.
// - The text says nothing about accent, word stress or sounds.

import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { MARKING_GRID, ORAL_PROMPTS, ORAL_TASKS } from '../src/data/positioningOral';

const AUDIO = /\.(webm|m4a|mp4|ogg|oga|opus|wav|mp3)$/i;
/** A gap between two words at least this long counts as a pause. */
const PAUSE_S = 1;
/** Hesitation words whisper keeps when prompted to (French "euh" included). */
const FILLERS = new Set(['um', 'umm', 'uh', 'uhm', 'er', 'erm', 'hmm', 'mm', 'euh', 'eh', 'ah']);
// Starting whisper on a hesitant sentence makes it keep hesitations rather than drop them.
const PROMPT = 'Umm, let me think, uh... So, er, I mean, hmm, I work in, um, sales.';

const MODELS = [
  process.env.WHISPER_MODEL,
  join(homedir(), '.cache/hyperframes/whisper/models/ggml-small.en.bin'),
  join(homedir(), '.cache/hyperframes/whisper/models/ggml-small.bin'),
].filter((m): m is string => !!m);

const args = process.argv.slice(2);
if (!args.length) {
  console.error('Usage: npm run oral:transcribe <folder | recording …>');
  process.exit(1);
}
const model = MODELS.find((m) => existsSync(m));
if (!model) {
  console.error(`No whisper model found. Set WHISPER_MODEL, or download one, e.g.:
  curl -L -o ~/ggml-small.en.bin https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-small.en.bin`);
  process.exit(1);
}
for (const bin of ['ffmpeg', 'whisper-cli']) {
  try { execFileSync('which', [bin], { stdio: 'ignore' }); } catch {
    console.error(`${bin} not found: brew install ${bin === 'ffmpeg' ? 'ffmpeg' : 'whisper-cpp'}`);
    process.exit(1);
  }
}

const files = args.flatMap((a) =>
  statSync(a).isDirectory()
    ? readdirSync(a).filter((f) => AUDIO.test(f)).sort().map((f) => join(a, f))
    : [a],
).map((f) => resolve(f));
if (!files.length) {
  console.error('No recordings found (.webm, .m4a, .mp4, .ogg, .wav, .mp3).');
  process.exit(1);
}

interface Word { text: string; from: number; to: number }

/** The attachments are named oral-{task}-{promptId}.{ext} by api/send-test-result.ts. */
function promptOf(file: string) {
  const m = basename(file).match(/^oral-(\d)-(O\d-\d)\./);
  const prompt = m ? ORAL_PROMPTS.find((p) => p.id === m[2]) : undefined;
  const task = m ? ORAL_TASKS.find((t) => t.n === Number(m[1])) : undefined;
  return { prompt, task };
}

function transcribe(file: string, tmp: string): { words: Word[]; seconds: number } {
  const wav = join(tmp, 'audio.wav');
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', file, '-ar', '16000', '-ac', '1', '-c:a', 'pcm_s16le', wav]);
  // 16 kHz, 16-bit mono after a 44-byte header.
  const seconds = (statSync(wav).size - 44) / 32000;
  const out = join(tmp, 'words');
  // -ml 1 -sow: one segment per word, so every word gets its own timing.
  execFileSync('whisper-cli', ['-m', model!, '-f', wav, '-l', 'en', '-ml', '1', '-sow', '-oj', '-of', out, '-np', '--prompt', PROMPT], { stdio: ['ignore', 'ignore', 'pipe'] });
  const json = JSON.parse(readFileSync(`${out}.json`, 'utf8')) as { transcription: { offsets: { from: number; to: number }; text: string }[] };
  const words = json.transcription
    .map((s) => ({ text: s.text.trim(), from: s.offsets.from / 1000, to: s.offsets.to / 1000 }))
    .filter((w) => w.text && !/^\[.*\]$|^\(.*\)$/.test(w.text)); // drop [BLANK_AUDIO], (music)…
  return { words, seconds };
}

const bare = (w: string) => w.toLowerCase().replace(/[^a-z']/g, '');
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;

function report(file: string, words: Word[], seconds: number): string {
  const { prompt, task } = promptOf(file);
  const spoken = words.filter((w) => bare(w.text));
  const fillers = spoken.filter((w) => FILLERS.has(bare(w.text)));
  const real = spoken.filter((w) => !FILLERS.has(bare(w.text)));
  const repeats = real.filter((w, i) => i > 0 && bare(w.text) === bare(real[i - 1].text)).length;
  const pauses: { at: number; length: number }[] = [];
  let text = '';
  words.forEach((w, i) => {
    const gap = i > 0 ? w.from - words[i - 1].to : 0;
    if (gap >= PAUSE_S) { pauses.push({ at: w.from, length: gap }); text += ` (${gap.toFixed(1)} s)`; }
    text += (i && !/^[,.?!;:']/.test(w.text) ? ' ' : '') + w.text;
  });
  const first = words[0]?.from ?? 0;
  const last = words.at(-1)?.to ?? 0;
  const speaking = Math.max(last - first, 0.001);
  const pausing = pauses.reduce((t, p) => t + p.length, 0);
  const minutes = speaking / 60;
  const longest = pauses.reduce((m, p) => Math.max(m, p.length), 0);

  return [
    `## ${basename(file)}`,
    '',
    prompt ? `**Question** (${task?.title}, ${task?.target}) : ${prompt.en}` : '**Question** : inconnue (nom de fichier non reconnu)',
    '',
    `**Transcription** (pauses de ${PAUSE_S} s ou plus entre parenthèses) :`,
    '',
    `> ${text.trim() || '(rien de reconnu)'}`,
    '',
    '| Mesure | Valeur |',
    '|---|---|',
    `| Durée de l'enregistrement | ${fmt(seconds)} |`,
    `| Temps de parole (du premier au dernier mot) | ${fmt(speaking)} |`,
    `| Silence avant le premier mot | ${first.toFixed(1)} s |`,
    `| Mots (hors hésitations) | ${real.length} |`,
    `| Débit | ${Math.round(real.length / minutes)} mots/min |`,
    `| Débit sans les pauses | ${Math.round(real.length / Math.max((speaking - pausing) / 60, 0.001))} mots/min |`,
    `| Pauses de ${PAUSE_S} s ou plus | ${pauses.length}${pauses.length ? ` (la plus longue : ${longest.toFixed(1)} s)` : ''} |`,
    `| Hésitations (um, uh, euh…) | ${fillers.length} |`,
    `| Mots répétés à la suite | ${repeats} |`,
    '',
  ].join('\n');
}

const tmp = mkdtempSync(join(tmpdir(), 'oral-'));
const sections: string[] = [];
try {
  for (const f of files) {
    process.stdout.write(`${basename(f)}… `);
    const { words, seconds } = transcribe(f, tmp);
    sections.push(report(f, words, seconds));
    console.log(`${words.length} mots`);
  }
} finally {
  rmSync(tmp, { recursive: true, force: true });
}

const outFile = join(dirname(files[0]), 'oral-transcripts.md');
writeFileSync(outFile, [
  '# Oral : transcriptions pour un premier avis',
  '',
  `Transcrit sur cet ordinateur avec ${basename(model)}. Une aide, pas une note : whisper corrige parfois de petites fautes et efface des hésitations, et le texte ne dit rien de la prononciation. Vérifiez à l'écoute.`,
  '',
  ...sections,
  '## Grille',
  '',
  ...MARKING_GRID.map((g) => `- **${g.criterion}** : ${g.listenFor}`),
  '',
].join('\n'));
console.log(`\n→ ${outFile}`);
