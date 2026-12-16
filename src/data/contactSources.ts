/**
 * "Comment m'avez-vous connu ?" — the contact form's optional question.
 *
 * The site has no analytics, so this answer is the main record of which
 * channels bring enquiries (docs/MEASUREMENT.md). Shared by the form
 * (src/pages/Contact.tsx) and the email API (api/send-contact-email.ts), which
 * only accepts values from this list.
 */
export const CONTACT_SOURCES = [
  'Recherche Google',
  'Google Maps',
  'LinkedIn',
  'Instagram ou Facebook',
  'Le film de présentation',
  'Bouche-à-oreille, recommandation',
  'Mon entreprise ou mon école',
  'Un organisme de formation',
  'Déjà apprenant(e) ou client(e)',
  'Autre',
] as const;

export type ContactSource = (typeof CONTACT_SOURCES)[number];

export const isContactSource = (v: unknown): v is ContactSource =>
  typeof v === 'string' && (CONTACT_SOURCES as readonly string[]).includes(v);
