import { NOTIFY_TO } from "./_lib/contact-emails";
import { allowedOrigin, corsHeaders, emailDomainAcceptsMail, verifySolution } from "./_lib/form-guard";
import { resultEmail, testLeadEmail, type ResultLevel } from "./_lib/test-result-emails";
import { LEVELS, QUESTIONS_PER_LEVEL, type LevelScores } from "../src/data/positioningTest";

// Emails a positioning-test result to the visitor and, if they asked to be
// called back, notifies Antony. Same guards as send-contact-email.ts: origin
// check, proof of work, honeypot, per-IP limit, MX check on the domain.

export const config = { runtime: "edge" };

const FROM_DOMAIN = "antonyaddy.com";
const MAX_PER_MIN = 3;
const MAX_PER_DAY = 10;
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

/** Only trusted shapes get through: a known level and integer scores 0–10 (or null). */
function parseScores(raw: unknown): LevelScores | null {
  if (!raw || typeof raw !== "object") return null;
  const out = {} as LevelScores;
  for (const l of LEVELS) {
    const v = (raw as Record<string, unknown>)[l];
    if (v === null || v === undefined) out[l] = null;
    else if (Number.isInteger(v) && (v as number) >= 0 && (v as number) <= QUESTIONS_PER_LEVEL) out[l] = v as number;
    else return null;
  }
  return out;
}

export default async function handler(request: Request): Promise<Response> {
  const origin = allowedOrigin(request);
  const cors = corsHeaders(origin, "POST, OPTIONS");
  const json = (status: number, data: Record<string, unknown>) =>
    new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json", ...cors } });

  if (request.method === "OPTIONS") return new Response(null, { status: origin ? 204 : 403, headers: cors });
  if (request.method !== "POST") return json(405, { error: "method_not_allowed" });
  if (!origin) return json(403, { error: "forbidden" });

  try {
    const body = await request.json() as Record<string, unknown>;
    if (body._gotcha) return json(400, { error: "rejected" });

    const pow = await verifySolution(body.pow);
    if (pow === "disabled") console.warn("FORM_SECRET / RESEND_API_KEY not set — proof of work not enforced");
    else if (pow === "expired") return json(400, { error: "challenge_expired" });
    else if (pow !== "ok") return json(400, { error: "rejected" });

    const ip = (request.headers.get("x-forwarded-for") ?? "").split(",")[0].trim();
    if (ip && rateLimited(ip)) return json(429, { error: "rate_limited" });

    const email = String(body.email ?? "").replace(/[\r\n]+/g, " ").trim();
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json(400, { error: "invalid_email" });

    const level = String(body.level ?? "") as ResultLevel;
    if (level !== "pre-A1" && !(LEVELS as readonly string[]).includes(level)) return json(400, { error: "invalid_level" });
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
  } catch (error: unknown) {
    console.error("Error in send-test-result:", error instanceof Error ? error.message : "Unknown error");
    return json(500, { error: "server_error" });
  }
}
