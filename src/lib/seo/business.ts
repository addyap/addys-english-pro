/**
 * The business's identity for structured data: one place for the name,
 * address and links, so every page states the same NAP (name, address,
 * phone) that the Google Business Profile shows. Local ranking weighs that
 * consistency; seven hand-copied addresses had already started to drift.
 *
 * The full business node lives on the home page (Home.tsx, @id BUSINESS_ID).
 * Every other page refers to it by @id instead of declaring a new
 * Organization or LocalBusiness, so search engines see one business, not
 * one per page.
 *
 * No telephone: the number is kept out of the HTML on purpose (see
 * src/components/PhoneNumber.tsx and api/whatsapp.ts).
 */
export const SITE_URL = 'https://www.antonyaddy.com';
export const BUSINESS_ID = `${SITE_URL}/#business`;
export const PERSON_ID = `${SITE_URL}/#antony-addy`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const ADDRESS_ID = `${SITE_URL}/#address`;

/**
 * The trading name, exactly as on the Google Business Profile, invoices and
 * signage. Google checks the profile name against what the website states.
 */
export const BUSINESS_NAME = "Antony Addy - Formations d'Anglais";
/** The person behind the business; also the website's short brand name. */
export const PERSON_NAME = 'Antony Addy';
export const BUSINESS_EMAIL = 'formations@antonyaddy.com';
export const BUSINESS_LOGO = `${SITE_URL}/brand/antony-addy-logo.png`;
/** Identity links. LinkedIn only: a sameAs asserts "this is the same entity". */
export const BUSINESS_SAME_AS = ['https://www.linkedin.com/in/antonyaddy'];

export const POSTAL_ADDRESS = {
  '@type': 'PostalAddress',
  '@id': ADDRESS_ID,
  streetAddress: '135 rue Henri Vadon',
  addressLocality: 'Fréjus',
  postalCode: '83600',
  addressRegion: "Provence-Alpes-Côte d'Azur",
  addressCountry: 'FR',
} as const;

/**
 * The business node as other pages repeat it: same @id, so it merges with the
 * home page's full node, and enough fields to stand on its own. BUSINESS_NODE
 * nests inside another node (a provider); BUSINESS_SUMMARY_JSONLD is a
 * top-level block.
 */
export const BUSINESS_NODE = {
  '@type': 'ProfessionalService',
  '@id': BUSINESS_ID,
  name: BUSINESS_NAME,
  alternateName: PERSON_NAME,
  url: SITE_URL,
  logo: BUSINESS_LOGO,
  email: BUSINESS_EMAIL,
  address: POSTAL_ADDRESS,
  sameAs: BUSINESS_SAME_AS,
};

export const BUSINESS_SUMMARY_JSONLD = {
  '@context': 'https://schema.org',
  ...BUSINESS_NODE,
};
