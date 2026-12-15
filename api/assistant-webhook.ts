// Post-call webhook from ElevenLabs for the site's voice assistant
// (src/components/VoiceAssistant.tsx). After each conversation ElevenLabs
// sends its analysis here; we email Antony a short summary through Resend.
//
// Security: every request must carry a valid HMAC signature made with
// ELEVENLABS_WEBHOOK_SECRET (header "ElevenLabs-Signature: t=<unix>,v0=<hex>",
// signed over "<t>.<raw body>"). Anything else is rejected, so nobody can use
// this endpoint to send email. Nothing is stored here.

import { C, NOTIFY_TO, esc, layout } from "./_lib/contact-emails";

export const config = { runtime: "edge" };

const AGENT_ID = "agent_5901m9w8wmpgf6btv5vk7377xvy6";
const FROM = "Assistant antonyaddy.com <contact@antonyaddy.com>";
const MAX_AGE_SECS = 30 * 60;
const MAX_BODY = 512 * 1024;

const enc = new TextEncoder();

function hex(buf: ArrayBuffer) {
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function validSignature(header: string | null, raw: string, secret: string) {
  if (!header) return false;
  const parts = Object.fromEntries(header.split(",").map((p) => {
    const i = p.indexOf("=");
    return [p.slice(0, i).trim(), p.slice(i + 1).trim()];
  }));
  const t = Number(parts.t);
  const sig = parts.v0;
  if (!t || !sig) return false;
  if (Math.abs(Date.now() / 1000 - t) > MAX_AGE_SECS) return false;
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = await crypto.subtle.sign("HMAC", key, enc.encode(`${t}.${raw}`));
  return safeEqual(hex(mac), sig);
}

type Collected = Record<string, { value?: unknown } | undefined>;

const LABELS: Record<string, Record<string, string>> = {
  type_visiteur: {
    particulier: "Particulier", cadre_dirigeant: "Cadre / dirigeant", entreprise: "Entreprise",
    etudiant: "Étudiant", organisme_formation: "Organisme de formation", autre: "Autre",
  },
  format_souhaite: { presentiel: "Présentiel", visio: "Visio", indifferent: "Indifférent" },
};

const clean = (v: unknown) => {
  const s = String(v ?? "").replace(/[\r\n]+/g, " ").trim().slice(0, 300);
  return s === "inconnu" || s === "null" || s === "undefined" ? "" : s;
};

export default async function handler(request: Request): Promise<Response> {
  if (request.method !== "POST") return new Response("method_not_allowed", { status: 405 });

  const secret = process.env.ELEVENLABS_WEBHOOK_SECRET;
  if (!secret || !process.env.RESEND_API_KEY) {
    console.error("assistant-webhook: ELEVENLABS_WEBHOOK_SECRET or RESEND_API_KEY missing");
    return new Response("not_configured", { status: 503 });
  }

  const raw = await request.text();
  if (raw.length > MAX_BODY) return new Response("too_large", { status: 413 });
  if (!(await validSignature(request.headers.get("elevenlabs-signature"), raw, secret))) {
    return new Response("unauthorized", { status: 401 });
  }

  // ElevenLabs' payload, read defensively: every field is optional here.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let event: any;
  try { event = JSON.parse(raw); } catch { return new Response("bad_json", { status: 400 }); }
  // Only finished conversations of this agent produce an email.
  if (event?.type !== "post_call_transcription" || event?.data?.agent_id !== AGENT_ID) {
    return new Response("ignored", { status: 200 });
  }

  const d = event.data ?? {};
  const a = d.analysis ?? {};
  const dc: Collected = a.data_collection_results ?? {};
  const get = (k: string) => clean(dc[k]?.value);
  const label = (k: string) => LABELS[k]?.[get(k)] ?? get(k);

  const prenom = get("prenom");
  const email = get("email");
  const telephone = get("telephone");
  const recontact = String(dc.souhaite_etre_recontacte?.value) === "true";
  const vars = d.conversation_initiation_client_data?.dynamic_variables ?? {};
  const page = clean(vars.page_titre) || clean(vars.page_chemin);
  const mode = clean(vars.mode) === "test_oral" ? "Test oral" : "Assistant";
  const duration = Number(d.metadata?.call_duration_secs) || 0;
  const evals = a.evaluation_criteria_results ?? {};
  const nextStep = evals.prochaine_etape?.result === "success";
  const rulesOk = evals.regles_respectees?.result !== "failure";
  const summary = String(a.transcript_summary ?? "").trim().slice(0, 2000);
  const conversationUrl = `https://elevenlabs.io/app/agents/history/${encodeURIComponent(String(d.conversation_id ?? ""))}`;

  const hasContact = Boolean(email || telephone);
  const who = prenom || "Visiteur";
  const subject = hasContact
    ? `Assistant · nouveau contact · ${who}${label("type_visiteur") ? ` (${label("type_visiteur")})` : ""}`
    : `Assistant · conversation${label("type_visiteur") ? ` · ${label("type_visiteur")}` : ""}${mode === "Test oral" ? " · test oral" : ""}`;

  // Plain values; escaped only when rendered as HTML.
  const rows: [string, string][] = ([
    ["Prénom", prenom],
    ["Email", email],
    ["Téléphone", telephone],
    ["À recontacter", recontact ? "Oui" : ""],
    ["Profil", label("type_visiteur")],
    ["Entreprise", get("entreprise")],
    ["Objectif", get("objectif")],
    ["Format", label("format_souhaite")],
    ["Ville", get("ville")],
    ["Niveau estimé", get("niveau_estime")],
    ["Page", page],
    ["Mode", mode],
    ["Durée", duration ? `${Math.floor(duration / 60)} min ${duration % 60} s` : ""],
    ["Prochaine étape", nextStep ? "Obtenue" : "Non"],
  ] as [string, string][]).filter(([, v]) => v);
  const htmlValue = (l: string, v: string) =>
    l === "Email" ? `<a href="mailto:${encodeURIComponent(v)}" style="color:${C.accent};">${esc(v)}</a>`
    : l === "Téléphone" ? `<a href="tel:${esc(v.replace(/[^\d+]/g, ""))}" style="color:${C.accent};">${esc(v)}</a>`
    : esc(v);
  const missed = get("question_sans_reponse");

  const row = (l: string, v: string) => `
    <tr>
      <td width="130" valign="top" style="padding:8px 0;border-bottom:1px solid ${C.line};color:${C.muted};font-size:13px;">${l}</td>
      <td valign="top" style="padding:8px 0;border-bottom:1px solid ${C.line};color:${C.ink};font-weight:600;">${v}</td>
    </tr>`;

  const html = layout({
    preheader: summary.slice(0, 110) || `Conversation avec l'assistant du site`,
    body: `
      <div style="display:inline-block;padding:5px 12px;border-radius:999px;background:${C.accentTint};color:${C.accent};font-size:12px;font-weight:700;letter-spacing:0.04em;text-transform:uppercase;">Assistant vocal</div>
      <h1 style="margin:14px 0 20px;font-size:22px;line-height:1.3;font-weight:700;color:${C.ink};">${hasContact ? `${esc(who)} souhaite être recontacté(e)` : "Nouvelle conversation sur le site"}</h1>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 24px;">
        ${rows.map(([l, v]) => row(l, htmlValue(l, v))).join("")}
      </table>
      ${summary ? `<div style="font-size:13px;color:${C.muted};margin:0 0 8px;">Résumé</div>
      <div style="background:${C.soft};border-left:3px solid ${C.accent};border-radius:0 8px 8px 0;padding:16px 18px;margin:0 0 20px;color:${C.ink};white-space:pre-wrap;">${esc(summary)}</div>` : ""}
      ${missed ? `<p style="margin:0 0 16px;color:${C.ink};"><strong>Question restée sans réponse :</strong> ${esc(missed)}</p>` : ""}
      ${rulesOk ? "" : `<p style="margin:0 0 16px;color:${C.accent};"><strong>À vérifier :</strong> l'assistant a peut-être enfreint une règle (prix, financement ou hors sujet).</p>`}
      <p style="margin:0 0 8px;"><a href="${conversationUrl}" style="display:inline-block;padding:12px 20px;border-radius:999px;background:${C.navy};color:#ffffff;font-weight:600;text-decoration:none;">Voir la conversation</a></p>`,
    footer: "Envoyé automatiquement après une conversation avec l'assistant de antonyaddy.com.",
  });

  const text = [
    hasContact ? `${who} souhaite être recontacté(e).` : "Nouvelle conversation avec l'assistant du site.",
    "",
    ...rows.map(([l, v]) => `${l} : ${v}`),
    summary ? `\nRésumé : ${summary}` : "",
    missed ? `\nQuestion sans réponse : ${missed}` : "",
    `\nConversation : ${conversationUrl}`,
  ].join("\n");

  const payload: Record<string, unknown> = { from: FROM, to: [NOTIFY_TO], subject, html, text };
  if (email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) payload.reply_to = email;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    console.error("assistant-webhook: Resend failed", res.status, await res.text().catch(() => ""));
    return new Response("email_failed", { status: 502 });
  }
  return new Response("ok", { status: 200 });
}
