import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, Clock, CheckCircle, Zap, Smartphone, MessageCircle } from 'lucide-react';
import SEOHead from '../components/SEOHead';
import { Reveal } from '@/components/motion/Reveal';
import { useScrollTracking, useTimeTracking } from '@/hooks/useScrollTracking';
import { useWhatsAppLink } from '@/hooks/useWhatsAppLink';
import { trackEvent } from '@/lib/analytics';
import { PageHero } from '@/components/site/PageHero';
import { Section, SectionHeader, Eyebrow } from '@/components/site/primitives';
import PositioningQuiz from '@/components/positioning/PositioningQuiz';
import { LEVELS, LEVEL_INFO, QUESTIONS, QUESTIONS_PER_LEVEL, PASS_MARK } from '@/data/positioningTest';

const MINUTES = Math.round((QUESTIONS.length * 20) / 60); // ~20 s per question


const STEPS = [
  {
    num: 1,
    title: 'Répondez directement ici',
    body: `${QUESTIONS.length} questions à choix multiples, ${QUESTIONS_PER_LEVEL} par palier, du A1 au C1. Pas de compte, pas d'application : tout se passe sur cette page, sur ordinateur comme sur téléphone.`,
  },
  {
    num: 2,
    title: "Le test s'arrête quand il faut",
    body: "Dès qu'un palier devient trop difficile, le test se termine de lui-même : inutile de deviner pendant vingt questions. Vous pouvez aussi interrompre et reprendre plus tard sur le même appareil.",
  },
  {
    num: 3,
    title: 'Votre niveau, tout de suite',
    body: `Un palier est validé à ${PASS_MARK}/${QUESTIONS_PER_LEVEL}. Vous voyez votre niveau CECRL, le détail par palier et ce qu'il faut travailler pour passer au suivant, et pouvez tout recevoir par email.`,
  },
];

const BADGES = [
  { icon: Zap, label: `${QUESTIONS.length} questions` },
  { icon: Clock, label: `≈ ${MINUTES} min` },
  { icon: CheckCircle, label: 'Sans inscription' },
  { icon: Smartphone, label: 'Résultat immédiat' },
];

const TestPositionnement = () => {
  useScrollTracking('test-de-positionnement');
  useTimeTracking('test-de-positionnement');
  const whatsappScoreLink = useWhatsAppLink('score');

  return (
    <>
      <SEOHead
        title="Test de positionnement en anglais gratuit (A1–C1)"
        description={`Testez votre niveau d'anglais gratuitement en ${MINUTES} minutes : ${QUESTIONS.length} questions CECRL du A1 au C1, résultat immédiat. Par un formateur britannique certifié FPA.`}
        canonicalUrl="https://www.antonyaddy.com/test-de-positionnement"
        image="/og/test-de-positionnement.jpg"
        enableOrgJsonLd
        enableWebSiteJsonLd
      />

      <PageHero
        roundel
        eyebrow="Ressource gratuite · CECRL A1 → C1"
        title="Test de positionnement en anglais"
        lede={<>Situez votre niveau d'anglais en {MINUTES} minutes environ, gratuitement et sans inscription : {QUESTIONS.length} questions de grammaire et de vocabulaire, de plus en plus difficiles, du niveau débutant (A1) au niveau avancé (C1).</>}
        actions={
          <a href="#test" className="btn btn-primary btn-lg" onClick={() => trackEvent('positioning_test_hero_cta', { page: 'test-de-positionnement' })}>
            Commencer le test <ArrowDown className="h-4 w-4" aria-hidden="true" />
          </a>
        }
      >
        <ul className="mt-6 flex flex-wrap gap-2">
          {BADGES.map((b) => (
            <li key={b.label} className="chip chip-static">
              <b.icon className="h-4 w-4 text-red" aria-hidden="true" />
              {b.label}
            </li>
          ))}
        </ul>
      </PageHero>

      <section id="test" className="section-sm tone-sand scroll-mt-16">
        <div className="mx-auto max-w-2xl px-4 sm:px-6">
          <PositioningQuiz />
        </div>
      </section>

      <Section tone="white" aria-labelledby="levels-title">
        <SectionHeader
          id="levels-title"
          eyebrow="Échelle CECRL"
          title="Six paliers, du A1 au C1"
          lede={<>Le test suit le Cadre européen commun de référence pour les langues (CECRL). Chaque palier compte {QUESTIONS_PER_LEVEL} questions ; il est validé à {PASS_MARK} bonnes réponses.</>}
        />
        {/* The line again: six stations, from A1 to C1. */}
        <ol className="line-steps line-steps--row">
          {LEVELS.map((level, i) => (
            <li key={level}>
              <p className="font-heading text-3xl font-bold tracking-tight text-ink">{level}</p>
              <p className="mt-1 font-medium text-ink">{LEVEL_INFO[level].label}</p>
              <p className="mt-1 text-sm body-muted">Questions {i * QUESTIONS_PER_LEVEL + 1}–{(i + 1) * QUESTIONS_PER_LEVEL}</p>
            </li>
          ))}
        </ol>
        <p className="mt-10 text-sm body-muted">
          Niveau indicatif, à l'écrit. Pour une évaluation complète, oral compris, parlons-en lors d'un premier échange gratuit.
        </p>
      </Section>

      <Section aria-labelledby="how-title">
        <SectionHeader id="how-title" eyebrow="Mode d'emploi" title="Comment ça marche ?" />
        <div className="grid gap-5 md:grid-cols-3">
          {STEPS.map((step) => (
            <Reveal key={step.num} className="card card-pad">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-ink font-heading text-lg font-bold text-white">{step.num}</span>
              <h3 className="h3 mt-5">{step.title}</h3>
              <p className="mt-2 leading-relaxed body-muted">{step.body}</p>
            </Reveal>
          ))}
        </div>
      </Section>

      <section className="tone-ink section relative overflow-hidden" aria-labelledby="score-cta-title">
        <span className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-signal" aria-hidden="true" />
        <div className="container-site max-w-3xl">
          <Eyebrow>Premier échange gratuit</Eyebrow>
          <h2 id="score-cta-title" className="h2 mt-4">Vous avez votre niveau ? Parlons-en.</h2>
          <p className="lede mt-5">
            Je confirme votre niveau, oral compris, et je vous propose un parcours adapté à vos objectifs :
            entretiens, réunions, TOEIC, Linguaskill ou conversation. Réponse sous 24 h ouvrées.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a
              href={whatsappScoreLink}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent('whatsapp_score_cta_click', { page: 'test-de-positionnement', target: whatsappScoreLink })}
              className="btn btn-primary btn-lg"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" /> Envoyer mon niveau sur WhatsApp
            </a>
            {/* For visitors who can't use WhatsApp at work: same offer, by form. */}
            <Link
              to="/contact?sujet=anglais&test=1"
              onClick={() => trackEvent('positioning_test_form_cta_click', { page: 'test-de-positionnement', target: '/contact' })}
              className="btn btn-outline-light btn-lg"
            >
              Passer par le formulaire
            </Link>
          </div>
          <p className="mt-5 text-sm body-muted">Réponse sous 24 h ouvrées · Sans engagement</p>
        </div>
      </section>
    </>
  );
};

export default TestPositionnement;
