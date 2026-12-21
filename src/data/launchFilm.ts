/** The January 2027 launch film: its transcript and its schema.org markup. */

export const LAUNCH_FILM_TRANSCRIPT = [
  'Hello, I’m Antony Addy. Dès janvier 2027, de nouvelles formations d’anglais à Fréjus et Saint-Raphaël.',
  'Nouveau : des cours d’anglais en petits groupes.',
  'Pour les entreprises, des formations sur mesure.',
  'Particuliers, étudiants, cadres et dirigeants : chacun son programme.',
  'En présentiel près de chez vous, ou à distance, en visio.',
  'À l’écran, « Où j’interviens » : Fréjus, Saint-Raphaël et alentours, cours en présentiel ; de Toulon à Nice, centres de formation et écoles privées ; partout en France, cours à distance, en visio.',
  'Je suis britannique, je vis en France depuis vingt-six ans, et je suis certifié Formateur Professionnel d’Adultes.',
  'Mes stagiaires en parlent mieux que moi.',
  'À l’écran : « Je recommande vivement Mr Addy pour son professionnalisme, son enthousiasme, sa capacité à s’adapter à différents niveaux. » Adrien Kowalski, expert produit, automobile. « Grâce à son soutien constant et à son encouragement, nous avons tous obtenu de bons résultats. » Nathalie Le Ménach, conseillère en formation continue.',
  'Votre anglais. Votre rythme. Vos objectifs.',
  'Intéressé ? Le premier échange est offert. Rendez-vous sur antonyaddy.com, ou appelez-moi au 06 49 82 98 26. See you soon!',
];

/**
 * schema.org VideoObject for the film, so Google can list it in video results.
 * Only the film's own page declares it (FilmFormations2027.tsx).
 */
export const LAUNCH_FILM_JSONLD = {
  '@context': 'https://schema.org',
  '@type': 'VideoObject',
  name: 'Formations d’anglais en présentiel et à distance, dès janvier 2027',
  description: 'Antony Addy, formateur d’anglais britannique certifié FPA, présente ses formations : cours en petits groupes, formations sur mesure en entreprise, programmes pour particuliers, étudiants, cadres et dirigeants, en présentiel à Fréjus, Saint-Raphaël et alentours, de Toulon à Nice pour les centres de formation et écoles privées, et à distance partout en France.',
  thumbnailUrl: ['https://www.antonyaddy.com/video/formations-anglais-film.webp'],
  contentUrl: 'https://www.antonyaddy.com/video/formations-anglais-film.mp4',
  uploadDate: '2026-12-20T12:00:00+01:00',
  duration: 'PT1M4S',
  inLanguage: 'fr-FR',
  transcript: LAUNCH_FILM_TRANSCRIPT.join(' '),
  // A Person with no url is flagged by Google's Rich Results Test ("Missing field 'url'").
  author: { '@type': 'Person', name: 'Antony Addy', url: 'https://www.antonyaddy.com/qui-je-suis' },
};

/** The film's own watch page: Google indexes a video only where it is the main content. */
export const LAUNCH_FILM_PATH = '/video/formations-anglais-2027';

/** The film's VideoObject for one page, with `url` set to that page's canonical
 *  address (Google's Rich Results Test flags a VideoObject with no `url`). */
export function launchFilmJsonLd(pageUrl: string) {
  return { ...LAUNCH_FILM_JSONLD, url: pageUrl };
}
