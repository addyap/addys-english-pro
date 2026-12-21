// MUST be first: shims `localStorage`/`sessionStorage` on the SSG server
// so modules (e.g. the since-deleted Supabase client) that touch them at
// module load do not crash.
import "./ssg-shims";

import { ViteReactSSG } from "vite-react-ssg";
import { routes } from "./routes";
import * as staleDeploy from "./lib/staleDeploy";
import { ANALYTICS_ENABLED } from "./lib/analytics";
import "./index.css";

/**
 * vite-react-ssg entry.
 *
 * - At build time (`vite-react-ssg build`), this module is loaded
 *   on the server: each route in `routes` is rendered to a static
 *   HTML file in `dist/`.
 * - In the browser, `createRoot` mounts (or hydrates) the same tree.
 *
 * All browser-only side effects (web vitals, service worker) live
 * inside the setup callback and are guarded by `isClient`.
 */
export const createRoot = ViteReactSSG(
  { routes },
  async ({ isClient }) => {
    if (!isClient) return;

    // An old tab asking for a JavaScript chunk that a deploy removed: load
    // the page again to get the new build (see lib/staleDeploy).
    window.addEventListener("vite:preloadError", (event) => {
      if (staleDeploy.reloadForNewDeploy()) event.preventDefault();
    });

    // Web Vitals reporting (registers PerformanceObservers on import). Only
    // when there is somewhere to report to: otherwise it is a download and five
    // observers on every page for nothing.
    if (ANALYTICS_ENABLED) await import("./monitor/vitals");

    // Service-worker update logic — production only
    if (import.meta.env.PROD && "serviceWorker" in navigator) {
      // controllerchange also fires on a first visit, when the new worker's
      // clients.claim() takes over an uncontrolled page. Only act when an
      // older worker is being replaced — otherwise every first-time visitor
      // would be affected. And don't reload on the spot: that could wipe a
      // half-typed contact message. The next navigation loads the new build.
      const hadController = !!navigator.serviceWorker.controller;

      navigator.serviceWorker.addEventListener("controllerchange", () => {
        if (!hadController) return;
        staleDeploy.reloadOnNextNavigation();
      });

      window.addEventListener("load", () => {
        navigator.serviceWorker.getRegistration().then((reg) => {
          if (!reg) return;

          // Force an update check every load
          reg.update().catch(() => undefined);

          const requestSkipWaiting = (worker?: ServiceWorker | null) => {
            if (!worker) return;
            worker.postMessage("SKIP_WAITING");
          };

          // If an update is already waiting, activate it immediately
          requestSkipWaiting(reg.waiting);

          reg.addEventListener("updatefound", () => {
            const newWorker = reg.installing;
            if (!newWorker) return;

            newWorker.addEventListener("statechange", () => {
              if (newWorker.state === "installed" && navigator.serviceWorker.controller) {
                requestSkipWaiting(newWorker);
              }
            });
          });
        });
      });
    }
  },
);
