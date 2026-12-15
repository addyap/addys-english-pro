import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Mic, Loader2 } from 'lucide-react';
import { trackEvent } from '@/lib/analytics';

/**
 * Voice assistant (ElevenLabs agent "antonyaddy.com - Assistant (FR)").
 *
 * Privacy by design, like the rest of the site: nothing from ElevenLabs is
 * loaded until the visitor clicks the button. Until then no third-party
 * script runs and no visitor IP leaves for ElevenLabs. The widget code is
 * bundled from npm and lazy-loaded from our own origin (no CDN); it then
 * shows its own consent notice before any conversation starts.
 *
 * Look and copy (colours, radii, French labels, consent text) are set on the
 * agent's widget config in ElevenLabs, matched to the site's tokens.
 */

const AGENT_ID = 'agent_5901m9w8wmpgf6btv5vk7377xvy6';

// Pages with their own audio or a timed test: no assistant there.
const HIDDEN_ON = ['/test-de-positionnement', '/toeic', '/listening'];

type Status = 'idle' | 'loading' | 'open' | 'error';

const VoiceAssistant = () => {
  const { pathname } = useLocation();
  const [status, setStatus] = useState<Status>('idle');

  const hidden = HIDDEN_ON.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  const open = async () => {
    if (status === 'loading' || status === 'open') return;
    setStatus('loading');
    trackEvent('voice_assistant_open', { page: pathname });
    try {
      await import('@elevenlabs/convai-widget-embed');
      if (!document.querySelector('elevenlabs-convai')) {
        const el = document.createElement('elevenlabs-convai');
        el.setAttribute('agent-id', AGENT_ID);
        document.body.appendChild(el);
      }
      setStatus('open');
    } catch {
      setStatus('error');
    }
  };

  // Once the widget is on the page it brings its own launcher.
  if (status === 'open') return null;
  if (hidden) return null;

  return (
    <div className="voice-assistant" role="region" aria-label="Assistant vocal">
      {status === 'error' && (
        <p className="voice-assistant__error" role="alert">
          L'assistant est indisponible. Appelez le <a href="tel:+33649829826">06 49 82 98 26</a>.
        </p>
      )}
      <button
        type="button"
        onClick={open}
        className="voice-assistant__btn"
        aria-busy={status === 'loading'}
        aria-label="Une question ? Parler à l'assistant vocal"
      >
        <span className="voice-assistant__icon" aria-hidden="true">
          {status === 'loading' ? <Loader2 className="h-5 w-5 animate-spin" /> : <Mic className="h-5 w-5" />}
        </span>
        <span className="voice-assistant__label">
          <span className="voice-assistant__kicker">Une question ?</span>
          <span>Parler à l'assistant</span>
        </span>
      </button>
    </div>
  );
};

export default VoiceAssistant;
