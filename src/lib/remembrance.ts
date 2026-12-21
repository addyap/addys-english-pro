/**
 * Dates for the Remembrance band (src/components/RemembranceBanner.tsx).
 * Remembrance Sunday is the second Sunday of November (8–14 Nov); Armistice
 * Day is fixed on the 11th. The band runs from whichever comes first to
 * whichever comes last, in the visitor's local time.
 */
export interface RemembranceWindow {
  /** First and last day of November the band shows. */
  first: number;
  last: number;
  /** True when Remembrance Sunday comes first (or on the 11th itself). */
  sundayFirst: boolean;
}

const ARMISTICE_DAY = 11;

/** Day of November (8–14) of the second Sunday in `year`. */
export function remembranceSunday(year: number): number {
  const firstWeekday = new Date(year, 10, 1).getDay(); // 0 = Sunday
  return 1 + ((7 - firstWeekday) % 7) + 7;
}

/** This year's band, or null outside the window (local time). */
export function remembranceWindow(now: Date): RemembranceWindow | null {
  const year = now.getFullYear();
  const sunday = remembranceSunday(year);
  const first = Math.min(sunday, ARMISTICE_DAY);
  const last = Math.max(sunday, ARMISTICE_DAY);
  const start = new Date(year, 10, first);
  const end = new Date(year, 10, last, 23, 59, 59);
  return now >= start && now <= end ? { first, last, sundayFirst: sunday <= ARMISTICE_DAY } : null;
}
