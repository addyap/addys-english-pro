import { C, NOTIFY_TO, esc, layout } from "./_lib/contact-emails";
import { itemCsv, parseItemAnswers } from "./_lib/item-data";
import { allowedOrigin, corsHeaders, emailDomainAcceptsMail, verifySolution } from "./_lib/form-guard";
import {
  antonyEmailV2,
  resultEmail,
  resultEmailV2,
  testLeadEmail,
  type ItemResult,
  type OralMeta,
  type ResultLevel,
  type V2Result,
} from "./_lib/test-result-emails";
import { LEVELS, QUESTIONS_PER_LEVEL, type LevelScores } from "../src/data/positioningTest";
import { READING } from "../src/data/positioningReading";
import { LISTENING } from "../src/data/positioningListening";
import { ORAL_TASKS, ORAL_PROMPTS } from "../src/data/positioningOral";
import { compLabel, decodeEnrolled } from "../src/data/positioningLogic";
import {
  BLOCKERS, CERTIFICATIONS, CERT_WHEN, EMPTY_PROFILE, GOALS, MAX_BLOCKERS, MAX_TEXT, SELF_ASSESSMENT, SITUATIONS,
  type Choice, type Profile,
} from "../src/data/positioningProfile";

// Emails a positioning-test result. Same guards as send-contact-email.ts:
// origin check, proof of work, honeypot, per-IP limit, MX check on the domain.
//
// v2 (multipart/form-data): a JSON `payload` plus up to three recordings
// (rec1–rec3). The learner gets their written results; Antony gets the
// profile, scores and recordings (as attachments) when there is an oral, the
// learner is enrolled, or they asked to be called back. Nothing is stored:
// the recordings only exist in the email.
//
// v1 (application/json, the old one-section test) is still accepted, so a
// page cached before the deploy keeps working.

export const config = { runtime: "edge" };

const FROM_DOMAIN = "antonyaddy.com";
const MAX_PER_MIN = 3;
const MAX_PER_DAY = 10;
const MAX_FILE_BYTES = 1.5 * 1024 * 1024;
const hits = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 86_400_000);
  if (recent.filter((t) => now - t < 60_000).length >= MAX_PER_MIN || recent.length >= MAX_PER_DAY) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return false;
}

async function sendEmail(payload: Record<string, unknown>) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return { ok: res.ok, json: await res.json().catch(() => null) };
}

/** Edge has no Buffer: base64 in chunks, so String.fromCharCode never gets too many arguments. */
function toBase64(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}

// ── Validation: only known ids and small integers get through ──────────────

class Invalid extends Error {}
const fail = (what: string): never => { throw new Invalid(what); };

const isInt = (v: unknown, min: number, max: number): v is number =>
  Number.isInteger(v) && (v as number) >= min && (v as number) <= max;

/** Only trusted shapes get through: a known level and integer scores 0–10 (or null). */
function parseScores(raw: unknown): LevelScores | null {
  if (!raw || typeof raw !== "object") return null;
  const out = {} as LevelScores;
  for (const l of LEVELS) {
    const v = (raw as Record<string, unknown>)[l];
    if (v === null || v === undefined) out[l] = null;
    else if (isInt(v, 0, QUESTIONS_PER_LEVEL)) out[l] = v;
    else return null;
  }
  return out;
}

function parseLevel(raw: unknown): ResultLevel {
  const level = String(raw ?? "") as ResultLevel;
  if (level !== "pre-A1" && !(LEVELS as readonly string[]).includes(level)) fail("invalid_level");
  return level;
}

function parseItems(raw: unknown, bank: { id: string }[]): ItemResult[] {
  if (!Array.isArray(raw) || raw.length > 2) fail("invalid_results");
  return (raw as unknown[]).map((x) => {
    const r = x as Record<string, unknown>;
    if (!r || !bank.some((b) => b.id === r.id) || !isInt(r.score, 0, 3)) fail("invalid_results");
    return { id: r.id as string, score: r.score as number };
  });
}

const text = (v: unknown) => (typeof v === "string" ? v.replace(/[\r\n]+/g, " ").trim().slice(0, MAX_TEXT) : "");
const oneOf = (v: unknown, list: Choice[]) => (typeof v === "string" && list.some((c) => c.id === v) ? v : null);
const someOf = (v: unknown, list: Choice[], max = list.length) =>
  Array.isArray(v) ? [...new Set(v.filter((x) => oneOf(x, list)) as string[])].slice(0, max) : [];

function parseProfile(raw: unknown): Profile {
  const p = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  return {
    ...EMPTY_PROFILE,
    situation: oneOf(p.situation, SITUATIONS),
    poste: text(p.poste),
    secteur: text(p.secteur),
    goals: someOf(p.goals, GOALS),
    certification: oneOf(p.certification, CERTIFICATIONS),
    certWhen: oneOf(p.certWhen, CERT_WHEN),
    selfAssessment: oneOf(p.selfAssessment, SELF_ASSESSMENT),
    blockers: someOf(p.blockers, BLOCKERS, MAX_BLOCKERS),
    enrolled: p.enrolled === true,
    enrolledName: text(p.enrolledName),
    enrolledCompany: text(p.enrolledCompany),
    enrolledCourse: text(p.enrolledCourse),
  };
}

function parseOral(raw: unknown): OralMeta[] {
  if (raw === undefined || raw === null) return [];
  if (!Array.isArray(raw) || raw.length > ORAL_TASKS.length) fail("invalid_oral");
  const seen = new Set<number>();
  return (raw as unknown[]).map((x) => {
    const o = (x ?? {}) as Record<string, unknown>;
    const task = ORAL_TASKS.find((t) => t.n === o.task);
    if (!task || seen.has(task.n)) fail("invalid_oral");
    seen.add(task!.n);
    if (!task!.prompts.some((p) => p.id === o.promptId) || !ORAL_PROMPTS.some((p) => p.id === o.promptId)) fail("invalid_oral");
    if (!isInt(o.seconds, 0, task!.maxSeconds + 10)) fail("invalid_oral");
    const mime = typeof o.mime === "string" && /^audio\/[a-z0-9.+-]+$/i.test(o.mime) ? o.mime : fail("invalid_oral");
    return { task: task!.n, promptId: o.promptId as string, seconds: o.seconds as number, mime };
  });
}

/** Audio, or an audio-capable container that some runtimes label video/ from the file name. */
const AUDIO_TYPE = /^(audio\/[a-z0-9.+-]+|video\/(webm|mp4|ogg))$/i;

const EXT: Record<string, string> = { webm: "webm", mp4: "m4a", "x-m4a": "m4a", ogg: "ogg", mpeg: "mp3", wav: "wav" };

// ── Handler ─────────────────────────────────────────────────────────────────

export default async function handler(request: Request): Promise<Response> {
  const origin = allowedOrigin(request);
  const cors = corsHeaders(origin, "POST, OPTIONS");
  const json = (status: number, data: Record<string, unknown>) =>
    new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json", ...cors } });

  if (request.method === "OPTIONS") return new Response(null, { status: origin ? 204 : 403, headers: cors });
  if (request.method !== "POST") return json(405, { error: "method_not_allowed" });
  if (!origin) return json(403, { error: "forbidden" });

  try {
    const multipart = (request.headers.get("content-type") ?? "").includes("multipart/form-data");
    let body: Record<string, unknown>;
    let form: FormData | null = null;
    if (multipart) {
      form = await request.formData();
      try {
        body = JSON.parse(String(form.get("payload") ?? "{}")) as Record<string, unknown>;
      } catch {
        return json(400, { error: "rejected" });
      }
    } else {
      body = await request.json() as Record<string, unknown>;
    }
    if (!body || typeof body !== "object") return json(400, { error: "rejected" });
    if (body._gotcha) return json(400, { error: "rejected" });

    const pow = await verifySolution(body.pow);
    if (pow === "disabled") console.warn("FORM_SECRET / RESEND_API_KEY not set — proof of work not enforced");
    else if (pow === "expired") return json(400, { error: "challenge_expired" });
    else if (pow !== "ok") return json(400, { error: "rejected" });

    const ip = (request.headers.get("x-forwarded-for") ?? "").split(",")[0].trim();
    if (ip && rateLimited(ip)) return json(429, { error: "rate_limited" });

    const email = String(body.email ?? "").replace(/[\r\n]+/g, " ").trim();
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json(400, { error: "invalid_email" });

    return form ? await handleV2(body, form, email, origin, json) : await handleV1(body, email, origin, json);
  } catch (error: unknown) {
    if (error instanceof Invalid) return new Response(JSON.stringify({ error: error.message }), {
      status: 400, headers: { "Content-Type": "application/json", ...cors },
    });
    console.error("Error in send-test-result:", error instanceof Error ? error.message : "Unknown error");
    return new Response(JSON.stringify({ error: "server_error" }), { status: 500, headers: { "Content-Type": "application/json", ...cors } });
  }
}

type Json = (status: number, data: Record<string, unknown>) => Response;

async function handleV2(body: Record<string, unknown>, form: FormData, email: string, origin: string, json: Json) {
  const results = (body.results ?? {}) as Record<string, unknown>;
  const grammar = (results.grammar ?? {}) as Record<string, unknown>;
  const level = parseLevel(grammar.level);
  const scores = parseScores(grammar.scores) ?? fail("invalid_scores");
  const reading = parseItems(results.reading, READING);
  const listening = parseItems(results.listening, LISTENING);
  const oral = parseOral(body.oral);
  const profile = parseProfile(body.profile);
  const recontact = body.recontact === true;
  const answers = parseItemAnswers(body.answers, [...reading, ...listening].map((x) => x.id));

  // Recordings: exactly one file per oral entry, audio only, small.
  const files: File[] = [];
  for (let i = 1; i <= 3; i++) {
    const f = form.get(`rec${i}`);
    if (f === null) continue;
    if (typeof f === "string" || !AUDIO_TYPE.test(f.type) || f.size === 0 || f.size > MAX_FILE_BYTES) {
      return json(400, { error: "invalid_recording" });
    }
    files.push(f);
  }
  if (files.length !== oral.length) return json(400, { error: "invalid_recording" });

  // The ?inscrit= code is Antony's: trust it over what was typed in the profile.
  const code = decodeEnrolled(typeof body.enrolledCode === "string" ? body.enrolledCode : null);
  const enrolled = code
    ?? (profile.enrolled ? { name: profile.enrolledName, company: profile.enrolledCompany, course: profile.enrolledCourse } : null);

  if (!(await emailDomainAcceptsMail(email))) return json(400, { error: "email_domain" });

  const sum = (xs: ItemResult[]) => xs.reduce((n, x) => n + x.score, 0);
  const result: V2Result = {
    level,
    scores,
    reading,
    listening,
    readingLabel: compLabel(sum(reading), reading.length * 3),
    listeningLabel: compLabel(sum(listening), listening.length * 3),
    oral,
  };

  // Anonymous answers for the item analysis (api/_lib/item-data.ts).
  const date = new Date().toISOString().slice(0, 10);
  const items = itemCsv({
    testId: crypto.randomUUID().slice(0, 8),
    date,
    answers,
    takerGrammar: level,
    takerReading: sum(reading),
    takerListening: sum(listening),
    enrolled: enrolled !== null,
  });
  const itemsAttachment = items.rows
    ? [{ filename: `test-items-${date}.csv`, content: toBase64(new TextEncoder().encode(items.csv).buffer as ArrayBuffer) }]
    : [];

  // Antony's copy first: when there are recordings it is the one that matters.
  const notifyAntony = oral.length > 0 || enrolled !== null || recontact;
  if (notifyAntony) {
    const recordings = await Promise.all(files.map(async (f, i) => {
      const o = oral[i];
      const ext = EXT[o.mime.split("/")[1]] ?? "webm";
      return { filename: `oral-${o.task}-${o.promptId}.${ext}`, content: toBase64(await f.arrayBuffer()) };
    }));
    const attachments = [...recordings, ...itemsAttachment];
    const a = antonyEmailV2({ email, profile, enrolled, recontact, result, source: new URL(origin).hostname, itemsAttached: itemsAttachment.length > 0 });
    const sent = await sendEmail({
      from: `Test de positionnement <contact@${FROM_DOMAIN}>`,
      to: [NOTIFY_TO],
      reply_to: email,
      subject: a.subject,
      html: a.html,
      text: a.text,
      ...(attachments.length ? { attachments } : {}),
    });
    if (!sent.ok) {
      console.error("Resend test-result (Antony) error:", sent.json);
      return json(500, { error: "send_failed" });
    }
  }

  const r = resultEmailV2(result, enrolled !== null);
  const sent = await sendEmail({
    from: `Antony Addy <contact@${FROM_DOMAIN}>`,
    to: [email],
    reply_to: NOTIFY_TO,
    subject: r.subject,
    html: r.html,
    text: r.text,
  });
  if (!sent.ok) {
    console.error("Resend test-result (learner) error:", sent.json);
    // Antony already has everything; only fail when he got nothing.
    if (!notifyAntony) return json(500, { error: "send_failed" });
  }

  // Antony got no email for this test: send him the anonymous answers alone.
  // Nothing personal in it, so no reply_to. Non-fatal: the learner is served.
  if (!notifyAntony && itemsAttachment.length) {
    const d = dataEmail(level, items.rows);
    const data = await sendEmail({
      from: `Test de positionnement <contact@${FROM_DOMAIN}>`,
      to: [NOTIFY_TO],
      subject: d.subject,
      html: d.html,
      text: d.text,
      attachments: itemsAttachment,
    });
    if (!data.ok) console.warn("Resend item-data email error (non-fatal):", data.json);
  }

  return json(200, { success: true });
}

/** The short "données anonymes" email: a fixed subject prefix, easy to filter into a folder. */
function dataEmail(level: string, rows: number) {
  const subject = `Test de positionnement — données anonymes — ${level === "pre-A1" ? "pré-A1" : level}`;
  const line = `Réponses anonymes d'un test (${rows} questions), sans email ni nom, pour l'analyse des questions. La personne a demandé son résultat par email sans demander de rappel.`;
  const how = "Pour l'analyse : enregistrez les fichiers CSV dans un dossier, puis lancez « bun scripts/item-analysis.ts <dossier> ».";
  return {
    subject,
    html: layout({
      preheader: line,
      body: `
      <p style="margin:0 0 12px;color:${C.ink};font-weight:700;">Données anonymes · ${esc(level)}</p>
      <p style="margin:0 0 12px;">${esc(line)}</p>
      <p style="margin:0;font-size:13px;color:${C.muted};">${esc(how)}</p>`,
      footer: "Envoyé automatiquement par le test de positionnement. Aucune donnée personnelle.",
    }),
    text: [line, "", how].join("\n"),
  };
}

/** The v1 test's request: { email, level, scores, recontact }. */
async function handleV1(body: Record<string, unknown>, email: string, origin: string, json: Json) {
  const level = parseLevel(body.level);
  const scores = parseScores(body.scores);
  if (!scores) return json(400, { error: "invalid_scores" });
  const recontact = body.recontact === true;

  if (!(await emailDomainAcceptsMail(email))) return json(400, { error: "email_domain" });

  const r = resultEmail(level, scores);
  const sent = await sendEmail({
    from: `Antony Addy <contact@${FROM_DOMAIN}>`,
    to: [email],
    reply_to: NOTIFY_TO,
    subject: r.subject,
    html: r.html,
    text: r.text,
  });
  if (!sent.ok) {
    console.error("Resend test-result error:", sent.json);
    return json(500, { error: "send_failed" });
  }

  if (recontact) {
    const lead = testLeadEmail(email, level, scores, new URL(origin).hostname);
    const notified = await sendEmail({
      from: `Test de positionnement <contact@${FROM_DOMAIN}>`,
      to: [NOTIFY_TO],
      reply_to: email,
      subject: lead.subject,
      html: lead.html,
      text: lead.text,
    });
    if (!notified.ok) console.warn("Resend lead notification error (non-fatal):", notified.json);
  }

  return json(200, { success: true });
}
