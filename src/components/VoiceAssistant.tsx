import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Mic, Loader2 } from 'lucide-react';
import { trackEvent } from '@/lib/analytics';
import { VOICE_ASSISTANT_ENABLED, VOICE_ASSISTANT_OPEN_EVENT as OPEN_EVENT, preloadVoiceAssistant, type AssistantMode } from '@/lib/voiceAssistant';

/**
 * Voice assistant (ElevenLabs agent "antonyaddy.com - Assistant (FR)").
 *
 * Privacy by design, like the rest of the site: nothing from ElevenLabs is
 * loaded until the visitor clicks. Until then no third-party script runs and
 * no visitor IP reaches ElevenLabs. The widget code is bundled from npm and
 * lazy-loaded from our own origin; it shows its own consent notice before any
 * conversation. Look and copy are set on the agent's widget config in
 * ElevenLabs, matched to the site's tokens.
 *
 * What the page passes to the agent:
 * - dynamic variables page_titre / page_chemin / mode, so answers fit the page;
 * - a first message chosen for the page (or for the oral test, in English);
 * - one client tool, ouvrir_page, so the agent can open a page of the site
 *   (SPA navigation: the conversation carries on).
 *
 * Anywhere on the site: openVoiceAssistant() or openVoiceAssistant('test_oral')
 * from @/lib/voiceAssistant (see AssistantLink.tsx).
 */

const AGENT_ID = 'agent_5901m9w8wmpgf6btv5vk7377xvy6';

// Pages with their own audio or a timed test: no floating button there.
const HIDDEN_ON = ['/test-de-positionnement', '/toeic', '/listening'];
const isHiddenPath = (p: string) => HIDDEN_ON.some((h) => p === h || p.startsWith(`${h}/`));

/** Pages the agent may open (the ouvrir_page tool's enum → site paths). */
const PAGES: Record<string, string> = {
  accueil: '/',
  'test-de-positionnement': '/test-de-positionnement',
  contact: '/contact?sujet=anglais',
  'offres-de-formation': '/offres-de-formation',
  'anglais-entreprise': '/anglais-entreprise',
  'anglais-cadres': '/anglais-cadres',
  'anglais-particuliers': '/anglais-particuliers',
  'anglais-etudiants': '/anglais-etudiants',
  'cours-anglais-petit-groupe': '/cours-anglais-petit-groupe',
  'cours-anglais-a-distance': '/cours-anglais-a-distance',
  'cours-anglais-frejus-saint-raphael': '/cours-anglais-frejus-saint-raphael',
  'cours-anglais-cannes': '/cours-anglais-cannes',
  'cours-anglais-antibes': '/cours-anglais-antibes',
  'cours-anglais-nice': '/cours-anglais-nice',
  'cours-anglais-sophia-antipolis': '/cours-anglais-sophia-antipolis',
  'qui-je-suis': '/qui-je-suis',
  temoignages: '/temoignages',
};

const HELLO = "Bonjour, je suis l'assistant d'Antony Addy, formateur d'anglais.";
const CITIES: Record<string, string> = {
  '/cours-anglais-frejus-saint-raphael': 'Fréjus ou Saint-Raphaël',
  '/cours-anglais-cannes': 'Cannes',
  '/cours-anglais-antibes': 'Antibes',
  '/cours-anglais-nice': 'Nice',
  '/cours-anglais-sophia-antipolis': 'Sophia Antipolis',
};
const GREETINGS: Record<string, string> = {
  '/anglais-entreprise': `${HELLO} Vous cherchez une formation d'anglais pour votre équipe ?`,
  '/anglais-cadres': `${HELLO} Vous souhaitez un coaching d'anglais pour vous, en tant que cadre ou dirigeant ?`,
  '/anglais-etudiants': `${HELLO} Vous préparez un examen, un stage ou une certification ?`,
  '/anglais-particuliers': `${HELLO} Vous souhaitez progresser en anglais à titre personnel ?`,
  '/cours-anglais-petit-groupe': `${HELLO} Une question sur les cours en petit groupe à Fréjus et Saint-Raphaël ?`,
  '/cours-anglais-a-distance': `${HELLO} Une question sur les cours d'anglais en visio ?`,
  '/contact': `${HELLO} Je peux répondre à vos questions avant que vous écriviez à Antony. Que puis-je faire pour vous ?`,
  '/offres-de-formation': `${HELLO} Je peux vous aider à choisir la formation qui vous correspond. C'est pour vous, pour une équipe, ou pour un examen ?`,
};
const DEFAULT_GREETING = `${HELLO} Vous cherchez une formation pour vous, pour votre équipe, ou pour préparer un examen ?`;
const ORAL_TEST_GREETING =
  "Hello! I'm Antony's assistant. Let's have a quick two-minute chat in English, and I'll give you an idea of your level. There are no wrong answers. To start, could you tell me a little about yourself: what do you do?";

const pageTitle = () => document.title.replace(/\s*[|·—–-]\s*Antony Addy\s*$/i, '').trim().slice(0, 120);

const greetingFor = (path: string, mode: AssistantMode) => {
  if (mode === 'test_oral') return ORAL_TEST_GREETING;
  if (CITIES[path]) return `${HELLO} Vous cherchez des cours d'anglais à ${CITIES[path]} ?`;
  return GREETINGS[path] ?? DEFAULT_GREETING;
};

type Status = 'idle' | 'loading' | 'open' | 'error';

interface Props {
  /** Hide everything (e.g. while the phone menu covers the page). */
  suppressed?: boolean;
}

const VoiceAssistant = ({ suppressed = false }: Props) => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [status, setStatus] = useState<Status>('idle');
  const [scrolled, setScrolled] = useState(false);
  const elRef = useRef<HTMLElement | null>(null);
  const modeRef = useRef<AssistantMode>('assistant');
  const openedOnRef = useRef<string | null>(null);
  const navigateRef = useRef(navigate);
  navigateRef.current = navigate;

  const hiddenRoute = isHiddenPath(pathname);

  // Phones: the floating button waits until the hero (and its buttons) has
  // scrolled away, so it never covers the page's own calls to action.
  // Only while the button can show: not when the assistant is switched off.
  useEffect(() => {
    if (!VOICE_ASSISTANT_ENABLED || hiddenRoute) return;
    const onScroll = () => setScrolled(window.scrollY > window.innerHeight * 0.6);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [pathname, hiddenRoute]);

  const applyContext = useCallback((el: HTMLElement, mode: AssistantMode) => {
    const path = window.location.pathname;
    el.setAttribute('dynamic-variables', JSON.stringify({
      page_titre: pageTitle() || 'antonyaddy.com',
      page_chemin: path,
      mode,
    }));
    el.setAttribute('override-first-message', greetingFor(path, mode));
    el.setAttribute('override-language', mode === 'test_oral' ? 'en' : 'fr');
  }, []);

  const open = useCallback(async (mode: AssistantMode = 'assistant') => {
    if (status === 'loading') return;
    setStatus('loading');
    trackEvent('voice_assistant_open', { page: window.location.pathname, mode });
    try {
      await preloadVoiceAssistant();
      // A different mode needs a fresh conversation: replace the widget.
      if (elRef.current && modeRef.current !== mode) {
        elRef.current.remove();
        elRef.current = null;
      }
      if (!elRef.current) {
        const el = document.createElement('elevenlabs-convai');
        el.setAttribute('agent-id', AGENT_ID);
        el.addEventListener('elevenlabs-convai:call', (event: Event) => {
          const detail = (event as CustomEvent).detail;
          if (!detail?.config) return;
          detail.config.clientTools = {
            ouvrir_page: async ({ page }: { page?: string }) => {
              const to = page ? PAGES[page] : undefined;
              if (!to) return 'Page inconnue : rien n\'a été ouvert.';
              trackEvent('voice_assistant_open_page', { page: to });
              navigateRef.current(to);
              return `La page est ouverte. Le visiteur la voit maintenant.`;
            },
          };
        });
        applyContext(el, mode);
        document.body.appendChild(el);
        elRef.current = el;
      }
      modeRef.current = mode;
      openedOnRef.current = window.location.pathname;
      setStatus('open');
    } catch {
      setStatus('error');
    }
  }, [status, applyContext]);

  // Inline links anywhere on the site (AssistantLink) open it through this event.
  useEffect(() => {
    const onOpen = (e: Event) => open((e as CustomEvent).detail?.mode ?? 'assistant');
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_EVENT, onOpen);
  }, [open]);

  // Keep the page context current for the next conversation, and keep the
  // widget out of the way on pages that have their own audio (unless the
  // visitor opened it there) and while the phone menu is open.
  useEffect(() => {
    const el = elRef.current;
    if (!el) return;
    applyContext(el, modeRef.current);
    const hide = suppressed || (hiddenRoute && openedOnRef.current !== pathname);
    el.style.display = hide ? 'none' : '';
  }, [pathname, suppressed, hiddenRoute, applyContext]);

  if (!VOICE_ASSISTANT_ENABLED || status === 'open' || hiddenRoute || suppressed) return null;

  return (
    <div className="voice-assistant" data-scrolled={scrolled ? '' : undefined} role="region" aria-label="Assistant">
      {status === 'error' && (
        <p className="voice-assistant__error" role="alert">
          L'assistant est indisponible. Appelez le <a href="tel:+33649829826">06 49 82 98 26</a>.
        </p>
      )}
      <button
        type="button"
        onClick={() => open('assistant')}
        onPointerEnter={() => { preloadVoiceAssistant().catch(() => {}); }}
        onFocus={() => { preloadVoiceAssistant().catch(() => {}); }}
        onTouchStart={() => { preloadVoiceAssistant().catch(() => {}); }}
        className="voice-assistant__btn"
        aria-busy={status === 'loading'}
        aria-label="Une question ? Parler ou écrire à l'assistant"
      >
        <span className="voice-assistant__icon" aria-hidden="true">
          {status === 'loading' ? <Loader2 className="h-5 w-5 animate-spin" /> : <Mic className="h-5 w-5" />}
        </span>
        <span className="voice-assistant__label">
          <span className="voice-assistant__kicker">Une question ?</span>
          <span>Parler ou écrire à l'assistant</span>
        </span>
      </button>
    </div>
  );
};

export default VoiceAssistant;
