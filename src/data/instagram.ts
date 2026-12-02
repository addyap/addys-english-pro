/**
 * Instagram: @fluentoryenglish, the Fluentory account.
 *
 * The section shows the live feed from /api/instagram (api/instagram.ts),
 * whose images are served from this domain: no Meta script, no cookies, no
 * third-party request. The posts below are the fallback, shown while the feed
 * loads or when it is empty (no token set, `npm run dev`, Instagram down).
 *
 * To add a fallback post:
 *   1. Save its image as a square WebP, about 640×640, in public/instagram/
 *      (e.g. public/instagram/phrasal-verbs.webp).
 *   2. Add an entry below, newest first. `alt` describes what the image shows
 *      (its text, if it is a text card), not "post Instagram".
 *
 * With no posts, the section shows a card that links to the profile.
 */

export const INSTAGRAM_HANDLE = 'fluentoryenglish';
export const INSTAGRAM_URL = `https://www.instagram.com/${INSTAGRAM_HANDLE}/`;

export interface InstagramPost {
  /** Link to the post, e.g. https://www.instagram.com/p/XXXXXXXXXXX/ */
  url: string;
  /** Path under public/, e.g. /instagram/phrasal-verbs.webp */
  image: string;
  /** What the image shows, for screen readers and search. */
  alt: string;
  /** Optional short caption shown under the image. */
  caption?: string;
}

export const INSTAGRAM_POSTS: InstagramPost[] = [];
