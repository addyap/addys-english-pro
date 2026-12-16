import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import SEOHead from '@/components/SEOHead';
import { Reveal } from '@/components/motion/Reveal';
import { PageHero, TrainerCard } from '@/components/site/PageHero';
import AssistantLink from '@/components/AssistantLink';
import { Section, SectionHeader, FaqList, Eyebrow, CheckList } from '@/components/site/primitives';
import { QuoteCard } from '@/components/site/Quotes';
import CtaBand from '@/components/site/CtaBand';
import { trackEvent } from '@/lib/analytics';
import { testimonials } from '@/data/testimonials';
import { serviceJsonLd } from '@/lib/seo/business';
import { CPF_ANSWER } from '@/data/funding';
import { GROUP_SESSIONS, placesLeft, formatStartDate, type GroupSession } from '@/data/groupSessions';

/*
 * The small-group course (from January 2027), as a page. Same content as the
 * proposal sent to prospects, minus every price: on the site the fee stays
 * "sur devis" and is given at the first call.
 */

const PAGE = '/cours-anglais-petit-groupe';
const CONTACT = '/contact?sujet=anglais';

const service = serviceJsonLd({
  page: PAGE,
  name: "Cours d'anglais en petit groupe",
  description: "Cours d'anglais en présentiel pour adultes, quatre personnes au plus : un cycle de 10 séances de 1 h 30, avec un formateur britannique certifié FPA.",
  areaServed: [{ '@type': 'City', name: 'Fréjus' }, { '@type': 'City', name: 'Saint-Raphaël' }],
});

const FACTS = [
  { value: '10', label: 'séances par cycle' },
  { value: '1 h 30', label: 'par semaine' },
  { value: '3 à 4', label: 'adultes par groupe' },
  { value: '15 h', label: 'de cours par cycle' },
];

// The ten stops of a cycle: title, what we work on, what you'll say.
const STOPS: [string, string, string][] = [
  ['Point de départ, objectifs', 'On fait connaissance, on fixe vos objectifs et on repère ce qui vous bloque.', 'I’d like to feel more confident on the phone.'],
  ['Parler de soi', 'Se présenter, parler de son travail, de sa famille, de ce qu’on aime.', 'I’ve lived in Fréjus for ten years.'],
  ['Le quotidien', 'Poser des questions, répondre, rebondir dans une conversation.', 'How about you? What do you do at the weekend?'],
  ['Raconter au passé', 'Raconter un voyage, une anecdote, une expérience.', 'Last summer we went to Scotland and it rained every day.'],
  ['Projets et futur', 'Parler de ses projets, faire des plans, proposer.', 'We’re thinking of going to London in May.'],
  ['Téléphone et visio', 'Comprendre sans voir, faire répéter, laisser un message.', 'Sorry, could you say that again more slowly?'],
  ['Situations réelles', 'Voyage, travail, voisins anglophones : les situations qui vous concernent.', 'Is breakfast included in the price?'],
  ['Donner son avis', 'Exprimer un avis, être d’accord ou non, nuancer poliment.', 'I see your point, but I’m not so sure.'],
  ['Mise en situation', 'Une situation complète, du début à la fin, comme en vrai.', 'Let me just check I’ve understood correctly.'],
  ['Bilan et suite', 'Ce qui a changé, ce qu’il reste à travailler, et la suite du parcours.', 'I can’t believe how much easier it feels now!'],
];

// One 90-minute session. Only the speaking block is red: it is the point.
const SESSION: { min: number; label: string; tone: string }[] = [
  { min: 10, label: 'Échauffement : on se remet dans l’anglais', tone: 'bg-[hsl(var(--ink)/.35)]' },
  { min: 20, label: 'Point de langue utile, expliqué en contexte', tone: 'bg-[hsl(var(--ink)/.7)]' },
  { min: 40, label: 'Pratique orale : échanges, jeux de rôle, mises en situation', tone: 'bg-[hsl(var(--red))]' },
  { min: 15, label: 'Corrections et retours personnalisés', tone: 'bg-[hsl(var(--ink))]' },
  { min: 5, label: 'Pour la semaine : une petite mission à faire chez soi', tone: 'bg-[hsl(var(--ink)/.2)]' },
];

const STAIRS = [
  { hours: '15 h', when: '1 cycle', body: 'Vous osez à nouveau parler. Les automatismes reviennent, les erreurs fréquentes sont repérées.', h: 'lg:h-28' },
  { hours: '45 h', when: '3 cycles', body: 'La différence se voit : vous suivez mieux, vous répondez plus vite, vous hésitez moins.', h: 'lg:h-44' },
  { hours: '100 h et plus', when: 'sur la durée', body: 'Le passage d’un niveau européen (CECRL) à l’autre, avec un travail régulier entre les séances.', h: 'lg:h-64' },
];

// LinkedIn recommendations that speak to groups and mixed levels.
const QUOTE_NAMES = ['Karyna Suvarian', 'Paula Giusto', 'Adrien KOWALSKI', 'Arnaud Dalmasso'];
const QUOTES = QUOTE_NAMES.map((n) => testimonials.find((t) => t.name === n)).filter((t): t is NonNullable<typeof t> => !!t);

const TERMS: [string, string][] = [
  ['Un contrat de formation', 'est signé avant le début du cycle, avec un délai de rétractation de 10 jours. Rien n’est dû pendant ce délai.'],
  ['Un groupe démarre à partir de 3 inscrits.', 'Sinon, la date est reportée ou les sommes versées sont intégralement remboursées.'],
  ['Une séance manquée', 'peut être rattrapée dans un autre groupe du même niveau, selon les places.'],
  ['En cas de force majeure', 'qui vous empêche de poursuivre, seules les séances suivies sont dues.'],
  ['À la fin du cycle,', 'les places du cycle suivant sont proposées en priorité aux participants.'],
];

const FAQS = [
  { q: 'Combien coûte un cycle en petit groupe ?', a: 'Le tarif est communiqué sur devis, lors du premier échange (offert). Il comprend les 10 séances de 1 h 30 et peut être réglé en plusieurs fois. Un tarif de lancement est prévu pour les premiers groupes de 2027.' },
  { q: 'Quel niveau faut-il pour rejoindre un groupe ?', a: 'Aucun prérequis : les groupes sont constitués par niveau. Le test de positionnement en ligne, puis le premier échange, permettent de vous proposer le groupe où vous serez à l’aise, sans être perdu ni vous ennuyer.' },
  { q: 'Où et quand ont lieu les séances ?', a: `En présentiel, à Fréjus et à Saint-Raphaël, à raison d’une séance de 1 h 30 par semaine. Les premiers groupes démarrent en janvier et février 2027 ; ${GROUP_SESSIONS.length ? 'jours, horaires et lieux des prochains groupes sont indiqués plus haut, dans « Prochains départs ».' : 'jours, horaires et lieux vous sont précisés au premier échange.'}` },
  { q: 'Pourquoi quatre personnes au plus ?', a: 'Pour que chacun parle vraiment. À quatre, chaque participant a environ un quart d’heure d’attention du formateur par séance, en plus du travail à deux. Au-delà, on attend son tour plus qu’on ne parle.' },
  { q: 'Puis-je utiliser mon CPF ?', a: `Les groupes eux-mêmes sont financés à titre personnel, ou par votre employeur avec une convention de formation (TVA non applicable, art. 293 B du CGI). ${CPF_ANSWER}` },
  { q: 'Que se passe-t-il si je manque une séance ?', a: 'Elle peut être rattrapée dans un autre groupe du même niveau, selon les places disponibles.' },
];

/** One upcoming group: when, where, level, and the places still open. */
function GroupCard({ g }: { g: GroupSession }) {
  const left = placesLeft(g);
  const full = left === 0;
  return (
    <li className="card card-pad flex h-full flex-col">
      <p className="text-xs font-semibold uppercase tracking-[.12em] text-red">{g.niveau}</p>
      <h3 className="h3 mt-2">{g.jour}, {g.horaire}</h3>
      <dl className="mt-3 space-y-1 text-[.9375rem] body-muted">
        <div><dt className="sr-only">Lieu</dt><dd>{g.lieu}</dd></div>
        <div><dt className="sr-only">Début</dt><dd>Première séance le {formatStartDate(g.debut)}</dd></div>
      </dl>
      <div className="mt-5 flex items-center gap-2" aria-hidden="true">
        {Array.from({ length: g.places }, (_, i) => (
          <span key={i} className={`h-3 w-3 rounded-full ${i < g.inscrits ? 'bg-ink' : 'border-2 border-ink/30'}`} />
        ))}
      </div>
      <p className="mt-2 text-sm font-semibold text-ink">
        {full ? 'Complet' : `${left} place${left > 1 ? 's' : ''} restante${left > 1 ? 's' : ''} sur ${g.places}`}
      </p>
      <div className="mt-6 flex-1 content-end">
        <Link
          to={`/contact?sujet=anglais&groupe=${encodeURIComponent(g.id)}`}
          className={`btn ${full ? 'btn-outline' : 'btn-primary'} w-full`}
          onClick={() => trackEvent('group_session_click', { page: PAGE, groupe: g.id, full })}
        >
          {full ? 'Liste d’attente' : 'Réserver ma place'} <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </li>
  );
}

/** The ten stops, as a line you can click along. */
function CycleLine() {
  const [at, setAt] = useState(0);
  const stop = STOPS[at];
  const move = (e: React.KeyboardEvent) => {
    const d = ({ ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 } as Record<string, number>)[e.key];
    if (!d) return;
    e.preventDefault();
    const next = (at + d + STOPS.length) % STOPS.length;
    setAt(next);
    (e.currentTarget.querySelectorAll('button')[next] as HTMLButtonElement | undefined)?.focus();
  };
  return (
    <Reveal className="card p-5 sm:p-7">
      <ol className="relative grid gap-1 lg:grid-cols-10 lg:gap-0" onKeyDown={move}>
        {/* the rail */}
        <span className="pointer-events-none absolute bottom-5 left-[1.3rem] top-5 w-[3px] bg-[hsl(var(--red)/.3)] lg:bottom-auto lg:left-[5%] lg:right-[5%] lg:top-[1.05rem] lg:h-[3px] lg:w-auto" aria-hidden="true" />
        {STOPS.map(([title], i) => {
          const on = i === at;
          return (
            <li key={title} className="relative">
              <button
                type="button"
                aria-pressed={on}
                onClick={() => setAt(i)}
                className="flex min-h-[44px] w-full items-center gap-3 rounded-xl px-2 py-1.5 text-left transition-colors hover:bg-sand lg:flex-col lg:gap-2 lg:px-1 lg:py-0 lg:pb-2 lg:text-center"
              >
                <span
                  className={`relative z-[1] h-6 w-6 shrink-0 rounded-full border-[3px] transition-transform ${on ? 'scale-110 border-ink bg-[hsl(var(--red))]' : 'border-[hsl(var(--red))] bg-white'}`}
                  aria-hidden="true"
                />
                <span className="min-w-0">
                  <span className="mr-2 text-xs font-semibold tabular-nums text-[hsl(var(--red))] lg:mr-0 lg:block">{String(i + 1).padStart(2, '0')}</span>
                  <span className={`text-sm font-semibold leading-snug ${on ? 'text-[hsl(var(--red))]' : 'text-ink'}`}>{title}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      <div className="mt-5 grid gap-5 border-t border-[hsl(var(--ink)/.1)] pt-5 md:grid-cols-2 md:items-center" aria-live="polite">
        <div>
          <h3 className="h3">Séance {at + 1} · {stop[0]}</h3>
          <p className="mt-1 body-muted">{stop[1]}</p>
        </div>
        <p className="rounded-2xl bg-sand px-5 py-4 font-heading text-lg font-semibold leading-snug text-ink">
          <span className="mb-1 block font-body text-xs font-medium text-[hsl(var(--ink)/.6)]">Ce que vous direz</span>
          “{stop[2]}”
        </p>
      </div>
    </Reveal>
  );
}

/** How much speaking time each person gets, as the group grows. */
function GroupSize() {
  const [n, setN] = useState(4);
  const mins = Math.round(60 / n);
  const verdict = n <= 4
    ? 'C’est le format proposé : chacun parle, chacun est écouté et corrigé.'
    : n <= 8
      ? 'Au-delà de quatre, le temps de chacun fond vite : on attend son tour plus qu’on ne parle.'
      : 'C’est la taille d’une classe classique : on écoute surtout les autres.';
  return (
    <Reveal className="card card-pad">
      <h3 className="h3">Faites l’essai : la taille du groupe</h3>
      <label htmlFor="taille-groupe" className="mt-5 flex justify-between text-sm font-semibold text-ink">
        <span>Participants</span><span className="tabular-nums">{n} personnes</span>
      </label>
      <input
        id="taille-groupe"
        type="range"
        min={2}
        max={12}
        value={n}
        onChange={(e) => setN(+e.target.value)}
        className="mt-1 h-11 w-full accent-[hsl(var(--red))]"
      />
      <div className="mb-4 mt-1 flex min-h-[28px] flex-wrap gap-1.5" aria-hidden="true">
        {Array.from({ length: n }, (_, k) => (
          <span key={k} className={`h-7 w-7 rounded-full ${k < 4 ? 'bg-[hsl(var(--red))]' : 'bg-[hsl(var(--ink)/.2)]'}`} />
        ))}
      </div>
      <p className="flex flex-wrap items-baseline gap-3">
        <span className="font-heading text-5xl font-bold tabular-nums text-ink">{mins} min</span>
        <span className="max-w-[22ch] text-sm leading-snug body-muted">d’attention du formateur, par personne et par séance</span>
      </p>
      <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-sand">
        <div className="h-full rounded-full bg-[hsl(var(--red))] transition-[width] duration-500" style={{ width: `${Math.min(100, (mins / 30) * 100)}%` }} />
      </div>
      <p className="mt-3 min-h-[3em] text-[.9375rem] text-ink" aria-live="polite">{verdict}</p>
      <p className="mt-2 text-xs body-muted">Estimation : 60 minutes d’activités orales guidées par séance, partagées entre les participants. Le travail en binôme s’y ajoute.</p>
    </Reveal>
  );
}

/** One 90-minute session, block by block. */
function Session() {
  const [on, setOn] = useState(2);
  return (
    <Reveal className="card card-pad">
      <h3 className="h3">Une séance de 90 minutes</h3>
      <p className="mt-1 text-[.9375rem] body-muted">Le même rythme chaque semaine. Touchez un bloc.</p>
      <div className="my-5 flex h-16 gap-[3px] overflow-hidden rounded-xl">
        {SESSION.map((s, i) => (
          <button
            key={s.label}
            type="button"
            aria-pressed={on === i}
            aria-label={`${s.min} minutes : ${s.label}`}
            onClick={() => setOn(i)}
            onMouseEnter={() => setOn(i)}
            style={{ flex: s.min }}
            className={`${s.tone} flex items-end overflow-hidden whitespace-nowrap pb-2 pl-2.5 text-xs font-semibold text-white transition-opacity ${on === i ? 'opacity-100' : 'opacity-[.55]'}`}
          >
            {s.min >= 10 ? `${s.min} min` : ''}
          </button>
        ))}
      </div>
      <ul className="grid gap-0.5 text-[.9375rem]">
        {SESSION.map((s, i) => (
          <li
            key={s.label}
            onMouseEnter={() => setOn(i)}
            className={`grid grid-cols-[12px_4.2em_minmax(0,1fr)] items-baseline gap-2.5 rounded-lg px-2.5 py-1.5 transition-colors ${on === i ? 'bg-sand' : ''}`}
          >
            <span className={`h-3 w-3 translate-y-px rounded-[3px] ${s.tone}`} aria-hidden="true" />
            <b className="tabular-nums text-ink">{s.min} min</b>
            <span className="text-ink">{s.label}</span>
          </li>
        ))}
      </ul>
    </Reveal>
  );
}

const CoursAnglaisPetitGroupe = () => {
  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQS.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };

  return (
    <>
      <SEOHead
        title="Cours d'anglais en petit groupe — Fréjus & Saint-Raphaël"
        description="Cours d'anglais en petit groupe à Fréjus et Saint-Raphaël, dès janvier 2027 : 4 adultes au plus, 10 séances de 1 h 30, formateur britannique certifié."
        canonicalUrl={`https://www.antonyaddy.com${PAGE}`}
        image="/og/cours-anglais-petit-groupe.jpg"
        jsonLd={[service, faqJsonLd]}
      />

      <PageHero
        eyebrow="Nouveau · dès janvier 2027"
        title={<>L’anglais en petit groupe, <span className="text-[hsl(var(--red))]">quatre personnes au plus</span></>}
        lede="Des cours d’anglais pour adultes, en présentiel à Fréjus et Saint-Raphaël, avec un formateur britannique certifié. Dix séances d’une heure trente pour remettre votre anglais en route et parler, vraiment, dès la première semaine."
        actions={
          <>
            <Link to={CONTACT} className="btn btn-primary btn-lg">
              Réserver mon premier échange <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link to="/test-de-positionnement" className="btn btn-outline btn-lg">Tester mon niveau</Link>
          </>
        }
        note={GROUP_SESSIONS.length
          ? <><a href="#prochains-departs" className="text-link">Voir les prochains départs</a> · Tarif sur devis · Premier échange offert</>
          : 'Premiers départs en janvier et février 2027 · Tarif sur devis · Premier échange offert'}
        aside={<TrainerCard priority />}
      >
        <dl className="mt-10 grid grid-cols-2 border-t border-[hsl(var(--ink)/.12)] sm:grid-cols-4">
          {FACTS.map((f) => (
            <div key={f.label} className="pr-3 pt-4">
              <dt className="sr-only">{f.label}</dt>
              <dd className="font-heading text-2xl font-bold tracking-tight text-ink sm:text-3xl">{f.value}</dd>
              <dd className="text-sm body-muted">{f.label}</dd>
            </div>
          ))}
        </dl>

        <div className="assistant-links mt-3">
          <AssistantLink />
          <AssistantLink mode="test_oral" />
        </div>
      </PageHero>

      {GROUP_SESSIONS.length > 0 && (
        <Section tone="sand" aria-labelledby="departs" id="prochains-departs">
          <SectionHeader
            id="departs"
            eyebrow="Prochains départs"
            title="Choisissez votre groupe"
            lede="Pas sûr de votre niveau ? Faites le test de positionnement, ou réservez : je vérifie avec vous au premier échange que le groupe vous convient."
          />
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {GROUP_SESSIONS.map((g) => <GroupCard key={g.id} g={g} />)}
          </ul>
        </Section>
      )}

      <Section tone="white" aria-labelledby="parcours">
        <SectionHeader
          id="parcours"
          eyebrow="Le parcours"
          title="Dix séances, une ligne directe vers l’oral"
          lede="Touchez une station pour voir ce que l’on travaille, et ce que vous saurez dire en sortant. Exemple de parcours, adapté au niveau et aux objectifs de chaque groupe."
        />
        <CycleLine />
      </Section>

      <Section aria-labelledby="format">
        <SectionHeader
          id="format"
          eyebrow="Le format"
          title="Petit groupe, grand temps de parole"
          lede="On progresse en parlant. À quatre, chacun parle, est écouté et corrigé, à chaque séance."
        />
        <div className="grid gap-5 lg:grid-cols-2">
          <GroupSize />
          <Session />
        </div>
      </Section>

      {/* Where it happens: the two harbours. */}
      <div className="relative grid grid-cols-2">
        {[
          { src: 'port-frejus-canal', alt: 'Le canal de Port-Fréjus', name: 'Fréjus' },
          { src: 'saint-raphael-vieux-port', alt: 'Le Vieux-Port de Saint-Raphaël', name: 'Saint-Raphaël' },
        ].map((p) => (
          <figure key={p.src} className="relative h-[clamp(220px,32vw,420px)] overflow-hidden">
            <img
              src={`/photos/${p.src}-1200.webp`}
              srcSet={`/photos/${p.src}-800.webp 800w, /photos/${p.src}-1200.webp 1200w`}
              sizes="50vw"
              alt={p.alt}
              width={1200}
              height={800}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover"
            />
            <figcaption className="absolute left-4 top-4 rounded-full bg-paper px-3 py-1.5 text-sm font-semibold text-ink">{p.name}</figcaption>
          </figure>
        ))}
        <p className="absolute bottom-0 left-1/2 w-max max-w-[90vw] -translate-x-1/2 translate-y-1/2 rounded-full bg-ink px-6 py-3 text-center font-heading text-lg font-bold text-white shadow-[var(--shadow-floating)]">
          En présentiel, près de chez vous
        </p>
      </div>

      <Section aria-labelledby="progres" className="pt-24 sm:pt-28">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,.8fr)_minmax(0,1.2fr)] lg:items-end">
          <SectionHeader
            id="progres"
            eyebrow="Les progrès"
            title="Ce que vous pouvez attendre, honnêtement"
            lede="Changer de niveau (de A2 à B1, par exemple) demande en général plus de 100 heures de cours et de pratique. Un cycle ne fait pas tout, mais les progrès se sentent vite."
            className="lg:mb-0"
          />
          <div className="grid gap-4 sm:grid-cols-3 sm:items-end">
            {STAIRS.map((s, i) => (
              <Reveal key={s.hours} delay={i * 90}>
                <div className={`flex min-h-[84px] flex-col justify-end rounded-t-2xl rounded-b-md p-4 ${s.h} ${i === 2 ? 'bg-ink text-white' : i === 1 ? 'bg-[hsl(var(--ink)/.14)] text-ink' : 'bg-sand text-ink'}`}>
                  <span className="font-heading text-3xl font-bold leading-none tracking-tight">{s.hours.replace(' et plus', '')}{s.hours.endsWith(' et plus') && <span className="text-lg"> et plus</span>}</span>
                  <span className="mt-1 text-xs opacity-75">{s.when}</span>
                </div>
                <p className="mt-3 text-[.9375rem] leading-relaxed body-muted">{s.body}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </Section>

      <Section tone="sand" aria-labelledby="avis">
        <SectionHeader id="avis" eyebrow="Recommandations LinkedIn" title="Des apprenants qui ont retrouvé le plaisir de parler" />
        <div className="grid gap-5 md:grid-cols-2">
          {QUOTES.map((t, i) => <QuoteCard key={t.name} t={t} large={i === 0} />)}
        </div>
        <div className="mt-8"><Link to="/temoignages" className="link-arrow">Tous les témoignages <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link></div>
      </Section>

      <Section tone="white" aria-labelledby="modalites">
        <div className="grid gap-12 lg:grid-cols-2">
          <Reveal>
            <Eyebrow>Modalités</Eyebrow>
            <h2 id="modalites" className="h2 mt-3">Clair dès le départ</h2>
            <ul className="mt-6 divide-y divide-[hsl(var(--ink)/.1)]">
              {TERMS.map(([lead, rest]) => (
                <li key={lead} className="py-3.5 leading-relaxed text-ink"><strong>{lead}</strong> {rest}</li>
              ))}
            </ul>
          </Reveal>
          <Reveal className="card-flat p-6 sm:p-8">
            <h3 className="h3">Tarif et financement</h3>
            <CheckList
              className="mt-5 text-ink"
              items={[
                'Tarif sur devis, communiqué lors du premier échange (offert)',
                'Un tarif de lancement pour les groupes de janvier et février 2027',
                'Paiement en plusieurs fois, rien n’est dû pendant le délai de rétractation',
                'Financement personnel, ou par votre employeur avec une convention de formation',
                'CPF, OPCO ou France Travail : possible via l’Association ITEC (certifiée Qualiopi) · TVA non applicable, art. 293 B du CGI',
              ]}
            />
            <Link to={CONTACT} className="btn btn-dark mt-7">
              Demander le tarif <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Reveal>
        </div>
      </Section>

      <Section aria-labelledby="inscription">
        <SectionHeader id="inscription" eyebrow="Inscription" title="Réserver sa place en trois étapes" />
        <ol className="line-steps line-steps--row">
          <li>
            <span className="step-num">01</span>
            <h3 className="h3 mt-2">Le test de positionnement</h3>
            <p className="mt-2 leading-relaxed body-muted">En ligne et gratuit, une vingtaine de minutes, pour situer votre niveau. <Link to="/test-de-positionnement" className="text-link">Passer le test</Link></p>
          </li>
          <li>
            <span className="step-num">02</span>
            <h3 className="h3 mt-2">Un premier échange, offert</h3>
            <p className="mt-2 leading-relaxed body-muted">On parle de vos objectifs et de vos disponibilités ; je vous propose le groupe qui vous correspond et vous donne le tarif.</p>
          </li>
          <li>
            <span className="step-num">03</span>
            <h3 className="h3 mt-2">Le contrat, puis la première séance</h3>
            <p className="mt-2 leading-relaxed body-muted">Vous recevez le contrat de formation et le calendrier du cycle. Rien n’est dû pendant les 10 jours de rétractation.</p>
          </li>
        </ol>
      </Section>

      <Section tone="white" aria-labelledby="faq" width="narrow">
        <SectionHeader id="faq" eyebrow="FAQ" title="Questions fréquentes" />
        <FaqList items={FAQS} />
        <p className="mt-8 text-sm body-muted">
          Pour aller plus loin : <Link to="/blog/cours-anglais-petit-groupe-frejus-saint-raphael" className="text-link">petit groupe ou cours individuel, que choisir ?</Link>.
        </p>
      </Section>

      <CtaBand
        page={PAGE}
        title={<>Votre anglais,<br />prochain départ.</>}
        lede="Dites-moi où vous en êtes : je vous propose le groupe qui vous correspond, avec le calendrier et le tarif, sous 24 h ouvrées."
        contactHref={CONTACT}
        contactLabel="Réserver mon premier échange"
      />
    </>
  );
};

export default CoursAnglaisPetitGroupe;
