// Profile and needs questions for the positioning test, in French.
//
// ─── STATUS: draft by Claude, 2026-12-08, for Antony's review ──────────────
//
// Ids are stored in the learner's browser and sent in Antony's email: change
// the labels freely, but keep the ids.
//
// Plain data, no '@/' imports: the API imports it too.

import type { Level } from './positioningTest';

export interface Choice { id: string; label: string }

export const SITUATIONS: Choice[] = [
  { id: 'salarie', label: 'Salarié(e)' },
  { id: 'independant', label: "Indépendant(e) / chef d'entreprise" },
  { id: 'recherche', label: "En recherche d'emploi" },
  { id: 'etudiant', label: 'Étudiant(e)' },
  { id: 'autre', label: 'Autre' },
];

export const GOALS: Choice[] = [
  { id: 'reunions', label: 'Réunions et visioconférences' },
  { id: 'telephone', label: 'Appels téléphoniques' },
  { id: 'emails', label: 'Emails et écrits professionnels' },
  { id: 'presentations', label: 'Présentations' },
  { id: 'negociation', label: 'Négociation, relation client' },
  { id: 'deplacements', label: 'Déplacements et salons' },
  { id: 'certification', label: 'Une certification' },
  { id: 'carriere', label: 'Évolution de carrière ou nouveau poste' },
  { id: 'perso', label: 'Projet personnel' },
  { id: 'autre', label: 'Autre' },
];

export const CERTIFICATIONS: Choice[] = [
  { id: 'aucune', label: 'Aucune' },
  { id: 'toeic', label: 'TOEIC' },
  { id: 'linguaskill', label: 'Linguaskill' },
  { id: 'cloe', label: 'CLOE' },
  { id: 'bright', label: 'Bright' },
  { id: 'cambridge', label: 'Cambridge (B2 First, C1 Advanced…)' },
  { id: 'autre', label: 'Autre' },
];

export const CERT_WHEN: Choice[] = [
  { id: '1m', label: 'Dans le mois' },
  { id: '3m', label: 'Dans 3 mois' },
  { id: '6m', label: 'Dans 6 mois' },
  { id: 'plus-tard', label: 'Plus tard / je ne sais pas' },
];

export const BLOCKERS: Choice[] = [
  { id: 'comprendre', label: 'Comprendre quand on me parle' },
  { id: 'parler', label: 'Parler, trouver mes mots' },
  { id: 'ecrire', label: 'Écrire' },
  { id: 'grammaire', label: 'La grammaire' },
  { id: 'vocabulaire', label: 'Le vocabulaire' },
  { id: 'confiance', label: 'La confiance, oser prendre la parole' },
];
export const MAX_BLOCKERS = 2;

/** "Laquelle de ces phrases vous ressemble le plus ?" Sets where the grammar section starts. */
export const SELF_ASSESSMENT: (Choice & { start: Level })[] = [
  { id: 'sa1', start: 'A1', label: "Je débute, ou je n'ai pas fait d'anglais depuis très longtemps." },
  { id: 'sa2', start: 'A1', label: 'Je me présente et je comprends des phrases simples si on parle lentement.' },
  { id: 'sa3', start: 'A2', label: 'Je me débrouille dans des situations simples : un rendez-vous, une commande, une question à un collègue.' },
  { id: 'sa4', start: 'B1', label: 'Je suis une réunion sur un sujet que je connais, mais je cherche souvent mes mots pour intervenir.' },
  { id: 'sa5', start: 'B1+', label: 'Je participe aux réunions et je donne mon avis, mais je manque de précision quand ça va vite.' },
  { id: 'sa6', start: 'B2', label: 'Je travaille en anglais avec aisance ; je veux surtout gagner en finesse et en naturel.' },
];

export interface Profile {
  situation: string | null;
  poste: string;
  secteur: string;
  goals: string[];
  certification: string | null;
  certWhen: string | null;
  selfAssessment: string | null;
  blockers: string[];
  /** null until the learner answers, so neither option starts pre-selected. */
  enrolled: boolean | null;
  enrolledName: string;
  enrolledCompany: string;
  enrolledCourse: string;
}

export const EMPTY_PROFILE: Profile = {
  situation: null,
  poste: '',
  secteur: '',
  goals: [],
  certification: null,
  certWhen: null,
  selfAssessment: null,
  blockers: [],
  enrolled: null,
  enrolledName: '',
  enrolledCompany: '',
  enrolledCourse: '',
};

/** Free-text fields are cut to this length, in the browser and on the server. */
export const MAX_TEXT = 120;

export const labelOf = (list: Choice[], id: string | null | undefined) =>
  list.find((c) => c.id === id)?.label ?? '';
