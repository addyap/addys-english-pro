import React from 'react';
import CityLandingPage from '@/components/pages/CityLandingPage';
import { EXPERIENCE_FLOOR } from '@/lib/utils';

const OTHER_CITIES = [
  { name: 'Fréjus', path: '/cours-anglais-frejus' },
  { name: 'Saint-Raphaël', path: '/cours-anglais-saint-raphael' },
  { name: 'Cannes', path: '/cours-anglais-cannes' },
  { name: 'Antibes', path: '/cours-anglais-antibes' },
  { name: 'Sophia Antipolis', path: '/cours-anglais-sophia-antipolis' },
];

const CoursAnglaisNice = () => (
  <CityLandingPage
    remote
    seo={{
      title: "Cours d'anglais Nice — en visio avec un formateur britannique",
      description: "Cours d'anglais en visio pour Nice et la métropole niçoise, avec un formateur britannique certifié FPA. Entreprises, cadres, particuliers, étudiants.",
      canonical: "https://www.antonyaddy.com/cours-anglais-nice",
      image: "/og/cours-anglais-nice.jpg",
      geoRegion: "FR-06",
      geoPlacename: "Nice, Alpes-Maritimes, France",
    }}
    city="Nice"
    h1="Apprenez l'anglais à Nice avec un formateur britannique"
    intro="Des cours d'anglais sur mesure pour les entreprises, cadres, particuliers et étudiants de Nice et de la métropole, en visio, en direct avec votre formateur. En présentiel, j'interviens à Nice pour les organismes de formation et les écoles, notamment l'École Du Journalisme de Nice."
    localSections={[
      {
        h2: "Pourquoi l'anglais est incontournable à Nice",
        body: "Nice est l'une des grandes portes d'entrée internationales de la France : son aéroport figure parmi les plus fréquentés du pays et déverse chaque année une clientèle venue du monde entier. La ville vit du tourisme, de l'hôtellerie et du tourisme d'affaires — congrès, salons et événements professionnels rythment le calendrier au palais des congrès comme dans les grands hôtels du bord de mer. Dans tous ces secteurs, l'anglais est tout simplement la langue de travail.\n\nÀ cette économie de l'accueil s'ajoute un écosystème en pleine croissance autour de la plaine du Var et des pôles d'innovation niçois, où les équipes techniques et commerciales collaborent régulièrement avec des interlocuteurs étrangers. Que vous soyez dans l'hôtellerie, l'événementiel, la santé, le commerce ou la tech, je cible l'anglais dont vous avez réellement besoin au quotidien.",
      },
      {
        h2: "Étudiants et enseignement supérieur niçois",
        body: "Nice concentre un grand nombre d'établissements du supérieur, et l'anglais y est devenu déterminant : examens, certifications, mobilité internationale, entretiens et poursuite d'études. J'enseigne notamment à l'École Du Journalisme de Nice, et j'accompagne en visio des étudiants — universités, écoles de commerce, prépas — sur l'anglais académique comme sur l'anglais professionnel qui fera la différence à l'embauche.",
      },
    ]}
    whoIAm={`Antony Addy, formateur d'anglais natif britannique, certifié FPA, plus de ${EXPERIENCE_FLOOR} ans d'expérience. Basé à Fréjus, j'enseigne aussi à l'École Du Journalisme de Nice, et j'interviens à Nice pour des organismes de formation.`}
    howItWorks="Les séances se font en visio, sur ordinateur, tablette ou téléphone. Tout commence par un premier échange gratuit pour faire le point sur votre niveau et vos objectifs ; je vous propose ensuite un programme et un rythme adaptés. Planning souple, y compris tôt le matin ou en fin de journée pour les cadres."
    areaServed={['Nice', 'Saint-Laurent-du-Var', 'Cagnes-sur-Mer', 'Villefranche-sur-Mer', 'Beaulieu-sur-Mer']}
    faqs={[
      { q: "Vous déplacez-vous à Nice ?", a: "Pour les organismes de formation et les écoles, oui. Pour les entreprises, cadres, particuliers et étudiants niçois, les cours se font en visio : même formateur, même programme sur mesure, sans trajet." },
      { q: "Travaillez-vous avec des entreprises niçoises ?", a: "Oui, à distance, dans le cadre d'une convention de formation. Voir la page entreprise pour le détail." },
      { q: "Cours étudiants à Nice ?", a: "Oui : j'enseigne à l'École Du Journalisme de Nice, et j'accompagne en visio des étudiants d'universités, d'écoles et de prépas." },
    ]}
    otherCities={OTHER_CITIES}
  />
);

export default CoursAnglaisNice;
