import React from 'react';
import AudienceLandingPage from '@/components/pages/AudienceLandingPage';
import { EXPERIENCE_FLOOR } from '@/lib/utils';
import { FUNDING_LINE } from '@/data/funding';

// Sector page: ports, marinas and yachting. Only name clients the site already
// shows (IGY Vieux-Port de Cannes is in the homepage logo row). No prices.
const AnglaisNautisme = () => (
  <AudienceLandingPage
    eyebrow="Formation en anglais · Par secteur"
    seo={{
      title: "Formation anglais nautisme et yachting — ports, marinas",
      description: "Anglais professionnel pour les ports, marinas, chantiers et services au yachting : accueil des plaisanciers, VHF, emails, réclamations. Formateur britannique, Côte d'Azur et visio.",
      canonical: "https://www.antonyaddy.com/anglais-nautisme-yachting",
      image: "/og/anglais-nautisme-yachting.jpg",
    }}
    h1="Anglais pour le nautisme et le yachting"
    sub="Pour les équipes des ports, marinas, chantiers et services aux yachts : accueillir les plaisanciers, gérer les escales et répondre aux capitaines en anglais. En présentiel à Fréjus, Saint-Raphaël et alentours, ou à distance."
    pourQui="Capitaineries et bureaux de port, agents d'accueil et de quai, équipes de chantier naval et de maintenance, brokers, agents et prestataires du yachting. Sur la Côte d'Azur, une grande partie de la clientèle parle anglais : capitaines, équipages, propriétaires et agents. Votre équipe doit être à l'aise avec eux, à l'oral comme à l'écrit, dès la première escale de la saison."
    comment={[
      "Je pars de vos situations réelles : l'appel d'un capitaine qui annonce son arrivée, une demande de place à quai, l'accueil d'un équipage à la capitainerie, un devis de réparation à expliquer, une réclamation sur une facture ou un service. Chaque séance travaille ces échanges, avec votre vocabulaire et vos documents.",
      "Le programme couvre le vocabulaire du port et du bateau (amarrage, avitaillement, carburant, eau et électricité, formalités, météo), les échanges radio et téléphone, et les emails : confirmations de réservation, devis, relances, réponses aux réclamations.",
      "Le calendrier suit votre activité : une formation en hiver ou au printemps pour que l'équipe soit prête avant la saison, puis un suivi plus léger pendant l'été si besoin. Sessions collectives pour une équipe, individuelles pour un poste clé, sur site ou en visio.",
      `Formateur britannique natif, certifié FPA, avec plus de ${EXPERIENCE_FLOOR} ans d'expérience auprès des adultes en entreprise. Parmi les structures avec lesquelles j'ai travaillé : IGY Vieux-Port de Cannes.`,
    ]}
    benefits={[
      "Accueillir capitaines, équipages et plaisanciers avec aisance",
      "Mener un appel ou un échange VHF clair, sans hésitation",
      "Rédiger confirmations, devis et réponses aux réclamations",
      "Le vocabulaire du port, du quai et du chantier",
      "Une formation calée avant la saison, sur site ou en visio",
      "Convention de formation, bilan final et attestation",
    ]}
    faqs={[
      { q: "Préparez-vous au certificat radio (CRR) ou à l'anglais maritime officiel ?", a: "Non. Je forme à l'anglais professionnel dont vos équipes ont besoin au quotidien : accueil, téléphone, radio, emails, réclamations. Le certificat restreint de radiotéléphoniste et l'anglais maritime normalisé (SMCP) relèvent d'organismes spécialisés ; on peut en revanche travailler les échanges radio courants avec vos clients." },
      { q: "Quand faut-il former l'équipe ?", a: "Idéalement entre l'automne et le printemps, avant le pic d'activité. Un programme de quelques semaines suffit souvent pour remettre l'équipe à niveau sur les situations d'accueil et de téléphone ; on peut ensuite garder un suivi léger pendant la saison." },
      { q: "Nos saisonniers ont des niveaux très différents. Comment faites-vous ?", a: "Chaque participant passe un test de positionnement au départ. Je constitue des groupes de niveau proche quand c'est possible, et j'adapte les mises en situation au poste de chacun : accueil, quai, atelier ou bureau." },
      { q: "Comment la formation est-elle financée ?", a: `${FUNDING_LINE}. Pour l'entreprise, la formation est encadrée par une convention ; le tarif est établi sur devis selon le volume horaire, le format et le lieu.` },
    ]}
    download={{
      href: '/programme-formation-anglais-entreprise.pdf',
      label: 'Télécharger le programme entreprise (PDF)',
      note: 'Deux pages à transmettre en interne : objectifs, contenus, déroulement, modalités.',
    }}
    articles={[
      { to: "/blog/anglais-telephone-visio", label: "Téléphone et visio en anglais : les phrases utiles" },
      { to: "/blog/email-professionnel-en-anglais", label: "Écrire un email professionnel en anglais" },
      { to: "/blog/financer-formation-anglais-entreprise", label: "Financer une formation d'anglais en entreprise" },
    ]}
    closingPitch="Vous voulez que votre équipe soit prête en anglais pour la prochaine saison ? Décrivez-moi votre port ou votre activité, je vous propose un programme adapté."
  />
);

export default AnglaisNautisme;
