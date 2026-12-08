/**
 * Records the positioning test's listening clips with Kokoro
 * (https://huggingface.co/hexgrad/Kokoro-82M), a free voice model that runs
 * on this computer, into public/audio/test-positionnement/<id>.mp3.
 *
 * Needs Python with Kokoro installed (scripts/kokoro/requirements.txt), plus
 * `brew install ffmpeg espeak-ng`. By default it uses the virtual env already
 * set up in ../cloe-prep-path; point KOKORO_PYTHON at another one if needed.
 *
 *   npm run audio:listening            record clips whose script changed
 *   npm run audio:listening -- --force re-record everything
 *
 * A clip's script hash is kept in scripts/kokoro/listening-hashes.json,
 * so unchanged clips are skipped.
 */
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';
import { LISTENING } from '../src/data/positioningListening';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const OUT = `${ROOT}public/audio/test-positionnement`;
const HASHES = `${ROOT}scripts/kokoro/listening-hashes.json`;
const PYTHON = process.env.KOKORO_PYTHON ?? `${ROOT}../cloe-prep-path/.venv-kokoro/bin/python`;
const FORCE = process.argv.includes('--force');

if (!existsSync(PYTHON)) {
  console.error(`No Kokoro Python at ${PYTHON}. Set KOKORO_PYTHON (see the top of this file).`);
  process.exit(1);
}
mkdirSync(OUT, { recursive: true });

const hashes: Record<string, string> = existsSync(HASHES) ? JSON.parse(readFileSync(HASHES, 'utf8')) : {};
const todo = LISTENING.map((clip) => ({
  clip,
  hash: createHash('sha256').update(JSON.stringify(clip.lines)).digest('hex').slice(0, 16),
})).filter(({ clip, hash }) => FORCE || hashes[clip.id] !== hash || !existsSync(`${OUT}/${clip.id}.mp3`));

if (!todo.length) {
  console.log('All clips are up to date.');
  process.exit(0);
}

const py = spawn(PYTHON, [`${ROOT}scripts/kokoro/kokoro-speak.py`], { stdio: ['pipe', 'pipe', 'inherit'] });
const replies = createInterface({ input: py.stdout })[Symbol.asyncIterator]();

for (const { clip, hash } of todo) {
  const out = `${OUT}/${clip.id}.mp3`;
  process.stdout.write(`Recording ${clip.id}… `);
  py.stdin.write(JSON.stringify({ lines: clip.lines.map((l) => ({ text: l.text, voice: l.voice })), out, speed: 1 }) + '\n');
  const reply = await replies.next();
  if (reply.done) throw new Error('Kokoro stopped unexpectedly');
  const { lines } = JSON.parse(reply.value) as { lines: { tokens: [string, number, number][] }[] };
  const end = lines.at(-1)?.tokens.at(-1)?.[2] ?? 0;
  console.log(`${end.toFixed(1)} s`);
  hashes[clip.id] = hash;
  writeFileSync(HASHES, JSON.stringify(hashes, null, 2) + '\n');
}
py.stdin.end();
