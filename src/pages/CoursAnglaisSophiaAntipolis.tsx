import React from 'react';
import CityLandingPage from '@/components/pages/CityLandingPage';
import { EXPERIENCE_FLOOR } from '@/lib/utils';
import { CPF_ANSWER } from '@/data/funding';

const OTHER_CITIES = [
  { name: 'Fréjus · Saint-Raphaël', path: '/cours-anglais-frejus-saint-raphael' },
  { name: 'Nice', path: '/cours-anglais-nice' },
  { name: 'Cannes', path: '/cours-anglais-cannes' },
  { name: 'Antibes', path: '/cours-anglais-antibes' },
];

const CoursAnglaisSophiaAntipolis = () => (
  <CityLandingPage
    remote
    seo={{
      title: "Cours d'anglais Sophia Antipolis : formation en entreprise",
      description: "Cours et formations d'anglais en visio pour les équipes tech de Sophia Antipolis, avec un formateur britannique certifié FPA. Convention, CPF ou OPCO.",
      canonical: "https://www.antonyaddy.com/cours-anglais-sophia-antipolis",
      image: "/og/cours-anglais-sophia-antipolis.jpg",
      geoRegion: "FR-06",
      geoPlacename: "Sophia Antipolis, Alpes-Maritimes, France",
    }}
    city="Sophia Antipolis"
    h1="Cours d'anglais à Sophia Antipolis, en visio avec un formateur britannique"
    intro="Des cours d'anglais sur mesure pour les professionnels et entreprises de Sophia Antipolis, premier technopôle d'Europe, en visio : un format particulièrement adapté aux équipes internationales et aux environnements technologiques. En présentiel, j'interviens pour les centres de formation et les écoles privées."
    localSections={[
      {
        h2: "Le premier technopôle d'Europe fonctionne en anglais",
        body: "Sophia Antipolis rassemble des milliers d'entreprises et de laboratoires sur les télécoms, l'informatique, les sciences de la vie et la R&D, avec une très forte densité de groupes internationaux. Dans ces environnements, l'anglais est de fait la langue de travail : réunions d'équipe, échanges avec les sièges à l'étranger, documentation technique et recrutement de profils venus de toute l'Europe. Un ingénieur ou un chef de projet peut maîtriser parfaitement son métier tout en perdant en impact dès qu'il faut le présenter en anglais.\n\nC'est précisément là que j'interviens. Je ne fais pas un cours d'anglais général : je travaille l'anglais tel qu'il est utilisé sur le plateau — animer un stand-up, présenter une architecture technique, participer à une code review, rédiger une spec claire, ou échanger avec une équipe distribuée sur plusieurs pays.",
      },
      {
        h2: "Des formats pensés pour les équipes tech internationales",
        body: "J'interviens en visio, une formule qui fonctionne particulièrement bien pour les équipes réparties entre la France et d'autres pays. Sessions individuelles pour les managers et référents, ou ateliers collectifs pour monter le niveau d'une équipe entière. Le tout dans le cadre d'une convention de formation classique, avec un contenu calé sur votre stack, vos process et vos échéances.",
      },
    ]}
    whoIAm={`Antony Addy, formateur d'anglais natif britannique, certifié FPA, plus de ${EXPERIENCE_FLOOR} ans d'expérience. Basé à Fréjus, j'accompagne en visio des équipes techniques, R&D et des profils internationaux de Sophia Antipolis.`}
    howItWorks="Les séances se font en visio, ce qui fonctionne particulièrement bien pour les équipes distribuées. Premier échange gratuit. Convention de formation pour les entreprises. Programmes adaptés aux contextes tech : standups en anglais, présentations techniques, communication avec équipes internationales, documentation."
    areaServed={['Sophia Antipolis', 'Valbonne', 'Mougins', 'Antibes', 'Biot']}
    faqs={[
      { q: "Travaillez-vous avec des équipes tech / R&D ?", a: "Oui, c'est une grande partie de mon activité sur Sophia. Standups, présentations techniques, communication écrite (specs, docs, code review) — j'adapte le contenu à votre stack et à vos process." },
      { q: "Formats possibles pour une équipe internationale ?", a: "Sessions individuelles ou ateliers collectifs, en visio : idéal pour les équipes mixtes France / autres pays. Convention de formation classique." },
      { q: "Proposez-vous des cours individuels ?", a: "Oui : des cours particuliers en visio pour un manager, un ingénieur ou un chef de projet, à des horaires qui s'insèrent dans la journée de travail. Le programme part de vos réunions, présentations et écrits réels." },
      { q: "Ma formation peut-elle être financée ?", a: CPF_ANSWER },
      { q: "Intervention dans nos locaux ?", a: "Les formations pour les entreprises de Sophia Antipolis se font en visio. En présentiel, j'interviens pour les centres de formation et les écoles privées." },
    ]}
    otherCities={OTHER_CITIES}
  />
);

export default CoursAnglaisSophiaAntipolis;
