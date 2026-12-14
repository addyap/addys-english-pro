import React from 'react';
import CityLandingPage from '@/components/pages/CityLandingPage';
import { EXPERIENCE_FLOOR } from '@/lib/utils';

const OTHER_CITIES = [
  { name: 'Fréjus · Saint-Raphaël', path: '/cours-anglais-frejus-saint-raphael' },
  { name: 'Nice', path: '/cours-anglais-nice' },
  { name: 'Antibes', path: '/cours-anglais-antibes' },
  { name: 'Sophia Antipolis', path: '/cours-anglais-sophia-antipolis' },
];

const CoursAnglaisCannes = () => (
  <CityLandingPage
    remote
    seo={{
      title: "Cours d'anglais Cannes — en visio avec un formateur britannique",
      description: "Cours d'anglais en visio pour Cannes, Mougins, Mandelieu et Le Cannet, avec un formateur britannique certifié FPA. Préparation aux salons et événements.",
      canonical: "https://www.antonyaddy.com/cours-anglais-cannes",
      image: "/og/cours-anglais-cannes.jpg",
      geoRegion: "FR-06",
      geoPlacename: "Cannes, Alpes-Maritimes, France",
    }}
    city="Cannes"
    h1="Cours d'anglais à Cannes, en visio avec un formateur britannique"
    intro="Des cours d'anglais sur mesure pour Cannes et le bassin cannois (Mougins, Mandelieu, Le Cannet), en visio, en direct avec votre formateur, et adaptés à votre profil et vos objectifs. En présentiel, j'interviens pour les centres de formation et les écoles privées."
    localSections={[
      {
        h2: "Cannes, une ville d'événements internationaux",
        body: "Peu de villes de cette taille reçoivent autant d'événements mondiaux que Cannes : le Festival du film, mais aussi les grands rendez-vous professionnels de l'immobilier, du contenu audiovisuel et de la communication qui remplissent le Palais des Festivals une bonne partie de l'année. Ces temps forts attirent des délégations venues du monde entier, et l'économie locale — hôtellerie de luxe, restauration, commerce haut de gamme, événementiel, yachting — fonctionne alors intégralement en anglais.\n\nPour les professionnels cannois, l'enjeu n'est pas seulement de comprendre l'anglais, mais de le parler avec aisance et assurance dans des situations à forte pression : accueillir un client exigeant, négocier, présenter, gérer un imprévu en direct. C'est exactement le type de compétence que je fais travailler, à partir de vos situations réelles.",
      },
      {
        h2: "Une préparation ciblée avant vos temps forts",
        body: "Beaucoup de mes clients du bassin cannois cherchent une montée en puissance avant une échéance précise : un salon, une prise de parole, une série de rendez-vous internationaux. Je propose des formats intensifs de préparation, centrés sur la prise de parole, la négociation et l'anglais de la relation client. Le planning s'adapte aux périodes de forte activité — y compris tôt le matin ou en fin de journée — et la formule distance permet de garder le rythme même en pleine saison événementielle.",
      },
    ]}
    whoIAm={`Antony Addy, formateur d'anglais natif britannique, certifié FPA, plus de ${EXPERIENCE_FLOOR} ans d'expérience. Basé à Fréjus, j'accompagne en visio des entreprises, cadres et particuliers du bassin cannois, et j'interviens en présentiel pour des centres de formation et des écoles privées.`}
    howItWorks="Les séances se font en visio. Tout commence par un premier échange gratuit, puis un programme construit autour de votre situation. Planning souple, particulièrement utile pendant les périodes de forte activité événementielle à Cannes."
    areaServed={['Cannes', 'Mougins', 'Mandelieu-la-Napoule', 'Le Cannet', 'Vallauris']}
    faqs={[
      { q: "Vous déplacez-vous à Cannes ?", a: "Pour les centres de formation et les écoles privées, oui. Pour les entreprises, cadres et particuliers du bassin cannois (Cannes, Mougins, Mandelieu, Le Cannet), les cours se font en visio : même programme sur mesure, sans trajet." },
      { q: "Préparation à des événements professionnels (festivals, salons) ?", a: "Oui, je prépare régulièrement des clients à des prises de parole, négociations ou interactions clients dans le cadre d'événements internationaux." },
      { q: "Cours pour particuliers à Cannes ?", a: "Oui, en visio, à vos horaires." },
    ]}
    otherCities={OTHER_CITIES}
  />
);

export default CoursAnglaisCannes;
