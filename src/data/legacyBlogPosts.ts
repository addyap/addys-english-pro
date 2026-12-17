/**
 * The three original blog articles, written before the grammar series moved to
 * src/data/grammarBlogPosts.ts. They used to live inside the BlogArticle
 * component, where routes.tsx could not reach them, so `getStaticPaths` never
 * emitted static HTML for them: /blog/<id> 404'd on direct access and to
 * crawlers, while in-app navigation worked because the client router rendered
 * them from memory.
 *
 * They live here so routes.tsx and scripts/generate-sitemap.mjs can see them.
 * Standalone articles outside the grammar series (such as the websites one,
 * category 'Sites web', which BlogArticle closes on the websites offer) are
 * added here too.
 */

export interface ArticleData {
  title: string;
  content: string;
  date: string;
  author: string;
  category: string;
  readTime: string;
  description: string;
  ogImage: string;
  /** Day the text was last really revised (`YYYY-MM-DD`), if after `date`. */
  updated?: string;
  /** Shorter <title> when `title` would be cut off in search results (~60 chars). */
  seoTitle?: string;
}

// Mirror of EXPERIENCE_FLOOR in src/lib/utils.ts, computed locally rather than
// imported: scripts/generate-sitemap.mjs loads this file under Node's native TS
// type-stripping, which can't resolve the '@/' alias. Keep the 2005 start year
// in sync with src/lib/utils.ts.
const EXPERIENCE_FLOOR = Math.floor((new Date().getFullYear() - 2005) / 10) * 10;

export const legacyBlogPosts: Record<string, ArticleData> = {
  'cours-anglais-petit-groupe-frejus-saint-raphael': {
    // The course page (/cours-anglais-petit-groupe) targets "cours d'anglais en
    // petit groupe à Fréjus". This article answers another question, so the two
    // don't compete in search.
    title: "Petit groupe ou cours individuel : que choisir pour progresser en anglais ?",
    seoTitle: "Cours d'anglais : petit groupe ou individuel ?",
    content: `
      <p>Depuis des années, je forme des adultes à l'anglais en individuel, en entreprise et pour les organismes de formation. À partir de janvier 2027, j'ouvre aussi des <a href="/cours-anglais-petit-groupe">cours d'anglais en petit groupe à Fréjus et Saint-Raphaël</a>, pour les particuliers comme pour les professionnels. Alors, petit groupe ou cours individuel ? Voici ce que chaque format apporte, et comment choisir.</p>

      <h2>Petit groupe ou cours individuel : la réponse courte</h2>
      <p>Les deux restent possibles, et ils se complètent.</p>
      <ul>
        <li><strong>Le cours individuel</strong> convient mieux si vous avez une échéance précise (un entretien, une présentation, une certification), un besoin très spécifique à votre métier ou des horaires impossibles à caler.</li>
        <li><strong>Le petit groupe</strong> est idéal pour pratiquer l'oral régulièrement, dans une ambiance détendue.</li>
      </ul>
      <p>Certains apprenants combinent les deux, et la <a href="/cours-anglais-a-distance">visio</a> reste possible si vous habitez plus loin.</p>

      <h2>Ce que le petit groupe apporte</h2>
      <p>Le cours individuel reste le format le plus ciblé. Mais pour beaucoup de gens, ce qui manque le plus, ce n'est pas la grammaire : c'est l'occasion de <strong>parler anglais régulièrement, avec d'autres personnes</strong>. C'est exactement ce que le petit groupe apporte.</p>
      <ul>
        <li><strong>Vous parlez beaucoup</strong> : le groupe reste petit, pour que chacun prenne la parole à chaque séance. Rien à voir avec une salle de classe où l'on attend son tour.</li>
        <li><strong>Plusieurs interlocuteurs</strong> : en vrai, on ne parle pas anglais qu'avec son professeur. Échanger avec d'autres apprenants, c'est s'habituer à des façons de parler différentes, à reformuler, à relancer.</li>
        <li><strong>Des mises en situation à plusieurs</strong> : une réunion, l'accueil d'un client, une conversation entre voisins, une réservation qui se complique. Ces scènes fonctionnent bien mieux à trois ou quatre qu'en tête-à-tête.</li>
        <li><strong>On apprend des questions des autres</strong> : la difficulté de votre voisin est souvent la vôtre, même si vous n'osiez pas la poser.</li>
        <li><strong>La régularité</strong> : un rendez-vous fixe avec un groupe qui vous attend, c'est souvent ce qui fait tenir l'apprentissage sur la durée.</li>
      </ul>

      <h2>À qui convient le petit groupe ?</h2>
      <p>Les groupes sont ouverts à tous les adultes qui veulent progresser à l'oral, par exemple :</p>
      <ul>
        <li><strong>Les particuliers</strong> qui reprennent l'anglais après des années sans pratiquer, pour voyager, échanger avec des voisins ou une famille anglophones, ou simplement reprendre confiance.</li>
        <li><strong>Les professionnels du bassin</strong> : hôtellerie, restauration, commerce, immobilier, nautisme, activités de loisirs. Entre Port-Fréjus, Port Santa Lucia et le Vieux-Port, la clientèle anglophone fait partie du quotidien.</li>
        <li><strong>Les salariés et indépendants</strong> qui utilisent l'anglais au travail, au téléphone, en visio ou par email, et veulent gagner en aisance.</li>
      </ul>

      <h2>Des groupes par niveau, pas un mélange au hasard</h2>
      <p>Un groupe ne fonctionne que si chacun y trouve sa place : personne ne doit être perdu, personne ne doit s'ennuyer. Avant de rejoindre un groupe, vous passez le <a href="/test-de-positionnement">test de positionnement gratuit</a>, puis nous faisons un premier échange, offert, pour parler de vos objectifs. Je vous oriente ensuite vers le groupe qui correspond à votre niveau et à ce que vous voulez en faire.</p>

      <h2>Comment se passe une séance</h2>
      <ul>
        <li><strong>L'échauffement</strong> : quelques minutes de conversation pour passer en mode anglais. C'est souvent là que je repère les petits réflexes à corriger.</li>
        <li><strong>La situation du jour</strong> : un thème concret, avec les expressions utiles, puis on le joue, à deux ou à trois, en changeant les rôles.</li>
        <li><strong>Les corrections</strong> : je note au fil de l'eau sans couper la parole, puis on reprend ensemble ce qui compte. Les erreurs de l'un servent à tout le groupe.</li>
        <li><strong>Entre deux séances</strong> : une petite mission, et mes <a href="/ressources-en-ligne">plateformes d'entraînement</a> pour l'écoute, la grammaire et le vocabulaire, à votre rythme.</li>
      </ul>

      <h2>Les informations pratiques</h2>
      <ul>
        <li><strong>Où</strong> : en présentiel, à Fréjus et à Saint-Raphaël.</li>
        <li><strong>Quand</strong> : à partir de janvier 2027. Les jours, horaires et lieux des groupes vous sont précisés lors du premier échange.</li>
        <li><strong>Tarif</strong> : sur devis, communiqué lors du premier échange.</li>
        <li><strong>Financement</strong> : les groupes sont financés à titre personnel ou par votre employeur, avec une convention de formation. Pour utiliser votre CPF, votre OPCO ou France Travail, je forme aussi via l'Association ITEC, organisme certifié Qualiopi (formation « Anglais professionnel », certification CLOE).</li>
      </ul>

      <h2>Comment vous inscrire</h2>
      <p>Trois étapes, sans engagement : passez le <a href="/test-de-positionnement">test de positionnement</a>, <a href="/contact?sujet=anglais">écrivez-moi</a> pour réserver votre premier échange offert, et je vous propose le groupe qui vous correspond. Le programme, le format et les modalités sont détaillés sur la page <a href="/cours-anglais-petit-groupe">cours d'anglais en petit groupe</a>. Pour tout savoir sur mes cours sur place, voyez aussi la page <a href="/cours-anglais-frejus-saint-raphael">cours d'anglais à Fréjus et Saint-Raphaël</a>.</p>
      <p>See you in January!</p>
    `,
    date: '2026-12-06',
    updated: '2026-12-12',
    author: 'Antony Addy',
    category: "Apprendre l'anglais",
    readTime: '4 min',
    description: "Cours d'anglais en petit groupe ou en individuel ? Ce que chaque format apporte, à qui il convient et comment choisir, par un formateur britannique certifié.",
    ogImage: '/lovable-uploads/d29db9de-3e6a-459a-9275-77f27b988947.png'
  },
  'anglais-professionnel-competence-cle': {
    title: "L'anglais professionnel, une compétence clé",
    content: `
      <p>Dans un monde professionnel de plus en plus globalisé, maîtriser l'anglais n'est plus un simple atout sur le CV : c'est devenu une nécessité pour évoluer dans sa carrière et rester compétitif. Mais « anglais professionnel » recouvre des réalités très concrètes. Savoir lesquelles vous concernent est la première étape pour progresser vite.</p>

      <h2>Ce que « anglais professionnel » veut vraiment dire</h2>
      <p>On ne vous demandera pas de commenter Shakespeare. On vous demandera de vous débrouiller dans quatre grandes situations :</p>
      <ul>
        <li><strong>Les réunions</strong> : suivre la discussion, donner votre avis, poser une question, demander une précision.</li>
        <li><strong>Les emails et messages</strong> : écrire vite, clairement et au bon niveau de politesse.</li>
        <li><strong>Le téléphone et la visio</strong> : comprendre sans le langage corporel, faire répéter, confirmer un accord.</li>
        <li><strong>Les présentations et négociations</strong> : structurer un message, convaincre, répondre aux objections.</li>
      </ul>
      <p>La plupart des professionnels n'ont pas besoin des quatre au même niveau. Un technicien lira surtout de la documentation et écrira des emails ; un commercial passera ses journées au téléphone. Votre formation doit suivre votre réalité, pas un manuel générique.</p>

      <h2>L'anglais : langue universelle des affaires</h2>
      <p>L'anglais s'impose comme la langue commune des échanges internationaux. Clients étrangers, réunions avec des équipes dispersées, documentation technique, logiciels, normes de votre secteur : il est partout. Et le plus souvent, vous échangerez avec d'autres non-natifs. L'objectif n'est donc pas un accent parfait, mais un anglais <strong>clair, précis et compréhensible</strong> par tous.</p>

      <h2>Les secteurs les plus demandeurs</h2>
      <p>Certains domaines sont particulièrement exigeants :</p>
      <ul>
        <li><strong>Le commerce international</strong> : négociation, relation client, présentation de produits.</li>
        <li><strong>Les technologies et l'industrie</strong> : documentation, support, collaboration avec des équipes internationales.</li>
        <li><strong>Le tourisme et l'hôtellerie</strong> : accueil d'une clientèle internationale, gestion des réclamations.</li>
        <li><strong>La finance et le conseil</strong> : rapports, analyses, échanges avec des partenaires étrangers.</li>
        <li><strong>La santé et la recherche</strong> : publications, congrès, essais et partenariats internationaux.</li>
      </ul>

      <h2>Quel niveau viser ?</h2>
      <p>Le Cadre européen commun de référence (CECRL) donne des repères utiles :</p>
      <ul>
        <li><strong>B1</strong> : vous gérez les situations courantes et prévisibles (emails simples, échanges de routine), avec des hésitations.</li>
        <li><strong>B2</strong> : vous participez activement à une réunion, défendez un point de vue et comprenez l'essentiel d'un échange rapide. C'est le niveau attendu dans la plupart des postes à dimension internationale.</li>
        <li><strong>C1</strong> : vous menez une réunion ou une négociation avec aisance et nuance, et vous adaptez votre registre sans effort.</li>
      </ul>
      <p>À titre indicatif, Cambridge English estime à environ 200 heures d'apprentissage guidé le passage d'un niveau au suivant. D'où l'intérêt de cibler vos situations prioritaires plutôt que tout l'anglais à la fois.</p>

      <h2>Les blocages les plus fréquents</h2>
      <ul>
        <li><strong>La compréhension orale</strong> : on comprend un texte écrit, mais on décroche face à un débit rapide ou à un accent inhabituel.</li>
        <li><strong>La peur de l'erreur</strong> : on préfère se taire en réunion plutôt que risquer une faute. Or une phrase imparfaite mais claire vaut mieux qu'un silence.</li>
        <li><strong>Un vocabulaire passif</strong> : on reconnaît les mots, mais ils ne viennent pas au moment de parler.</li>
      </ul>

      <h2>Comment développer son anglais professionnel : une méthode en 5 étapes</h2>
      <ol>
        <li><strong>Faites un diagnostic</strong> : situez votre niveau à l'oral comme à l'écrit, compétence par compétence.</li>
        <li><strong>Partez de vos situations réelles</strong> : listez les réunions, appels et documents de votre semaine type.</li>
        <li><strong>Constituez un répertoire de phrases-clés</strong> pour chacune : ouvrir une réunion, relancer un client, exprimer un désaccord poliment.</li>
        <li><strong>Pratiquez peu mais souvent</strong> : 15 à 20 minutes par jour valent mieux qu'une longue séance par semaine.</li>
        <li><strong>Mettez-vous en situation avec un retour</strong> : jeux de rôle, simulations d'appel, relecture de vos vrais emails par un formateur.</li>
      </ol>
      <p>Pour aller plus loin sur une situation précise, consultez nos guides sur l'<a href="/blog/email-professionnel-en-anglais">email professionnel</a>, le <a href="/blog/anglais-telephone-visio">téléphone et la visio</a> et la <a href="/blog/presentation-en-anglais">présentation en anglais</a>.</p>

      <h2>En résumé</h2>
      <p>L'anglais professionnel n'est pas un niveau abstrait : c'est la capacité à gérer vos réunions, emails, appels et présentations avec clarté. Visez le niveau dont votre poste a besoin (souvent B2), concentrez-vous sur vos situations réelles et pratiquez régulièrement avec un retour. Pour savoir où vous en êtes, faites le <a href="/test-de-positionnement">test de positionnement gratuit</a>, puis découvrez les <a href="/offres-de-formation">formations proposées</a>.</p>
    `,
    date: '2026-01-15',
    author: 'Antony Addy',
    category: 'Conseils carrière',
    readTime: '3 min',
    description: "Pourquoi l'anglais professionnel est devenu une compétence indispensable au travail, et comment la développer efficacement.",
    ogImage: '/lovable-uploads/d29db9de-3e6a-459a-9275-77f27b988947.png'
  },
  'erreurs-francophones': {
    title: 'Erreurs des francophones en anglais',
    content: `
      <p>En tant que formateur d'anglais pour francophones depuis plus de ${EXPERIENCE_FLOOR} ans, j'ai identifié les erreurs les plus récurrentes. Bonne nouvelle : elles sont prévisibles, car elles viennent presque toutes du français. Une fois qu'on les connaît, on les évite. Voici les principales, avec la version correcte à retenir.</p>

      <h2>Les faux-amis : ces mots qui nous trompent</h2>
      <p>Ils ressemblent à un mot français mais n'ont pas le même sens. Les plus fréquents au travail :</p>
      <ul>
        <li><strong>"Actually"</strong> ne signifie pas "actuellement" mais "en fait, en réalité". Actuellement = <em>currently</em>.</li>
        <li><strong>"Eventually"</strong> ne veut pas dire "éventuellement" mais "finalement". Éventuellement = <em>possibly</em>.</li>
        <li><strong>"Sensible"</strong> signifie "sensé, raisonnable". Sensible = <em>sensitive</em>.</li>
        <li><strong>"To assist"</strong> veut dire "aider". Assister à une réunion = <em>to attend a meeting</em>.</li>
        <li><strong>"Formation"</strong> ne désigne pas une formation professionnelle : on dit <em>training</em> ou <em>course</em>.</li>
        <li><strong>"Agenda"</strong> est l'ordre du jour d'une réunion. Votre agenda personnel = <em>diary</em> ou <em>calendar</em>.</li>
        <li><strong>"Library"</strong> est une bibliothèque. Une librairie = <em>bookshop</em>.</li>
        <li><strong>"To pretend"</strong> signifie "faire semblant". Prétendre = <em>to claim</em>.</li>
      </ul>

      <h2>Les temps : le piège du passé composé</h2>
      <p>Le present perfect ne se traduit pas automatiquement par le passé composé. Dès qu'il y a un moment précis et terminé, on utilise le prétérit :</p>
      <p>❌ "I have seen him yesterday."<br>
      ✅ "I saw him yesterday."</p>
      <p>À l'inverse, pour une action qui dure jusqu'à maintenant, le français utilise le présent, l'anglais le present perfect :</p>
      <p>❌ "I am since 10 years in this company."<br>
      ✅ "I have been in this company for 10 years."</p>
      <p>Retenez : <strong>for</strong> + une durée (for 10 years), <strong>since</strong> + un point de départ (since 2016).</p>

      <h2>Les structures calquées sur le français</h2>

      <h3>Les verbes et leurs prépositions</h3>
      <p>❌ "I am interested by this project." → ✅ "I am interested <strong>in</strong> this project."<br>
      ❌ "It depends of the budget." → ✅ "It depends <strong>on</strong> the budget."<br>
      ❌ "Can you explain me the process?" → ✅ "Can you explain the process <strong>to me</strong>?"</p>

      <h3>"Être d'accord"</h3>
      <p>❌ "I am agree." → ✅ "I agree." En anglais, <em>agree</em> est un verbe, pas un adjectif.</p>

      <h3>Les noms indénombrables</h3>
      <p><em>Information</em>, <em>advice</em>, <em>feedback</em>, <em>equipment</em> ne prennent pas de "s" :</p>
      <p>❌ "Thank you for the informations." → ✅ "Thank you for the information."<br>
      ❌ "Can you give me some advices?" → ✅ "Can you give me some advice?" (ou "a piece of advice")</p>

      <h3>L'ordre des mots</h3>
      <p>On ne place pas l'adverbe entre le verbe et son complément :</p>
      <p>❌ "I speak very well English." → ✅ "I speak English very well."</p>
      <p>Et une question a besoin de son auxiliaire :</p>
      <p>❌ "Where you work?" → ✅ "Where <strong>do</strong> you work?"</p>

      <h3>Make ou do ?</h3>
      <p>On <em>make</em> a decision, a mistake, a phone call, an appointment ; on <em>do</em> business, a task, your job, some research. Apprenez-les par groupes plutôt que par règle.</p>

      <h2>Les erreurs de prononciation typiques</h2>
      <p>Certains sons n'existent pas en français :</p>
      <ul>
        <li><strong>Le "th"</strong> : think, this, although. Placez la langue entre les dents.</li>
        <li><strong>Le "h" aspiré</strong> : house, hotel, hospital. Il se prononce, sauf dans quelques mots comme <em>hour</em> et <em>honest</em>.</li>
        <li><strong>Les voyelles courtes et longues</strong> : ship / sheep, bit / beat, full / fool. Elles changent le sens du mot.</li>
        <li><strong>La terminaison -ed</strong> : elle ne forme une syllabe qu'après t ou d (wanted, needed). Sinon, on dit "workt" et "playd", pas "work-ed".</li>
        <li><strong>L'accent tonique</strong> : il se déplace selon le mot (PHOtograph, phoTOgraphy, photoGRAphic). Un accent mal placé gêne plus la compréhension qu'un son imparfait.</li>
      </ul>

      <h2>Comment éviter ces erreurs durablement ?</h2>
      <ol>
        <li><strong>Tenez un carnet d'erreurs</strong> : notez la phrase fautive et sa correction, pas seulement la règle.</li>
        <li><strong>Travaillez trois erreurs à la fois</strong> : c'est assez pour progresser, assez peu pour vous en souvenir en situation.</li>
        <li><strong>Enregistrez-vous</strong> : une minute de présentation par jour, réécoutée, révèle vos automatismes.</li>
        <li><strong>Faites-vous corriger régulièrement</strong> : un formateur repère vos erreurs récurrentes et propose des exercices ciblés.</li>
      </ol>

      <h2>En résumé</h2>
      <p>Les erreurs des francophones viennent presque toutes du français : faux-amis, passé composé traduit en present perfect, prépositions calquées, noms indénombrables au pluriel, adverbe mal placé. Corrigez-les une à une, en situation, et votre anglais gagnera nettement en clarté. Pour identifier vos propres points faibles, commencez par le <a href="/test-de-positionnement">test de positionnement gratuit</a>, et découvrez les <a href="/offres-de-formation">formations</a> qui travaillent précisément ces automatismes.</p>
    `,
    date: '2026-01-10',
    author: 'Antony Addy',
    category: 'Grammaire & Vocabulaire',
    readTime: '4 min',
    description: "Identifiez et corrigez les erreurs les plus communes des francophones en anglais avec les conseils d'un formateur expérimenté.",
    ogImage: '/lovable-uploads/d29db9de-3e6a-459a-9275-77f27b988947.png'
  },
  'oral-vs-ecrit': {
    title: 'Anglais oral vs écrit au travail',
    content: `
      <p>Dans le monde professionnel, votre anglais doit s'adapter au canal de communication. Un email, une réunion, une présentation et un appel téléphonique n'obéissent pas aux mêmes règles. Ce qui est naturel à l'oral peut paraître négligé à l'écrit, et ce qui est élégant à l'écrit peut sonner raide à l'oral. Voici comment ajuster votre registre à chaque situation.</p>

      <h2>L'anglais écrit professionnel</h2>

      <h3>Les emails</h3>
      <p>L'email reste le canal le plus utilisé. Les règles d'or :</p>
      <ul>
        <li><strong>Un objet clair</strong> : "Meeting request – Q1 budget review" plutôt que "Question".</li>
        <li><strong>Une formule d'appel adaptée</strong> : "Dear Ms Smith," pour un premier contact formel, "Hi Tom," avec un collègue ou un client que vous connaissez.</li>
        <li><strong>Une structure logique</strong> : contexte, demande, action attendue et échéance.</li>
        <li><strong>Une seule demande principale par email</strong> : vous obtiendrez une réponse plus vite.</li>
        <li><strong>Une formule de clôture</strong> : "Kind regards," ou "Best regards," conviennent presque partout ; "Best," ou "Thanks," entre collègues.</li>
      </ul>
      <p>Pour relancer sans paraître insistant : "Just following up on my email of 12 March regarding..." Nos <a href="/blog/email-professionnel-en-anglais">modèles d'emails professionnels</a> détaillent chaque cas.</p>

      <h3>Les messageries instantanées</h3>
      <p>Sur Teams ou Slack, on écrit plus court et plus direct : "Quick question: are we still on for 3pm?" Évitez cependant les abréviations (ASAP, FYI, BTW) avec un client ou un interlocuteur que vous connaissez peu.</p>

      <h3>Les rapports et documents</h3>
      <p>Plus formels, ils demandent :</p>
      <ul>
        <li>un vocabulaire précis et technique ;</li>
        <li>des phrases bien structurées, sans contractions (<em>do not</em> plutôt que <em>don't</em>) ;</li>
        <li>une argumentation logique, avec une conclusion ou une recommandation claire ;</li>
        <li>des connecteurs logiques : <em>however</em>, <em>furthermore</em>, <em>consequently</em>, <em>as a result</em>.</li>
      </ul>

      <h2>L'anglais oral professionnel</h2>

      <h3>Les réunions</h3>
      <p>En réunion, l'enjeu est de prendre la parole au bon moment, sans brusquer personne :</p>
      <ul>
        <li><strong>Intervenir</strong> : "Sorry to interrupt, but could I add something here?"</li>
        <li><strong>Donner son avis</strong> : "From my point of view..." / "I'd suggest that we..."</li>
        <li><strong>Exprimer un désaccord poliment</strong> : "I see your point, but I'm not sure that's the best option."</li>
        <li><strong>Demander une précision</strong> : "Could you clarify what you mean by...?"</li>
      </ul>

      <h3>Les présentations</h3>
      <p>L'oral permet plus de flexibilité, mais demande d'aider votre auditoire à suivre :</p>
      <ul>
        <li><strong>Des phrases plus courtes</strong> pour maintenir l'attention.</li>
        <li><strong>Des annonces de plan</strong> : "First, I'll... Then, I'll... Finally..."</li>
        <li><strong>Des renvois aux supports</strong> : "As you can see on this slide..."</li>
        <li><strong>Des récapitulatifs fréquents</strong> : "So, to summarize..."</li>
        <li><strong>Des interactions avec l'audience</strong> : "Any questions so far?"</li>
      </ul>
      <p>Notre <a href="/blog/presentation-en-anglais">guide de la présentation en anglais</a> propose un plan complet et les formules de chaque étape.</p>

      <h3>Les appels téléphoniques et la visio</h3>
      <p>Le défi, c'est l'absence de langage corporel :</p>
      <ul>
        <li><strong>Une articulation claire</strong> et un débit maîtrisé.</li>
        <li><strong>Faire répéter sans gêne</strong> : "Sorry, I didn't quite catch that."</li>
        <li><strong>Reformuler</strong> : "Let me rephrase that..."</li>
        <li><strong>Confirmer</strong> : "Just to make sure I've understood: you'd like...?"</li>
        <li><strong>Épeler</strong> les noms et adresses email avec l'alphabet anglais (A /eɪ/, E /iː/, I /aɪ/).</li>
      </ul>
      <p>Les formules complètes sont dans notre article <a href="/blog/anglais-telephone-visio">anglais au téléphone et en visio</a>.</p>

      <h2>Ce qui change vraiment entre l'oral et l'écrit</h2>
      <ul>
        <li><strong>Les contractions</strong> (<em>I'm, we'll, it's</em>) sont naturelles à l'oral et dans un email courant, à éviter dans un rapport formel.</li>
        <li><strong>Les phrasal verbs</strong> dominent à l'oral : on dit plus volontiers "put off the meeting" que "postpone the meeting", et "find out" que "discover".</li>
        <li><strong>Le piège des mots d'origine latine</strong> : pour un francophone, <em>postpone</em>, <em>commence</em> ou <em>request</em> viennent spontanément. Ils sont corrects, mais sonnent souvent très formels à l'oral.</li>
        <li><strong>La longueur des phrases</strong> : à l'écrit, une phrase peut porter plusieurs idées ; à l'oral, mieux vaut une idée par phrase.</li>
      </ul>

      <h2>Adapter son registre</h2>
      <p>Le niveau de formalité varie selon votre interlocuteur (hiérarchie, client, collègue), le contexte (réunion formelle ou échange informel) et l'objectif (informer, convaincre, négocier). La même demande peut se dire de plusieurs façons :</p>
      <ul>
        <li>Très formel : "I would be grateful if you could send me the report."</li>
        <li>Neutre et poli : "Could you send me the report, please?"</li>
        <li>Informel, entre collègues : "Can you send me the report?"</li>
      </ul>
      <p>Dans le doute, choisissez le registre neutre : il convient à la grande majorité des situations professionnelles.</p>

      <h2>En résumé</h2>
      <p>À l'écrit, soyez clair, structuré et un peu plus formel ; à l'oral, privilégiez des phrases courtes, des phrasal verbs et des formules pour intervenir, reformuler et confirmer. Ajuster son registre à son interlocuteur est une compétence qui s'entraîne, idéalement en situation réelle avec un retour. Faites le point avec le <a href="/test-de-positionnement">test de positionnement gratuit</a> ou découvrez les <a href="/offres-de-formation">formations proposées</a>.</p>
    `,
    date: '2026-01-05',
    author: 'Antony Addy',
    category: 'Communication',
    readTime: '4 min',
    description: "Apprenez à adapter votre style de communication en anglais selon le canal : emails, présentations orales, appels téléphoniques.",
    ogImage: '/lovable-uploads/d29db9de-3e6a-459a-9275-77f27b988947.png'
  },
  'cours-anglais-en-visio': {
    title: "Cours d'anglais en visio : comment ça se passe vraiment",
    seoTitle: "Cours d'anglais en visio : comment ça se passe",
    content: `
      <p>« Est-ce que ça marche vraiment, l'anglais en visio ? » C'est souvent la première question qu'on me pose. La réponse courte : oui, à condition que la visio serve à ce qu'elle fait le mieux, c'est-à-dire vous faire parler. Voici comment se déroule concrètement un cours d'anglais à distance avec un formateur, et comment en tirer le maximum.</p>

      <h2>Visio avec un formateur ou application : pas le même métier</h2>
      <p>Les applications sont utiles pour le vocabulaire et la régularité. Mais elles ne vous corrigent pas quand vous construisez une phrase, ne vous relancent pas quand vous hésitez, et ne savent pas que vous avez une réunion difficile jeudi. Un cours en visio, c'est une vraie conversation avec quelqu'un qui écoute ce que vous dites, repère ce qui bloque et adapte la suite. Les deux se complètent : l'application entre les séances, le formateur pendant.</p>

      <h2>Une séance type, minute par minute</h2>
      <ul>
        <li><strong>Les premières minutes</strong> : on parle de votre semaine, en anglais. Ce n'est pas du bavardage : c'est l'échauffement qui fait passer le cerveau en mode anglais, et souvent l'occasion de corriger deux ou trois réflexes.</li>
        <li><strong>Le cœur de la séance</strong> : une situation de votre quotidien. Préparer une réunion, simuler un appel client, répéter une présentation, travailler un email que vous devez vraiment envoyer. Je joue l'interlocuteur, vous parlez.</li>
        <li><strong>Les corrections</strong> : je note au fil de l'eau, sans vous interrompre à chaque mot, puis on reprend les points importants. Les tournures utiles restent écrites dans le document partagé.</li>
        <li><strong>La fin</strong> : un récapitulatif et une petite mission pour la semaine, souvent sur les plateformes d'entraînement.</li>
      </ul>

      <h2>Ce que la visio fait mieux que le présentiel</h2>
      <p>On l'oublie, mais la distance a de vrais avantages :</p>
      <ul>
        <li><strong>Zéro trajet</strong> : une heure de cours prend une heure, pas deux. C'est souvent ce qui fait tenir la régularité.</li>
        <li><strong>L'écran partagé</strong> : textes, emails, présentations, vocabulaire : tout est sous vos yeux et vous reste après la séance.</li>
        <li><strong>Le réalisme</strong> : une bonne partie de vos échanges professionnels en anglais se passent déjà en visio. S'entraîner dans les mêmes conditions est un atout.</li>
        <li><strong>La souplesse</strong> : tôt le matin, à la pause déjeuner, en soirée, depuis le bureau ou en déplacement.</li>
      </ul>

      <h2>De quoi avez-vous besoin ?</h2>
      <p>De peu de choses : une connexion correcte, un ordinateur ou une tablette (un téléphone dépanne), et surtout un casque ou des écouteurs avec micro. C'est le détail qui change tout : vous entendez mieux, on vous entend mieux, et vous osez parler plus naturellement. Choisissez si possible un endroit calme où vous pouvez parler à voix haute sans gêne.</p>

      <h2>Les erreurs qui font perdre du temps</h2>
      <ul>
        <li><strong>Garder la caméra coupée</strong> : on communique aussi avec le visage. Avec la caméra, l'échange est plus naturel et je vois quand une explication ne passe pas.</li>
        <li><strong>Prendre le cours entre deux réunions</strong> : arriver essoufflé et repartir en courant, c'est perdre la moitié de la séance. Gardez cinq minutes avant et après.</li>
        <li><strong>Ne rien faire entre les séances</strong> : une heure par semaine, c'est bien ; une heure plus quinze minutes par jour d'écoute ou d'exercices, c'est nettement mieux.</li>
        <li><strong>Attendre d'être « prêt » pour parler</strong> : le cours est justement l'endroit où l'on a le droit de se tromper.</li>
      </ul>

      <h2>Entre deux séances</h2>
      <p>Pour que les progrès tiennent, je propose à mes apprenants des <a href="/ressources-en-ligne">plateformes d'entraînement</a> que j'ai conçues : compréhension orale, grammaire, vocabulaire et expression orale avec retour instantané. Je vous oriente vers ce qui sert vos objectifs, pas vers tout à la fois.</p>

      <h2>En résumé</h2>
      <p>Un cours d'anglais en visio fonctionne quand il est vivant, centré sur vos situations réelles et soutenu par un peu de pratique entre les séances. Si vous voulez voir ce que ça donne, commencez par le <a href="/test-de-positionnement">test de positionnement gratuit</a>, puis découvrez comment se passent mes <a href="/cours-anglais-a-distance">cours d'anglais à distance</a>.</p>
    `,
    date: '2026-11-29',
    author: 'Antony Addy',
    category: "Apprendre l'anglais",
    readTime: '5 min',
    description: "Un cours d'anglais en visio avec un formateur : déroulé d'une séance type, matériel utile, erreurs à éviter et comment progresser entre deux séances.",
    ogImage: '/lovable-uploads/d29db9de-3e6a-459a-9275-77f27b988947.png'
  },
  'anglais-hotellerie-restauration': {
    title: "L'anglais dans l'hôtellerie et la restauration : les situations clés",
    seoTitle: "Anglais hôtellerie et restauration : les situations clés",
    content: `
      <p>Sur la Côte d'Azur, une bonne partie de la clientèle des hôtels, restaurants et commerces ne parle pas français, surtout en saison. Pour le personnel, l'anglais n'a rien d'abstrait : c'est la différence entre un client qui se sent bien accueilli et un client qui repart avec un malentendu. Bonne nouvelle : les situations sont prévisibles, donc elles se préparent.</p>

      <h2>Accueillir : les premières secondes comptent</h2>
      <p>Un accueil simple et chaleureux vaut mieux qu'une phrase compliquée mal maîtrisée :</p>
      <ul>
        <li><em>Good evening, welcome! Do you have a reservation?</em></li>
        <li><em>Table for two? Please follow me.</em></li>
        <li><em>Could I have the name for the booking, please?</em></li>
      </ul>
      <p>Piège classique : traduire mot à mot « Vous avez réservé ? » par <em>You have reserved?</em>. Préférez <em>Do you have a reservation?</em> ou <em>Have you booked?</em></p>

      <h2>Conseiller et prendre une commande</h2>
      <ul>
        <li><em>Are you ready to order, or would you like a few more minutes?</em></li>
        <li><em>I'd recommend the fish of the day: it's sea bass, grilled with herbs.</em></li>
        <li><em>Would you like anything to drink?</em></li>
        <li><em>How would you like your steak? Rare, medium or well done?</em></li>
      </ul>
      <p>Sachez expliquer deux ou trois spécialités maison simplement : ce que c'est, comment c'est préparé, avec quoi c'est servi. C'est là que le client sent qu'on prend soin de lui.</p>

      <h2>Allergies et régimes : la précision avant tout</h2>
      <p>C'est la situation où l'à-peu-près n'est pas permis. Apprenez les mots essentiels (<em>nuts, peanuts, gluten, dairy, shellfish, vegetarian, vegan</em>) et ces phrases :</p>
      <ul>
        <li><em>Do you have any allergies or dietary requirements?</em></li>
        <li><em>This dish contains nuts. I can ask the chef if it can be made without.</em></li>
        <li><em>Let me check with the kitchen and come back to you.</em></li>
      </ul>
      <p>Si vous avez un doute, dites-le et vérifiez : <em>I'm not sure, let me check</em> est toujours une bonne réponse.</p>

      <h2>À la réception de l'hôtel</h2>
      <ul>
        <li><em>Your room is on the third floor. Breakfast is served from 7 to 10.</em></li>
        <li><em>Check-out is at 11 a.m. Would you like us to keep your luggage?</em></li>
        <li><em>Could I see your passport, please?</em></li>
      </ul>
      <p>Attention aux étages : le « premier étage » français est le <em>first floor</em> en anglais britannique, mais le <em>second floor</em> pour beaucoup d'Américains. En cas de doute, précisez : <em>one floor up</em>.</p>

      <h2>Gérer une réclamation sans perdre son calme</h2>
      <p>Une méthode simple en trois temps : écouter, s'excuser, proposer.</p>
      <ul>
        <li><em>I'm really sorry about that.</em></li>
        <li><em>Let me see what I can do.</em></li>
        <li><em>Would you like me to bring you another one?</em></li>
      </ul>
      <p>Le ton compte autant que les mots. Un anglais simple, calme et poli désamorce la plupart des situations.</p>

      <h2>L'addition, les paiements et le pourboire</h2>
      <ul>
        <li><em>Would you like to pay together or separately?</em></li>
        <li><em>Service is included, but tips are always appreciated.</em></li>
        <li><em>Do you need a receipt?</em></li>
      </ul>
      <p>Petit rappel culturel : beaucoup de clients américains ignorent que le service est compris en France. L'expliquer poliment évite les malentendus dans les deux sens.</p>

      <h2>Préparer la saison</h2>
      <p>Le meilleur moment pour former une équipe, c'est avant l'été, pas en plein rush. Quelques séances ciblées sur vos vraies situations (votre carte, vos questions fréquentes, vos procédures) suffisent souvent à changer l'aisance de toute une équipe. J'interviens sur place, notamment à <a href="/cours-anglais-frejus-saint-raphael">Saint-Raphaël</a>, <a href="/cours-anglais-cannes">Cannes</a> et <a href="/cours-anglais-nice">Nice</a>, ou à distance.</p>

      <h2>En résumé</h2>
      <p>Accueil, commande, allergies, réception, réclamations, addition : maîtrisez une poignée de phrases fiables pour chacune de ces situations et votre clientèle internationale le sentira. Pour former votre équipe, découvrez les <a href="/anglais-entreprise">formations d'anglais en entreprise</a>.</p>
    `,
    date: '2026-11-29',
    author: 'Antony Addy',
    category: 'Anglais métier',
    readTime: '5 min',
    description: "Accueil, commande, allergies, réception, réclamations : les phrases en anglais indispensables dans l'hôtellerie et la restauration, avec les pièges à éviter.",
    ogImage: '/lovable-uploads/d29db9de-3e6a-459a-9275-77f27b988947.png'
  },
  'preparer-le-toeic': {
    title: 'Préparer le TOEIC : par où commencer',
    content: `
      <p>Un poste qui demande « TOEIC 785 », une école qui exige un score minimum pour valider le diplôme, un employeur qui veut un justificatif : le TOEIC reste la certification d'anglais la plus demandée en France. Voici comment il fonctionne, quel score viser et comment s'y préparer sans y passer des mois inutiles.</p>

      <h2>Le TOEIC Listening &amp; Reading en bref</h2>
      <p>Quand on parle du « TOEIC » sans préciser, il s'agit presque toujours du test <strong>Listening &amp; Reading</strong> :</p>
      <ul>
        <li><strong>200 questions</strong> à choix multiples, en <strong>2 heures</strong> environ ;</li>
        <li>une partie <strong>compréhension orale</strong> (100 questions, environ 45 minutes) : photos, questions-réponses, conversations et exposés courts ;</li>
        <li>une partie <strong>compréhension écrite</strong> (100 questions, 75 minutes) : phrases à compléter, textes à trous et lecture de documents ;</li>
        <li>un score de <strong>10 à 990</strong> points.</li>
      </ul>
      <p>Le test ne mesure ni l'expression orale ni l'écrit : ce sont d'autres épreuves (TOEIC Speaking &amp; Writing), rarement demandées.</p>

      <h2>Quel score viser ?</h2>
      <p>ETS, qui conçoit le test, établit une correspondance avec le CECRL. En arrondissant :</p>
      <ul>
        <li><strong>autour de 550</strong> : niveau B1 ;</li>
        <li><strong>autour de 785</strong> : niveau B2, le seuil le plus souvent exigé par les écoles et les recruteurs ;</li>
        <li><strong>autour de 945</strong> : niveau C1.</li>
      </ul>
      <p>Vérifiez toujours le score exact attendu par votre école ou votre employeur, et le délai : les résultats sont généralement considérés comme valables deux ans.</p>

      <h2>Étape 1 : savoir d'où vous partez</h2>
      <p>Avant de réviser, situez-vous. Le <a href="/test-de-positionnement">test de positionnement gratuit</a> vous donne un premier repère du A1 au C1 en une vingtaine de minutes. Un test blanc TOEIC complet vous donnera ensuite un score de départ précis. L'écart entre ce score et votre objectif détermine tout le reste : quelques semaines de méthode, ou quelques mois de remise à niveau.</p>

      <h2>Étape 2 : apprendre le format</h2>
      <p>Une bonne partie des points perdus ne vient pas du niveau, mais du format : le temps qui manque en lecture, les pièges récurrents de la partie 2, les questions qu'on lit trop tard en partie 3. Connaître chaque partie, ses pièges et la bonne stratégie de temps peut faire gagner des dizaines de points sans progresser d'un mot en anglais. Pour vous familiariser avec les épreuves, j'ai créé <a href="/toeic">ToeicPath, un entraînement au TOEIC</a> en ligne, gratuit pendant son lancement et sans compte.</p>

      <h2>Étape 3 : travailler vos points faibles</h2>
      <ul>
        <li><strong>Si l'écoute coince</strong> : écoutez de l'anglais tous les jours, des formats courts et variés (accents américains, britanniques, australiens), et entraînez-vous à anticiper en lisant les questions avant l'audio.</li>
        <li><strong>Si la lecture coince</strong> : travaillez la grammaire qui revient sans cesse (temps, prépositions, mots de liaison, formes des mots) et la lecture rapide de documents professionnels : emails, annonces, formulaires.</li>
        <li><strong>Si le temps manque</strong> : en partie 7, ne vous acharnez pas sur une question ; passez et revenez.</li>
      </ul>

      <h2>Étape 4 : des tests blancs, en conditions réelles</h2>
      <p>Faites au moins deux ou trois tests blancs complets, chronométrés, d'une traite. Vous pouvez commencer par le <a href="/toeic/mock-test">test blanc TOEIC en ligne de ToeicPath</a>. C'est le seul moyen de tenir deux heures de concentration et de mesurer vos progrès. Analysez chaque erreur : faute de niveau, piège du format ou manque de temps ?</p>

      <h2>Combien de temps faut-il ?</h2>
      <p>Tout dépend de l'écart à combler. Gagner une centaine de points avec une méthode ciblée est réaliste en quelques semaines de travail régulier ; passer d'un niveau B1 à un niveau B2 demande davantage, car il faut réellement progresser en anglais, pas seulement en technique.</p>

      <h2>En résumé</h2>
      <p>Situez-vous, apprenez le format, ciblez vos points faibles, entraînez-vous en conditions réelles. Je prépare au TOEIC, au Linguaskill et aux examens Cambridge, en présentiel ou à distance, avec un plan construit autour de votre score cible : découvrez les <a href="/offres-de-formation">formations proposées</a>.</p>
    `,
    date: '2026-11-29',
    updated: '2026-12-12',
    author: 'Antony Addy',
    category: 'Certifications',
    readTime: '6 min',
    description: "Format du TOEIC, score à viser selon votre objectif, méthode en quatre étapes et temps de préparation : le guide pour bien démarrer votre préparation.",
    ogImage: '/lovable-uploads/d29db9de-3e6a-459a-9275-77f27b988947.png'
  },
  'anglais-en-reunion': {
    title: "L'anglais en réunion : les phrases pour prendre la parole",
    seoTitle: "Anglais en réunion : les phrases pour intervenir",
    content: `
      <p>Vous comprenez à peu près tout ce qui se dit, vous avez un avis… et la réunion se termine sans que vous ayez pris la parole. C'est la situation la plus fréquente chez les professionnels francophones que j'accompagne. Le problème est rarement le niveau : c'est l'absence de quelques phrases prêtes à l'emploi pour entrer dans la discussion. En voici une boîte à outils.</p>

      <h2>Prendre la parole</h2>
      <p>En anglais, on interrompt poliment en signalant qu'on veut intervenir :</p>
      <ul>
        <li><em>Can I just add something here?</em></li>
        <li><em>If I could jump in for a second…</em></li>
        <li><em>Sorry to interrupt, but…</em></li>
      </ul>
      <p>Ces formules vous donnent aussi une ou deux secondes pour organiser votre phrase.</p>

      <h2>Donner son avis</h2>
      <ul>
        <li><em>From my point of view, …</em></li>
        <li><em>I think we should…</em></li>
        <li><em>In my experience, …</em></li>
      </ul>
      <p>Évitez <em>According to me</em>, calque du français « selon moi », qui sonne étrange aux oreilles anglophones.</p>

      <h2>Être d'accord, ou pas</h2>
      <p>Les anglophones, surtout britanniques, expriment le désaccord avec beaucoup de précautions :</p>
      <ul>
        <li><em>I completely agree.</em> / <em>That's a good point.</em></li>
        <li><em>I see what you mean, but…</em></li>
        <li><em>I'm not sure I agree with that.</em></li>
        <li><em>Have we considered…?</em></li>
      </ul>
      <p>Un <em>No, that's wrong</em> trop direct peut être perçu comme agressif. Commencez par reconnaître le point de l'autre, puis apportez le vôtre.</p>

      <h2>Demander une précision</h2>
      <p>Ne pas comprendre n'est pas grave ; faire semblant, si. Ces phrases sont parfaitement professionnelles :</p>
      <ul>
        <li><em>Sorry, could you repeat that?</em></li>
        <li><em>Just to make sure I understand: you mean…?</em></li>
        <li><em>Could you give us an example?</em></li>
      </ul>

      <h2>Reformuler et confirmer</h2>
      <ul>
        <li><em>So, if I understand correctly, …</em></li>
        <li><em>To sum up, we've agreed that…</em></li>
        <li><em>Who's going to take care of that?</em></li>
        <li><em>What's the deadline?</em></li>
      </ul>
      <p>Reformuler la décision à la fin est l'une des interventions les plus utiles qui soient, et l'une des plus faciles.</p>

      <h2>Animer une réunion</h2>
      <p>Si c'est vous qui menez :</p>
      <ul>
        <li><em>Let's get started. The aim of today's meeting is…</em></li>
        <li><em>Let's move on to the next point.</em></li>
        <li><em>We're running out of time, so let's wrap up.</em></li>
        <li><em>I'll send a summary by email after the meeting.</em></li>
      </ul>

      <h2>Les pièges des francophones</h2>
      <ul>
        <li><em>I propose</em> au lieu de <em>I suggest</em> : <em>propose</em> existe, mais sonne très formel ; en réunion, <em>I suggest we…</em> est plus naturel.</li>
        <li><em>Actually</em> ne veut pas dire « actuellement » mais « en fait » ; pour « actuellement », dites <em>currently</em>.</li>
        <li><em>Eventually</em> signifie « finalement », pas « éventuellement » (<em>possibly</em>).</li>
        <li><em>We will discuss about it</em> : on dit <em>discuss something</em>, sans <em>about</em>.</li>
      </ul>

      <h2>Comment s'entraîner</h2>
      <p>Choisissez trois phrases de cette liste et engagez-vous à les placer à votre prochaine réunion. Puis trois autres la fois suivante. En quelques semaines, ces formules deviennent des réflexes. Pour aller plus vite, rien ne remplace la simulation : en cours, je reproduis vos vraies réunions pour que vous vous entraîniez avant le jour J.</p>

      <h2>En résumé</h2>
      <p>Prendre la parole, donner son avis, nuancer, demander une précision, reformuler : avec une vingtaine de phrases bien maîtrisées, vous participez pleinement à une réunion en anglais. Pour un accompagnement individuel, découvrez le <a href="/anglais-cadres">coaching pour cadres et dirigeants</a> ou les <a href="/anglais-entreprise">formations pour vos équipes</a>.</p>
    `,
    date: '2026-11-29',
    author: 'Antony Addy',
    category: 'Communication',
    readTime: '5 min',
    description: "Prendre la parole, donner son avis, nuancer un désaccord, demander une précision : les phrases en anglais pour participer pleinement à une réunion.",
    ogImage: '/lovable-uploads/d29db9de-3e6a-459a-9275-77f27b988947.png'
  },
  'financer-formation-anglais-entreprise': {
    // Buyer-intent article (employers, HR). Facts kept general on purpose: the
    // rules on CPF and OPCO change often, so no amounts or rates. Antony is
    // not Qualiopi-certified himself: OPCO/CPF/France Travail go through the
    // Association ITEC (see src/data/funding.ts). Never write "non éligible au CPF".
    title: "Financer une formation d'anglais en entreprise : les options",
    seoTitle: "Financer une formation d'anglais en entreprise",
    content: `
      <p>Vous voulez former un collaborateur ou une équipe à l'anglais, et la première question arrive vite : qui paie, et par quel circuit ? En France, il existe plusieurs façons de financer une formation de langue. Elles n'ont ni les mêmes délais, ni les mêmes contraintes. Voici comment s'y retrouver, du plus simple au plus encadré.</p>

      <h2>1. Le budget formation de l'entreprise</h2>
      <p>C'est le circuit le plus direct : l'entreprise finance la formation sur ses fonds propres, dans le cadre de son <strong>plan de développement des compétences</strong>. La formation est encadrée par une <strong>convention de formation</strong> signée avec l'organisme, et chaque participant reçoit une attestation à la fin.</p>
      <ul>
        <li><strong>Avantages</strong> : aucun dossier à monter auprès d'un financeur, un démarrage rapide, et un programme entièrement libre (contenus, durée, rythme, lieu).</li>
        <li><strong>Pour qui</strong> : les entreprises qui veulent un programme sur mesure, centré sur leurs situations réelles, sans attendre l'accord d'un tiers.</li>
      </ul>
      <p>Un organisme de formation déclaré auprès de la DREETS peut établir une convention, ce qui permet à l'entreprise de justifier la dépense comme une action de formation.</p>

      <h2>2. L'OPCO de votre branche</h2>
      <p>Chaque entreprise relève d'un <strong>opérateur de compétences (OPCO)</strong>, selon sa branche professionnelle. Les OPCO peuvent prendre en charge tout ou partie de certaines formations, en particulier pour les entreprises de moins de 50 salariés. Les règles (montants, durées, formations éligibles) varient d'un OPCO à l'autre et d'une année à l'autre : le plus sûr est d'interroger votre conseiller OPCO avant de vous engager.</p>
      <p>Point important : pour un financement par un OPCO, l'organisme de formation doit être <strong>certifié Qualiopi</strong>. Il faut aussi compter le délai d'instruction de la demande, à anticiper si vous visez une date de démarrage précise.</p>

      <h2>3. Le CPF du salarié</h2>
      <p>Le <strong>compte personnel de formation</strong> appartient au salarié : c'est lui qui l'utilise, sur la plateforme Mon Compte Formation. Pour l'anglais, la formation doit préparer une <strong>certification reconnue</strong>, comme le TOEIC, le Linguaskill ou la certification CLOE des CCI, et être proposée par un organisme certifié Qualiopi.</p>
      <ul>
        <li>L'employeur peut <strong>abonder</strong> le CPF d'un salarié pour compléter ses droits, ce qui en fait un outil de co-financement.</li>
        <li>Si la formation a lieu sur le temps de travail, l'accord de l'employeur est nécessaire.</li>
        <li>Une participation forfaitaire peut rester à la charge du titulaire, sauf exceptions (notamment quand l'employeur abonde).</li>
      </ul>

      <h2>4. France Travail, pour un recrutement</h2>
      <p>Si vous recrutez une personne inscrite à France Travail et que l'anglais est une condition du poste, des aides à la formation avant l'embauche peuvent exister. Elles se montent avec le conseiller France Travail du candidat, en amont du recrutement.</p>

      <h2>Comment choisir ?</h2>
      <ul>
        <li><strong>Vous voulez démarrer vite, avec un programme sur mesure</strong> : le budget formation de l'entreprise, avec une convention.</li>
        <li><strong>Vous êtes une petite entreprise et le budget est serré</strong> : interrogez votre OPCO, et passez par un organisme certifié Qualiopi.</li>
        <li><strong>Le salarié veut une certification reconnue</strong> : le CPF, éventuellement abondé par l'entreprise.</li>
      </ul>
      <p>Avant tout, faites le point sur le niveau de départ : le <a href="/test-de-positionnement">test de positionnement gratuit</a> donne un premier repère du A1 au C1, utile pour fixer l'objectif et la durée du programme.</p>

      <h2>Comment je travaille</h2>
      <p>Je suis organisme de formation déclaré auprès de la DREETS Provence-Alpes-Côte d'Azur. Pour les formations financées directement par l'entreprise, je travaille en convention, avec un programme construit sur mesure : voir les <a href="/anglais-entreprise">formations d'anglais en entreprise</a> et le <a href="/programme-formation-anglais-entreprise.pdf">programme à télécharger</a>.</p>
      <p>Pour un financement par le CPF, un OPCO ou France Travail, je forme en partenariat avec l'Association ITEC, organisme certifié Qualiopi : sa formation « Anglais professionnel » prépare la certification CLOE. ITEC monte le dossier ; c'est moi qui forme. Au premier échange, je vous dis quel circuit convient le mieux à votre situation.</p>

      <h2>En résumé</h2>
      <p>Budget de l'entreprise pour la souplesse et la rapidité, OPCO pour alléger le coût, CPF pour une certification : les trois peuvent se combiner. Le tarif est toujours établi sur devis, selon le volume horaire, le format et le lieu. <a href="/contact?sujet=anglais">Décrivez-moi votre projet</a> : je vous réponds sous 24 h ouvrées.</p>
    `,
    date: '2026-12-17',
    author: 'Antony Addy',
    category: 'Formation en entreprise',
    readTime: '6 min',
    description: "Budget formation, OPCO, CPF, France Travail : les façons de financer une formation d'anglais pour vos salariés, leurs conditions et comment choisir.",
    ogImage: '/lovable-uploads/d29db9de-3e6a-459a-9275-77f27b988947.png'
  },
  'toeic-linguaskill-recrutement': {
    // Buyer-intent article (recruiters, HR). Keep test facts to what is stable
    // and widely documented; check the providers' sites before adding figures.
    title: "TOEIC, Linguaskill ou CLOE : quel test d'anglais pour recruter ?",
    seoTitle: "TOEIC ou Linguaskill pour un recrutement ?",
    content: `
      <p>Une annonce qui demande « anglais courant », un candidat qui assure avoir « un bon niveau », un CV qui affiche un vieux score TOEIC : au moment de recruter, il est difficile de savoir ce que le candidat saura vraiment faire en anglais. Un test reconnu donne un repère commun. Encore faut-il choisir celui qui mesure ce dont le poste a besoin.</p>

      <h2>Commencez par le poste, pas par le test</h2>
      <p>Avant de choisir une certification, listez les situations réelles du poste :</p>
      <ul>
        <li>lire des documents et des emails en anglais ;</li>
        <li>écrire à des clients ou des fournisseurs ;</li>
        <li>parler au téléphone ou en visio ;</li>
        <li>accueillir une clientèle internationale, présenter, négocier.</li>
      </ul>
      <p>Si le poste demande surtout de <strong>comprendre</strong>, un test de compréhension suffit. S'il demande de <strong>parler et d'écrire</strong>, il faut un test qui évalue aussi l'expression, ou un entretien en anglais en complément.</p>

      <h2>Le TOEIC Listening &amp; Reading</h2>
      <ul>
        <li><strong>Ce qu'il mesure</strong> : la compréhension orale et écrite, en contexte professionnel, par des questions à choix multiples.</li>
        <li><strong>Le score</strong> : de 10 à 990 points ; autour de 785, on est au niveau B2, le seuil le plus souvent demandé.</li>
        <li><strong>Ses atouts</strong> : c'est le test le plus connu des recruteurs en France ; un score se lit immédiatement.</li>
        <li><strong>Sa limite</strong> : il ne mesure ni l'expression orale ni l'écrit. Un candidat peut avoir un bon score et rester bloqué au téléphone.</li>
      </ul>
      <p>Les résultats sont généralement considérés comme valables deux ans : un score ancien dit peu de chose du niveau actuel.</p>

      <h2>Le Linguaskill (Cambridge)</h2>
      <ul>
        <li><strong>Ce qu'il mesure</strong> : selon les modules choisis, la compréhension écrite et orale, l'expression écrite et l'expression orale.</li>
        <li><strong>Le format</strong> : un test en ligne et adaptatif (les questions s'ajustent au niveau du candidat), avec un résultat exprimé sur l'échelle du CECRL, du A1 au C1 et au-delà.</li>
        <li><strong>Ses atouts</strong> : on peut choisir les compétences à évaluer, et les résultats arrivent vite.</li>
        <li><strong>Sa limite</strong> : il est moins connu que le TOEIC de certains recruteurs ; le résultat se lit en niveaux du CECRL plutôt qu'en points.</li>
      </ul>

      <h2>La certification CLOE (CCI)</h2>
      <ul>
        <li><strong>Ce qu'elle mesure</strong> : la communication en situation professionnelle, à l'écrit et à l'oral, avec un résultat en niveau du CECRL.</li>
        <li><strong>Ses atouts</strong> : conçue par les CCI pour l'anglais du travail, elle fait parler le candidat.</li>
        <li><strong>Sa limite</strong> : elle est moins répandue que le TOEIC dans les annonces d'emploi.</li>
      </ul>

      <h2>Lequel choisir ?</h2>
      <ul>
        <li><strong>Poste où l'on lit et comprend surtout</strong> (back-office, documentation, veille) : le TOEIC Listening &amp; Reading suffit souvent.</li>
        <li><strong>Poste en contact avec des clients ou des partenaires</strong> (accueil, vente, support, management) : un test qui évalue l'oral, comme le Linguaskill avec le module Speaking ou la CLOE, ou un entretien en anglais.</li>
        <li><strong>Pour comparer plusieurs candidats rapidement</strong> : le même test pour tous, avec un seuil fixé à l'avance (par exemple B2).</li>
      </ul>
      <p>Dans tous les cas, quelques minutes d'échange en anglais pendant l'entretien restent le meilleur complément : on y voit tout de suite l'aisance, la spontanéité et la capacité à se faire comprendre.</p>

      <h2>Et après le recrutement ?</h2>
      <p>Un score donne une photo du niveau à un instant donné. Si un nouveau collaborateur a le bon profil mais un anglais un peu juste, une formation ciblée sur les situations du poste est souvent plus efficace qu'un long parcours générique. Pour situer rapidement un candidat ou une équipe, le <a href="/test-de-positionnement">test de positionnement gratuit</a> donne un premier repère du A1 au C1 en une vingtaine de minutes, sans inscription.</p>

      <h2>En résumé</h2>
      <p>Le TOEIC pour un repère connu de tous sur la compréhension, le Linguaskill ou la CLOE quand l'oral compte, et toujours un échange en anglais pendant l'entretien. Je prépare au TOEIC, au Linguaskill et aux examens Cambridge, et je forme les équipes en entreprise : voir les <a href="/anglais-entreprise">formations d'anglais en entreprise</a> ou <a href="/contact?sujet=anglais">parlons de votre besoin</a>.</p>
    `,
    date: '2026-12-17',
    author: 'Antony Addy',
    category: 'Formation en entreprise',
    readTime: '6 min',
    description: "TOEIC, Linguaskill ou CLOE : ce que mesure chaque test d'anglais, ses limites, et lequel choisir pour évaluer un candidat selon le poste.",
    ogImage: '/lovable-uploads/d29db9de-3e6a-459a-9275-77f27b988947.png'
  },
};
