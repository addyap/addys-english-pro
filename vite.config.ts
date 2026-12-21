// ============================================================================
// SSG-time browser-API shims (MUST run before any module loading)
//
// vite-react-ssg evaluates user route chunks in this same Node process via
// dynamic import. Some modules (e.g. the since-deleted Supabase client)
// touch `localStorage`/`sessionStorage` at module load. Defining no-op
// shims on `globalThis` here — at config evaluation time — guarantees they
// exist by the time any chunk is imported.
// ============================================================================
{
  const noopStorage = {
    length: 0,
    clear() {},
    getItem(_k: string) { return null; },
    key(_i: number) { return null; },
    removeItem(_k: string) {},
    setItem(_k: string, _v: string) {},
  };
  const g = globalThis as unknown as { localStorage?: typeof noopStorage; sessionStorage?: typeof noopStorage };
  if (typeof g.localStorage === "undefined") g.localStorage = noopStorage;
  if (typeof g.sessionStorage === "undefined") g.sessionStorage = noopStorage;
}

import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

// One timestamp per build process. vite-react-ssg runs the client and SSR
// builds back to back and may evaluate this config twice; pinning the value in
// process.env gives both bundles the same instant.
process.env.AA_BUILD_TIME ??= String(Date.now());

// index.html carries notes for developers (why the SEO tags live in
// <SEOHead>, why the Christmas script is temporary...). They are useful in
// the source but every visitor downloads them on every page, so drop them
// from the built template. Runs before Vite injects anything, so only the
// hand-written template is touched; React's own <!-- --> markers in the
// prerendered body are added later by vite-react-ssg and are left alone.
function stripTemplateComments(): Plugin {
  return {
    name: "aa:strip-template-comments",
    apply: "build",
    transformIndexHtml: {
      order: "pre",
      handler: (html) => html.replace(/[ \t]*<!--(?!\[if)[\s\S]*?-->[ \t]*\r?\n?/g, "").replace(/\n(?:[ \t]*\n)+/g, "\n"),
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode, isSsrBuild }) => ({
  define: {
    __BUILD_TIME__: process.env.AA_BUILD_TIME,
  },
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [react(), stripTemplateComments()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      // Force the entire app (and vite-react-ssg's bundled <Head>) to use the
      // same react-helmet-async copy that vite-react-ssg itself depends on
      // (v1.3.0, which exposes a Node-ESM-compatible "module" entry).
      // The root project's react-helmet-async@2.0.5 ships only a CJS entry
      // that Node refuses to named-import during SSG.
      "react-helmet-async": path.resolve(
        __dirname,
        "./node_modules/vite-react-ssg/node_modules/react-helmet-async",
      ),
    },
  },
  build: {
    rollupOptions: {
      // Manual chunks only apply to the client build; the SSR build
      // externalizes react/react-dom which would conflict.
      output: isSsrBuild
        ? {}
        : {
            // Long-lived vendor chunks that survive deploys in the browser
            // cache. The object form ({ "react-vendor": ["react", "react-dom"] })
            // emitted an empty react-vendor chunk and put React inside
            // "router"; matching on the module path puts each package where
            // it is meant to go.
            manualChunks(id: string) {
              if (/[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/.test(id)) return "react-vendor";
              if (/[\\/]node_modules[\\/](react-router|react-router-dom|@remix-run[\\/]router)[\\/]/.test(id)) return "router";
            },
          },
    },
    chunkSizeWarningLimit: 600,
    minify: "terser",
    terserOptions: {
      compress: {
        drop_console: mode === "production",
        drop_debugger: true,
      },
    },
  },
  ssr: {
    // Let vite-react-ssg manage react-helmet-async externally so it's a
    // single shared instance with our SEOHead (which now imports
    // <Head> from vite-react-ssg rather than react-helmet-async directly).
    noExternal: [],
  },
}));
