import { INSTAGRAM_URL } from '@/data/instagram';

/**
 * Fluentory as a schema.org Brand. @fluentoryenglish is Fluentory's account,
 * not Antony's personal profile, so its `sameAs` sits here and never on the
 * Person or the business node (a `sameAs` is an identity assertion).
 */
export const FLUENTORY_BRAND_ID = 'https://www.antonyaddy.com/#fluentory';

export const FLUENTORY_BRAND_JSONLD = {
  '@type': 'Brand',
  '@id': FLUENTORY_BRAND_ID,
  name: 'Fluentory',
  alternateName: 'Fluentory by Antony Addy',
  url: 'https://www.antonyaddy.com/ressources-en-ligne',
  sameAs: [INSTAGRAM_URL],
};
