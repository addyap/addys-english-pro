/**
 * Upcoming small groups, shown as "Prochains départs" on
 * /cours-anglais-petit-groupe and used to pre-fill the contact form
 * (/contact?sujet=anglais&groupe=<id>).
 *
 * While the list is empty the section is hidden and the page keeps saying
 * that days, times and venues are given at the first call.
 *
 * Keep it true: update `inscrits` as people sign up (it shows as "places
 * restantes"), and remove a group once it has started. No prices here: the
 * fee stays "sur devis".
 *
 * Example:
 *   {
 *     id: 'frejus-a2-mardi',
 *     niveau: 'A2 · Faux débutants',
 *     jour: 'Le mardi',
 *     horaire: '18 h 30 – 20 h',
 *     lieu: 'Fréjus, Port-Fréjus',
 *     debut: '2027-01-12',
 *     places: 4,
 *     inscrits: 1,
 *   },
 */
export interface GroupSession {
  /** Stable, URL-safe id: it goes in the contact link. */
  id: string;
  /** Level band, e.g. 'A2 · Faux débutants' or 'B1 · Intermédiaire'. */
  niveau: string;
  /** Weekday, as it should read: 'Le mardi'. */
  jour: string;
  /** '18 h 30 – 20 h' */
  horaire: string;
  /** Town, and the venue if it can be public: 'Saint-Raphaël, centre-ville'. */
  lieu: string;
  /** First session, ISO date: '2027-01-12'. */
  debut: string;
  /** Places in the group (4 at most). */
  places: number;
  /** People already signed up. */
  inscrits: number;
}

export const GROUP_SESSIONS: GroupSession[] = [];

export const placesLeft = (g: GroupSession) => Math.max(0, g.places - g.inscrits);

/** '12 janvier 2027', '1er février 2027' — formatted in UTC so build and browser always agree. */
export const formatStartDate = (iso: string) =>
  new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
    .format(new Date(`${iso}T00:00:00Z`))
    .replace(/^1 /, '1er ');

/** One line for the contact message: « A2 · Faux débutants », le mardi 18 h 30 – 20 h, Fréjus, dès le 12 janvier 2027. */
export const describeGroup = (g: GroupSession) =>
  `« ${g.niveau} », ${g.jour.toLowerCase()} ${g.horaire}, ${g.lieu}, dès le ${formatStartDate(g.debut)}`;
