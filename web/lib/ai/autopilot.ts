import "server-only";
import { findChats, sendText } from "@/lib/evolution/client";
import {
  idToNumber,
  idToSendTarget,
  isIndividual,
  jidToId,
} from "@/lib/evolution/map";
import { getLeadMessages } from "@/lib/data";
import { enrichMessages } from "./enrich";
import { runSdrAgent } from "./sdr-agent";
import { canAutoReply, incAutoCount, resetAutoCounts } from "./safety";
import { getConfig } from "@/lib/runtime-config";

/** Estado persistente entre recargas (HMR) del dev server. */
type AutopilotState = {
  handled: Set<string>; // messageIds ya respondidos (solo tras envío exitoso)
  humanMode: Set<string>; // ids de chat en "conversación humana"
  running: boolean; // evita solapamiento de ciclos
  loopStarted: boolean;
  lastLoopTick: number; // ms del último tick del bucle (latido)
  lastReplied: number; // respuestas del último ciclo
};

const g = globalThis as unknown as { __autopilot?: AutopilotState };
if (!g.__autopilot) {
  g.__autopilot = {
    handled: new Set(),
    humanMode: new Set(),
    running: false,
    loopStarted: false,
    lastLoopTick: 0,
    lastReplied: 0,
  };
}
const state = g.__autopilot;

export function getAutopilotStatus() {
  return {
    loopStarted: state.loopStarted,
    running: state.running,
    lastLoopTick: state.lastLoopTick,
    handled: state.handled.size,
    lastReplied: state.lastReplied,
  };
}

/** Máx. respuestas automáticas por ciclo (evita ráfagas). */
const MAX_PER_CYCLE = 8;

export function isHumanMode(id: string): boolean {
  return state.humanMode.has(id);
}

export function setHumanMode(id: string, on: boolean): void {
  if (on) state.humanMode.add(id);
  else state.humanMode.delete(id);
}

/**
 * Reinicia el estado de pruebas: olvida qué mensajes ya respondió, limpia los
 * contadores por chat (quita el tope) y sale del modo humano. Así el agente
 * puede volver a responder y calificar a leads ya trabajados. NO borra chats
 * reales de WhatsApp ni mueve el baseline.
 */
export function resetTestState(): { clearedHandled: number } {
  const clearedHandled = state.handled.size;
  state.handled.clear();
  state.humanMode.clear();
  resetAutoCounts();
  state.lastReplied = 0;
  return { clearedHandled };
}

/** Un ciclo del autopiloto: detecta inbound nuevos y responde/califica. */
export async function pollAndRespond(): Promise<{ replied: number }> {
  const cfg = getConfig();
  if (cfg.dataSource !== "evolution" || !cfg.autopilot) return { replied: 0 };
  if (state.running) return { replied: 0 };
  state.running = true;

  let replied = 0;
  try {
    const chats = await findChats();
    const candidates = chats
      .filter((c) => isIndividual(c.remoteJid))
      .filter((c) => {
        const lm = c.lastMessage;
        if (!lm || lm.key?.fromMe) return false; // solo inbound
        const ts = lm.messageTimestamp ?? 0;
        if (ts <= cfg.autopilotSince) return false; // solo posteriores al encendido
        const msgId = lm.key?.id;
        if (!msgId || state.handled.has(msgId)) return false;
        return true;
      })
      // más antiguos primero, para responder en orden de llegada
      .sort(
        (a, b) =>
          (a.lastMessage?.messageTimestamp ?? 0) -
          (b.lastMessage?.messageTimestamp ?? 0),
      );

    for (const chat of candidates) {
      if (replied >= MAX_PER_CYCLE) break;

      const id = jidToId(chat.remoteJid);
      const msgId = chat.lastMessage!.key!.id!;

      // En modo humano: NO respondemos, y NO marcamos como procesado
      // (si devuelves el control al bot, se responderá en el próximo ciclo).
      if (state.humanMode.has(id)) continue;

      // Rechazo por config (lista blanca, tope, etc.): NO marcar como
      // procesado, así los cambios de config surten efecto en el próximo ciclo.
      const decision = canAutoReply(idToNumber(id), false);
      if (!decision.ok) continue;

      // Marca ANTES de la llamada lenta, para no duplicar en ciclos solapados.
      state.handled.add(msgId);
      try {
        const history = await enrichMessages(id, await getLeadMessages(id));
        const draft = await runSdrAgent(history);
        await sendText(idToSendTarget(id), draft.reply);
        incAutoCount(idToNumber(id));
        replied++;
      } catch {
        // si falla, permitimos reintento en el próximo ciclo
        state.handled.delete(msgId);
      }
    }
  } finally {
    state.running = false;
    state.lastReplied = replied;
  }
  return { replied };
}

/** Arranca el bucle de sondeo (una sola vez por proceso). */
export function startAutopilotLoop(): void {
  if (state.loopStarted) return;
  state.loopStarted = true;
  state.lastLoopTick = Date.now();
  setInterval(() => {
    state.lastLoopTick = Date.now(); // latido: prueba que el bucle vive
    pollAndRespond().catch(() => {});
  }, 10_000);
}
