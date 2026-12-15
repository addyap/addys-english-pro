/** Opens the site assistant (src/components/VoiceAssistant.tsx) from anywhere. */
export const VOICE_ASSISTANT_OPEN_EVENT = 'voice-assistant:open';

export type AssistantMode = 'assistant' | 'test_oral';

export const openVoiceAssistant = (mode: AssistantMode = 'assistant') => {
  window.dispatchEvent(new CustomEvent(VOICE_ASSISTANT_OPEN_EVENT, { detail: { mode } }));
};
