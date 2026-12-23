import React from 'react';
import CityLandingPage from '@/components/pages/CityLandingPage';
import { EXPERIENCE_FLOOR } from '@/lib/utils';
import { CPF_ANSWER } from '@/data/funding';

const OTHER_CITIES = [
  { name: 'Fréjus · Saint-Raphaël', path: '/cours-anglais-frejus-saint-raphael' },
  { name: 'Cannes', path: '/cours-anglais-cannes' },
  { name: 'Antibes', path: '/cours-anglais-antibes' },
  { name: 'Sophia Antipolis', path: '/cours-anglais-sophia-antipolis' },
];

const CoursAnglaisNice = () => (
  <CityLandingPage
    remote
    seo={{
      title: "Cours d'anglais à Nice : formation et cours particuliers",
      description: "Formation et cours particuliers d'anglais pour Nice et la métropole, en visio avec un formateur britannique certifié FPA. Adultes, entreprises, étudiants.",
      canonical: "https://www.antonyaddy.com/cours-anglais-nice",
      image: "/og/cours-anglais-nice.jpg",
      geoRegion: "FR-06",
      geoPlacename: "Nice, Alpes-Maritimes, France",
    }}
    city="Nice"
    h1="Cours d'anglais à Nice, en visio avec un formateur britannique"
    intro="Des cours d'anglais sur mesure pour les entreprises, cadres, particuliers et étudiants de Nice et de la métropole, en visio, en direct avec votre formateur. En présentiel, j'interviens à Nice pour les centres de formation et les écoles privées, notamment l'École Du Journalisme de Nice."
    localSections={[
      {
        h2: "Pourquoi l'anglais est incontournable à Nice",
        body: "Nice est l'une des grandes portes d'entrée internationales de la France : son aéroport figure parmi les plus fréquentés du pays et déverse chaque année une clientèle venue du monde entier. La ville vit du tourisme, de l'hôtellerie et du tourisme d'affaires — congrès, salons et événements professionnels rythment le calendrier au palais des congrès comme dans les grands hôtels du bord de mer. Dans tous ces secteurs, l'anglais est tout simplement la langue de travail.\n\nÀ cette économie de l'accueil s'ajoute un écosystème en pleine croissance autour de la plaine du Var et des pôles d'innovation niçois, où les équipes techniques et commerciales collaborent régulièrement avec des interlocuteurs étrangers. Que vous soyez dans l'hôtellerie, l'événementiel, la santé, le commerce ou la tech, je cible l'anglais dont vous avez réellement besoin au quotidien.",
      },
      {
        h2: "Étudiants et enseignement supérieur niçois",
        body: "Nice concentre un grand nombre d'établissements du supérieur, et l'anglais y est devenu déterminant : examens, certifications, mobilité internationale, entretiens et poursuite d'études. J'enseigne notamment à l'École Du Journalisme de Nice, et j'accompagne en visio des étudiants — universités, écoles de commerce, prépas — sur l'anglais académique comme sur l'anglais professionnel qui fera la différence à l'embauche.",
      },
      {
        h2: "Cours particuliers d'anglais pour adultes à Nice, en visio",
        body: "Pour les particuliers et les cadres niçois, les cours particuliers se font en visio, en direct avec moi : pas une application ni des vidéos enregistrées. Vous parlez, je vous corrige, et chaque séance reprend ce qui bloquait la précédente. Les objectifs sont les vôtres : reprendre confiance à l'oral, préparer un entretien ou un TOEIC, voyager, travailler avec des collègues anglophones. Les horaires s'adaptent, y compris tôt le matin ou le soir, et le tarif fait l'objet d'un devis après le premier échange, gratuit.",
      },
      {
        h2: "Formation d'anglais professionnel à Nice, et son financement",
        body: "Pour une entreprise niçoise, je fournis une convention de formation et je construis le programme sur les situations de vos équipes : accueil, réunions, appels, présentations, écrits. Pour utiliser un CPF, un OPCO ou France Travail, je forme aussi via l'Association ITEC, organisme certifié Qualiopi : sa formation « Anglais professionnel », qui prépare la certification CLOE, a lieu en présentiel à Grasse.\n\nEn présentiel, j'interviens à Nice pour les centres de formation et les écoles privées, comme l'École Du Journalisme de Nice.",
      },
    ]}
    whoIAm={`Antony Addy, formateur d'anglais natif britannique, certifié FPA, plus de ${EXPERIENCE_FLOOR} ans d'expérience. Basé à Fréjus, j'enseigne aussi à l'École Du Journalisme de Nice, et j'interviens à Nice pour des centres de formation et des écoles privées.`}
    howItWorks="Les séances se font en visio, sur ordinateur, tablette ou téléphone. Tout commence par un premier échange gratuit pour faire le point sur votre niveau et vos objectifs ; je vous propose ensuite un programme et un rythme adaptés. Planning souple, y compris tôt le matin ou en fin de journée pour les cadres."
    areaServed={['Nice', 'Saint-Laurent-du-Var', 'Cagnes-sur-Mer', 'Villefranche-sur-Mer', 'Beaulieu-sur-Mer']}
    faqs={[
      { q: "Vous déplacez-vous à Nice ?", a: "Pour les centres de formation et les écoles privées, oui. Pour les entreprises, cadres, particuliers et étudiants niçois, les cours se font en visio : même formateur, même programme sur mesure, sans trajet." },
      { q: "Travaillez-vous avec des entreprises niçoises ?", a: "Oui, à distance, dans le cadre d'une convention de formation. Voir la page entreprise pour le détail." },
      { q: "Donnez-vous des cours particuliers d'anglais à Nice ?", a: "Oui, en visio : des cours particuliers en direct, à vos horaires, pour les adultes, les professionnels et les étudiants du supérieur. Le premier échange est gratuit." },
      { q: "Ma formation peut-elle être financée ?", a: CPF_ANSWER },
      { q: "Cours étudiants à Nice ?", a: "Oui : j'enseigne à l'École Du Journalisme de Nice, et j'accompagne en visio des étudiants d'universités, d'écoles et de prépas." },
    ]}
    otherCities={OTHER_CITIES}
  />
);

export default CoursAnglaisNice;
