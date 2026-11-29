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
  { slug: "antonyaddy-anglais", kicker: "Côte d'Azur & à distance", title: "Formations d'anglais professionnel", sub: "Sur mesure, avec un formateur britannique certifié FPA" },
  { slug: "test-de-positionnement", kicker: "Gratuit · sans inscription", title: "Test de positionnement en anglais", sub: "Du A1 au C1 · 60 questions · résultat immédiat" },
  { slug: "cours-anglais-a-distance", kicker: "En visio · partout", title: "Cours d'anglais à distance", sub: "En direct avec votre formateur, pas une application" },
  { slug: "anglais-entreprise", kicker: "Entreprises", title: "Formation d'anglais en entreprise", sub: "Pour vos équipes, sur site ou à distance" },
  { slug: "anglais-cadres", kicker: "Cadres & dirigeants", title: "Coaching d'anglais individuel", sub: "Confidentiel, à votre rythme et selon vos enjeux" },
  { slug: "anglais-particuliers", kicker: "Particuliers", title: "Cours d'anglais pour adultes", sub: "À votre rythme, selon vos objectifs" },
  { slug: "anglais-etudiants", kicker: "Étudiants", title: "Cours d'anglais pour étudiants", sub: "Examens, TOEIC, Cambridge et entretiens" },
  ...["Fréjus", "Saint-Raphaël", "Nice", "Cannes", "Antibes", "Sophia Antipolis"].map((city) => ({
    slug: `cours-anglais-${city.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s+/g, "-")}`,
    kicker: "Présentiel ou à distance",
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

const html = (c) => `<!doctype html><html lang="fr"><head><meta charset="utf-8"><style>
@font-face { font-family: H; src: url(data:font/woff2;base64,${FONT_HEAD}) format('woff2'); font-weight: 600 800; }
@font-face { font-family: B; src: url(data:font/woff2;base64,${FONT_BODY}) format('woff2'); font-weight: 400 700; }
* { margin: 0; box-sizing: border-box; }
body { width: 1200px; height: 630px; overflow: hidden; background: #070b22; color: #F2EDE1; font-family: B, sans-serif; position: relative; }
.glow { position: absolute; inset: 0; background: radial-gradient(60% 80% at 95% 0%, rgba(232,71,59,.22), transparent 60%), radial-gradient(50% 60% at 0% 100%, rgba(246,164,99,.12), transparent 60%); }
.line { position: absolute; left: 96px; top: 0; bottom: 0; width: 3px; background: #E8473B; opacity: .7; }
.node { position: absolute; left: 88px; top: 212px; width: 19px; height: 19px; border-radius: 50%; background: #070b22; border: 3px solid #E8473B; box-shadow: 0 0 18px rgba(232,71,59,.7); }
.wrap { position: absolute; left: 150px; right: 430px; top: 70px; bottom: 60px; display: flex; flex-direction: column; }
.brand { display: flex; align-items: center; gap: 18px; }
.brand img { width: 74px; height: auto; }
.brand strong { font: 700 26px H, sans-serif; letter-spacing: -.01em; }
.brand span { display: block; font: 600 15px B, sans-serif; color: #F6A463; letter-spacing: .14em; text-transform: uppercase; margin-top: 2px; }
.kicker { margin-top: 56px; font: 700 20px B, sans-serif; color: #E8473B; letter-spacing: .16em; text-transform: uppercase; }
h1 { margin-top: 14px; font: 800 60px/1.05 H, sans-serif; letter-spacing: -.025em; }
h1.long { font-size: 48px; }
.sub { margin-top: 22px; font: 400 26px/1.35 B, sans-serif; color: #CBCFE4; }
.portrait { position: absolute; right: 80px; top: 155px; width: 320px; height: 320px; border-radius: 50%; object-fit: cover; border: 4px solid rgba(242,237,225,.9); box-shadow: 0 0 0 10px rgba(232,71,59,.25), 0 24px 60px rgba(0,0,0,.5); }
.foot { margin-top: auto; font: 600 20px B, sans-serif; color: #8b93b6; letter-spacing: .04em; }
</style></head><body>
<div class="glow"></div><div class="line"></div><div class="node"></div>
<img class="portrait" src="data:image/png;base64,${PORTRAIT}" alt="">
<div class="wrap">
  <div class="brand"><img src="data:image/webp;base64,${ROUNDEL}" alt=""><div><strong>Antony Addy Formations</strong><span>Formation en anglais</span></div></div>
  <div class="kicker">${esc(c.kicker)}</div>
  <h1${c.title.length > 40 ? ' class="long"' : ''}>${esc(c.title)}</h1>
  <div class="sub">${esc(c.sub)}</div>
  <div class="foot">antonyaddy.com</div>
</div></body></html>`;

mkdirSync(resolve(OUT, "blog"), { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const c of CARDS) {
  await page.setContent(html(c), { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: resolve(OUT, `${c.slug}.jpg`), type: "jpeg", quality: 86 });
  console.log(`og/${c.slug}.jpg`);
}
await browser.close();
