# Bundle and page weight

How the site keeps what a visitor downloads small, and how to check it.
Last checked December 2026, on the build in `claude/great-lovelace-lv0orh`.

## How a page is built

- **Static HTML for every route.** `vite-react-ssg build` prerenders each
  route in `src/routes.tsx` to its own HTML file, then React hydrates it.
  Route data (blog articles, etc.) comes from route loaders and is written
  out as static JSON, so an article's text is not in any JS chunk.
- **One chunk per page.** Every route uses `lazy: page(() => import(...))`,
  so a visitor only downloads the page they open (plus `react-vendor`,
  `router` and `app`, shared by all pages).
- **Stable vendor chunks.** `vite.config.ts` puts React, ReactDOM and
  scheduler in `react-vendor`, and React Router in `router` (client build
  only). They change rarely, so they stay cached across deploys.
- **Only what runs is shipped.** Analytics and Web Vitals are behind
  `ANALYTICS_ENABLED` in `src/lib/analytics.ts`; while it is `false` the
  vitals module is not built at all. The voice assistant does no work when
  `VOICE_ASSISTANT_ENABLED` is off.
- **Template comments are stripped.** The developer notes in `index.html`
  are removed from the built pages by the `stripTemplateComments` plugin
  in `vite.config.ts`. React's `<!-- -->` hydration markers are untouched.

## Largest client chunks (raw / gzip)

| Chunk | Raw | Gzip | Loaded on |
|---|---|---|---|
| react-vendor | 140 KB | 45 KB | every page |
| app (shell, layout) | 122 KB | 41 KB | every page |
| app CSS (Tailwind) | 102 KB | 21 KB | every page |
| TestPositionnement | 88 KB | 30 KB | `/test-de-positionnement` |
| router | 62 KB | 20 KB | every page |
| legacyBlogPosts | 57 KB | 18 KB | article data (`src/data/blogArticle.ts`), only if a loader runs in the browser |
| Home | 29 KB | 9 KB | `/` |
| BlogArticle | 21 KB | 7 KB | blog articles |

Figures from `npm run build` output; they move a little with every change.

## Assets

- **Fonts:** two self-hosted variable WOFF2 files (Inter, Bricolage
  Grotesque), latin subset, preloaded, `font-display: swap`. No Google
  Fonts request.
- **Critical CSS:** the `@font-face` rules and base body/heading styles are
  inline in `index.html`.
- **Images:** WebP, with width/height set and `loading="lazy"` below the
  fold. The two animated logos on the About page are animated WebP; the
  3D wordmark is encoded by `video/blender/make-logo-web.sh`
  (`img2webp -lossy -q 50 -m 6 -min_size`), re-run it if the source frames
  change.
- **Compression and caching:** Vercel serves Brotli/gzip. Cache headers for
  hashed assets, fonts and images are in `vercel.json`.

## Checking for regressions

- `npm run build` prints every chunk with its gzip size.
- `npm run audit` checks the built site (asset references, indexability,
  internal links, content).
- `npm run lighthouse` runs Lighthouse on one page per template against a
  served build (`node scripts/serve-dist.mjs` first) and fails if a score
  drops under its threshold.
- To see what is inside a chunk, run a one-off build with
  `rollup-plugin-visualizer` added locally; it is not a project dependency.

When adding a dependency, check its effect on `app` or `react-vendor`: those
two are paid on every page. Anything only one page needs belongs in that
page's chunk (import it from the page, not from a shared component).
