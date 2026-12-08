import React from 'react';
import { solveFormChallenge, type PowSolution } from '@/lib/formPow';
import type { Profile } from '@/data/positioningProfile';
import type { TestResults } from '@/components/positioning/results';

/*
 * Client half of api/send-test-result.ts for the v2 test. Sends multipart
 * FormData (a JSON `payload` plus up to three audio files) rather than base64
 * in JSON, so three recordings stay well under Vercel's 4.5 MB body limit.
 * Same guards as the contact form: proof of work, a minimum wait, a honeypot.
 */

const POW_MIN_WAIT_MS = 2500;

export interface OralRecording {
  task: 1 | 2 | 3;
  promptId: string;
  seconds: number;
  mime: string;
  blob: Blob;
}

export interface SendInput {
  email: string;
  recontact: boolean;
  honeypot: string;
  enrolledCode: string | null;
  profile: Profile;
  results: TestResults;
  /**
   * Question id → option index (0 = correct, -1 = "Je ne sais pas"), for the
   * anonymous item analysis: the server checks every id against the banks.
   */
  answers: { grammar: Record<string, number>; comp: Record<string, number> };
  oral: OralRecording[];
}

const EXT: Record<string, string> = { webm: 'webm', mp4: 'm4a', ogg: 'ogg', mpeg: 'mp3' };
const extFor = (mime: string) => EXT[mime.split(';')[0].split('/')[1] ?? ''] ?? 'webm';

const ERRORS: Record<string, string> = {
  email_domain: "Cette adresse ne semble pas pouvoir recevoir d'email.",
  invalid_email: 'Vérifiez votre adresse email.',
  rate_limited: 'Trop de tentatives : réessayez dans une minute.',
};

export const sendFailedMessage = (code?: string) =>
  (code && ERRORS[code]) || "L'envoi a échoué. Réessayez, ou écrivez à formations@antonyaddy.com.";

export class SendError extends Error {
  constructor(public code: string) {
    super(sendFailedMessage(code));
  }
}

/**
 * Returns a `send` function. The proof of work starts solving as soon as the
 * component mounts, so it is usually done before the learner clicks. Each
 * challenge is single-use: a fresh one is started after every attempt.
 */
export function usePositioningSender() {
  const pow = React.useRef<{ p: Promise<PowSolution | null>; t: number } | null>(null);

  const prime = React.useCallback(() => {
    if (!pow.current) {
      const p = solveFormChallenge();
      p.catch(() => undefined);
      pow.current = { p, t: Date.now() };
    }
    return pow.current;
  }, []);

  React.useEffect(() => { prime(); }, [prime]);

  return React.useCallback(async (input: SendInput) => {
    const { p, t } = prime();
    const solution = await p.catch(() => null);
    const wait = t + POW_MIN_WAIT_MS - Date.now();
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    pow.current = null;

    const { results } = input;
    const form = new FormData();
    form.append('payload', JSON.stringify({
      email: input.email.trim(),
      recontact: input.recontact,
      _gotcha: input.honeypot,
      pow: solution,
      enrolledCode: input.enrolledCode,
      profile: input.profile,
      results: {
        grammar: { level: results.grammar.level ?? 'pre-A1', scores: results.grammar.scores },
        reading: results.reading,
        listening: results.listening,
      },
      answers: input.answers,
      oral: input.oral.map(({ task, promptId, seconds, mime }) => ({ task, promptId, seconds, mime })),
    }));
    input.oral.forEach((r, i) => form.append(`rec${i + 1}`, r.blob, `oral-${r.task}.${extFor(r.mime)}`));

    let res: Response;
    try {
      res = await fetch('/api/send-test-result', { method: 'POST', body: form });
    } catch {
      prime();
      throw new SendError('network');
    }
    prime();
    if (!res.ok) {
      const data = await res.json().catch(() => ({})) as { error?: string };
      throw new SendError(data.error ?? 'send_failed');
    }
  }, [prime]);
}
