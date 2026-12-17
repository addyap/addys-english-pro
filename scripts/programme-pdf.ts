/**
 * Builds the downloadable programme for companies:
 *   public/programme-formation-anglais-entreprise.pdf
 *
 * Run: `npm run pdf:programme` (bun + Playwright's Chromium). Re-run it and
 * commit the PDF whenever the facts it reads change: the training steps, the
 * funding line, the phone number or the NDA.
 *
 * Shared facts come from the site's own data files, so the PDF says what the
 * site says. Rules that apply here too: no prices ("sur devis"), and never
 * "non éligible au CPF" (public funding goes through ITEC, see funding.ts).
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium } from 'playwright';
import { TRAINING_STEPS } from '../src/data/trainingSteps';
import { FUNDING_LINE } from '../src/data/funding';
import { EXPERIENCE_FLOOR } from '../src/lib/utils';
import { BUSINESS_EMAIL, BUSINESS_PHONE_DISPLAY, NDA_NUMBER } from '../src/lib/seo/business';

const ROOT = resolve(import.meta.dir, '..');
const OUT = resolve(ROOT, 'public/programme-formation-anglais-entreprise.pdf');

const font = (file: string) =>
  `data:font/woff2;base64,${readFileSync(resolve(ROOT, 'public/fonts', file)).toString('base64')}`;

const MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const now = new Date();
const UPDATED = `${MONTHS[now.getMonth()]} ${now.getFullYear()}`;

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const OBJECTIVES = [
  'Prendre la parole en réunion : présenter un point, donner son avis, reformuler, conclure',
  'Mener un appel ou une visio avec un client, un fournisseur ou un collègue étranger',
  'Rédiger des emails clairs et adaptés au ton attendu',
  'Présenter un projet, un produit ou des résultats, et répondre aux questions',
  'Maîtriser le vocabulaire de votre métier et de votre secteur',
  'Gagner en aisance et en spontanéité à l’oral',
];

const MODULES = [
  { t: 'Anglais professionnel', d: 'Réunions, appels, présentations, rédaction : les situations de travail de vos équipes.' },
  { t: 'Téléphone et email', d: 'Pour les métiers en relation client, support ou commerce : parler clairement, écrire sans stress.' },
  { t: 'Anglais métier', d: 'Vente, RH, immobilier, hôtellerie, accueil, nautisme… le vocabulaire et les réflexes de votre secteur.' },
  { t: 'Préparation à une certification', d: 'TOEIC, Linguaskill, Cambridge ou CLOE : plan d’entraînement et tests blancs au format réel.' },
  { t: 'Situations à fort enjeu', d: 'Un salon, une négociation, une présentation client, un entretien : préparation ciblée et simulations.' },
];

const METHODS = [
  'Mises en situation à partir de vos documents et de vos cas réels',
  'Jeux de rôle : réunions, appels, négociations, présentations',
  'Retour individuel à chaque séance, à l’oral comme à l’écrit',
  'Entraînement entre les séances sur mes plateformes en ligne',
];

const REFERENCES = ['IGY Vieux-Port de Cannes', 'ESCCOM', 'Ingeneria Project', 'EDJ Nice, l’école du journalisme', 'Association ITEC'];

const li = (items: string[]) => items.map((i) => `<li>${esc(i)}</li>`).join('');

const html = `<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8">
<title>Programme de formation · Anglais professionnel en entreprise · Antony Addy</title>
<style>
  @font-face { font-family: Inter; src: url(${font('inter-latin-wght.woff2')}) format('woff2'); font-weight: 100 900; }
  @font-face { font-family: Bricolage; src: url(${font('bricolage-grotesque-latin-opsz-wght.woff2')}) format('woff2'); font-weight: 200 800; }
  :root { --ink:#111631; --soft:#4a5070; --paper:#faf8f4; --sand:#f1ece3; --red:#ba362c; }
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font: 9.6pt/1.45 Inter, sans-serif; color: var(--ink); background: var(--paper); }
  .page { width: 210mm; height: 297mm; padding: 15mm 16mm 13mm; position: relative; display: flex; flex-direction: column; break-after: page; overflow: hidden; }
  .page:last-child { break-after: auto; }
  h1, h2, h3 { font-family: Bricolage, sans-serif; letter-spacing: -.01em; }
  h1 { font-size: 26pt; line-height: 1.05; font-weight: 700; margin-top: 4mm; }
  h2 { font-size: 12.5pt; font-weight: 700; margin-bottom: 2.2mm; display: flex; align-items: center; gap: 2.4mm; }
  h2::before { content: ''; width: 3mm; height: 3mm; border-radius: 50%; border: .75mm solid var(--red); background: var(--paper); flex: none; }
  h3 { font-size: 10pt; font-weight: 700; }
  .eyebrow { font-size: 7.6pt; letter-spacing: .16em; text-transform: uppercase; color: var(--red); font-weight: 600; }
  .lede { font-size: 11pt; color: var(--soft); margin-top: 3mm; max-width: 150mm; }
  .line { position: relative; height: 4mm; margin: 6mm 0 6mm; }
  .line::before { content: ''; position: absolute; left: 0; right: 0; top: 1.5mm; height: 1mm; background: var(--red); border-radius: 1mm; }
  .line i { position: absolute; top: 0; width: 4mm; height: 4mm; border-radius: 50%; background: var(--paper); border: .8mm solid var(--red); }
  section { margin-bottom: 5mm; }
  ul { list-style: none; }
  ul.check li { padding-left: 5mm; position: relative; margin-bottom: 1.3mm; }
  ul.check li::before { content: ''; position: absolute; left: .4mm; top: 1.55mm; width: 1.9mm; height: 1.9mm; border-radius: 50%; background: var(--red); }
  .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 6mm; }
  .facts { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 3mm; }
  .fact { background: var(--sand); border-radius: 2.5mm; padding: 3mm 3.4mm; }
  .fact b { display: block; font-size: 7.4pt; letter-spacing: .12em; text-transform: uppercase; color: var(--red); margin-bottom: 1mm; }
  .modules { display: grid; grid-template-columns: 1fr 1fr; gap: 2.6mm 6mm; }
  .modules div { border-left: .8mm solid var(--red); padding-left: 3mm; }
  .modules p, .muted { color: var(--soft); }
  ol.steps { list-style: none; counter-reset: s; display: grid; grid-template-columns: repeat(5, 1fr); gap: 3mm; }
  ol.steps li { counter-increment: s; background: var(--sand); border-radius: 2.5mm; padding: 3mm; font-size: 8.6pt; }
  ol.steps li::before { content: counter(s); display: grid; place-items: center; width: 5.5mm; height: 5.5mm; border-radius: 50%; background: var(--red); color: #fff; font-weight: 700; font-size: 8pt; margin-bottom: 1.8mm; }
  ol.steps h3 { font-size: 9pt; margin-bottom: .8mm; }
  .box { background: var(--ink); color: #fff; border-radius: 3mm; padding: 5mm 6mm; }
  .box h2 { color: #fff; } .box h2::before { background: var(--ink); }
  .box .muted { color: #c9cce0; }
  .box a { color: #fff; }
  .contact { display: flex; gap: 8mm; margin-top: 2.5mm; font-weight: 600; font-size: 10.5pt; }
  footer { margin-top: auto; padding-top: 3mm; border-top: .3mm solid #d9d3c7; font-size: 7.4pt; color: var(--soft); display: flex; justify-content: space-between; gap: 6mm; }
  a { color: inherit; text-decoration: none; }
</style></head>
<body>

<div class="page">
  <div class="eyebrow">Programme de formation · Entreprises</div>
  <h1>Anglais professionnel<br>pour vos équipes</h1>
  <p class="lede">Une formation sur mesure, construite à partir des situations réelles de vos collaborateurs : réunions, appels, emails, présentations. Dans vos locaux à Fréjus, Saint-Raphaël et alentours, ou à distance partout en France.</p>
  <div class="line"><i style="left:0"></i><i style="left:24%"></i><i style="left:49%"></i><i style="left:74%"></i><i style="right:0"></i></div>

  <section class="facts">
    <div class="fact"><b>Public</b>Salariés, managers et dirigeants qui utilisent l’anglais au travail</div>
    <div class="fact"><b>Niveau et prérequis</b>Du grand débutant (A1) à l’avancé (C1), sans prérequis de niveau</div>
    <div class="fact"><b>Format</b>Individuel, collectif ou mixte · présentiel, visio ou hybride (à distance : ordinateur ou tablette avec micro)</div>
    <div class="fact"><b>Durée</b>Définie avec vous au devis, selon l’objectif et le niveau de départ</div>
    <div class="fact"><b>Délais d’accès</b>Premier échange sous 24 h ouvrées · entrée en formation généralement sous 15 jours ouvrés après le devis et la convention</div>
    <div class="fact"><b>Cadre</b>Convention de formation, bilan final et attestation</div>
  </section>

  <section>
    <h2>Objectifs pédagogiques</h2>
    <p class="muted" style="margin-bottom:2mm">À l’issue de la formation, chaque participant est capable, selon les objectifs fixés dans la convention, de :</p>
    <ul class="check">${li(OBJECTIVES)}</ul>
  </section>

  <section>
    <h2>Contenus possibles</h2>
    <div class="modules">
      ${MODULES.map((m) => `<div><h3>${esc(m.t)}</h3><p>${esc(m.d)}</p></div>`).join('')}
    </div>
    <p class="muted" style="margin-top:2.6mm">Pas de modules figés vendus à l’avance : le programme combine ces contenus selon vos besoins et intègre vos documents internes.</p>
  </section>

  <footer><span>Antony Addy · Formations d’anglais professionnel · antonyaddy.com</span><span>1 / 2</span></footer>
</div>

<div class="page">
  <section>
    <h2>Déroulement</h2>
    <ol class="steps">
      ${TRAINING_STEPS.map((s) => `<li><h3>${esc(s.title)}</h3>${esc(s.body)}</li>`).join('')}
    </ol>
  </section>

  <section class="grid2">
    <div>
      <h2>Méthodes</h2>
      <ul class="check">${li(METHODS)}</ul>
    </div>
    <div>
      <h2>Évaluation</h2>
      <ul class="check">${li([
        'Test de positionnement et court entretien en anglais au départ',
        'Points de progression réguliers en cours de formation',
        'Bilan final au regard des objectifs de la convention',
        'Attestation de fin de formation remise à chaque participant',
      ])}</ul>
    </div>
  </section>

  <section class="grid2">
    <div>
      <h2>Le formateur</h2>
      <p><b>Antony Addy</b>, britannique natif, formateur d’anglais professionnel pour adultes depuis plus de ${EXPERIENCE_FLOOR} ans.</p>
      <ul class="check" style="margin-top:2mm">${li([
        'Titre professionnel Formateur Professionnel d’Adultes (FPA, niveau 5)',
        'Un seul interlocuteur, de la conception au bilan',
        'Anglais des affaires, anglais métier, préparation aux certifications',
      ])}</ul>
    </div>
    <div>
      <h2>Références</h2>
      <ul class="check">${li(REFERENCES)}</ul>
      <p class="muted" style="margin-top:2mm">Recommandations de participants sur antonyaddy.com/temoignages</p>
    </div>
  </section>

  <section class="grid2">
    <div>
      <h2>Tarif et financement</h2>
      <p>Sur devis gratuit et sans engagement, selon le volume horaire, le format et le lieu. Net de TVA (TVA non applicable, art. 293 B du CGI).</p>
      <p class="muted" style="margin-top:2mm">${esc(FUNDING_LINE)}.</p>
    </div>
    <div>
      <h2>Accessibilité</h2>
      <p>Formation ouverte aux personnes en situation de handicap. Je suis moi-même référent handicap : prévenez-moi en amont pour adapter le rythme, les supports, la durée des séances ou le lieu.</p>
    </div>
  </section>

  <section class="box">
    <h2>Parlons de votre projet</h2>
    <p class="muted">Le premier échange est gratuit : décrivez-moi votre contexte, je vous propose un programme et un devis.</p>
    <div class="contact"><span>${esc(BUSINESS_PHONE_DISPLAY)}</span><a href="mailto:${BUSINESS_EMAIL}">${esc(BUSINESS_EMAIL)}</a><a href="https://www.antonyaddy.com/anglais-entreprise">antonyaddy.com</a></div>
  </section>

  <footer>
    <span>Antony Addy · SIRET 483 178 893 00028 · Organisme de formation déclaré sous le n° ${NDA_NUMBER} auprès de la DREETS Provence-Alpes-Côte d’Azur. Cet enregistrement ne vaut pas agrément de l’État.</span>
    <span style="white-space:nowrap">Mise à jour : ${UPDATED} · 2 / 2</span>
  </footer>
</div>

</body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent(html, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
await page.pdf({ path: OUT, format: 'A4', printBackground: true, preferCSSPageSize: true });
await browser.close();
console.log(`Wrote ${OUT}`);
