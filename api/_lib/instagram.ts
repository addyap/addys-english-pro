// Shared by api/instagram.ts (feed + images) and api/instagram-refresh.ts.

export const GRAPH = "https://graph.instagram.com";
export const LIMIT = 9;

export const token = () => (process.env.INSTAGRAM_ACCESS_TOKEN ?? "").trim();

export interface Media {
  id: string;
  caption?: string;
  media_type?: "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM";
  media_url?: string;
  thumbnail_url?: string;
  permalink?: string;
  timestamp?: string;
}

export interface FeedPost {
  id: string;
  url: string;
  image: string;
  caption: string;
  type: "image" | "video" | "carousel";
  date: string;
}

export const json = (body: unknown, cache: string, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": cache, "X-Robots-Tag": "noindex" },
  });

export const NO_STORE = "no-store, max-age=0";
// The feed: fresh for 30 min at Vercel's edge, then served stale for up to a
// day while it revalidates, so an Instagram outage doesn't empty the section.
export const FEED_CACHE = "public, max-age=300, s-maxage=1800, stale-while-revalidate=86400";
// A post's image never changes; Instagram's own CDN URL for it does, which is
// why images are keyed by post id, not by that URL.
export const IMAGE_CACHE = "public, max-age=86400, s-maxage=2592000, immutable";

/** First line of the caption, without hashtags or mentions, max ~140 chars. */
export function cleanCaption(caption = ""): string {
  const line = caption.split("\n").map((l) => l.trim()).find(Boolean) ?? "";
  const text = line.replace(/(^|\s)[#@][\p{L}\p{N}_.]+/gu, " ").replace(/\s+/g, " ").trim();
  return text.length > 140 ? `${text.slice(0, 139).trimEnd()}…` : text;
}

export function toPost(m: Media): FeedPost | null {
  if (!m.id || !/^\d{5,30}$/.test(m.id) || !m.permalink?.startsWith("https://www.instagram.com/")) return null;
  if (!(m.media_type === "VIDEO" ? m.thumbnail_url : m.media_url)) return null;
  return {
    id: m.id,
    url: m.permalink,
    image: `/api/instagram?image=${m.id}`,
    caption: cleanCaption(m.caption),
    type: m.media_type === "VIDEO" ? "video" : m.media_type === "CAROUSEL_ALBUM" ? "carousel" : "image",
    date: m.timestamp ?? "",
  };
}

export async function graph<T>(path: string, params: Record<string, string>): Promise<T> {
  const url = new URL(`${GRAPH}${path}`);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  url.searchParams.set("access_token", token());
  const res = await fetch(url, { headers: { Accept: "application/json" } });
  if (!res.ok) {
    // Instagram's error body names the problem (expired token, permissions);
    // it never contains the token itself.
    const detail = await res.text().catch(() => "");
    throw new Error(`Instagram ${res.status} on ${path}: ${detail.slice(0, 300)}`);
  }
  return res.json() as Promise<T>;
}

