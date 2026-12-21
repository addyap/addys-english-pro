import { SUBJECTS, confirmationEmail, notificationEmail } from "./_lib/contact-emails";
import { isContactSource } from "../src/data/contactSources";
import { allowedOrigin, corsHeaders, emailDomainAcceptsMail, readTyping, spamReason, verifySolution } from "./_lib/form-guard";

export const config = { runtime: "edge" };

const NOTIFY_TO = "formations@antonyaddy.com";
const FROM_DOMAIN = "antonyaddy.com";
// Generous for real enquiries, small enough that a script can't push huge
// payloads through Resend.
const MAX_FIELD = 120;
const MAX_MESSAGE = 5000;

// Best-effort per-IP rate limit, held in memory — no database. Each warm
// edge instance keeps its own counts, so a determined script spread across
// cold starts can exceed it; it stops the casual repeat/flood case. The real
// protection is that nothing a stranger types is ever sent to a third party
// (the visitor confirmation carries no submitted text), so the worst case is
// spam in your own inbox. For a hard limit, add a Vercel Firewall rate-limit
// rule on /api/send-contact-email — still no database.
const MAX_PER_MIN = 3;
const MAX_PER_DAY = 20;
const hits = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 86_400_000);
  const lastMinute = recent.filter((t) => now - t < 60_000).length;
  if (lastMinute >= MAX_PER_MIN || recent.length >= MAX_PER_DAY) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear(); // bound memory on a long-lived instance
  return false;
}

interface ContactEmailRequest {
  prenom: string;
  nom: string;
  email: string;
  sujet?: string;
  message: string;
  /** Optional "Comment m'avez-vous connu ?" answer (src/data/contactSources.ts). */
  connu?: string;
  _gotcha?: string;
  /** Proof-of-work solution: the challenge from /api/form-challenge plus the found number. */
  pow?: unknown;
  /** Key/paste counts on the message box (TypingSignal). */
  typing?: unknown;
}

/**
 * A visitor's name as the display name of a From header. Unquoted, a comma,
 * angle bracket or semicolon in it ("Dupont, Jean") reads as a second address
 * or a malformed one, and the enquiry can fail to send. Quoted, every printable
 * character is allowed except the quote and backslash themselves, which are
 * dropped (the name is in the email body in full).
 */
function displayName(name: string): string {
  return `"${name.replace(/["\\]/g, "").trim()}"`;
}

async function sendEmail(payload: Record<string, unknown>) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  const json = await res.json().catch(() => null);
  return { ok: res.ok, json };
}

export default async function handler(request: Request): Promise<Response> {
  const origin = allowedOrigin(request);
  const cors = corsHeaders(origin, "POST, OPTIONS");
  const json = (status: number, data: Record<string, unknown>) =>
    new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json", ...cors } });

  if (request.method === "OPTIONS") {
    return new Response(null, { status: origin ? 204 : 403, headers: cors });
  }
  if (request.method !== "POST") return json(405, { error: "method_not_allowed" });
  // Browsers always send Origin on POST; a missing or foreign one is a script.
  if (!origin) return json(403, { error: "forbidden" });

  try {
    const body: ContactEmailRequest = await request.json();

    // Hidden field filled: a bot. A fake success, like the content filter below,
    // so it has nothing to learn from.
    if (body._gotcha) return json(200, { success: true });

    // Proof of work also enforces the minimum fill time, with a timestamp the
    // server signed — the old client-sent renderedAt could simply be faked.
    const pow = await verifySolution(body.pow);
    if (pow === "disabled") {
      console.warn("FORM_SECRET / RESEND_API_KEY not set — proof of work not enforced");
    } else if (pow === "expired") {
      return json(400, { error: "challenge_expired" });
    } else if (pow !== "ok") {
      return json(400, { error: "rejected" });
    }

    const clientIp = (request.headers.get("x-forwarded-for") ?? "").split(",")[0].trim();
    if (clientIp && rateLimited(clientIp)) return json(429, { error: "rate_limited" });

    // Accepts anything the JSON body holds (sujet is optional, and a script may
    // send non-strings); always returns a single-line string.
    const stripHeader = (v: unknown) => String(v ?? "").replace(/[\r\n]+/g, " ").trim();
    const prenom = stripHeader(body.prenom);
    const nom = stripHeader(body.nom);
    const email = stripHeader(body.email);
    // Only the form's own subjects are trusted into the email subject line.
    const sujet = SUBJECTS[stripHeader(body.sujet)] ? stripHeader(body.sujet) : "Autre";
    const message = (body.message ?? "").toString().trim();
    // Optional; only the form's own answers reach the email.
    const connu = isContactSource(body.connu) ? body.connu : undefined;

    if (prenom.length > MAX_FIELD || nom.length > MAX_FIELD || email.length > 254 ||
        sujet.length > MAX_FIELD || message.length > MAX_MESSAGE) {
      return json(400, { error: "too_long" });
    }

    if (!prenom || !nom || !email || !message) {
      return json(400, { error: "missing_fields" });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) return json(400, { error: "invalid_email" });

    const spam = spamReason({ prenom, nom, email, message, typing: readTyping(body.typing) });
    if (spam) {
      // Report success but send nothing. A clear rejection only tells a spammer
      // to reword and try again. Nothing goes to the typed address either: it is
      // often a stranger's. The full message stays in the Vercel logs, so a
      // real enquiry caught by mistake can still be found there.
      console.warn("Contact form dropped as spam:", spam, JSON.stringify({ prenom, nom, email, message }));
      return json(200, { success: true });
    }

    // Checked last (it is a network call). Spares Resend a bounce, which
    // protects the sending domain's reputation.
    if (!(await emailDomainAcceptsMail(email))) return json(400, { error: "email_domain" });

    // Which site the form was on — useful once the subdomains share this API.
    const source = new URL(origin).hostname;

    const notice = notificationEmail({ prenom, nom, email, sujet, message, source, connu });
    const notification = await sendEmail({
      from: `${displayName(`${prenom} ${nom} via antonyaddy.com`)} <contact@${FROM_DOMAIN}>`,
      to: [NOTIFY_TO],
      reply_to: email,
      subject: notice.subject,
      html: notice.html,
      text: notice.text,
    });

    if (!notification.ok) {
      console.error("Resend notification error:", notification.json);
      return json(500, { success: false, error: "send_failed" });
    }

    // Confirmation email to the sender. Non-fatal if it fails — the
    // notification to Antony already succeeded, so still report success.
    //
    // Deliberately contains NO submitted text — not the message, not even
    // the first name: the recipient is whatever address the caller typed, so
    // any echoed field would let anyone send their own text from
    // contact@antonyaddy.com to a third party (spam relay → domain damage).
    const confirm = confirmationEmail(sujet);
    const confirmation = await sendEmail({
      from: `Antony Addy <contact@${FROM_DOMAIN}>`,
      to: [email],
      // Replies reach Antony's real inbox, not the sending-only address.
      reply_to: NOTIFY_TO,
      subject: confirm.subject,
      html: confirm.html,
      text: confirm.text,
    });

    if (!confirmation.ok) {
      console.warn("Resend confirmation error (non-fatal):", confirmation.json);
    }

    return json(200, { success: true });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Error in send-contact-email:", errorMessage);
    // Internal details stay in the logs, not in the response.
    return json(500, { error: "server_error" });
  }
}
