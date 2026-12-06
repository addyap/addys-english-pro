// Reads the site's own data and writes src/data.json for the compositions,
// so the films always say what the site says.
//
//   node scripts/export-data.mjs      (run by the render scripts)
//
// Needs Node 22.18+ (imports the site's TypeScript data modules directly,
// like scripts/generate-og-cards.mjs at the repo root).

import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const SITE = resolve(HERE, "../..");
const load = (p) => import(pathToFileURL(resolve(SITE, p)).href);

const { TRAINING_STEPS } = await load("src/data/trainingSteps.ts");
const { grammarBlogPosts = [] } = await load("src/data/grammarBlogPosts.ts");
const { legacyBlogPosts = {} } = await load("src/data/legacyBlogPosts.ts");

const articles = [
  ...grammarBlogPosts.map((p) => ({ id: p.id, title: p.title, category: p.category })),
  ...Object.entries(legacyBlogPosts).map(([id, p]) => ({ id, title: p.title, category: p.category })),
];

// City pages pass their copy as JSX props; read `city` and `h1` from source.
const pagesDir = resolve(SITE, "src/pages");
const cities = readdirSync(pagesDir)
  .filter((f) => /^CoursAnglais(?!Distance).+\.tsx$/.test(f))
  .map((f) => {
    const src = readFileSync(resolve(pagesDir, f), "utf8");
    const city = src.match(/\bcity="([^"]+)"/)?.[1];
    const h1 = src.match(/\bh1="([^"]+)"/)?.[1];
    const canonical = src.match(/canonical:\s*"https:\/\/www\.antonyaddy\.com(\/[^"]+)"/)?.[1];
    if (!city || !h1 || !canonical) throw new Error(`Could not read city data from ${f}`);
    return { id: canonical.slice(1), city, title: h1, path: canonical };
  })
  .sort((a, b) => a.city.localeCompare(b.city, "fr"));

const data = { steps: TRAINING_STEPS, articles, cities };
writeFileSync(resolve(HERE, "../src/data.json"), JSON.stringify(data, null, 2) + "\n");
console.log(`data.json: ${data.steps.length} steps, ${articles.length} articles, ${cities.length} cities`);
