/**
 * A tab opened before a deploy still runs the old build. When it navigates,
 * it asks for files that no longer exist: the route data manifest
 * (static-loader-data-manifest-<old hash>.json, which now 404s with the HTML
 * error page, hence "Unexpected token '<'… is not valid JSON") or an old
 * JavaScript chunk. A full page load of the same address fixes it, because
 * the server sends the new build.
 */

const STALE_PATTERNS = [
  /Unexpected token '<'/i, // the 404 HTML page parsed as JSON
  /is not valid JSON/i,
  /Failed to fetch dynamically imported module/i, // Chrome
  /error loading dynamically imported module/i, // Firefox
  /Importing a module script failed/i, // Safari
  /Unable to preload CSS/i,
];

export function isStaleDeployError(error: unknown): boolean {
  const message = error instanceof Error ? `${error.name}: ${error.message}` : String(error ?? '');
  return STALE_PATTERNS.some((re) => re.test(message));
}

const KEY = 'stale-deploy-reload';

/**
 * Reload the current address once. Returns false (no reload) if this address
 * was already reloaded in the last 30 s, so a real outage can never loop.
 */
export function reloadForNewDeploy(): boolean {
  if (typeof window === 'undefined') return false;
  const here = window.location.pathname + window.location.search;
  try {
    const last = JSON.parse(sessionStorage.getItem(KEY) ?? 'null') as { url: string; at: number } | null;
    if (last && last.url === here && Date.now() - last.at < 30_000) return false;
    sessionStorage.setItem(KEY, JSON.stringify({ url: here, at: Date.now() }));
  } catch {
    // Storage blocked: still reload once; the browser's own history stops a loop.
  }
  window.location.reload();
  return true;
}

let armed = false;

/**
 * A new build has taken over this tab (service worker update). Reloading now
 * would wipe anything the visitor is typing, such as a half-written contact
 * message. Instead, the next in-app navigation becomes a full page load: a
 * click on an internal link loads its address from the server, and
 * back/forward reloads the address it lands on. Programmatic navigations (the
 * redirect to /thank-you after a form is sent) stay client-side; if they hit a
 * removed chunk, the vite:preloadError handler above still recovers.
 */
export function reloadOnNextNavigation(): void {
  if (typeof window === 'undefined' || armed) return;
  armed = true;

  // Capture phase: runs before React Router's <Link> handler, which skips
  // client-side navigation when the event is already defaultPrevented.
  document.addEventListener(
    'click',
    (event) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!link || link.hasAttribute('download')) return;
      if (link.target && link.target !== '_self') return;
      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      // Same page, only the #fragment changes: nothing to load.
      if (url.pathname === window.location.pathname && url.search === window.location.search && url.hash) return;
      event.preventDefault();
      window.location.assign(url.href);
    },
    true,
  );

  window.addEventListener('popstate', () => window.location.reload());
}
