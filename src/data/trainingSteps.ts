/**
 * The training process, in the order it actually happens.
 *
 * Single source for the home page's "cinq arrêts" section and the
 * five-step film rendered in video/ (video/scripts/export-data.mjs reads
 * this file). Change a step here, re-render the film, and both match.
 */
export const TRAINING_STEPS = [
  { title: 'On échange', body: 'Un premier appel gratuit sur votre contexte, vos objectifs et vos contraintes.' },
  { title: 'J’évalue votre niveau', body: 'Un test de positionnement et un court entretien en anglais.' },
  { title: 'Je vous propose un programme', body: 'Objectifs, format, rythme et devis, adaptés à vos situations réelles.' },
  { title: 'Vous pratiquez', body: 'Des séances centrées sur vos réunions, appels, emails et présentations, avec mes outils entre deux.' },
  { title: 'On mesure vos progrès', body: 'Des points réguliers et un bilan en fin de formation.' },
] as const;
