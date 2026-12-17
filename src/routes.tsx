import React from "react";
import { Navigate } from "react-router-dom";
import type { RouteRecord } from "vite-react-ssg";

import { AppShell, LayoutShell } from "./AppShell";
import NotFound from "./pages/NotFound";
import RouteError from "./components/RouteError";

// Blog data for /blog and /blog/:id, imported once and cached. getStaticPaths runs before
// any page renders and starts the import; the loader then reuses the promise,
// so no import() runs while an article renders. Modules imported during a
// render are modulepreloaded by vite-react-ssg, and these hold the full text of
// every post. Loaders run only at build time (one JSON file per article).
let blogArticleData: Promise<typeof import("./data/blogArticle")> | undefined;
const blogArticleModule = () => (blogArticleData ??= import("./data/blogArticle"));

/** Helper: lazy-load a page module whose default export is the component. */
const page = (loader: () => Promise<{ default: React.ComponentType }>) =>
  () => loader().then((m) => ({ Component: m.default }));

export const routes: RouteRecord[] = [
  {
    element: <AppShell />,
    // A tab left open across a deploy reloads instead of erroring.
    errorElement: <RouteError />,
    children: [
      // All marketing routes wrapped in <Layout>
      {
        element: <LayoutShell />,
        children: [
          // Core marketing pages
          { path: "/", lazy: page(() => import("./pages/Home")), entry: "src/pages/Home.tsx" },
          { path: "/qui-je-suis", lazy: page(() => import("./pages/About")), entry: "src/pages/About.tsx" },
          { path: "/offres-de-formation", lazy: page(() => import("./pages/Training")), entry: "src/pages/Training.tsx" },
          { path: "/temoignages", lazy: page(() => import("./pages/Testimonials")), entry: "src/pages/Testimonials.tsx" },
          { path: "/contact", lazy: page(() => import("./pages/Contact")), entry: "src/pages/Contact.tsx" },
          { path: "/thank-you", lazy: page(() => import("./pages/ThankYou")), entry: "src/pages/ThankYou.tsx" },
          {
            path: "/blog",
            lazy: page(() => import("./pages/Blog")),
            entry: "src/pages/Blog.tsx",
            // Build-time only: listing fields, not every article's text.
            loader: async () => (await blogArticleModule()).loadBlogIndex(),
          },
          {
            path: "/blog/:id",
            lazy: page(() => import("./pages/BlogArticle")),
            entry: "src/pages/BlogArticle.tsx",
            // Build-time only: each article's data is written to its own JSON.
            loader: async ({ params }) => (await blogArticleModule()).loadBlogArticle(params.id),
            // Prerender one static HTML file per article. BlogArticle renders
            // both sets, so both must be listed here or the omitted ones 404 on
            // direct access while in-app navigation still works.
            //
            // Imported lazily: getStaticPaths only runs at build time, and a
            // static import here put the full text of every article into the
            // bundle that every page downloads. See blogArticleModule above.
            getStaticPaths: async () => {
              const { listBlogArticleIds } = await blogArticleModule();
              return (await listBlogArticleIds()).map((id) => `/blog/${id}`);
            },
          },
          { path: "/mentions-legales", lazy: page(() => import("./pages/LegalNotices")), entry: "src/pages/LegalNotices.tsx" },
          { path: "/politique-confidentialite", lazy: page(() => import("./pages/PrivacyPolicy")), entry: "src/pages/PrivacyPolicy.tsx" },
          { path: "/politique-de-confidentialite", element: <Navigate to="/politique-confidentialite" replace /> },
          { path: "/cgv", lazy: page(() => import("./pages/CGV")), entry: "src/pages/CGV.tsx" },

          // Free resources
          { path: "/test-de-positionnement", lazy: page(() => import("./pages/TestPositionnement")), entry: "src/pages/TestPositionnement.tsx" },
          { path: "/ressources-en-ligne", lazy: page(() => import("./pages/RessourcesEnLigne")), entry: "src/pages/RessourcesEnLigne.tsx" },

          // Per-audience landing pages
          { path: "/anglais-entreprise", lazy: page(() => import("./pages/AnglaisEntreprise")), entry: "src/pages/AnglaisEntreprise.tsx" },
          { path: "/anglais-cadres", lazy: page(() => import("./pages/AnglaisCadres")), entry: "src/pages/AnglaisCadres.tsx" },
          { path: "/anglais-particuliers", lazy: page(() => import("./pages/AnglaisParticuliers")), entry: "src/pages/AnglaisParticuliers.tsx" },
          { path: "/anglais-etudiants", lazy: page(() => import("./pages/AnglaisEtudiants")), entry: "src/pages/AnglaisEtudiants.tsx" },
          { path: "/anglais-nautisme-yachting", lazy: page(() => import("./pages/AnglaisNautisme")), entry: "src/pages/AnglaisNautisme.tsx" },
          { path: "/anglais-hotellerie-tourisme", lazy: page(() => import("./pages/AnglaisHotellerie")), entry: "src/pages/AnglaisHotellerie.tsx" },

          // Per-city landing pages
          { path: "/cours-anglais-frejus-saint-raphael", lazy: page(() => import("./pages/CoursAnglaisFrejusSaintRaphael")), entry: "src/pages/CoursAnglaisFrejusSaintRaphael.tsx" },
          { path: "/video/formations-anglais-2027", lazy: page(() => import("./pages/FilmFormations2027")), entry: "src/pages/FilmFormations2027.tsx" },
          { path: "/cours-anglais-petit-groupe", lazy: page(() => import("./pages/CoursAnglaisPetitGroupe")), entry: "src/pages/CoursAnglaisPetitGroupe.tsx" },
          { path: "/cours-anglais-a-distance", lazy: page(() => import("./pages/CoursAnglaisDistance")), entry: "src/pages/CoursAnglaisDistance.tsx" },
          { path: "/cours-anglais-nice", lazy: page(() => import("./pages/CoursAnglaisNice")), entry: "src/pages/CoursAnglaisNice.tsx" },
          { path: "/cours-anglais-cannes", lazy: page(() => import("./pages/CoursAnglaisCannes")), entry: "src/pages/CoursAnglaisCannes.tsx" },
          { path: "/cours-anglais-antibes", lazy: page(() => import("./pages/CoursAnglaisAntibes")), entry: "src/pages/CoursAnglaisAntibes.tsx" },
          { path: "/cours-anglais-sophia-antipolis", lazy: page(() => import("./pages/CoursAnglaisSophiaAntipolis")), entry: "src/pages/CoursAnglaisSophiaAntipolis.tsx" },

          // CLOE & all external redirects are handled by vercel.json (301 at edge)



          // Catch-all
          { path: "*", element: <NotFound /> },
        ],
      },
    ],
  },
];

export default routes;
