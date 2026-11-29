import React from "react";
import { Navigate } from "react-router-dom";
import type { RouteRecord } from "vite-react-ssg";

import { AppShell, LayoutShell } from "./AppShell";
import NotFound from "./pages/NotFound";
import { grammarBlogPosts } from "./data/grammarBlogPosts";
import { legacyBlogPosts } from "./data/legacyBlogPosts";

/** Helper: lazy-load a page module whose default export is the component. */
const page = (loader: () => Promise<{ default: React.ComponentType }>) =>
  () => loader().then((m) => ({ Component: m.default }));

export const routes: RouteRecord[] = [
  {
    element: <AppShell />,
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
          { path: "/blog", lazy: page(() => import("./pages/Blog")), entry: "src/pages/Blog.tsx" },
          {
            path: "/blog/:id",
            lazy: page(() => import("./pages/BlogArticle")),
            entry: "src/pages/BlogArticle.tsx",
            // Prerender one static HTML file per article. BlogArticle renders
            // both sets, so both must be listed here or the omitted ones 404 on
            // direct access while in-app navigation still works.
            getStaticPaths: () => [
              ...grammarBlogPosts.map((p) => `/blog/${p.id}`),
              ...Object.keys(legacyBlogPosts).map((id) => `/blog/${id}`),
            ],
          },
          { path: "/mentions-legales", lazy: page(() => import("./pages/LegalNotices")), entry: "src/pages/LegalNotices.tsx" },
          { path: "/politique-confidentialite", lazy: page(() => import("./pages/PrivacyPolicy")), entry: "src/pages/PrivacyPolicy.tsx" },
          { path: "/politique-de-confidentialite", element: <Navigate to="/politique-confidentialite" replace /> },
          { path: "/cgv", lazy: page(() => import("./pages/CGV")), entry: "src/pages/CGV.tsx" },

          // Free resources
          { path: "/test-de-positionnement", lazy: page(() => import("./pages/TestPositionnement")), entry: "src/pages/TestPositionnement.tsx" },
          { path: "/ressources-en-ligne", lazy: page(() => import("./pages/RessourcesEnLigne")), entry: "src/pages/RessourcesEnLigne.tsx" },

          // Per-audience landing pages
          { path: "/creation-site-web-multilingue", lazy: page(() => import("./pages/CreationSiteWeb")), entry: "src/pages/CreationSiteWeb.tsx" },
          { path: "/creation-site-web-frejus", lazy: page(() => import("./pages/CreationSiteWebFrejus")), entry: "src/pages/CreationSiteWebFrejus.tsx" },
          { path: "/creation-site-web-nice-cannes", lazy: page(() => import("./pages/CreationSiteWebNiceCannes")), entry: "src/pages/CreationSiteWebNiceCannes.tsx" },
          { path: "/en/multilingual-websites", lazy: page(() => import("./pages/MultilingualWebsites")), entry: "src/pages/MultilingualWebsites.tsx" },
          { path: "/anglais-entreprise", lazy: page(() => import("./pages/AnglaisEntreprise")), entry: "src/pages/AnglaisEntreprise.tsx" },
          { path: "/anglais-cadres", lazy: page(() => import("./pages/AnglaisCadres")), entry: "src/pages/AnglaisCadres.tsx" },
          { path: "/anglais-particuliers", lazy: page(() => import("./pages/AnglaisParticuliers")), entry: "src/pages/AnglaisParticuliers.tsx" },
          { path: "/anglais-etudiants", lazy: page(() => import("./pages/AnglaisEtudiants")), entry: "src/pages/AnglaisEtudiants.tsx" },

          // Per-city landing pages
          { path: "/cours-anglais-frejus", lazy: page(() => import("./pages/CoursAnglaisFrejus")), entry: "src/pages/CoursAnglaisFrejus.tsx" },
          { path: "/cours-anglais-a-distance", lazy: page(() => import("./pages/CoursAnglaisDistance")), entry: "src/pages/CoursAnglaisDistance.tsx" },
          { path: "/cours-anglais-saint-raphael", lazy: page(() => import("./pages/CoursAnglaisSaintRaphael")), entry: "src/pages/CoursAnglaisSaintRaphael.tsx" },
          { path: "/cours-anglais-nice", lazy: page(() => import("./pages/CoursAnglaisNice")), entry: "src/pages/CoursAnglaisNice.tsx" },
          { path: "/cours-anglais-cannes", lazy: page(() => import("./pages/CoursAnglaisCannes")), entry: "src/pages/CoursAnglaisCannes.tsx" },
          { path: "/cours-anglais-antibes", lazy: page(() => import("./pages/CoursAnglaisAntibes")), entry: "src/pages/CoursAnglaisAntibes.tsx" },
          { path: "/cours-anglais-sophia-antipolis", lazy: page(() => import("./pages/CoursAnglaisSophiaAntipolis")), entry: "src/pages/CoursAnglaisSophiaAntipolis.tsx" },

          // Internal: legacy sitemap bookmark → home
          { path: "/sitemap-page", element: <Navigate to="/" replace /> },

          // CLOE & all external redirects are handled by vercel.json (301 at edge)



          // Catch-all
          { path: "*", element: <NotFound /> },
        ],
      },
    ],
  },
];

export default routes;
