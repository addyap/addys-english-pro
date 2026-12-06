import React from 'react';
import CityLandingPage from '@/components/pages/CityLandingPage';
import { EXPERIENCE_FLOOR } from '@/lib/utils';

const OTHER_CITIES = [
  { name: 'Fréjus', path: '/cours-anglais-frejus' },
  { name: 'Cannes', path: '/cours-anglais-cannes' },
  { name: 'Antibes', path: '/cours-anglais-antibes' },
  { name: 'Nice', path: '/cours-anglais-nice' },
  { name: 'Sophia Antipolis', path: '/cours-anglais-sophia-antipolis' },
];

const CoursAnglaisSaintRaphael = () => (
  <CityLandingPage
    launchFilm
    seo={{
      title: "Cours d'anglais Saint-Raphaël — Formateur britannique",
      description: "Cours d'anglais à Saint-Raphaël, Boulouris, Agay et Valescure. Formateur britannique certifié FPA, basé à Fréjus. Nouveau dès janvier 2027 : petits groupes.",
      canonical: "https://www.antonyaddy.com/cours-anglais-saint-raphael",
      image: "/og/cours-anglais-saint-raphael.jpg",
      geoRegion: "FR-83",
      geoPlacename: "Saint-Raphaël, Var, France",
    }}
    city="Saint-Raphaël"
    h1="Apprenez l'anglais à Saint-Raphaël avec un formateur britannique"
    intro="Basé à Fréjus, juste à côté, je donne des cours d'anglais sur mesure à Saint-Raphaël et dans ses quartiers : centre-ville, Boulouris, Valescure, Agay et Anthéor. En présentiel chez vous ou dans vos locaux, ou à distance, avec un programme construit autour de vos objectifs. Nouveau dès janvier 2027 : des cours en petits groupes."
    localSections={[
      {
        h2: "L'anglais au travail à Saint-Raphaël",
        body: "Entre Port Santa Lucia, le Vieux-Port, les plages et les calanques de l'Estérel, Saint-Raphaël vit en grande partie au rythme d'une clientèle internationale. Hôtels, restaurants, agences immobilières, métiers du nautisme, commerces et activités de loisirs accueillent chaque saison des visiteurs anglophones, et de nombreux propriétaires étrangers vivent ici à l'année.\n\nPour ces métiers, l'anglais se joue dans des situations très concrètes : accueillir un client, présenter un bien ou une prestation, gérer une réservation ou une réclamation, répondre à un e-mail sans y passer une heure. C'est sur ces situations que je construis les séances, avec le vocabulaire de votre secteur, plutôt qu'autour de règles apprises hors contexte.",
      },
      {
        h2: "Pour les particuliers aussi",
        body: "Beaucoup de mes apprenants raphaëlois apprennent l'anglais pour eux : voyager sans dépendre d'un traducteur, échanger avec des voisins ou une famille anglophones, reprendre confiance après des années sans pratiquer, ou préparer un TOEIC ou un Cambridge pour un projet professionnel. Le format s'adapte : séances individuelles à domicile, petit groupe entre amis ou collègues, ou visio pour garder la régularité quand l'emploi du temps se resserre en saison.",
      },
    ]}
    whoIAm={`Antony Addy, formateur d'anglais natif britannique, certifié Formateur Professionnel d'Adultes (FPA), plus de ${EXPERIENCE_FLOOR} ans d'expérience. Installé à Fréjus, à quelques minutes de Saint-Raphaël, je me déplace chez vous ou dans vos locaux, sans frais de déplacement à rallonge.`}
    howItWorks="Tout commence par un premier échange gratuit pour faire le point sur votre niveau et vos objectifs ; vous pouvez aussi passer le test de positionnement en ligne avant. Je vous propose ensuite un programme et un rythme adaptés, en présentiel à Saint-Raphaël ou à distance. Le planning s'ajuste à vos contraintes, y compris en pleine saison touristique."
    areaServed={['Saint-Raphaël', 'Boulouris', 'Agay', 'Anthéor', 'Valescure', 'Fréjus']}
    faqs={[
      { q: "Proposez-vous des cours en petit groupe ?", a: "Oui, c'est la nouveauté de janvier 2027 : des cours d'anglais en petits groupes à Fréjus et Saint-Raphaël, ouverts aux particuliers comme aux professionnels. Parlons-en lors du premier échange, offert, pour trouver le groupe qui correspond à votre niveau." },
      { q: "Vous déplacez-vous à Agay, Boulouris ou Valescure ?", a: "Oui. J'interviens dans toute la commune de Saint-Raphaël, du centre-ville à Agay et Anthéor, ainsi qu'à Fréjus et dans les communes voisines de l'Est-Var." },
      { q: "Proposez-vous des cours pour les professionnels du tourisme ?", a: "Oui : hôtellerie, restauration, immobilier, nautisme, commerce. Les séances portent sur les situations réelles de votre métier, avec le vocabulaire de votre secteur, et peuvent être organisées hors saison ou en intensif avant l'été." },
      { q: "Les cours peuvent-ils être pris en charge par mon entreprise ?", a: "Oui. En tant qu'organisme de formation déclaré, je fournis une convention de formation à votre employeur. Ces formations ne sont pas éligibles au CPF : elles sont financées par l'entreprise ou à titre personnel." },
    ]}
    otherCities={OTHER_CITIES}
  />
);

export default CoursAnglaisSaintRaphael;
