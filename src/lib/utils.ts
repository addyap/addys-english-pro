import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const YEARS_OF_EXPERIENCE = new Date().getFullYear() - 2005;

// Rounded-down decade floor for "plus de X ans" marketing prose.
// Reads "plus de 20 ans" today and auto-advances to "plus de 30 ans" in 2035 —
// always true, never needs a manual bump.
export const EXPERIENCE_FLOOR = Math.floor(YEARS_OF_EXPERIENCE / 10) * 10;

/**
 * schema.org `priceRange` for the business, used by every page that emits a
 * LocalBusiness/ProfessionalService node.
 *
 * Single constant because the pages disagreed: Home and Testimonials said "$$"
 * while the city landing pages said "€€", which reads as two different
 * businesses to a crawler. Currency symbols are the convention Google documents,
 * and euros match the market being served.
 */
export const PRICE_RANGE = "€€";

const FRENCH_MONTHS = [
  "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
  "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre",
];

/**
 * Date the marketing content was last actually reviewed, as `YYYY-MM-DD`.
 *
 * Bump this by hand when you genuinely revise the pages. It feeds both the
 * visible "Dernière mise à jour" line and the `dateModified` in structured data,
 * so the two can no longer disagree.
 *
 * This replaced a `getCurrentMonthYearFR()` helper that printed the *current*
 * month on every render. The footer therefore claimed a fresh update every
 * single day, regardless of whether anything had changed — a freshness signal
 * Google treats as manipulative, and one that flatly contradicted the hardcoded
 * `dateModified` values sitting in the same pages' schema.
 */
export const CONTENT_LAST_REVIEWED = "2026-11-29";

/**
 * A `YYYY-MM-DD` date as a full ISO 8601 timestamp at 10:00 Paris time, with
 * the right offset for that day (+01:00 in winter, +02:00 in summer). Google's
 * Rich Results Test flags a bare date in datePublished / dateModified as an
 * invalid datetime with no time zone. A value that already has a time is
 * returned unchanged.
 */
export function parisDateTime(date: string): string {
  if (date.includes("T")) return date;
  // Paris offset at noon UTC that day: never on the DST switch hour (01:00 UTC).
  const name = new Intl.DateTimeFormat("en-US", { timeZone: "Europe/Paris", timeZoneName: "longOffset" })
    .formatToParts(new Date(`${date}T12:00:00Z`))
    .find((p) => p.type === "timeZoneName")?.value; // "GMT+01:00"
  const offset = name && name !== "GMT" ? name.slice(3) : "+00:00";
  return `${date}T10:00:00${offset}`;
}

/** `CONTENT_LAST_REVIEWED` as an ISO 8601 timestamp, for schema.org dateModified. */
export const CONTENT_LAST_REVIEWED_ISO = parisDateTime(CONTENT_LAST_REVIEWED);

/** Format a `YYYY-MM-DD` date as "Août 2026" for display. */
export function formatMonthYearFR(isoDate: string = CONTENT_LAST_REVIEWED): string {
  const [year, month] = isoDate.split("-");
  return `${FRENCH_MONTHS[Number(month) - 1]} ${year}`;
}

/**
 * A `YYYY-MM-DD` date in French ("10 novembre 2026", or "10 nov. 2026" with
 * `month: "short"`), the same on the build server and in every visitor's
 * browser. `new Date("2026-11-10")` is UTC midnight, so formatting it in the
 * visitor's own time zone gave "9 novembre" west of UTC (the Americas, and
 * Googlebot's renderer): the text no longer matched the prerendered HTML and
 * React threw the page away and rendered it again on the client.
 */
export function formatDateFR(isoDate: string, month: "long" | "short" = "long"): string {
  return new Date(isoDate).toLocaleDateString("fr-FR", { day: "numeric", month, year: "numeric", timeZone: "UTC" });
}
