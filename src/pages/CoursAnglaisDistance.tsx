import React from 'react';
import AudienceLandingPage from '@/components/pages/AudienceLandingPage';
import { EXPERIENCE_FLOOR } from '@/lib/utils';

// Remote learning: live video lessons with Antony, anywhere. Deliberately no
// pricing on this page (Antony's call, 2026-11-29): everything is sur devis.
const CoursAnglaisDistance = () => (
  <AudienceLandingPage
    launchFilm
    filmVariant="remote"
    seo={{
      title: "Cours d'anglais à distance et en ligne, en visio en direct",
      description: "Cours particuliers d'anglais en ligne, en visio et en direct avec un formateur britannique certifié FPA, partout en France. Individuel ou petit groupe.",
      canonical: "https://www.antonyaddy.com/cours-anglais-a-distance",
      image: "/og/cours-anglais-a-distance.jpg",
    }}
    h1="Cours d'anglais à distance, en direct avec votre formateur"
    sub="Des séances en visio, en tête-à-tête ou en petit groupe, avec un formateur britannique certifié. Pas une application ni des vidéos enregistrées : une vraie personne, qui vous fait parler, vous corrige et adapte chaque séance à vos objectifs. À distance partout en France ; en présentiel à Fréjus et Saint-Raphaël, et pour les centres de formation et écoles de Toulon à Nice."
    pourQui="La distance convient à tous ceux pour qui se déplacer est le vrai frein : professionnels aux agendas chargés, équipes réparties sur plusieurs sites, indépendants, expatriés ou futurs expatriés, parents qui n'ont qu'une heure le soir. J'accompagne à distance des apprenants partout en France et à l'étranger, de la reprise en douceur au niveau avancé, ainsi que des candidats au TOEIC, au Linguaskill ou aux examens Cambridge."
    comment={[
      "Tout commence par un premier échange gratuit en visio : votre niveau, vos objectifs, les situations où l'anglais vous manque (réunions, appels, emails, entretiens, voyages). Vous pouvez aussi passer le test de positionnement en ligne avant, pour avoir un premier repère.",
      "Les séances se déroulent en direct, en visio, sur ordinateur, tablette ou téléphone. On parle anglais dès la première minute : mises en situation, jeux de rôle, préparation d'une vraie réunion ou d'un vrai entretien, correction au fil de l'eau. Les supports sont partagés à l'écran et vous restent ensuite.",
      "Entre deux séances, vous continuez à votre rythme sur Fluentory, les plateformes d'entraînement que j'ai conçues pour mes apprenants : compréhension orale, grammaire, vocabulaire, expression orale avec retour instantané. Je vous oriente vers les exercices utiles à vos objectifs.",
      `Le rythme s'adapte à votre emploi du temps, y compris tôt le matin, à la pause déjeuner ou en soirée. Vous suivez votre progression avec des points réguliers et un bilan en fin de parcours, avec plus de ${EXPERIENCE_FLOOR} ans d'expérience de formation d'adultes derrière chaque séance.`,
    ]}
    benefits={[
      "Des cours en direct avec un formateur, pas une application",
      "Aucun déplacement : vous gagnez le temps du trajet",
      "Des horaires souples, adaptés à votre emploi du temps",
      "Individuel ou petit groupe, pour vous ou pour vos équipes",
      "Les plateformes Fluentory pour pratiquer entre les séances",
      "La même convention de formation qu'en présentiel pour les entreprises",
    ]}
    faqs={[
      { q: "Les cours à distance sont-ils aussi efficaces qu'en présentiel ?", a: "Oui, pour l'essentiel de ce qui fait progresser : parler, être corrigé, recommencer. La visio a même des avantages : supports partagés à l'écran, aucun temps perdu en trajet, et une régularité plus facile à tenir. Si vous êtes à Fréjus, Saint-Raphaël ou alentour, on peut aussi combiner les deux." },
      { q: "En quoi est-ce différent d'un cours d'anglais en ligne classique ?", a: "Beaucoup de cours en ligne sont des vidéos enregistrées ou une application : vous apprenez seul, sans personne pour vous faire parler. Ici, chaque séance se fait en direct avec moi : vous parlez dès la première minute, je vous corrige et je reprends ce qui bloque d'une séance à l'autre. Les plateformes Fluentory servent à pratiquer entre deux séances, pas à les remplacer." },
      { q: "Comment se passe un cours particulier d'anglais en visio ?", a: "La séance se fait en tête-à-tête, à l'horaire qui vous convient. On part de vos situations réelles : une réunion à préparer, un entretien, des emails, un voyage. Je partage les supports à l'écran et vous les gardez ensuite. La durée, le rythme et le nombre de séances sont fixés ensemble, avec un devis après le premier échange, gratuit." },
      { q: "De quoi ai-je besoin ?", a: "D'une connexion internet correcte et d'un ordinateur, d'une tablette ou d'un téléphone équipé d'un micro. Un casque ou des écouteurs améliorent nettement le confort. Je vous envoie le lien de chaque séance ; aucune installation compliquée." },
      { q: "Puis-je suivre les cours depuis l'étranger ?", a: "Oui. J'accompagne des apprenants partout en France et à l'étranger ; on cale simplement les séances en tenant compte du décalage horaire." },
      { q: "Mon entreprise peut-elle financer une formation à distance ?", a: "Oui. En tant qu'organisme de formation déclaré, je fournis une convention de formation à votre employeur, exactement comme en présentiel. Pour utiliser un CPF, un OPCO ou France Travail, je forme aussi via l'Association ITEC, organisme certifié Qualiopi (formation « Anglais professionnel », certification CLOE) : parlons-en au premier échange." },
      { q: "Comment connaître mon niveau avant de commencer ?", a: "Le test de positionnement gratuit en ligne vous donne un premier repère du A1 au C1 en une vingtaine de minutes. Je le complète lors du premier échange, à l'oral." },
    ]}
    articles={[
      { to: "/blog/cours-anglais-en-visio", label: "Cours d'anglais en visio : comment ça se passe" },
    ]}
    closingPitch="Vous voulez progresser en anglais sans contrainte de lieu, avec un vrai formateur ? Parlons de vos objectifs lors d'un premier échange gratuit en visio."
    ctaHref="/contact?sujet=anglais"
    ctaLabel="Réserver mon premier échange gratuit"
    eyebrow="Cours à distance · En visio, partout en France"
  />
);

export default CoursAnglaisDistance;
