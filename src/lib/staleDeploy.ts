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
