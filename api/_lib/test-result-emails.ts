// Email templates for api/send-test-result.ts (the positioning test).
//
// The visitor's email contains NOTHING they typed: the level is checked
// against a fixed list and the scores are small integers, so the address
// (unverified) cannot be used to relay someone's own text from antonyaddy.com.

import { C, NOTIFY_TO, SITE, WHATSAPP, button, esc, layout } from "./contact-emails";
import { LEVELS, LEVEL_INFO, QUESTIONS_PER_LEVEL, type Level, type LevelScores } from "../../src/data/positioningTest";
import { COMP_LABELS, overallEstimate, type CompLabel } from "../../src/data/positioningLogic";
import { MARKING_GRID, ORAL_PROMPTS, KEEP_MONTHS } from "../../src/data/positioningOral";
import {
  BLOCKERS, CERTIFICATIONS, CERT_WHEN, GOALS, SELF_ASSESSMENT, SITUATIONS, labelOf, type Profile,
} from "../../src/data/positioningProfile";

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
                <div style="width:${r.pct}%;height:10px;border-radius:5px;background:${r.pass ? C.ink : C.accent};"></div>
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
      <div style="display:inline-block;padding:5px 12px;border-radius:999px;background:${C.accentTint};color:${C.accent};font-size:12px;font-weight:700;letter-spacing:0.04em;text-transform:uppercase;">Test de positionnement</div>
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

// ── v2 test: written results + recorded oral ───────────────────────────────

export interface ItemResult { id: string; score: number }
export interface OralMeta { task: 1 | 2 | 3; promptId: string; seconds: number; mime: string }

export interface V2Result {
  level: ResultLevel;
  scores: LevelScores;
  reading: ItemResult[];
  listening: ItemResult[];
  readingLabel: CompLabel;
  listeningLabel: CompLabel;
  oral: OralMeta[];
}

const signature = `
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:32px 0 0;border-top:1px solid ${C.line};width:100%;">
        <tr><td style="padding-top:20px;">
          <div style="font-weight:700;color:${C.ink};">Antony Addy</div>
          <div style="color:${C.muted};font-size:13px;">Formateur d'anglais britannique, certifié FPA</div>
          <div style="font-size:13px;margin-top:6px;"><a href="mailto:${NOTIFY_TO}" style="color:${C.accent};">${NOTIFY_TO}</a> · <a href="${SITE}" style="color:${C.accent};">antonyaddy.com</a></div>
        </td></tr>
      </table>`;

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/**
 * Sent to the address the learner typed. Like resultEmail, it contains
 * nothing they typed: the level comes from a fixed list, the labels from
 * COMP_LABELS, and "oral reçu" is a yes/no.
 */
// The 2027 offers, under the call button for learners not already enrolled.
// Funding wording follows src/data/funding.ts.
const GROUPS_URL = `${SITE}/cours-anglais-petit-groupe`;
const OFFERS_NOTE_HTML = `Nouveau en 2027 : des <a href="${GROUPS_URL}" style="color:${C.accent};">cours en petit groupe</a> à Fréjus et Saint-Raphaël, quatre personnes au plus, groupes par niveau. Pour utiliser votre CPF, votre OPCO ou France Travail, je forme aussi via l'Association ITEC, organisme certifié Qualiopi.`;
const OFFERS_NOTE_TEXT = `Nouveau en 2027 : des cours en petit groupe à Fréjus et Saint-Raphaël, quatre personnes au plus, groupes par niveau (${GROUPS_URL}). Pour utiliser votre CPF, votre OPCO ou France Travail, je forme aussi via l'Association ITEC, organisme certifié Qualiopi.`;

export function resultEmailV2(r: V2Result, enrolled: boolean) {
  const h = headline(r.level);
  const oralSent = r.oral.length > 0;
  const lines = [
    ["Grammaire et vocabulaire", `${h.title.replace(/^Niveau /, "")} — ${h.label}`],
    ["Compréhension écrite", `${COMP_LABELS[r.readingLabel].title} (indicatif)`],
    ["Compréhension orale", `${COMP_LABELS[r.listeningLabel].title} (indicatif)`],
  ];
  const oralLine = oralSent
    ? "j'écoute vos enregistrements et je vous envoie votre niveau à l'oral sous 48 h, avec mes conseils pour progresser."
    : enrolled
      ? "non évalué. Nous le ferons ensemble au début de votre formation."
      : "non évalué. Vous pourrez le faire lors d'un premier échange avec moi.";
  const steps = NEXT_STEPS[r.level];
  const contactUrl = `${SITE}/contact?sujet=anglais&test=1&niveau=${encodeURIComponent(r.level)}`;
  const subject = "Votre test de positionnement — résultats";

  const html = layout({
    preheader: `Grammaire et vocabulaire : ${h.title}. ${oralSent ? "Votre oral est bien reçu." : ""}`,
    body: `
      <div style="font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:${C.accent};">Test de positionnement</div>
      <p style="margin:12px 0 14px;">Bonjour,<br>Merci d'avoir fait le test de positionnement. Voici vos premiers résultats :</p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 20px;">
        ${lines.map(([k, v]) => `
        <tr>
          <td valign="top" style="padding:9px 0;border-bottom:1px solid ${C.line};color:${C.muted};font-size:14px;">${esc(k)}</td>
          <td valign="top" align="right" style="padding:9px 0;border-bottom:1px solid ${C.line};color:${C.ink};font-weight:700;">${esc(v)}</td>
        </tr>`).join("")}
      </table>
      <p style="margin:0 0 20px;"><strong style="color:${C.ink};">Votre oral :</strong> ${esc(oralLine)}</p>
      <h2 style="margin:0 0 10px;font-size:18px;color:${C.ink};">Pour passer au palier suivant</h2>
      <ul style="margin:0 0 24px;padding-left:20px;">
        ${steps.map((s) => `<li style="margin:0 0 6px;">${esc(s)}</li>`).join("")}
      </ul>
      ${enrolled ? "" : `<p style="margin:0 0 14px;">Pour en parler et construire un programme adapté à vos objectifs :</p>${button(contactUrl, "Réserver un appel avec Antony")}
      <p style="margin:20px 0 0;font-size:14px;color:${C.muted};">${OFFERS_NOTE_HTML}</p>`}
      <p style="margin:24px 0 0;">À très vite,</p>
      ${signature}`,
    footer: `Vous recevez cet email parce que cette adresse a été saisie dans le test de positionnement d'<a href="${SITE}/test-de-positionnement" style="color:${C.muted};">antonyaddy.com</a>. Si ce n'est pas vous, ignorez-le simplement : vous ne recevrez rien d'autre.`,
  });

  const text = [
    "Bonjour,",
    "",
    "Merci d'avoir fait le test de positionnement. Voici vos premiers résultats :",
    "",
    ...lines.map(([k, v]) => `- ${k} : ${v}`),
    "",
    `Votre oral : ${oralLine}`,
    "",
    "Pour passer au palier suivant :",
    ...steps.map((s) => `- ${s}`),
    ...(enrolled ? [] : ["", `Réserver un appel avec Antony : ${contactUrl}`, "", OFFERS_NOTE_TEXT]),
    "",
    "À très vite,",
    "Antony Addy",
    "Formateur d'anglais britannique, certifié FPA",
    "",
    "—",
    "Vous recevez cet email parce que cette adresse a été saisie dans le test de positionnement d'antonyaddy.com. Si ce n'est pas vous, ignorez-le simplement.",
  ].join("\n");

  return { subject, html, text };
}

/** Sent to Antony: the full profile (escaped), every score, the prompts and the grid. */
export function antonyEmailV2(d: {
  email: string;
  profile: Profile;
  enrolled: { name: string; company: string; course: string } | null;
  recontact: boolean;
  result: V2Result;
  source: string;
  /** True when the anonymous item CSV is attached (api/_lib/item-data.ts). */
  itemsAttached?: boolean;
}) {
  const { profile: p, result: r, enrolled } = d;
  const h = headline(r.level);
  const deleteBy = new Date();
  deleteBy.setMonth(deleteBy.getMonth() + KEEP_MONTHS);
  const deleteDate = new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeZone: "Europe/Paris" }).format(deleteBy);
  const levelShort = r.level === "pre-A1" ? "pré-A1" : r.level;
  const oneLine = (s: string) => s.replace(/[\r\n]+/g, " ").trim();
  const who = enrolled ? `Inscrit(e) : ${oneLine([enrolled.name, enrolled.company].filter(Boolean).join(", "))}` : "Prospect";
  const subject = `Test de positionnement — ${levelShort} — ${who}`;

  const list = (ids: string[], from: typeof GOALS) => ids.map((id) => labelOf(from, id)).filter(Boolean).join(" / ");
  const cert = labelOf(CERTIFICATIONS, p.certification);
  const profileRows: [string, string][] = [
    ...(enrolled ? [["Apprenant(e)", [enrolled.name, enrolled.company, enrolled.course].filter(Boolean).join(" · ")] as [string, string]] : []),
    ["Situation", [labelOf(SITUATIONS, p.situation), p.poste, p.secteur].filter(Boolean).join(" · ")],
    ["Objectifs", list(p.goals, GOALS)],
    ["Certification", cert ? [cert, labelOf(CERT_WHEN, p.certWhen)].filter(Boolean).join(" · ") : ""],
    ["Ce qui bloque", list(p.blockers, BLOCKERS)],
    ["Auto-évaluation", labelOf(SELF_ASSESSMENT, p.selfAssessment)],
    ["Email", d.email],
    ["Rappel demandé", d.recontact ? "Oui" : "Non"],
  ];

  const tested = LEVELS.filter((l) => r.scores[l] !== null).map((l) => `${l} ${r.scores[l]}/${QUESTIONS_PER_LEVEL}`).join(", ");
  const items = (xs: ItemResult[]) => xs.map((x) => `${x.id} ${x.score}/3`).join(", ");
  const est = overallEstimate(r.level === "pre-A1" ? null : r.level, r.readingLabel, r.listeningLabel);
  const estLevel = est.level ?? "pré-A1";
  const estTag = { confirme: "", coherent: "", fragile: " (fragile)", abaisse: " (revu à la baisse)" }[est.note];
  const estimateNote = r.oral.length
    ? "Point de départ, à confirmer avec l'oral. Non montré à l'apprenant."
    : "Sans oral : à confirmer lors du premier échange. Non montré à l'apprenant.";
  const resultRows: [string, string][] = [
    ["Grammaire et vocabulaire", `${levelShort}${tested ? ` (${tested})` : ""}`],
    ["Lecture", `${items(r.reading)} → ${COMP_LABELS[r.readingLabel].title.toLowerCase()}`],
    ["Écoute", `${items(r.listening)} → ${COMP_LABELS[r.listeningLabel].title.toLowerCase()}`],
  ];
  const oralRows = r.oral.map((o) => {
    const prompt = ORAL_PROMPTS.find((x) => x.id === o.promptId);
    return `${o.task}. ${prompt?.en ?? o.promptId} — ${mmss(o.seconds)}`;
  });

  const row = (label: string, value: string) => `
    <tr>
      <td width="150" valign="top" style="padding:8px 0;border-bottom:1px solid ${C.line};color:${C.muted};font-size:13px;">${esc(label)}</td>
      <td valign="top" style="padding:8px 0;border-bottom:1px solid ${C.line};color:${C.ink};">${esc(value) || `<span style="color:${C.muted};">—</span>`}</td>
    </tr>`;
  const h2 = (t: string) => `<h2 style="margin:26px 0 8px;font-size:17px;color:${C.ink};">${t}</h2>`;

  const html = layout({
    preheader: `${levelShort} · ${who}${r.oral.length ? ` · ${r.oral.length} enregistrement(s)` : ""}`,
    body: `
      ${enrolled ? `<div style="margin:0 0 16px;padding:12px 16px;border-radius:8px;background:${C.accentTint};border:1px solid ${C.accent};color:${C.ink};font-weight:700;">Positionnement à l'entrée — à archiver (Qualiopi)</div>` : ""}
      <h1 style="margin:0 0 4px;font-size:22px;line-height:1.3;font-weight:700;color:${C.ink};">${esc(h.title)} · ${esc(h.label)}</h1>
      <p style="margin:0 0 6px;color:${C.muted};font-size:14px;">${esc(who)}</p>
      ${h2("Profil")}
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${profileRows.map(([k, v]) => row(k, v)).join("")}</table>
      <div style="margin:22px 0 0;padding:14px 18px;border-radius:8px;background:${C.soft};border-left:3px solid ${C.navy};">
        <div style="font-size:12px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:${C.muted};">Estimation globale</div>
        <div style="margin:2px 0 4px;font-size:20px;font-weight:700;color:${C.ink};">${esc(estLevel)}${esc(estTag)}</div>
        <div style="font-size:14px;color:${C.text};">${esc(est.reason)}</div>
        <div style="margin-top:6px;font-size:12px;color:${C.muted};">${esc(estimateNote)}</div>
      </div>
      ${h2("Résultats")}
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${resultRows.map(([k, v]) => row(k, v)).join("")}</table>
      ${h2(r.oral.length ? `Oral — ${r.oral.length} enregistrement(s) en pièce jointe` : "Oral — non fait")}
      ${r.oral.length ? `<ol style="margin:0;padding-left:20px;">${oralRows.map((x) => `<li style="margin:0 0 6px;">${esc(x.replace(/^\d+\. /, ""))}</li>`).join("")}</ol>` : ""}
      ${r.oral.length ? `
      ${h2("Grille")}
      <p style="margin:0 0 8px;font-size:13px;color:${C.muted};">Notez chaque critère A1 / A2 / B1 / B1+ / B2 / C1. Le niveau à l'oral est là où tombent la plupart des notes.</p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${MARKING_GRID.map((g) => row(g.criterion, g.listenFor)).join("")}</table>` : ""}
      <p style="margin:24px 0 0;">Répondre à : <a href="mailto:${encodeURIComponent(d.email)}" style="color:${C.accent};font-weight:600;">${esc(d.email)}</a></p>
      ${r.oral.length ? `<p style="margin:12px 0 0;font-weight:700;color:${C.accent};">Enregistrements à supprimer après le ${esc(deleteDate)}.</p>` : ""}
      ${d.itemsAttached ? `<p style="margin:12px 0 0;font-size:13px;color:${C.muted};">Pièce jointe test-items-….csv : réponses anonymes, pour l'analyse des questions (scripts/item-analysis.ts).</p>` : ""}`,
    footer: `Reçu via le test de positionnement de ${esc(d.source)}. Le visiteur a reçu ses résultats écrits par email.`,
  });

  const text = [
    ...(enrolled ? ["*** Positionnement à l'entrée — à archiver (Qualiopi) ***", ""] : []),
    `${h.title} · ${h.label} · ${who}`,
    "",
    "PROFIL",
    ...profileRows.map(([k, v]) => `${k} : ${v || "—"}`),
    "",
    `ESTIMATION GLOBALE : ${estLevel}${estTag}`,
    est.reason,
    estimateNote,
    "",
    "RÉSULTATS",
    ...resultRows.map(([k, v]) => `${k} : ${v}`),
    "",
    r.oral.length ? `ORAL — ${r.oral.length} enregistrement(s) en pièce jointe` : "ORAL — non fait",
    ...oralRows,
    ...(r.oral.length ? ["", "GRILLE (A1 / A2 / B1 / B1+ / B2 / C1)", ...MARKING_GRID.map((g) => `${g.criterion} : ${g.listenFor}`)] : []),
    "",
    `Répondre à : ${d.email}`,
    ...(r.oral.length ? [`Enregistrements à supprimer après le ${deleteDate}.`] : []),
    ...(d.itemsAttached ? ["Pièce jointe test-items-….csv : réponses anonymes, pour l'analyse des questions (scripts/item-analysis.ts)."] : []),
  ].join("\n");

  return { subject, html, text };
}
