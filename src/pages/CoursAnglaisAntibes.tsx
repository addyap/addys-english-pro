import React from 'react';
import CityLandingPage from '@/components/pages/CityLandingPage';
import { EXPERIENCE_FLOOR } from '@/lib/utils';
import { CPF_ANSWER } from '@/data/funding';

const OTHER_CITIES = [
  { name: 'Fréjus · Saint-Raphaël', path: '/cours-anglais-frejus-saint-raphael' },
  { name: 'Nice', path: '/cours-anglais-nice' },
  { name: 'Cannes', path: '/cours-anglais-cannes' },
  { name: 'Sophia Antipolis', path: '/cours-anglais-sophia-antipolis' },
];

const CoursAnglaisAntibes = () => (
  <CityLandingPage
    remote
    seo={{
      title: "Cours d'anglais à Antibes : formation et cours en visio",
      description: "Cours d'anglais et formation pour Antibes et Juan-les-Pins, en visio avec un formateur britannique certifié FPA : yachting, entreprises. CPF possible.",
      canonical: "https://www.antonyaddy.com/cours-anglais-antibes",
      image: "/og/cours-anglais-antibes.jpg",
      geoRegion: "FR-06",
      geoPlacename: "Antibes, Alpes-Maritimes, France",
    }}
    city="Antibes"
    h1="Cours d'anglais à Antibes, en visio avec un formateur britannique"
    intro="Des cours d'anglais sur mesure pour Antibes, Juan-les-Pins et le bassin antibois, en visio, en direct avec votre formateur, et conçus autour de votre situation et de vos objectifs. En présentiel, j'interviens pour les centres de formation et les écoles privées."
    localSections={[
      {
        h2: "Antibes, un pôle du yachting où l'anglais est la langue de travail",
        body: "Avec le port Vauban, Antibes abrite l'une des plus grandes marinas d'Europe et un véritable écosystème autour du yachting : équipages, sociétés de gestion, brokers, chantiers de refit et services associés. Dans ce milieu profondément international, l'anglais n'est pas optionnel — c'est la langue quotidienne du travail, à l'écrit comme à l'oral. Les professionnels de la mer qui veulent progresser dans le secteur, ou simplement communiquer sereinement avec équipages et propriétaires, ont besoin d'un anglais fluide et opérationnel.\n\nAu-delà du nautisme, le bassin antibois mêle tourisme (Juan-les-Pins), technologies autour de Biot et une clientèle résidentielle très internationale. J'adapte le vocabulaire et les mises en situation à votre univers professionnel précis plutôt qu'à un programme générique.",
      },
      {
        h2: "Une communauté internationale, des besoins très concrets",
        body: "Antibes compte une importante communauté d'expatriés et de professionnels francophones travaillant en anglais au quotidien. Les besoins que je rencontre le plus souvent : gagner en aisance à l'oral, sécuriser les échanges écrits professionnels, et lever le blocage qui empêche de parler spontanément. Je travaille en visio aussi bien avec des particuliers qu'avec des entreprises antiboises, dans le cadre d'une convention de formation.",
      },
      {
        h2: "Formation d'anglais à Antibes : entreprise, CPF ou OPCO",
        body: "Pour une entreprise antiboise, chantier, société de gestion de yachts, hôtel ou cabinet, je fournis une convention de formation et je construis le programme sur les situations de vos équipes. Pour utiliser un CPF, un OPCO ou France Travail, je forme aussi via l'Association ITEC, organisme certifié Qualiopi basé à Valbonne : sa formation « Anglais professionnel », qui prépare la certification CLOE, a lieu en présentiel à Grasse.\n\nEn présentiel, j'interviens aussi pour les centres de formation et les écoles privées, de Toulon à Nice.",
      },
      {
        h2: "Cours particuliers d'anglais en visio pour Antibes et Juan-les-Pins",
        body: "Les cours particuliers se font en visio, en direct avec moi, à vos horaires : tôt le matin, à midi ou le soir, et en dehors des rotations si vous travaillez sur un yacht. Chaque séance part de vos objectifs, laisse une large place à l'oral et reprend ce qui bloque d'une fois sur l'autre. Ils s'adressent aux adultes, aux professionnels et aux étudiants du supérieur ; le tarif fait l'objet d'un devis après le premier échange, gratuit.",
      },
    ]}
    whoIAm={`Antony Addy, formateur d'anglais natif britannique, certifié FPA, plus de ${EXPERIENCE_FLOOR} ans d'expérience. Basé à Fréjus, j'accompagne en visio des professionnels, particuliers et étudiants d'Antibes, et j'interviens en présentiel pour des centres de formation et des écoles privées.`}
    howItWorks="Les séances se font en visio. Tout commence par un premier échange gratuit pour définir un programme adapté. Planning souple, y compris en pleine saison. Pour les entreprises antiboises, convention de formation."
    areaServed={['Antibes', 'Juan-les-Pins', 'Biot', 'Vallauris', 'Villeneuve-Loubet']}
    faqs={[
      { q: "Vous déplacez-vous à Antibes ?", a: "Pour les centres de formation et les écoles privées, oui. Pour les professionnels et particuliers du bassin antibois (Antibes, Juan-les-Pins, Biot, Vallauris, Villeneuve-Loubet), les cours se font en visio, à vos horaires." },
      { q: "Cours sur la communauté internationale d'Antibes ?", a: "Oui, j'accompagne souvent des profils internationaux installés sur la Côte d'Azur — francophones travaillant en anglais, ou expatriés ayant besoin de pratique professionnelle." },
      { q: "Formation entreprise à Antibes ?", a: "Oui, en visio, dans le cadre d'une convention de formation. Voir la page entreprise pour le détail." },
      { q: "Donnez-vous des cours particuliers d'anglais à Antibes ?", a: "Oui, en visio : des cours particuliers en direct, à vos horaires, pour les adultes, les professionnels et les étudiants du supérieur. Le premier échange est gratuit." },
      { q: "Ma formation peut-elle être financée ?", a: CPF_ANSWER },
    ]}
    otherCities={OTHER_CITIES}
  />
);

export default CoursAnglaisAntibes;
