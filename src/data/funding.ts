/**
 * Public funding (CPF, OPCO, France Travail) goes through a partner.
 *
 * Antony is a declared training body (DREETS) but not Qualiopi-certified, so
 * his own contracts (one-to-one, in-company, small groups) are paid by the
 * employer or the learner. The publicly funded route is the "Anglais
 * professionnel" course of the Association ITEC (Qualiopi-certified, Valbonne;
 * classes in Grasse), which prepares the CLOE certification and which Antony
 * teaches. ITEC builds the funding file and contracts with the learner.
 *
 * Never write "non éligible au CPF" on its own: say which route is which.
 * Any change to the partnership changes this file, and only this file.
 */
export const ITEC_URL = 'https://www.itec06.fr/';
export const ITEC_NAME = 'l’Association ITEC';

/** One line, for summaries and form hints. */
export const FUNDING_LINE =
  'Par votre entreprise ou à titre personnel · CPF, OPCO ou France Travail via l’Association ITEC, organisme certifié Qualiopi';

/** For FAQ answers (plain text: FAQ answers also go into JSON-LD). */
export const CPF_ANSWER =
  'Mes formations en direct sont financées par votre entreprise, avec une convention de formation, ou à titre personnel. Pour utiliser votre CPF, votre OPCO ou France Travail, je forme aussi via l’Association ITEC, organisme certifié Qualiopi : sa formation « Anglais professionnel » prépare la certification CLOE. Le financement dépend de votre situation et de l’accord du financeur ; parlons-en au premier échange.';
