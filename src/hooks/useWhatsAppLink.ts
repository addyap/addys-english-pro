type WhatsAppContext = "default" | "anglais" | "ia" | "plain" | "score";

/**
 * WhatsApp link for a CTA. It points at the protected hand-off
 * (api/whatsapp.ts, served at /whatsapp), never at wa.me/<number>, so
 * bots can't reach the chat. The hand-off sends a person who clicked straight on to WhatsApp, with
 * the prefilled message for `context`:
 * "default" (English or websites), "ia" (AI enquiries, for visitors sent by
 * ia.antonyaddy.com), "anglais"
 * (English training), "plain" (no prefilled text), or "score"
 * (test-de-positionnement result report).
 */
export function useWhatsAppLink(context: WhatsAppContext = "default"): string {
  return context === "default" ? "/whatsapp" : `/whatsapp?c=${context}`;
}
