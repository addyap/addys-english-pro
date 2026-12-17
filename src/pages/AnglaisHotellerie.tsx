import React from 'react';
import AudienceLandingPage from '@/components/pages/AudienceLandingPage';
import { EXPERIENCE_FLOOR } from '@/lib/utils';
import { FUNDING_LINE } from '@/data/funding';

// Sector page: hotels, restaurants and tourism. No client names here until one
// from the sector agrees to be named. No prices.
const AnglaisHotellerie = () => (
  <AudienceLandingPage
    eyebrow="Formation en anglais · Par secteur"
    seo={{
      title: "Formation anglais hôtellerie, restauration et tourisme",
      description: "Anglais professionnel pour l'hôtellerie, la restauration et le tourisme : réception, réservations, service en salle, réclamations, avis clients. Avant la saison, sur site ou en visio.",
      canonical: "https://www.antonyaddy.com/anglais-hotellerie-tourisme",
      image: "/og/anglais-hotellerie-tourisme.jpg",
    }}
    h1="Anglais pour l'hôtellerie, la restauration et le tourisme"
    sub="Pour les équipes de réception, de salle, de réservation et d'accueil touristique : recevoir une clientèle internationale avec aisance, au comptoir, au téléphone et par écrit. En présentiel à Fréjus, Saint-Raphaël et alentours, ou à distance."
    pourQui="Hôtels, résidences de tourisme et campings, restaurants et plages, offices de tourisme, agences et prestataires d'activités. Sur la côte varoise et azuréenne, une grande partie de la clientèle de la saison parle anglais. Réceptionnistes, serveurs, chefs de rang, conciergerie, guides et équipes de réservation : chacun a ses propres situations, et c'est sur elles que je travaille."
    comment={[
      "Je pars des moments où l'anglais compte vraiment pour vous : l'arrivée et le départ d'un client, une réservation au téléphone, la prise de commande et les allergies, une recommandation de sortie, une réclamation à désamorcer, la réponse écrite à un avis en ligne.",
      "Chaque poste travaille ses propres phrases et ses propres réflexes. La réception n'a pas les mêmes besoins que la salle ou la conciergerie : en groupe, je fais travailler chacun sur son poste, avec des jeux de rôle tirés de votre établissement.",
      "Le calendrier suit votre saison : une formation en hiver ou au printemps, avant l'arrivée des premiers clients, pour les permanents comme pour les saisonniers déjà recrutés. Sessions courtes et concrètes, sur site ou en visio, compatibles avec le planning de l'équipe.",
      `Formateur britannique natif, certifié FPA, avec plus de ${EXPERIENCE_FLOOR} ans d'expérience auprès des adultes en entreprise. J'ai aussi formé de nombreux conseillers de vente et professionnels de l'accueil, notamment dans le commerce de luxe.`,
    ]}
    benefits={[
      "Accueillir, renseigner et conseiller une clientèle anglophone",
      "Prendre une réservation ou une commande sans erreur",
      "Désamorcer une réclamation avec les bons mots",
      "Répondre par écrit aux emails et aux avis en ligne",
      "Une formation calée avant la saison, sur site ou en visio",
      "Convention de formation, bilan final et attestation",
    ]}
    faqs={[
      { q: "Pouvez-vous former des saisonniers qui arrivent juste avant la saison ?", a: "Oui. Un format court et intensif, centré sur les situations du poste, peut être organisé en quelques séances juste avant l'ouverture. Pour les permanents, un programme plus long en hiver ou au printemps donne de meilleurs résultats." },
      { q: "Mon équipe a des niveaux très différents. Est-ce un problème ?", a: "Non. Chaque participant passe un test de positionnement. Je constitue des groupes de niveau proche quand c'est possible, et j'adapte les mises en situation au poste de chacun : réception, salle, conciergerie ou réservation." },
      { q: "Travaillez-vous aussi les avis en ligne et les emails ?", a: "Oui. Répondre à un avis négatif en anglais, confirmer une réservation, gérer une demande spéciale par email : ce sont des situations fréquentes, que l'on travaille avec vos propres exemples." },
      { q: "Comment la formation est-elle financée ?", a: `${FUNDING_LINE}. Pour l'établissement, la formation est encadrée par une convention ; le tarif est établi sur devis selon le volume horaire, le format et le lieu.` },
    ]}
    download={{
      href: '/programme-formation-anglais-entreprise.pdf',
      label: 'Télécharger le programme entreprise (PDF)',
      note: 'Deux pages à transmettre en interne : objectifs, contenus, déroulement, modalités.',
    }}
    articles={[
      { to: "/blog/anglais-hotellerie-restauration", label: "L'anglais dans l'hôtellerie et la restauration" },
      { to: "/blog/anglais-telephone-visio", label: "Téléphone et visio en anglais : les phrases utiles" },
      { to: "/blog/email-professionnel-en-anglais", label: "Écrire un email professionnel en anglais" },
      { to: "/blog/financer-formation-anglais-entreprise", label: "Financer une formation d'anglais en entreprise" },
    ]}
    closingPitch="Vous voulez que votre équipe accueille la clientèle internationale avec aisance dès la prochaine saison ? Décrivez-moi votre établissement, je vous propose un programme adapté."
  />
);

export default AnglaisHotellerie;
