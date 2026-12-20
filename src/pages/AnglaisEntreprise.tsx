import React from 'react';
import AudienceLandingPage from '@/components/pages/AudienceLandingPage';
import { EXPERIENCE_FLOOR } from '@/lib/utils';
import ClassPhoto from '@/components/ClassPhoto';

const AnglaisEntreprise = () => (
  <AudienceLandingPage
    launchFilm
    seo={{
      title: "Formation anglais en entreprise — Fréjus, Saint-Raphaël, visio",
      description: "Formations d'anglais sur-mesure pour vos équipes et cadres. Convention de formation, présentiel ou distance. Formateur natif britannique certifié FPA.",
      canonical: "https://www.antonyaddy.com/anglais-entreprise",
      image: "/og/anglais-entreprise.jpg",
    }}
    h1="Formation d'anglais en entreprise"
    sub="Formation sur-mesure pour vos équipes, vos cadres, et votre direction. En présentiel à Fréjus, Saint-Raphaël et alentours, ou à distance partout en France."
    pourQui="Je travaille avec des entreprises de toutes tailles qui veulent former leurs équipes à l'anglais professionnel : PME locales, groupes internationaux, start-ups en croissance. Chaque programme est conçu spécifiquement pour votre contexte, vos objectifs, et le niveau de vos collaborateurs."
    comment={[
      "Tout démarre par un échange pour comprendre votre contexte : votre secteur, les missions de vos collaborateurs, leur niveau actuel, et les situations concrètes dans lesquelles ils doivent utiliser l'anglais. Je construis ensuite un programme aligné sur ces enjeux, encadré par une convention de formation conforme aux exigences administratives.",
      "Les formats sont flexibles : sessions individuelles pour un cadre clé, formation collective pour une équipe, ou parcours mixte combinant les deux. Le lieu suit votre organisation — dans vos locaux à Fréjus, Saint-Raphaël et alentours, à distance en visio partout en France, ou en mode hybride selon les semaines et les disponibilités.",
      "La durée s'adapte au besoin réel : quelques séances ponctuelles pour préparer un évènement particulier (un salon, une présentation client, une négociation), ou un programme long pour faire monter durablement une équipe en compétence. Pas de modules figés vendus à l'avance.",
      `Les contenus sont construits sur mesure : anglais business général, vocabulaire métier spécifique à votre secteur, préparation à des situations identifiées. Vous gardez un interlocuteur unique du début à la fin — formateur natif britannique, certifié FPA, avec plus de ${EXPERIENCE_FLOOR} ans d'expérience.`,
    ]}
    benefits={[
      "Un programme conçu pour votre secteur et vos enjeux",
      "Une convention de formation conforme aux exigences administratives",
      "Un suivi pédagogique adapté à chaque collaborateur",
      "Des contenus actualisés et pertinents pour votre activité",
      "Une flexibilité de planning compatible avec votre activité",
      "Un interlocuteur unique, expérimenté et bilingue",
    ]}
    faqs={[
      { q: "Travaillez-vous avec des petites équipes ou uniquement des grands groupes ?", a: "Les deux. J'interviens aussi bien auprès de PME locales que de groupes internationaux. Le format s'adapte à la taille et à la maturité de votre organisation." },
      { q: "Peut-on combiner présentiel et distance ?", a: "Oui, c'est même souvent recommandé : présentiel pour le lancement et les sessions intensives, distance pour le suivi régulier. Cela limite les déplacements tout en gardant un rythme efficace." },
      { q: "Comment se passe la facturation ?", a: "Convention de formation classique, facturation directe à l'entreprise. Je suis enregistré auprès de la DREETS Provence-Alpes-Côte d'Azur en tant qu'organisme de formation." },
      { q: "Pouvez-vous adapter le contenu à notre secteur ?", a: "Oui, c'est la base de mon approche. Vocabulaire technique, situations métier, documents internes — tout est intégré au programme dès la phase de conception." },
    ]}
    download={{
      href: '/programme-formation-anglais-entreprise.pdf',
      label: 'Télécharger le programme (PDF)',
      note: 'Deux pages à transmettre en interne : objectifs, contenus, déroulement, modalités.',
    }}
    showcase={<ClassPhoto heading="Une formation collective en entreprise" />}
    articles={[
      { to: "/blog/anglais-en-reunion", label: "L'anglais en réunion : les phrases pour prendre la parole" },
      { to: "/blog/anglais-hotellerie-restauration", label: "L'anglais dans l'hôtellerie et la restauration" },
      { to: "/blog/financer-formation-anglais-entreprise", label: "Financer une formation d'anglais en entreprise" },
      { to: "/blog/toeic-linguaskill-recrutement", label: "TOEIC, Linguaskill ou CLOE : quel test pour recruter ?" },
    ]}
    closingPitch="Vous voulez faire monter vos équipes en compétence sur l'anglais professionnel ? Décrivez-moi votre contexte et je vous propose un cadre de formation adapté."
  />
);

export default AnglaisEntreprise;
