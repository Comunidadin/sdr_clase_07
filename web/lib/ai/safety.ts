import "server-only";
import {
  getConfig,
  maxAutoReplies,
  normalizeNumber,
} from "@/lib/runtime-config";

/**
 * Contador de auto-respuestas por número. En globalThis para que lo compartan
 * el bucle de fondo (instrumentación) y las rutas API (instancias de módulo
 * separadas en Next) y para poder reiniciarlo desde cualquier contexto.
 */
const gs = globalThis as unknown as { __autoReplyCount?: Map<string, number> };
if (!gs.__autoReplyCount) gs.__autoReplyCount = new Map();
const autoReplyCount = gs.__autoReplyCount;

export function getAutoCount(number: string): number {
  return autoReplyCount.get(normalizeNumber(number)) ?? 0;
}

export function incAutoCount(number: string): void {
  const n = normalizeNumber(number);
  autoReplyCount.set(n, (autoReplyCount.get(n) ?? 0) + 1);
}

/** Reinicia todos los contadores (para volver a probar leads ya calificados). */
export function resetAutoCounts(): void {
  autoReplyCount.clear();
}

export type AutoReplyDecision = { ok: boolean; reason: string };

/**
 * Decide si el agente puede ENVIAR una respuesta automática a este número.
 * Requiere: autopiloto ON, chat no pausado, número en lista blanca y bajo el tope.
 */
export function canAutoReply(
  number: string,
  paused: boolean,
): AutoReplyDecision {
  const { autopilot, scope, whitelist } = getConfig();
  const num = normalizeNumber(number);

  if (!autopilot) return { ok: false, reason: "autopilot-off" };
  if (paused) return { ok: false, reason: "human-mode" };
  if (num.length < 8) return { ok: false, reason: "invalid-number" };
  if (scope === "whitelist" && !whitelist.includes(num)) {
    return { ok: false, reason: "not-whitelisted" };
  }
  if (getAutoCount(num) >= maxAutoReplies()) return { ok: false, reason: "cap-reached" };

  return { ok: true, reason: "ok" };
}
