// Renders the 1200×630 share images (Open Graph / Twitter cards) into public/og/.
//
//   node scripts/generate-og-cards.mjs
//
// Not part of the build: run it when a card's wording changes or a page is
// added, then commit the JPEGs. Each page references its card explicitly
// (seo.image), so a page without a card simply falls back to the default.
// Uses Playwright's bundled Chromium (already a dev dependency).

import { chromium } from "playwright";
import { readFileSync, mkdirSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = resolve(ROOT, "public/og");

const b64 = (p) => readFileSync(resolve(ROOT, p)).toString("base64");
const FONT_HEAD = b64("public/fonts/bricolage-grotesque-latin-opsz-wght.woff2");
const FONT_BODY = b64("public/fonts/inter-latin-wght.woff2");
const ROUNDEL = b64("public/brand/antony-addy-formations-roundel-320.webp");
const PORTRAIT = b64("public/lovable-uploads/4cd831d2-27d6-4dbd-abcf-edcee4b0d28a.png");

/** slug → card. `kicker` above, `title` big, `sub` below. */
const CARDS = [
  { slug: "antonyaddy-anglais", kicker: "Fréjus, Saint-Raphaël & visio", title: "Formations d'anglais professionnel", sub: "Sur mesure, avec un formateur britannique certifié FPA" },
  { slug: "test-de-positionnement", kicker: "Gratuit · sans inscription", title: "Test de positionnement en anglais", sub: "Du A1 au C1 · 60 questions · résultat immédiat" },
  { slug: "cours-anglais-a-distance", kicker: "En visio · partout", title: "Cours d'anglais à distance", sub: "En direct avec votre formateur, pas une application" },
  { slug: "anglais-entreprise", kicker: "Entreprises", title: "Formation d'anglais en entreprise", sub: "Pour vos équipes, sur site ou à distance" },
  { slug: "anglais-cadres", kicker: "Cadres & dirigeants", title: "Coaching d'anglais individuel", sub: "Confidentiel, à votre rythme et selon vos enjeux" },
  { slug: "cours-anglais-petit-groupe", kicker: "Nouveau · janvier 2027", title: "Cours d'anglais en petit groupe", sub: "4 personnes au plus · Fréjus et Saint-Raphaël" },
  { slug: "anglais-particuliers", kicker: "Particuliers", title: "Cours d'anglais pour adultes", sub: "À votre rythme, selon vos objectifs" },
  { slug: "anglais-nautisme-yachting", kicker: "Ports, marinas & yachting", title: "Anglais pour le nautisme", sub: "Accueil, téléphone, radio et emails · avant la saison" },
  { slug: "anglais-hotellerie-tourisme", kicker: "Hôtellerie & tourisme", title: "Anglais pour l'accueil et le service", sub: "Réception, salle, réservations · avant la saison" },
  { slug: "anglais-etudiants", kicker: "Étudiants", title: "Cours d'anglais pour étudiants", sub: "Examens, TOEIC, Cambridge et entretiens" },
  { slug: "qui-je-suis", kicker: "Qui je suis", title: "Antony Addy, formateur d'anglais britannique", sub: `Certifié FPA · plus de ${Math.floor((new Date().getFullYear() - 2005) / 10) * 10} ans à former des adultes` },
  { slug: "offres-de-formation", kicker: "Formations", title: "Toutes les formations d'anglais", sub: "Entreprises, cadres, particuliers, étudiants · présentiel ou visio" },
  { slug: "temoignages", kicker: "Avis clients", title: "Ce qu'en disent mes apprenants", sub: "Recommandations LinkedIn de cadres, étudiants et entreprises" },
  { slug: "contact", kicker: "Premier échange gratuit", title: "Parlons de votre formation d'anglais", sub: "Réponse sous 24 h ouvrées" },
  // In person only around Fréjus/Saint-Raphaël (one shared page); elsewhere by visio.
  { slug: "cours-anglais-frejus-saint-raphael", kicker: "Présentiel ou à distance", title: "Cours d'anglais à Fréjus et Saint-Raphaël", sub: "Avec un formateur britannique certifié FPA" },
  ...["Nice", "Cannes", "Antibes", "Sophia Antipolis"].map((city) => ({
    slug: `cours-anglais-${city.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s+/g, "-")}`,
    kicker: "En visio, en direct",
    title: `Cours d'anglais à ${city}`,
    sub: "Avec un formateur britannique certifié FPA",
  })),
];

// One card per blog article, under og/blog/<id>.jpg (BlogArticle.tsx uses it).
const load = async (p) => import(pathToFileURL(resolve(ROOT, p)).href);
const { grammarBlogPosts = [] } = await load("src/data/grammarBlogPosts.ts");
const { legacyBlogPosts = {} } = await load("src/data/legacyBlogPosts.ts");
const articles = [
  ...grammarBlogPosts.map((p) => ({ id: p.id, title: p.title, category: p.category })),
  ...Object.entries(legacyBlogPosts).map(([id, p]) => ({ id, title: p.seoTitle ?? p.title, category: p.category })),
];
for (const a of articles) {
  CARDS.push({ slug: `blog/${a.id}`, kicker: `Blog · ${a.category ?? "Anglais professionnel"}`, title: a.title, sub: "Conseils d'un formateur britannique certifié FPA" });
}

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

// Same system as the site (src/index.css): paper ground, ink type, one red
// for the station-dot eyebrow and the line. Keep the two in step.
const html = (c) => `<!doctype html><html lang="fr"><head><meta charset="utf-8"><style>
@font-face { font-family: H; src: url(data:font/woff2;base64,${FONT_HEAD}) format('woff2'); font-weight: 600 800; }
@font-face { font-family: B; src: url(data:font/woff2;base64,${FONT_BODY}) format('woff2'); font-weight: 400 700; }
* { margin: 0; box-sizing: border-box; }
body { width: 1200px; height: 630px; overflow: hidden; background: #faf8f4; color: #111631; font-family: B, sans-serif; position: relative; }
.wrap { position: absolute; left: 80px; right: 470px; top: 64px; bottom: 112px; display: flex; flex-direction: column; }
.brand { display: flex; align-items: center; gap: 14px; font: 700 22px H, sans-serif; letter-spacing: -.01em; }
.brand span { padding-left: 14px; border-left: 2px solid rgba(17,22,49,.15); font: 500 17px B, sans-serif; color: #4a4f6a; letter-spacing: .02em; }
.kicker { display: flex; align-items: center; gap: 14px; margin-top: auto; font: 600 19px B, sans-serif; color: #b8382c; letter-spacing: .14em; text-transform: uppercase; }
.kicker::before { content: ''; width: 18px; height: 18px; border-radius: 50%; border: 4px solid currentColor; flex: none; }
h1 { margin-top: 18px; font: 800 62px/1.02 H, sans-serif; letter-spacing: -.035em; }
h1.long { font-size: 50px; }
.sub { margin-top: 20px; font: 400 25px/1.4 B, sans-serif; color: #4a4f6a; }
.photo { position: absolute; right: 80px; top: 64px; width: 330px; height: 390px; border-radius: 28px; overflow: hidden; box-shadow: 0 24px 56px rgba(17,22,49,.18); }
.photo img { width: 100%; height: 100%; object-fit: cover; object-position: center 30%; }
.roundel { position: absolute; right: 360px; top: 40px; width: 96px; filter: drop-shadow(0 8px 16px rgba(17,22,49,.25)); }
.rail { position: absolute; left: 80px; right: 80px; bottom: 56px; height: 5px; border-radius: 9px; background: #b8382c; }
.stop { position: absolute; bottom: 47px; width: 23px; height: 23px; border-radius: 50%; border: 5px solid #b8382c; background: #faf8f4; }
.stop.end { width: 27px; height: 27px; bottom: 45px; background: #b8382c; box-shadow: 0 0 0 4px #faf8f4, 0 0 0 7px #b8382c; }
.url { position: absolute; right: 80px; bottom: 76px; font: 600 18px B, sans-serif; color: #4a4f6a; letter-spacing: .02em; }
</style></head><body>
<div class="photo"><img src="data:image/png;base64,${PORTRAIT}" alt=""></div>
<img class="roundel" src="data:image/webp;base64,${ROUNDEL}" alt="">
<div class="wrap">
  <div class="brand">Antony Addy <span>Formations en anglais</span></div>
  <div class="kicker">${esc(c.kicker)}</div>
  <h1${c.title.length > 40 ? ' class="long"' : ''}>${esc(c.title)}</h1>
  <div class="sub">${esc(c.sub)}</div>
</div>
<div class="url">antonyaddy.com</div>
<div class="rail"></div>
${[0, 1, 2, 3].map((i) => `<span class="stop" style="left:${80 + i * 260}px"></span>`).join("")}
<span class="stop end" style="left:1093px"></span>
</body></html>`;

mkdirSync(resolve(OUT, "blog"), { recursive: true });
// CHROMIUM_PATH lets it run where Playwright's own browser isn't installed.
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const c of CARDS) {
  await page.setContent(html(c), { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: resolve(OUT, `${c.slug}.jpg`), type: "jpeg", quality: 86 });
  console.log(`og/${c.slug}.jpg`);
}
await browser.close();
