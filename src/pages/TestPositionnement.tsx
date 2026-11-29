import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, Clock, CheckCircle, Zap, Smartphone } from 'lucide-react';
import SEOHead from '../components/SEOHead';
import { Reveal } from '@/components/motion/Reveal';
import { useScrollTracking, useTimeTracking } from '@/hooks/useScrollTracking';
import { useWhatsAppLink } from '@/hooks/useWhatsAppLink';
import { trackEvent } from '@/lib/analytics';
import EnglishBrandKicker from '@/components/EnglishBrandKicker';
import PositioningQuiz from '@/components/positioning/PositioningQuiz';
import { LEVELS, LEVEL_INFO, QUESTIONS, QUESTIONS_PER_LEVEL, PASS_MARK } from '@/data/positioningTest';

const MINUTES = Math.round((QUESTIONS.length * 20) / 60); // ~20 s per question

const LEVEL_TINTS = [50, 43, 36, 29, 22, 15];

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

      {/* ── 1. HERO ── */}
      <section className="assessment-hero relative bg-primary text-primary-foreground py-14 sm:py-16 lg:py-20 overflow-hidden">
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-white/10" />
          <div className="absolute bottom-8 left-8 w-40 h-40 rounded-full bg-white/10" />
        </div>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <Reveal>
            <EnglishBrandKicker tone="dark" label="Ressource gratuite · CECRL A1 → C1" />
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-heading mb-5 leading-tight">
              Test de positionnement en anglais
            </h1>
            <p className="text-base sm:text-lg text-white/90 max-w-2xl leading-relaxed mb-6 font-body">
              Situez votre niveau d'anglais en {MINUTES} minutes environ, gratuitement et sans inscription :
              {' '}{QUESTIONS.length} questions de grammaire et de vocabulaire, de plus en plus difficiles,
              du niveau débutant (A1) au niveau avancé (C1).
            </p>
            <div className="flex flex-wrap gap-2 mb-8">
              {BADGES.map((b) => (
                <span
                  key={b.label}
                  className="inline-flex items-center gap-1.5 bg-white/15 backdrop-blur-sm text-white px-3 py-1.5 rounded-full text-xs sm:text-sm font-medium font-body border border-white/20"
                >
                  <b.icon className="h-3.5 w-3.5" aria-hidden="true" />
                  {b.label}
                </span>
              ))}
            </div>
            <a href="#test" className="btn-quiz-primary"
              onClick={() => trackEvent('positioning_test_hero_cta', { page: 'test-de-positionnement' })}>
              Commencer le test <ArrowDown className="h-5 w-5" aria-hidden="true" />
            </a>
          </Reveal>
        </div>
      </section>

      {/* ── 2. THE TEST ── */}
      <section id="test" className="bg-muted py-10 sm:py-14 scroll-mt-16">
        <div className="max-w-2xl mx-auto px-4 sm:px-6">
          <PositioningQuiz />
        </div>
      </section>

      {/* ── 3. ÉCHELLE CECRL ── */}
      <section className="bg-white py-12 sm:py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <h2 className="text-2xl sm:text-3xl font-bold text-primary text-center font-heading mb-3">
              Six paliers, du A1 au C1
            </h2>
            <p className="text-center text-muted-foreground max-w-2xl mx-auto mb-8 sm:mb-10 font-body">
              Le test suit le Cadre européen commun de référence pour les langues (CECRL). Chaque palier
              compte {QUESTIONS_PER_LEVEL} questions ; il est validé à {PASS_MARK} bonnes réponses.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
              {LEVELS.map((level, i) => (
                <div
                  key={level}
                  className="rounded-lg p-4 sm:p-5 text-white text-center border border-white/10"
                  style={{ backgroundColor: `hsl(220, 60%, ${LEVEL_TINTS[i]}%)` }}
                >
                  <p className="text-xl sm:text-2xl font-bold font-heading mb-1">{level}</p>
                  <p className="text-xs sm:text-sm font-medium mb-1 font-body">{LEVEL_INFO[level].label}</p>
                  <p className="text-[11px] sm:text-xs font-body">
                    Questions {i * QUESTIONS_PER_LEVEL + 1}–{(i + 1) * QUESTIONS_PER_LEVEL}
                  </p>
                </div>
              ))}
            </div>

            <p className="text-center text-xs text-muted-foreground mt-6 max-w-xl mx-auto font-body italic">
              Niveau indicatif, à l'écrit. Pour une évaluation complète, oral compris, parlons-en lors d'un premier échange gratuit.
            </p>
          </Reveal>
        </div>
      </section>

      {/* ── 4. COMMENT ÇA MARCHE ── */}
      <section className="bg-background py-12 sm:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <h2 className="text-2xl sm:text-3xl font-bold text-primary text-center font-heading mb-10 sm:mb-12">
              Comment ça marche ?
            </h2>
            <div className="space-y-8 sm:space-y-10">
              {STEPS.map((step) => (
                <div key={step.num} className="flex gap-4 sm:gap-6">
                  <div className="shrink-0">
                    <span className="inline-flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-accent text-accent-foreground font-bold text-lg sm:text-xl font-heading">
                      {step.num}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-lg sm:text-xl font-semibold text-primary mb-2 font-heading">{step.title}</h3>
                    <p className="text-sm sm:text-base text-muted-foreground leading-relaxed font-body">{step.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── 5. FOOTER CTA ── */}
      <section className="bg-primary text-primary-foreground py-12 sm:py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Reveal>
            <h2 className="text-2xl sm:text-3xl font-bold font-heading mb-4">
              Vous avez votre niveau ? Parlons-en.
            </h2>
            <p className="text-base sm:text-lg text-white/90 leading-relaxed mb-8 font-body max-w-2xl mx-auto">
              Je confirme votre niveau, oral compris, et je vous propose un parcours adapté à vos objectifs :
              entretiens, réunions, TOEIC, Linguaskill ou conversation. Premier échange gratuit, réponse sous 24 h ouvrées.
            </p>
            <a
              href={whatsappScoreLink}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent('whatsapp_score_cta_click', { page: 'test-de-positionnement', target: whatsappScoreLink })}
              className="inline-flex items-center justify-center gap-2 bg-white text-primary px-6 py-3.5 sm:px-8 sm:py-4 rounded-lg font-bold text-base sm:text-lg hover:bg-white/90 transition-all hover:scale-[1.02] focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary font-body"
            >
              <span aria-hidden="true">💬</span>
              Envoyer mon niveau sur WhatsApp
            </a>
            {/* For visitors who can't use WhatsApp at work: same offer, by form. */}
            <p className="mt-4 text-sm text-white/90 font-body">
              Pas de WhatsApp ?{' '}
              <Link
                to="/contact?sujet=anglais&test=1"
                onClick={() => trackEvent('positioning_test_form_cta_click', { page: 'test-de-positionnement', target: '/contact' })}
                className="underline underline-offset-2 font-semibold hover:text-white"
              >
                Passer par le formulaire
              </Link>
            </p>
            <p className="mt-4 text-xs text-white/70 font-body">Réponse sous 24 h ouvrées · Sans engagement</p>
          </Reveal>
        </div>
      </section>
    </>
  );
};

export default TestPositionnement;
