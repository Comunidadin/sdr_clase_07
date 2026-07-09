import "server-only";
import {
  avatarStyleFor,
  initialsFrom,
  type ChatMessage,
  type Lead,
  type LeadStatus,
} from "@/lib/leads";
import { jidToNumber, type EvoChat, type EvoMessage } from "./client";

/**
 * Chat directo (persona), no grupo/broadcast/newsletter.
 * WhatsApp entrega conversaciones tanto en `@s.whatsapp.net` como en el
 * formato nuevo `@lid` (identidad oculta). Ambos son individuales.
 */
export function isIndividual(jid: string | undefined | null): boolean {
  if (!jid) return false;
  return jid.endsWith("@s.whatsapp.net") || jid.endsWith("@lid");
}

/** remoteJid → id de ruta que preserva el tipo de dirección. */
export function jidToId(remoteJid: string): string {
  const [num, domain] = remoteJid.split("@");
  return domain === "lid" ? `${num}-lid` : num;
}

/** id de ruta → remoteJid original. */
export function idToJid(id: string): string {
  return id.endsWith("-lid")
    ? `${id.slice(0, -4)}@lid`
    : `${id}@s.whatsapp.net`;
}

/** Parte numérica del id (sin sufijo -lid), para mostrar/enviar. */
export function idToNumber(id: string): string {
  return id.replace(/-lid$/, "");
}

/** Destino para enviar: los @lid requieren el jid completo. */
export function idToSendTarget(id: string): string {
  return id.endsWith("-lid") ? idToJid(id) : idToNumber(id);
}

function formatTime(ts?: number): string {
  if (!ts) return "";
  const d = new Date(ts * 1000);
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

type AnyMsg = Record<string, unknown>;

/** Desenvuelve los contenedores de Baileys (ephemeral, viewOnce, etc.). */
function unwrap(msg: AnyMsg): AnyMsg {
  let cur = msg;
  for (let i = 0; i < 4; i++) {
    const wrapper =
      (cur.ephemeralMessage as { message?: AnyMsg } | undefined) ??
      (cur.viewOnceMessage as { message?: AnyMsg } | undefined) ??
      (cur.viewOnceMessageV2 as { message?: AnyMsg } | undefined) ??
      (cur.documentWithCaptionMessage as { message?: AnyMsg } | undefined);
    if (wrapper?.message) cur = wrapper.message;
    else break;
  }
  return cur;
}

/** Extrae texto legible de un mensaje de Evolution y detecta media. */
export function extractContent(m: EvoMessage): {
  text: string;
  media?: "audio" | "image";
} {
  const msg = unwrap(m.message ?? {});
  const type = m.messageType ?? "";

  if (typeof msg.conversation === "string") return { text: msg.conversation };

  const ext = msg.extendedTextMessage as { text?: string } | undefined;
  if (ext?.text) return { text: ext.text };

  if (msg.audioMessage || type === "audioMessage") {
    return { text: "🎤 Audio", media: "audio" };
  }

  const img = msg.imageMessage as { caption?: string } | undefined;
  if (img || type === "imageMessage") {
    return { text: img?.caption?.trim() || "🖼️ Imagen", media: "image" };
  }

  const vid = msg.videoMessage as { caption?: string } | undefined;
  if (vid || type === "videoMessage") {
    return { text: vid?.caption?.trim() || "🎬 Video" };
  }

  const doc = msg.documentMessage as { fileName?: string } | undefined;
  if (doc) return { text: `📎 ${doc.fileName ?? "Documento"}` };

  const contact = msg.contactMessage as { displayName?: string } | undefined;
  if (contact) return { text: `👤 ${contact.displayName ?? "Contacto"}` };

  const tmpl = msg.templateMessage as
    | {
        hydratedTemplate?: { hydratedContentText?: string };
        hydratedFourRowTemplate?: { hydratedContentText?: string };
      }
    | undefined;
  const tmplText =
    tmpl?.hydratedTemplate?.hydratedContentText ??
    tmpl?.hydratedFourRowTemplate?.hydratedContentText;
  if (tmplText) return { text: tmplText };

  const inter = msg.interactiveMessage as
    | { body?: { text?: string }; header?: { title?: string } }
    | undefined;
  if (inter?.body?.text) return { text: inter.body.text };
  if (inter?.header?.title) return { text: inter.header.title };

  const btn = msg.buttonsResponseMessage as
    | { selectedDisplayText?: string }
    | undefined;
  if (btn?.selectedDisplayText) return { text: btn.selectedDisplayText };

  const btnText = msg.buttonsMessage as { contentText?: string } | undefined;
  if (btnText?.contentText) return { text: btnText.contentText };

  const list = msg.listResponseMessage as
    | { title?: string; singleSelectReply?: { selectedRowId?: string } }
    | undefined;
  if (list?.title) return { text: list.title };

  return { text: type ? `[${type}]` : "" };
}

export function messageToChat(m: EvoMessage): ChatMessage {
  const { text, media } = extractContent(m);
  const time = formatTime(m.messageTimestamp);
  const fromMe = m.key?.fromMe ?? false;

  if (fromMe) {
    return {
      type: "sdr",
      text,
      time,
      read: m.pushName === "Você" ? undefined : undefined,
      messageId: m.key?.id,
    };
  }
  return {
    type: "lead",
    text,
    time,
    messageId: m.key?.id,
    media,
  };
}

function shortTime(iso?: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  const now = new Date();
  const sameDay = d.toDateString() === now.toDateString();
  if (sameDay) {
    return `${String(d.getHours()).padStart(2, "0")}:${String(
      d.getMinutes(),
    ).padStart(2, "0")}`;
  }
  const yest = new Date(now);
  yest.setDate(now.getDate() - 1);
  if (d.toDateString() === yest.toDateString()) return "Ayer";
  return d.toLocaleDateString("es", { day: "2-digit", month: "2-digit" });
}

/** Chat de Evolution → Lead de la UI (sin calificación aún). */
export function chatToLead(chat: EvoChat): Lead {
  const remoteJid = chat.remoteJid;
  const id = jidToId(remoteJid);
  const number = idToNumber(id);
  const name = chat.pushName?.trim() || `+${number}`;
  const status: LeadStatus = "Nuevo";
  const { avatarBg, avatarColor } = avatarStyleFor(status);
  const preview = chat.lastMessage ? extractContent(chat.lastMessage).text : "";

  return {
    id,
    remoteJid,
    name,
    phone: `+${number}`,
    initials: initialsFrom(name === `+${number}` ? number.slice(-2) : name),
    avatarBg,
    avatarColor,
    avatarUrl: chat.profilePicUrl ?? undefined,
    status,
    score: null,
    channel: "WhatsApp",
    lastMessage: preview,
    lastTime: shortTime(chat.updatedAt),
    unread: chat.unreadCount ?? 0,
    online: chat.lastMessage?.messageTimestamp
      ? Date.now() / 1000 - chat.lastMessage.messageTimestamp < 300
      : false,
    intent: "Por calificar",
    budget: "Por definir",
    zone: "Por definir",
    propertyType: "Por definir",
    urgency: "Por calificar",
    messages: [],
  };
}
