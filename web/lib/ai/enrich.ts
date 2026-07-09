import "server-only";
import type { ChatMessage } from "@/lib/leads";
import { getMediaBase64 } from "@/lib/evolution/client";
import { describeImage, transcribeAudio } from "./openai";
import { getCachedMedia, setCachedMedia } from "./cache";
import { getConfig } from "@/lib/runtime-config";

/**
 * Enriquece los mensajes del chat activo: transcribe audios y describe
 * imágenes usando OpenAI, con caché en memoria por messageId.
 * No-op para mensajes sin media o sin messageId (p. ej. datos mock).
 */
export async function enrichMessages(
  _leadId: string,
  messages: ChatMessage[],
): Promise<ChatMessage[]> {
  if (getConfig().dataSource !== "evolution") return messages;
  if (!process.env.OPENAI_API_KEY) return messages;

  return Promise.all(
    messages.map(async (m) => {
      if (m.type !== "lead" || !m.media || !m.messageId) return m;

      const cached = getCachedMedia(m.messageId);
      if (cached) return { ...m, text: cached };

      try {
        const media = await getMediaBase64(m.messageId);
        if (!media) return m;

        let enriched = m.text;
        if (m.media === "audio") {
          const t = await transcribeAudio(media.base64, media.mimetype);
          if (t) enriched = `🎤 ${t}`;
        } else if (m.media === "image") {
          const d = await describeImage(media.base64, media.mimetype);
          if (d) enriched = `🖼️ ${d}`;
        }
        setCachedMedia(m.messageId, enriched);
        return { ...m, text: enriched };
      } catch {
        return m;
      }
    }),
  );
}
