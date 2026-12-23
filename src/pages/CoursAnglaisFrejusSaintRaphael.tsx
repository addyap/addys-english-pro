import React from 'react';
import CityLandingPage from '@/components/pages/CityLandingPage';
import { EXPERIENCE_FLOOR } from '@/lib/utils';

// Fréjus and Saint-Raphaël are one area for in-person lessons, so they share
// one page. The old /cours-anglais-frejus and /cours-anglais-saint-raphael
// addresses redirect here (vercel.json).

const OTHER_CITIES = [
  { name: 'Cannes', path: '/cours-anglais-cannes' },
  { name: 'Antibes', path: '/cours-anglais-antibes' },
  { name: 'Nice', path: '/cours-anglais-nice' },
  { name: 'Sophia Antipolis', path: '/cours-anglais-sophia-antipolis' },
];

const CoursAnglaisFrejusSaintRaphael = () => (
  <CityLandingPage
    launchFilm
    seo={{
      title: "Cours d'anglais Fréjus, Saint-Raphaël : cours particuliers",
      description: "Cours particuliers d'anglais à Fréjus et Saint-Raphaël, à domicile, en entreprise ou en visio, avec un formateur britannique certifié FPA. Devis gratuit.",
      canonical: "https://www.antonyaddy.com/cours-anglais-frejus-saint-raphael",
      image: "/og/cours-anglais-frejus-saint-raphael.jpg",
      // FR-83 = Var. The home base: the one page where local signals matter most.
      geoRegion: "FR-83",
      geoPlacename: "Fréjus, Saint-Raphaël, Var, France",
    }}
    city="Fréjus et Saint-Raphaël"
    h1="Cours d'anglais à Fréjus et Saint-Raphaël, avec un formateur britannique"
    intro="Basé à Fréjus, je donne des cours d'anglais sur mesure à Fréjus, à Saint-Raphaël (centre-ville, Boulouris, Valescure, Agay, Anthéor) et dans l'Est-Var : Roquebrune-sur-Argens, Puget-sur-Argens, Les Adrets-de-l'Estérel. En cours particuliers ou en groupe, dans vos locaux, chez vous ou à distance, avec un programme construit autour de vos objectifs. Nouveau dès janvier 2027 : des cours en petits groupes."
    localSections={[
      {
        h2: "L'anglais au travail entre Fréjus et Saint-Raphaël",
        body: "Entre Port-Fréjus, Port Santa Lucia, le Vieux-Port, les plages et les calanques de l'Estérel, le bassin vit en grande partie au rythme d'une clientèle internationale. Hôtels, restaurants, agences immobilières, métiers du nautisme, commerces et activités de loisirs accueillent chaque saison des visiteurs anglophones, et de nombreux propriétaires étrangers vivent ici à l'année. À côté de cette économie touristique, le tissu local est fait de TPE, de PME et de professions libérales qui échangent de plus en plus avec des clients, fournisseurs ou partenaires à l'étranger.\n\nPour ces métiers, l'anglais se joue dans des situations très concrètes : accueillir un client, présenter un bien ou une prestation, gérer une réservation ou une réclamation, répondre à un e-mail sans y passer une heure, tenir une conversation au téléphone. C'est sur ces situations que je construis les séances, avec le vocabulaire de votre secteur, plutôt qu'autour de règles apprises hors contexte.",
      },
      {
        h2: "Cours particuliers d'anglais à Fréjus et Saint-Raphaël",
        body: "Un cours particulier, c'est une séance entièrement construite pour vous : votre niveau, vos objectifs, votre rythme. Je me déplace à votre domicile, dans vos locaux ou sur un lieu neutre à Fréjus, à Saint-Raphaël et dans les communes voisines ; la visio prend le relais quand l'emploi du temps se resserre en saison. Chaque séance laisse une large place à l'oral : vous parlez, je vous corrige et je reprends ce qui bloque d'une fois sur l'autre.\n\nMes cours particuliers s'adressent aux adultes, aux professionnels et aux étudiants du supérieur. Beaucoup apprennent l'anglais pour eux : voyager sans dépendre d'un traducteur, échanger avec des voisins ou une famille anglophones, reprendre confiance après des années sans pratiquer. D'autres préparent un TOEIC, un Linguaskill ou un Cambridge pour un projet professionnel, un entretien ou une mobilité. Le tarif dépend du nombre et de la durée des séances : je vous envoie un devis après le premier échange, gratuit.",
      },
      {
        h2: "Un formateur ancré localement, pas un passage ponctuel",
        body: "Fréjus est ma ville de résidence, à quelques minutes de Saint-Raphaël. Concrètement, cela veut dire une vraie disponibilité, pas de frais de déplacement à rallonge, et une connaissance du terrain : je me déplace facilement dans vos locaux, à votre domicile ou sur un lieu neutre, à Fréjus, à Saint-Raphaël et dans les communes voisines. Cette proximité permet une régularité difficile à obtenir avec un formateur venu de loin.",
      },
    ]}
    whoIAm={`Antony Addy, formateur d'anglais natif britannique, certifié Formateur Professionnel d'Adultes (FPA), plus de ${EXPERIENCE_FLOOR} ans d'expérience. Basé à Fréjus, j'interviens directement chez vous ou dans vos locaux à Fréjus, à Saint-Raphaël et dans tout l'Est-Var. J'enseigne également à l'École Du Journalisme de Nice.`}
    howItWorks="Tout commence par un premier échange gratuit pour faire le point sur votre niveau et vos objectifs ; vous pouvez aussi passer le test de positionnement en ligne avant. Je vous propose ensuite un programme et un rythme adaptés, en présentiel à Fréjus, à Saint-Raphaël et alentours, ou à distance. Le planning s'ajuste à vos contraintes, y compris en pleine saison touristique."
    areaServed={['Fréjus', 'Saint-Raphaël', 'Boulouris', 'Agay', 'Valescure', 'Roquebrune-sur-Argens', 'Puget-sur-Argens', "Les Adrets-de-l'Estérel"]}
    faqs={[
      { q: "Proposez-vous des cours en petit groupe ?", a: "Oui, c'est la nouveauté de janvier 2027 : des cours d'anglais en petits groupes à Fréjus et Saint-Raphaël, ouverts aux particuliers comme aux professionnels. Parlons-en lors du premier échange, offert, pour trouver le groupe qui correspond à votre niveau.", link: { to: '/cours-anglais-petit-groupe', label: 'Tout savoir sur les cours en petit groupe' } },
      { q: "Donnez-vous des cours particuliers d'anglais à domicile ?", a: "Oui. Je viens chez vous à Fréjus, à Saint-Raphaël et dans les communes voisines, ou dans vos locaux si vous êtes une entreprise. Vous pouvez aussi alterner séances à domicile et séances en visio. Les cours particuliers s'adressent aux adultes, aux professionnels et aux étudiants du supérieur." },
      { q: "Où vous déplacez-vous ?", a: "À Fréjus, dans toute la commune de Saint-Raphaël, du centre-ville à Boulouris, Valescure, Agay et Anthéor, et dans les communes voisines de l'Est-Var : Roquebrune-sur-Argens, Puget-sur-Argens, Les Adrets-de-l'Estérel." },
      { q: "Proposez-vous des cours pour les professionnels du tourisme ?", a: "Oui : hôtellerie, restauration, immobilier, nautisme, commerce. Les séances portent sur les situations réelles de votre métier, avec le vocabulaire de votre secteur, et peuvent être organisées hors saison ou en intensif avant l'été." },
      { q: "Les cours peuvent-ils être pris en charge par mon entreprise ?", a: "Oui. En tant qu'organisme de formation déclaré, je fournis une convention de formation à votre employeur. Pour utiliser un CPF, un OPCO ou France Travail, je forme aussi via l'Association ITEC, organisme certifié Qualiopi (formation « Anglais professionnel », certification CLOE)." },
      { q: "Et si je préfère la distance ?", a: "La distance fonctionne parfaitement, en visio. Beaucoup de clients combinent les deux : présentiel pour démarrer, distance pour la régularité." },
    ]}
    photos={[
      { name: 'port-frejus-canal', alt: "Le canal de Port-Fréjus entre les immeubles du port, avec le clocher de la vieille ville de Fréjus au loin", caption: 'Port-Fréjus' },
      { name: 'saint-raphael-vieux-port', alt: "Le Vieux-Port de Saint-Raphaël, ses bateaux, la basilique Notre-Dame-de-la-Victoire et la grande roue", caption: 'Le Vieux-Port de Saint-Raphaël' },
    ]}
    otherCities={OTHER_CITIES}
  />
);

export default CoursAnglaisFrejusSaintRaphael;
