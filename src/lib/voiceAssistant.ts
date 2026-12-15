/** Opens the site assistant (src/components/VoiceAssistant.tsx) from anywhere. */

/**
 * Master switch. false hides the floating button and every inline link.
 * Turned off on 15 Dec 2026: ElevenLabs Starter credits used up until the
 * monthly reset on 31 Dec. Set back to true once credits are available.
 */
export const VOICE_ASSISTANT_ENABLED = false;
export const VOICE_ASSISTANT_OPEN_EVENT = 'voice-assistant:open';

export type AssistantMode = 'assistant' | 'test_oral';

export const openVoiceAssistant = (mode: AssistantMode = 'assistant') => {
  window.dispatchEvent(new CustomEvent(VOICE_ASSISTANT_OPEN_EVENT, { detail: { mode } }));
};

/**
 * Loads the widget code (from our own origin) without starting anything.
 * Called on intent (hover, focus, touch) so the click feels instant.
 * Importing the bundle alone makes no network request to ElevenLabs:
 * that only happens once the <elevenlabs-convai> element is on the page.
 */
let widgetCode: Promise<unknown> | null = null;
export const preloadVoiceAssistant = () => {
  if (!widgetCode) {
    widgetCode = import('@elevenlabs/convai-widget-embed').catch((e) => {
      widgetCode = null;
      throw e;
    });
  }
  return widgetCode;
};
