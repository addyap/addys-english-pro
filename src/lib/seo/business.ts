import { EXPERIENCE_FLOOR } from '@/lib/utils';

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
 * The telephone is public (Antony's call, 2026-12-12): it is on the Google
 * Business Profile and in the launch film, so the site shows the same number.
 *
 * No geo: the Google Business Profile is a service-area one that hides
 * the street address, so it shows no exact point to match.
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
/**
 * A local business that teaches. schema.org has retired ProfessionalService as
 * a general business type, so it is no longer used.
 */
export const BUSINESS_TYPE = ['LocalBusiness', 'EducationalOrganization'];
/** The business's Google Maps listing. */
export const BUSINESS_MAP = 'https://www.google.com/maps?cid=15363895125902441218';
/** Opens the "write a review" form of that same listing. */
export const GOOGLE_REVIEW_URL = 'https://search.google.com/local/writereview?placeid=ChIJL_QGt354D4gRAjvFMTeFN9U';
/** Same hours as the Contact page and the Google Business Profile. */
export const OPENING_HOURS = {
  '@type': 'OpeningHoursSpecification',
  dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
  opens: '09:00',
  closes: '18:00',
} as const;
/** Training-provider registration number (DREETS PACA). */
export const NDA_NUMBER = '93830738883';
/** Official registrations, as on /mentions-legales. */
export const BUSINESS_IDENTIFIERS = [
  { '@type': 'PropertyValue', propertyID: 'SIRET', value: '48317889300028' },
  { '@type': 'PropertyValue', propertyID: "Numéro de déclaration d'activité (NDA)", value: NDA_NUMBER },
];
/** The person behind the business; also the website's short brand name. */
export const PERSON_NAME = 'Antony Addy';
export const BUSINESS_EMAIL = 'formations@antonyaddy.com';
/** The phone number, as on the Google Business Profile: to dial, and to read. */
export const BUSINESS_PHONE = '+33649829826';
export const BUSINESS_PHONE_DISPLAY = '06 49 82 98 26';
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
  '@type': BUSINESS_TYPE,
  '@id': BUSINESS_ID,
  name: BUSINESS_NAME,
  alternateName: PERSON_NAME,
  url: SITE_URL,
  logo: BUSINESS_LOGO,
  email: BUSINESS_EMAIL,
  telephone: BUSINESS_PHONE,
  address: POSTAL_ADDRESS,
  sameAs: BUSINESS_SAME_AS,
};

export const BUSINESS_SUMMARY_JSONLD = {
  '@context': 'https://schema.org',
  ...BUSINESS_NODE,
};

/**
 * Antony Addy, the person: one node, used in full on the home page and on
 * /qui-je-suis (as the ProfilePage's main entity). Articles name the same @id
 * as their author.
 */
export const PERSON_NODE = {
  '@type': 'Person',
  '@id': PERSON_ID,
  name: PERSON_NAME,
  jobTitle: [
    "Formateur d'anglais professionnel",
    "Créateur de sites web et d'outils pédagogiques",
  ],
  // 2017 is the FPA certification date, not the start of the career.
  description: `Britannique natif, certifié Formateur Professionnel d'Adultes depuis 2017 (${EXPERIENCE_FLOOR}+ ans d'enseignement de l'anglais), également créateur de sites web et d'outils pédagogiques. Cours en présentiel à Fréjus, Saint-Raphaël et alentours, centres de formation et écoles privées de Toulon à Nice, à distance partout en France.`,
  url: `${SITE_URL}/qui-je-suis`,
  image: `${SITE_URL}/photos/antony-addy-desk-800.webp`,
  nationality: { '@type': 'Country', name: 'Royaume-Uni' },
  knowsLanguage: ['en', 'fr'],
  knowsAbout: [
    'Anglais professionnel',
    'Coaching linguistique',
    'Création de sites web',
    "Création d'outils pédagogiques",
  ],
  hasCredential: {
    '@type': 'EducationalOccupationalCredential',
    credentialCategory: 'Titre professionnel',
    name: "Formateur Professionnel d'Adultes (FPA)",
    dateCreated: '2017',
  },
  worksFor: { '@id': BUSINESS_ID },
  sameAs: BUSINESS_SAME_AS,
};

/**
 * The website, the same on every page that declares it. Its search box is the
 * blog search, which reads ?q= (BlogSearch.tsx).
 */
export const WEBSITE_NODE = {
  '@type': 'WebSite',
  '@id': WEBSITE_ID,
  name: PERSON_NAME,
  alternateName: 'Antony Addy — Formation en anglais professionnel',
  url: SITE_URL,
  inLanguage: 'fr',
  publisher: { '@id': BUSINESS_ID },
  potentialAction: {
    '@type': 'SearchAction',
    target: `${SITE_URL}/blog?q={search_term_string}`,
    'query-input': 'required name=search_term_string',
  },
};

const FRANCE = { '@type': 'Country', name: 'France' };
/** Where each kind of page sells: in person around Fréjus, and by video. */
export const AREA_LOCAL_AND_REMOTE = [
  { '@type': 'City', name: 'Fréjus' },
  { '@type': 'City', name: 'Saint-Raphaël' },
  FRANCE,
];
export const AREA_REMOTE = [FRANCE, { '@type': 'Place', name: "À l'étranger, en visio" }];

/**
 * The service a page sells, provided by the one business. `page` is the path.
 */
export const serviceJsonLd = ({ page, name, description, areaServed }: {
  page: string;
  name: string;
  description: string;
  areaServed: { '@type': string; name: string }[];
}) => ({
  '@context': 'https://schema.org',
  '@type': 'Service',
  '@id': `${SITE_URL}${page}#service`,
  name,
  serviceType: "Formation d'anglais professionnel",
  description,
  url: `${SITE_URL}${page}`,
  provider: BUSINESS_NODE,
  areaServed,
  availableChannel: { '@type': 'ServiceChannel', serviceUrl: `${SITE_URL}/contact` },
});
