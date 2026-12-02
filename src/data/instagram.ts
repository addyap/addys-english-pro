/**
 * Instagram: @fluentoryenglish, the Fluentory account.
 *
 * Curated, not live: each post is copied onto the site (image in
 * public/instagram/) and linked to the original. That keeps Meta's embed
 * script and cookies off the site (no consent banner under CNIL rules), adds
 * no third-party request, and prerenders like every other page.
 *
 * To add a post:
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
