import React from 'react';
import CityLandingPage from '@/components/pages/CityLandingPage';
import { EXPERIENCE_FLOOR } from '@/lib/utils';
import { CPF_ANSWER } from '@/data/funding';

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
      title: "Cours d'anglais à Cannes : formation et cours en visio",
      description: "Cours d'anglais et formation pour Cannes, Mougins, Mandelieu et Le Cannet : en visio avec un formateur britannique certifié FPA. CPF et OPCO possibles.",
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
      {
        h2: "Une formation d'anglais pour Cannes, et comment la financer",
        body: "Je suis organisme de formation déclaré : pour une entreprise cannoise, je fournis une convention de formation, et le programme est construit sur les situations de vos équipes. Pour utiliser un CPF, un OPCO ou France Travail, je forme aussi via l'Association ITEC, organisme certifié Qualiopi : sa formation « Anglais professionnel », qui prépare la certification CLOE, a lieu en présentiel à Grasse, à une vingtaine de minutes de Cannes.\n\nC'est aussi le cadre de mes interventions en présentiel dans les Alpes-Maritimes : centres de formation et écoles privées font appel à moi pour animer leurs cours d'anglais, de Toulon à Nice.",
      },
      {
        h2: "Cours particuliers d'anglais en visio, depuis Cannes",
        body: "Pour les particuliers, cadres et indépendants du bassin cannois, les cours particuliers se font en visio, en direct avec moi : pas une application ni des vidéos enregistrées. Chaque séance part de vos objectifs, laisse une large place à l'oral et reprend ce qui bloque d'une fois sur l'autre. Les horaires s'adaptent, tôt le matin, à midi ou le soir, et le tarif fait l'objet d'un devis après le premier échange, gratuit.",
      },
    ]}
    whoIAm={`Antony Addy, formateur d'anglais natif britannique, certifié FPA, plus de ${EXPERIENCE_FLOOR} ans d'expérience. Basé à Fréjus, j'accompagne en visio des entreprises, cadres et particuliers du bassin cannois, et j'interviens en présentiel pour des centres de formation et des écoles privées.`}
    howItWorks="Les séances se font en visio. Tout commence par un premier échange gratuit, puis un programme construit autour de votre situation. Planning souple, particulièrement utile pendant les périodes de forte activité événementielle à Cannes."
    areaServed={['Cannes', 'Mougins', 'Mandelieu-la-Napoule', 'Le Cannet', 'Vallauris']}
    faqs={[
      { q: "Vous déplacez-vous à Cannes ?", a: "Pour les centres de formation et les écoles privées, oui. Pour les entreprises, cadres et particuliers du bassin cannois (Cannes, Mougins, Mandelieu, Le Cannet), les cours se font en visio : même programme sur mesure, sans trajet." },
      { q: "Préparation à des événements professionnels (festivals, salons) ?", a: "Oui, je prépare régulièrement des clients à des prises de parole, négociations ou interactions clients dans le cadre d'événements internationaux." },
      { q: "Donnez-vous des cours particuliers d'anglais à Cannes ?", a: "Oui, en visio : des cours particuliers en direct, à vos horaires, pour les adultes, les professionnels et les étudiants du supérieur. Le programme part de votre niveau et de vos objectifs, et le premier échange est gratuit." },
      { q: "Ma formation peut-elle être financée ?", a: CPF_ANSWER },
    ]}
    otherCities={OTHER_CITIES}
  />
);

export default CoursAnglaisCannes;
