// Email templates for api/send-test-result.ts (the positioning test).
//
// The visitor's email contains NOTHING they typed: the level is checked
// against a fixed list and the scores are small integers, so the address
// (unverified) cannot be used to relay someone's own text from antonyaddy.com.

import { C, NOTIFY_TO, SITE, WHATSAPP, button, esc, layout } from "./contact-emails";
import { LEVELS, LEVEL_INFO, QUESTIONS_PER_LEVEL, type Level, type LevelScores } from "../../src/data/positioningTest";

export type ResultLevel = Level | "pre-A1";

/** What to work on to reach the next level, keyed by the level reached. */
const NEXT_STEPS: Record<ResultLevel, string[]> = {
  "pre-A1": [
    "Les verbes « be » et « have » au présent, et les questions simples.",
    "Le vocabulaire du quotidien : chiffres, heures, jours, métiers.",
    "Écouter un peu d'anglais chaque jour, même 10 minutes.",
  ],
  A1: [
    "Le prétérit (« I went », « she called ») pour raconter ce que vous avez fait.",
    "Les comparatifs et les questions avec « how much / how many ».",
    "Des mises en situation simples : se présenter, organiser un rendez-vous.",
  ],
  A2: [
    "Le present perfect, et quand l'utiliser plutôt que le prétérit.",
    "Les conditionnels de base et la voix passive.",
    "Prendre la parole plus longtemps : expliquer, justifier, donner son avis.",
  ],
  B1: [
    "Le 2e conditionnel et les structures après « suggest », « rather », « used to ».",
    "Les faux amis (actually, eventually, sensible…) qui piègent les francophones.",
    "Suivre une réunion réelle et intervenir pour reformuler ou demander une précision.",
  ],
  "B1+": [
    "Le 3e conditionnel, « wish » et les structures d'insistance.",
    "Les phrasal verbs les plus courants en contexte professionnel.",
    "Négocier, nuancer et gérer les objections en anglais.",
  ],
  B2: [
    "Les inversions et les tournures formelles (« Should you need… », « Not only… »).",
    "Les collocations et l'idiomatique qui font sonner l'anglais naturel.",
    "Adapter le registre selon l'interlocuteur : direction, client, équipe.",
  ],
  C1: [
    "La précision du registre et les nuances de ton à l'écrit.",
    "L'aisance spontanée sur des sujets complexes ou inattendus.",
    "Une certification (Cambridge C1 Advanced, Linguaskill) pour valoriser ce niveau.",
  ],
};

function headline(level: ResultLevel) {
  return level === "pre-A1"
    ? { title: "Niveau A1 en cours", label: "Débutant" }
    : { title: `Niveau ${level}`, label: LEVEL_INFO[level].label };
}

function scoreRows(scores: LevelScores) {
  return LEVELS.map((l) => {
    const s = scores[l];
    const value = s === null ? "non abordé" : `${s} / ${QUESTIONS_PER_LEVEL}`;
    return { level: l, value, pct: s === null ? 0 : Math.round((s / QUESTIONS_PER_LEVEL) * 100), pass: s !== null && s >= 7 };
  });
}

/** Sent to the address the visitor typed. */
export function resultEmail(level: ResultLevel, scores: LevelScores) {
  const h = headline(level);
  const summary = level === "pre-A1"
    ? "Les bases sont encore à construire, et c'est un très bon point de départ : un programme progressif vous fera gagner en confiance rapidement."
    : LEVEL_INFO[level].summary;
  const steps = NEXT_STEPS[level];
  const rows = scoreRows(scores);
  const subject = `Votre résultat au test d'anglais : ${h.title}`;
  const contactUrl = `${SITE}/contact?sujet=anglais&test=1&niveau=${encodeURIComponent(level)}`;

  const html = layout({
    preheader: `${h.title} (${h.label}) : le détail par palier et la suite pour progresser.`,
    body: `
      <div style="font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:${C.accent};">Test de positionnement</div>
      <h1 style="margin:8px 0 2px;font-size:28px;line-height:1.2;font-weight:700;color:${C.ink};">${esc(h.title)}</h1>
      <div style="margin:0 0 16px;font-size:16px;color:${C.muted};">${esc(h.label)}</div>
      <p style="margin:0 0 24px;">${esc(summary)}</p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 24px;">
        ${rows.map((r) => `
        <tr>
          <td width="44" style="padding:5px 0;font-weight:700;color:${C.ink};font-size:14px;">${r.level}</td>
          <td style="padding:5px 8px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
              <td bgcolor="${C.line}" style="background:${C.line};border-radius:5px;height:10px;line-height:10px;font-size:0;">
                <div style="width:${r.pct}%;height:10px;border-radius:5px;background:${r.pass ? "#10b981" : C.gold};"></div>
              </td>
            </tr></table>
          </td>
          <td width="90" align="right" style="padding:5px 0;color:${C.muted};font-size:13px;">${r.value}</td>
        </tr>`).join("")}
      </table>
      <h2 style="margin:0 0 10px;font-size:18px;color:${C.ink};">Pour passer au palier suivant</h2>
      <ul style="margin:0 0 24px;padding-left:20px;">
        ${steps.map((s) => `<li style="margin:0 0 6px;">${esc(s)}</li>`).join("")}
      </ul>
      <p style="margin:0 0 14px;">Ce test mesure la grammaire et le vocabulaire, pas l'aisance à l'oral. Pour un bilan complet et un programme adapté à vos objectifs, le premier échange est gratuit :</p>
      ${button(contactUrl, "Faire le point avec moi")}
      <p style="margin:20px 0 0;">Ou <a href="${WHATSAPP}" style="color:${C.accent};font-weight:600;">écrivez-moi sur WhatsApp</a>.</p>
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:32px 0 0;border-top:1px solid ${C.line};width:100%;">
        <tr><td style="padding-top:20px;">
          <div style="font-weight:700;color:${C.ink};">Antony Addy</div>
          <div style="color:${C.muted};font-size:13px;">Formateur d'anglais britannique, certifié FPA</div>
          <div style="font-size:13px;margin-top:6px;"><a href="mailto:${NOTIFY_TO}" style="color:${C.accent};">${NOTIFY_TO}</a> · <a href="${SITE}" style="color:${C.accent};">antonyaddy.com</a></div>
        </td></tr>
      </table>`,
    footer: `Vous recevez cet email parce que cette adresse a été saisie à la fin du test de positionnement d'<a href="${SITE}/test-de-positionnement" style="color:${C.muted};">antonyaddy.com</a>. Si ce n'est pas vous, ignorez-le simplement : vous ne recevrez rien d'autre.`,
  });

  const text = [
    `Test de positionnement : ${h.title} (${h.label})`,
    "",
    summary,
    "",
    ...rows.map((r) => `${r.level} : ${r.value}`),
    "",
    "Pour passer au palier suivant :",
    ...steps.map((s) => `- ${s}`),
    "",
    `Faire le point avec moi (gratuit) : ${contactUrl}`,
    `WhatsApp : ${WHATSAPP}`,
    "",
    "Antony Addy · Formateur d'anglais britannique, certifié FPA",
    `${NOTIFY_TO} · ${SITE}`,
    "",
    "—",
    "Vous recevez cet email parce que cette adresse a été saisie à la fin du test de positionnement d'antonyaddy.com. Si ce n'est pas vous, ignorez-le simplement.",
  ].join("\n");

  return { subject, html, text };
}

/** Sent to Antony, only when the visitor ticked "recontactez-moi". */
export function testLeadEmail(email: string, level: ResultLevel, scores: LevelScores, source: string) {
  const h = headline(level);
  const rows = scoreRows(scores);
  const subject = `Test de positionnement · ${h.title} · demande de rappel`;
  const html = layout({
    preheader: `${email} a obtenu ${h.title} et souhaite être recontacté.`,
    body: `
      <div style="display:inline-block;padding:5px 12px;border-radius:999px;background:#fbe9e7;color:${C.accent};font-size:12px;font-weight:700;letter-spacing:0.04em;text-transform:uppercase;">Test de positionnement</div>
      <h1 style="margin:14px 0 8px;font-size:22px;line-height:1.3;font-weight:700;color:${C.ink};">${esc(h.title)} · ${esc(h.label)}</h1>
      <p style="margin:0 0 18px;"><a href="mailto:${encodeURIComponent(email)}" style="color:${C.accent};font-weight:600;">${esc(email)}</a> a terminé le test et souhaite être recontacté.</p>
      <p style="margin:0 0 20px;color:${C.text};font-size:14px;">${rows.map((r) => `${r.level}&nbsp;: ${r.value}`).join(" · ")}</p>
      ${button(`mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent("Votre test d'anglais — Antony Addy")}`, "Répondre", C.navy)}`,
    footer: `Reçu via le test de positionnement de ${esc(source)}. Le visiteur a reçu son résultat par email.`,
  });
  const text = [
    `Test de positionnement · ${h.title} (${h.label})`,
    `${email} souhaite être recontacté.`,
    rows.map((r) => `${r.level} : ${r.value}`).join(" · "),
  ].join("\n");
  return { subject, html, text };
}
