import { NO_STORE, graph, json, token } from "./_lib/instagram";

export const config = { runtime: "edge" };

// Long-lived tokens expire 60 days after they were issued or last renewed.
// The weekly cron renews this one. Instagram may answer with a different token
// string; this site has no database to store it in, so that case is logged
// (never the token itself) and the variable has to be updated by hand.
async function refresh(request: Request): Promise<Response> {
  const secret = process.env.CRON_SECRET ?? "";
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return json({ error: "forbidden" }, NO_STORE, 403);
  }
  if (!token()) return json({ ok: false, reason: "INSTAGRAM_ACCESS_TOKEN is not set" }, NO_STORE, 500);
  try {
    const r = await graph<{ access_token?: string; expires_in?: number }>("/refresh_access_token", { grant_type: "ig_refresh_token" });
    const expires = new Date(Date.now() + (r.expires_in ?? 0) * 1000).toISOString().slice(0, 10);
    const changed = !!r.access_token && r.access_token !== token();
    if (changed) {
      console.warn(`Instagram issued a new token (valid until ${expires}). Replace INSTAGRAM_ACCESS_TOKEN in Vercel with a fresh one before the current one expires.`);
    } else {
      console.log(`Instagram token renewed, valid until ${expires}.`);
    }
    return json({ ok: true, expires, tokenChanged: changed }, NO_STORE);
  } catch (err) {
    console.error(String(err));
    return json({ ok: false, reason: "refresh failed, see logs" }, NO_STORE, 502);
  }
}

export default async function handler(request: Request): Promise<Response> {
  return refresh(request);
}
