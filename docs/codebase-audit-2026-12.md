# Codebase audit — December 2026

Full technical audit of the repository (front end, `api/` edge functions,
build and CI config, dependencies, SEO output, accessibility), followed by
fixes. Nothing is deployed: the changes are on a branch for review.

The site had already been through several careful passes
(`launch-audit-2026-10.md`), so most of it was in good shape. What follows is
what was left.

Severity: **High** = harms many visitors or search visibility · **Medium** =
measurable cost or hardening gap · **Low** = hygiene.

## Baseline

Measured before any change, on the same machine.

| Check | Result |
|---|---|
| `tsc` (app, node) | clean |
| ESLint `--max-warnings 0` | clean |
| Unit tests (bun) | 24/24 |
| Build | OK, 41 pages prerendered |
| `npm run audit` | 0 errors, 0 warnings |
| `npm audit` | 6 vulnerabilities (1 high, 5 moderate) |
| Hydration, Paris time | all pages OK |
| Hydration, Los Angeles time | **17 pages fail** (`/blog` + all 16 articles) |

## Fixed

| # | Sev | Area | Finding | Fix |
|---|---|---|---|---|
| 1 | High | SEO / perf | **Blog hydration failed west of UTC.** `Blog.tsx` and `BlogArticle.tsx` formatted `YYYY-MM-DD` dates in the visitor's time zone. `new Date("2026-01-05")` is UTC midnight, so in the Americas it printed "4 janvier" against a prerendered "5 janvier". React threw errors #425/#418/#422, discarded the prerendered DOM and re-rendered the page client-side. Googlebot's renderer runs in US Pacific time. | One helper, `formatDateFR()` in `src/lib/utils.ts`, pinned to `timeZone: "UTC"` (as `groupSessions.ts` already did). New Playwright tests run the blog templates in `America/Los_Angeles`. Verified 0 hydration errors on all 41 routes in Los Angeles and Honolulu time. |
| 2 | Medium | Reliability | **Contact form `From` header** used the visitor's name unquoted: `Dupont, Jean via antonyaddy.com <contact@…>`. A comma, `<`, `>` or `;` in a name makes the header read as two addresses or a malformed one, so the enquiry can fail to send. | Display name is now an RFC 5322 quoted string (`displayName()` in `api/send-contact-email.ts`); `"` and `\` are dropped from it (the full name is still in the email body). |
| 3 | Medium | Perf | **Analytics work with no analytics.** `trackEvent` is a deliberate no-op, yet every page downloaded `web-vitals` and registered 5 PerformanceObservers (including the deprecated FID), and four pages ran scroll-depth listeners, all reporting to nothing. | `ANALYTICS_ENABLED` flag in `src/lib/analytics.ts` (false). `main.tsx` loads vitals only when it is true; `useScrollTracking` returns early. FID dropped (INP replaced it). The wiring stays for when a provider is connected. |
| 4 | Medium | Perf | **DOMPurify on blog articles, protecting nothing.** It ran only in the browser, so the prerendered HTML was never sanitised; article bodies are HTML written in this repo. Checked all 14 bodies in Chromium: DOMPurify changed none of them. Cost: ~12 KB gzipped per article view. | Removed (`dompurify` dependency removed). `BlogArticle` chunk 52.8 KB → 21.0 KB (19.1 → 7.0 KB gz). |
| 5 | Medium | Perf | **Scroll progress bars re-rendered React on every scrolled frame.** Both the global bar (every page) and the blog reading bar kept scroll position in React state. | Shared `useScrollProgress` hook writes the width to the element once per animation frame; no React state. Width (not a transform) on purpose: the Christmas theme draws the bar as a striped candy cane that scaleX would squash. Pixel-identical. |
| 6 | Low | Perf | The voice assistant is switched off (`VOICE_ASSISTANT_ENABLED = false`) but its scroll listener still ran on every page. | Listener attached only when the button can show. |
| 7 | Low | Build | `manualChunks` object form emitted an **empty** `react-vendor` chunk (1 byte) and put React inside `router`. | Function form: `react-vendor` (React, react-dom, scheduler) and `router` (react-router) are now what they say, so a router upgrade no longer invalidates the cached React chunk. |
| 8 | Low | Security | Proof-of-work signature compared with `!==` (not constant-time); the ElevenLabs webhook already used a constant-time compare. | `safeEqual()` in `api/_lib/form-guard.ts`. |
| 9 | Low | Security | `/whatsapp` looked up `MESSAGES[context]` with a visitor-supplied key, so `?c=constructor` resolved to `Object`. Harmless in practice, but sloppy. | Own-property lookup only. |
| 10 | Low | Dead code | `A11yProvider` + `useA11y` set a CSS variable and a class that no stylesheet reads (reduced motion is a media query in `index.css`; `<html lang>` comes from SEOHead). | Deleted. |
| 11 | Low | A11y | Footer column headings were `h3`, so on `/thank-you` the outline jumped h1 → h3, and elsewhere they nested under the page's last section. | `h2` (same classes; pixel-identical). |
| 12 | Low | Deps | `semver` ReDoS advisory (dev); `terser` listed as a runtime dependency. | `npm audit fix` (semver 7.8.6; vite-react-ssg 0.9.2 → 0.9.3 came with it); terser moved to devDependencies. |
| 13 | Low | Docs | README described the stack as shadcn/Radix + i18next; both were removed earlier. | Corrected. |

## Verification after the fixes

| Check | Result |
|---|---|
| `tsc` (app, node) and `api/` type-check | clean |
| ESLint `--max-warnings 0` | clean |
| Unit tests | 24/24 |
| Build | OK, 41 pages |
| `npm run audit` | 0 errors, 0 warnings |
| Playwright | 40 passed: all hydration tests (incl. 3 new west-of-UTC tests), all axe checks on this site's pages. 6 a11y tests could not run here: they load `/creation-site-web-*` and `/en/multilingual-websites`, which 301 to thevitrine.fr, a host this sandbox cannot reach. |
| Link crawler (`check-links.mjs`) | 47 pages, no broken internal links |
| Hydration, Los Angeles + Honolulu, all 41 routes | 0 errors (was 17 pages) |
| Prerendered HTML vs baseline | only the intended changes (footer h2, progress-bar classes, one extra `modulepreload` for the real `react-vendor` chunk) |
| Screenshots vs baseline | pixel-identical: 9 pages × desktop + phone, Christmas theme on |
| Behaviour | client-side navigation into an article renders its body; both progress bars and `aria-valuenow` track scroll; no console errors |

### Measured differences

| | Before | After |
|---|---|---|
| `BlogArticle` chunk | 52.8 KB (19.1 KB gz) | 21.0 KB (7.0 KB gz) |
| `web-vitals` on every page | 7.1 KB (2.7 KB gz) + 5 observers | not loaded |
| JS fetched, blog article (fresh browser) | 453.7 KB | 416.0 KB |
| JS fetched, other pages | — | −6.6 KB each |
| JS entry + preloads, article page (gz) | 128.5 KB | 116.9 KB |
| JS entry + preloads, home (gz) | 126.9 KB | 127.5 KB (+0.6 KB: React and the router are now two cacheable files; net −2 KB with vitals gone) |
| All client assets (gz) | 810.3 KB | 796.3 KB |
| React re-renders while scrolling | 1 per frame (2 on articles) | 0 |
| Pages that fail hydration west of UTC | 17 | 0 |
| `npm audit` | 6 (1 high) | 5 (1 high) |

Lighthouse was not run: its scores on this sandbox would not be comparable
with production. Run `LH_URL=… npm run lighthouse` on the Vercel preview.

## Second pass: the items left open

The first pass left eight items (A–H) for a decision. All were then worked
through in order of priority; this is the outcome.

| # | Sev | Finding | Outcome |
|---|---|---|---|
| A | High (advisory) | **react-router 6.x advisories** (open redirect via `\`/tab in `<Link>`/`redirect()`, ReDoS in `matchPath`, SSR error deserialisation). No 6.x fix exists. | **Blocked upstream, not changed.** `vite-react-ssg` 0.9.3 (the latest) requires `react-router-dom` ^6.14 and imports `react-router-dom/server.js`, which React Router 7 no longer exports, so the build cannot run on 7. None of the advisories is reachable here: every navigation target is hard-coded or comes from a fixed map, route patterns are fixed, and there is no React Router server. Revisit when `vite-react-ssg` supports 7. These are the 3 remaining `npm audit` entries (all one chain). |
| B | Medium | `@tailwindcss/typography` pulls a vulnerable `postcss-selector-parser`. | **Fixed** with an `overrides` entry in `package.json` (`^6.1.6`, same major). The built CSS is byte-identical. |
| C | Medium | Two animated WebPs: 769 KB (roundel) and 719 KB (About logo). | **About logo re-encoded: 719 → 494 KB (−31 %)** from the original lossless frames (`img2webp -lossy -q 50 -m 6 -min_size`, same 800×420 canvas, 73 frames, timing and single loop). Against the source frames it is *closer* than the old file (mean PSNR 40.4 → 42.5 dB, worst frame 30.4 → 35.9 dB; SSIM 0.968 → 0.979), and side by side it looks the same. `video/blender/make-logo-web.sh` now uses these settings. **Roundel left as is:** re-encoding saved 0 % at the same quality and only 5 % with visible loss. |
| D | Low | `tailwindcss-animate` used only through `duration-*`. | Left as is (saves almost nothing, risks transition changes). |
| E | Low | Remembrance band had fixed 2025 dates; Christmas theme ships until removed. | **Remembrance fixed:** the dates are now worked out every year (`src/lib/remembrance.ts`, second Sunday of November to Armistice Day, whichever comes first), with unit tests for 2025–2029 and a browser check at mocked dates in 2026 (8–11 Nov) and 2027 (11–14 Nov). **Christmas:** still live until 2 January, so it is not removed now; a reminder is scheduled for 2 January 2027 to remove it following the note in `ChristmasTheme.tsx`. |
| F | Low | The a11y spec tested three paths that redirect to thevitrine.fr. | **Fixed:** removed from `tests/a11y.spec.ts`. The Playwright suite now runs 40/40 here. |
| G | Low | `index.html` put ~1.5 KB of developer comments into every page. | **Fixed:** a small build plugin in `vite.config.ts` strips them from the template only (React's hydration markers are added later and kept). About 0.8 KB less gzip per page (e.g. home 16.3 → 15.6 KB, contact 10.2 → 9.4 KB). The source keeps its comments. |
| H | Info | `docs/bundle-optimization.md` described an older stack. | **Rewritten** to describe the current build, chunks, assets and checks. |

Verification after the second pass: type-check (app, root, node), ESLint
(0 warnings), unit tests 29/29, build (41 pages), `npm run audit` 0 errors /
0 warnings, Playwright 40/40, link check (47 pages, 0 broken), every route
hydrates with no error in America/Los_Angeles and Europe/Paris, the About
logo animation loads (800×420), and screenshots of 10 pages on desktop and
phone are pixel-identical to the baseline build.

## Checked and fine

- No secrets in the repo or the client bundle; `.env*` ignored; only `RESEND_API_KEY`, `FORM_SECRET`, `INSTAGRAM_ACCESS_TOKEN`, `CRON_SECRET`, `ELEVENLABS_WEBHOOK_SECRET`, `WHATSAPP_NUMBER` are read, all server-side.
- API: origin allowlist, proof of work, rate limits, honeypot, length caps, CR/LF stripping, typed validation of test results, signed webhook, no visitor text in mail sent to visitor-typed addresses, generic errors.
- XSS: the only `dangerouslySetInnerHTML` uses are JSON-LD (with `<` escaped) and repo-authored article bodies; every `target="_blank"` has `rel="noopener"`.
- Security headers (HSTS, CSP, nosniff, frame, referrer, permissions) in `vercel.json`.
- SEO: one title, description, canonical and H1 per page; valid JSON-LD everywhere; robots, sitemap and redirects consistent (the repo's own indexability and link audits pass).
- Images: every `<img>` has `alt`, `width` and `height`; the LCP image is eager with `fetchpriority="high"`.
- Service worker, stale-deploy recovery, fonts (self-hosted, preloaded, `font-display: swap`).
