import { Mic, MessageCircleQuestion } from 'lucide-react';
import { VOICE_ASSISTANT_ENABLED, openVoiceAssistant, preloadVoiceAssistant, type AssistantMode } from '@/lib/voiceAssistant';

/**
 * Inline call to the site assistant (VoiceAssistant.tsx). A real <button>,
 * styled like .link-arrow, so it reads as a quiet secondary action next to
 * the page's main buttons. Nothing is loaded until it is clicked.
 */
const AssistantLink = ({
  mode = 'assistant',
  children,
  className = '',
}: {
  mode?: AssistantMode;
  children?: React.ReactNode;
  className?: string;
}) => {
  if (!VOICE_ASSISTANT_ENABLED) return null;
  const Icon = mode === 'test_oral' ? Mic : MessageCircleQuestion;
  const warm = () => { preloadVoiceAssistant().catch(() => {}); };
  const label = children ?? (mode === 'test_oral'
    ? "Testez votre anglais à l'oral en 2 minutes"
    : "Une question ? Demandez à l'assistant");
  return (
    <button
      type="button"
      onClick={() => openVoiceAssistant(mode)}
      onPointerEnter={warm}
      onFocus={warm}
      onTouchStart={warm}
      className={`assistant-link ${className}`}
    >
      <Icon className="h-4 w-4" aria-hidden="true" />
      <span>{label}</span>
    </button>
  );
};

export default AssistantLink;
