# antonyaddy.com

Marketing site for Antony Addy, a native British English trainer based in Fréjus, teaching in the Var and Alpes-Maritimes and remotely.

Static site: every route is prerendered at build time and served as HTML, so search engines and social crawlers see full content without running JavaScript.

## Stack

- **Vite** + **React 18** + **TypeScript**
- **vite-react-ssg** — static generation, one HTML file per route
- **Tailwind CSS**, with the site's own component classes and primitives (see Design system below)
- **react-helmet-async** — per-page title, meta description, canonical, Open Graph
- **`src/i18n`** — a small typed lookup of the French UI strings in `fr.json` (the site is French-only)
- **Vercel edge functions** — contact form (`api/send-contact-email.ts`, emails via Resend), the placement test results (`api/send-test-result.ts`), the WhatsApp link (`api/whatsapp.ts`) and the Fluentory Instagram feed (`api/instagram.ts`, token renewed weekly by `api/instagram-refresh.ts`). No database.
- Deployed on **Vercel**

## Design system

One palette, one type pairing, one set of components. Keep it that way: the site drifted into seven looks once pages started restyling each other through global CSS.

- **Tokens and component classes** live in `src/index.css`: `ink` (navy), `paper`, `sand`, and one `red` from the Formations roundel, used for the primary action and the "line" accent only. Classes: `.btn` (+ `-primary`, `-dark`, `-outline`, `-light`, `-outline-light`), `.card`, `.chip`, `.eyebrow`, `.faq`, `.line-steps`, `.prose-site`, `.tone-*`.
- **Layout primitives** live in `src/components/site/`: `PageHero` + `TrainerCard` (every page opening), `Section` / `SectionHeader`, `CheckList`, `FaqList`, `FactGrid`, `QuoteCard` / `QuoteRow`, `CtaBand` (the closing band on every commercial page) and `LegalShell`.
- **Fonts**: Bricolage Grotesque for headings, Inter for text, both self-hosted.
- **The motif**: the red line and its station dots, from the "Mind the gap" hero. It is reused for eyebrows, ordered steps and the CECRL scale.

Don't add page-specific global stylesheets or restyle Tailwind markup from outside. If a page needs a new pattern, add a named class or primitive here.

## Films and animations

`video/` holds the Remotion project (the five-step training film, one social clip per blog post and city page) and the Blender scene for the 3D roundel. It has its own `package.json` and is not part of the site build: it renders into `public/video/`, which the site serves. See `video/README.md`. The film's steps come from `src/data/trainingSteps.ts`, the same file the home page uses.

## Requirements

**Node.js 22.18 or newer.** The `prebuild` step imports a TypeScript data module directly, which relies on Node's native type stripping. Node 20 fails with `ERR_UNKNOWN_FILE_EXTENSION` before the build starts.

## Getting started

```sh
npm install
cp .env.example .env   # optional locally — see below
npm run dev            # http://localhost:8080
```

The site runs locally with no env vars. In Vercel, set `RESEND_API_KEY` (server-only) or the contact form cannot send. For the Instagram feed, set `INSTAGRAM_ACCESS_TOKEN` and `CRON_SECRET` (see `.env.example`); without them the Instagram sections show a follow card. The `api/` functions only run on Vercel (or `vercel dev`), not under `npm run dev`.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Dev server on port 8080 |
| `npm run build` | Regenerates the sitemap, then prerenders every route to `dist/` |
| `npm run preview` | Serves the built site on port 4173 |
| `npm run lint` | ESLint |

## Checks

The unified site audit runs on every push and pull request. It aggregates four sub-audits (internal-links, wiring, assets, indexability), writes a single `audit-report.json`, and fails the build only on `error`-severity findings — `warn`s stay visible without blocking merges.

```sh
npm run build
npm run audit                    # all four sub-audits
npm run audit -- wiring          # or run one sub-audit
FAIL_ON=warn npm run audit       # promote warnings to failures for a strict pass
```

Sub-audits live under `scripts/audit/`. Adding a new one takes an import + one row in the registry in `scripts/audit/index.mjs`.

Every push uploads `audit-report.json` as a GitHub Actions artifact; every PR downloads main's most-recent baseline, runs `scripts/audit/diff.mjs`, and posts a sticky comment showing new / resolved findings vs main.

`scripts/check-links.mjs` crawls the built site with Playwright and needs a running preview server; it's a separate integration test, not part of `npm run audit`:

```sh
npm run preview &
PW_BASE_URL=http://localhost:4173 node scripts/check-links.mjs
```

Lighthouse runs against a matrix of 5 representative pages (home, blog index, a blog post, an audience landing, a city landing) — a single-URL run masked regressions in individual templates. Needs the same running preview:

```sh
node scripts/serve-dist.mjs &
LH_URL=http://localhost:4173 npm run lighthouse
LH_STRICT=0 npm run lighthouse    # report scores without failing on threshold miss
```

Lighthouse is advisory: it isn't part of CI. `serve-dist.mjs` compresses responses the way Vercel does; without that, Lighthouse measures files at 3–5× their real transfer size and reports performance far below production. Scores still vary with the machine, so compare against a baseline run on the same machine.

The web fonts in `public/fonts/` are trimmed to the weights the site uses (Inter 400–700, Bricolage Grotesque 600–800). If a design needs another weight, re-export the font from the original variable file rather than stretching these.

Share images (`public/og/`) are rendered by `scripts/generate-og-cards.mjs` in the site's design system. Rerun it after adding a page or a blog post, and commit the JPEGs. Where Playwright's own Chromium isn't installed, point it at another one with `CHROMIUM_PATH=/path/to/chromium`.

## Routing and redirects

Routes are declared in `src/routes.tsx` using React Router's data-router object form. Blog article paths come from `src/data/grammarBlogPosts.ts`, which also drives the generated sitemap, so the two cannot drift apart.

`vercel.json` holds ~46 redirects. Many of them 301 paths such as `/exercices`, `/reading` and `/ressources-gratuites` to [anglaisadistance.fr](https://anglaisadistance.fr), where that content now lives. **A path that has no entry in `src/routes.tsx` is not necessarily a dead link** — check `vercel.json` before "fixing" one.

## A note on `public/lovable-uploads/`

The site was originally scaffolded with Lovable. That integration has been removed, but the images still live under `public/lovable-uploads/`. They are ordinary self-hosted assets — the logo, hero image and Open Graph image among them — and the directory name is now just a historical accident. Renaming it would break the `og:image` URLs already cached by Google and the social networks, so it stays.
