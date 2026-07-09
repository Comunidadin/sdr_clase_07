import "server-only";

/** Caché en memoria (se pierde al reiniciar el server). */
const mediaCache = new Map<string, string>();

export function getCachedMedia(messageId: string): string | undefined {
  return mediaCache.get(messageId);
}

export function setCachedMedia(messageId: string, value: string): void {
  mediaCache.set(messageId, value);
}
