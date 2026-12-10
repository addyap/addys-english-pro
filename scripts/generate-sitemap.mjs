// Auto-generates public/sitemap.xml and public/robots.txt at build time.
// Run via the `prebuild` npm hook so dist/ always ships fresh files
// (Vite copies public/* into dist/* during the build).
//
// Blog routes are derived from the same two data modules vite-react-ssg's
// getStaticPaths reads, so the sitemap cannot drift out of sync with the
// prerendered routes. Both must be listed: legacyBlogPosts used to be
// unreachable from routes.tsx, and its three articles were neither prerendered
// nor listed here.

import { writeFileSync, mkdirSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const BASE = "https://www.antonyaddy.com";

// Import the TS data module directly. Written for Bun; under Node this relies
// on native type stripping, so it requires Node >= 22.18. Older Node throws
// ERR_UNKNOWN_FILE_EXTENSION here and the build dies before Vite runs.
const blogModule = await import(
  pathToFileURL(resolve(__dirname, "../src/data/grammarBlogPosts.ts")).href
);
const grammarBlogPosts = blogModule.grammarBlogPosts ?? [];

const legacyModule = await import(
  pathToFileURL(resolve(__dirname, "../src/data/legacyBlogPosts.ts")).href
);
// Keyed by id, unlike grammarBlogPosts. Normalise to the same shape.
const legacyPosts = Object.entries(legacyModule.legacyBlogPosts ?? {}).map(
  ([id, post]) => ({ id, ...post }),
);

// Static marketing/legal routes (lifted verbatim from src/routes.tsx).
// External-redirect / 404 routes are intentionally excluded.
const staticRoutes = [
  { path: "/", priority: "1.0", changefreq: "weekly" },
  { path: "/qui-je-suis", priority: "0.9", changefreq: "monthly" },
  { path: "/offres-de-formation", priority: "0.9", changefreq: "weekly" },
  { path: "/temoignages", priority: "0.8", changefreq: "monthly" },
  { path: "/contact", priority: "0.9", changefreq: "monthly" },
  { path: "/blog", priority: "0.8", changefreq: "weekly" },

  // Audience landing pages
  { path: "/anglais-entreprise", priority: "0.9", changefreq: "monthly" },
  { path: "/anglais-cadres", priority: "0.9", changefreq: "monthly" },
  { path: "/anglais-particuliers", priority: "0.9", changefreq: "monthly" },
  { path: "/anglais-etudiants", priority: "0.9", changefreq: "monthly" },
  { path: "/cours-anglais-a-distance", priority: "0.9", changefreq: "monthly" },
  { path: "/cours-anglais-petit-groupe", priority: "0.9", changefreq: "monthly" },
  // The launch film's watch page (Google indexes a video only on its own page)
  { path: "/video/formations-anglais-2027", priority: "0.7", changefreq: "yearly" },

  // City landing pages
  { path: "/cours-anglais-frejus-saint-raphael", priority: "0.8", changefreq: "monthly" },
  { path: "/cours-anglais-nice", priority: "0.8", changefreq: "monthly" },
  { path: "/cours-anglais-cannes", priority: "0.8", changefreq: "monthly" },
  { path: "/cours-anglais-antibes", priority: "0.8", changefreq: "monthly" },
  { path: "/cours-anglais-sophia-antipolis", priority: "0.8", changefreq: "monthly" },

  // Free resources
  { path: "/test-de-positionnement", priority: "0.8", changefreq: "monthly" },
  { path: "/ressources-en-ligne", priority: "0.7", changefreq: "monthly" },

  // Legal
  { path: "/mentions-legales", priority: "0.3", changefreq: "yearly" },
  { path: "/politique-confidentialite", priority: "0.3", changefreq: "yearly" },
  { path: "/cgv", priority: "0.3", changefreq: "yearly" },
];


const blogRoutes = [...grammarBlogPosts, ...legacyPosts].map((p) => ({
  path: `/blog/${p.id}`,
  priority: "0.7",
  changefreq: "monthly",
  lastmod: p.date && /^\d{4}-\d{2}-\d{2}/.test(p.date) ? p.date : undefined,
}));

const all = [...staticRoutes, ...blogRoutes];

const escape = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const urls = all
  .map((r) => {
    const lines = [
      "  <url>",
      `    <loc>${escape(BASE + r.path)}</loc>`,
    ];
    if (r.lastmod) lines.push(`    <lastmod>${r.lastmod}</lastmod>`);
    if (r.changefreq) lines.push(`    <changefreq>${r.changefreq}</changefreq>`);
    if (r.priority) lines.push(`    <priority>${r.priority}</priority>`);
    lines.push("  </url>");
    return lines.join("\n");
  })
  .join("\n");

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;

// Apps that vercel.json forwards from www (/books, …) publish their own
// sitemaps; list them so crawlers find those pages too. (sites-web is no longer
// forwarded — the website studio moved to thevitrine.fr, and the AI training
// to ia.antonyaddy.com; each has its own sitemap on its own domain.)
const forwardedApps = ["books", "toeic", "grammatica", "listening"];

const robots = `# Robots.txt for antonyaddy.com
User-agent: *
Allow: /

# Private / non-indexable
Disallow: /thank-you
Disallow: /auth
Disallow: /admin
# WhatsApp hand-off: only for people who click, never for crawlers.
Disallow: /whatsapp
Disallow: /api/

Sitemap: ${BASE}/sitemap.xml
${forwardedApps.map((app) => `Sitemap: ${BASE}/${app}/sitemap.xml`).join("\n")}
`;

mkdirSync(resolve(__dirname, "../public"), { recursive: true });
writeFileSync(resolve(__dirname, "../public/sitemap.xml"), xml);
writeFileSync(resolve(__dirname, "../public/robots.txt"), robots);

// id → short title for the blog breadcrumbs (src/components/Breadcrumbs.tsx),
// so the slug fallback ("Anglais En Reunion") never shows. Kept tiny
// on purpose: importing the post modules there would ship every article's
// full text on every page. Committed, and refreshed on every build.
const blogTitles = Object.fromEntries(
  [...grammarBlogPosts, ...legacyPosts].map((p) => [p.id, p.seoTitle ?? p.title]),
);
writeFileSync(
  resolve(__dirname, "../src/data/blogTitles.json"),
  JSON.stringify(blogTitles, null, 2) + "\n",
);

console.log(
  `✅ sitemap.xml (${all.length} urls: ${staticRoutes.length} static + ${blogRoutes.length} blog) + robots.txt written to public/`,
);
