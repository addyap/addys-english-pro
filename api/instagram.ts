export const config = { runtime: "edge" };

// The Fluentory Instagram feed (@fluentoryenglish) for the site's Instagram
// sections, from the Instagram API with Instagram Login.
//
//   GET /api/instagram            → { posts: [...] } latest posts, cached
//   GET /api/instagram?image=<id> → that post's image, proxied and cached
//
// The token is renewed weekly by api/instagram-refresh.ts (Vercel cron).
//
// Images are served from this domain, so a visitor's browser never contacts
// Instagram or Meta: no third-party request, no cookies, CSP unchanged.
//
// Environment (Vercel → Settings → Environment Variables):
//   INSTAGRAM_ACCESS_TOKEN  long-lived token of the Professional account
//   CRON_SECRET             any long random string; Vercel sends it to the cron
//
// Without a token the feed is empty and the page shows its follow card.

import { FEED_CACHE, IMAGE_CACHE, LIMIT, NO_STORE, graph, json, toPost, token, type FeedPost, type Media } from "./_lib/instagram";

async function feed(): Promise<Response> {
  if (!token()) return json({ posts: [] }, "public, s-maxage=300");
  try {
    const { data = [] } = await graph<{ data?: Media[] }>("/me/media", {
      fields: "id,caption,media_type,media_url,thumbnail_url,permalink,timestamp",
      limit: String(LIMIT),
    });
    const posts = data.map(toPost).filter((p): p is FeedPost => p !== null);
    return json({ posts }, FEED_CACHE);
  } catch (err) {
    console.error(String(err));
    // Short cache so the section recovers soon after the token is fixed.
    return json({ posts: [] }, "public, s-maxage=120");
  }
}

async function image(id: string): Promise<Response> {
  if (!/^\d{5,30}$/.test(id) || !token()) return new Response(null, { status: 404, headers: { "Cache-Control": NO_STORE } });
  try {
    // The token only reaches this account's own media, so an id from anyone
    // else's account fails here: this can't proxy arbitrary Instagram images.
    const m = await graph<Media>(`/${id}`, { fields: "media_type,media_url,thumbnail_url" });
    const src = m.media_type === "VIDEO" ? m.thumbnail_url : m.media_url;
    if (!src) throw new Error(`Instagram media ${id} has no image`);
    const res = await fetch(src);
    const type = res.headers.get("content-type") ?? "";
    if (!res.ok || !type.startsWith("image/")) throw new Error(`Instagram CDN ${res.status} (${type}) for ${id}`);
    return new Response(res.body, {
      headers: { "Content-Type": type, "Cache-Control": IMAGE_CACHE, "X-Content-Type-Options": "nosniff", "X-Robots-Tag": "noindex" },
    });
  } catch (err) {
    console.error(String(err));
    return new Response(null, { status: 404, headers: { "Cache-Control": "public, s-maxage=120" } });
  }
}

export default async function handler(request: Request): Promise<Response> {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response(null, { status: 405, headers: { Allow: "GET", "Cache-Control": NO_STORE } });
  }
  const url = new URL(request.url);
  const id = url.searchParams.get("image");
  if (id !== null) return image(id);
  return feed();
}
