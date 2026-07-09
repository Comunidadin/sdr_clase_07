import "server-only";
import { LEADS, getLead as getMockLead, type Lead, type ChatMessage } from "@/lib/leads";
import { findChats, findMessages } from "@/lib/evolution/client";
import {
  chatToLead,
  idToJid,
  isIndividual,
  messageToChat,
} from "@/lib/evolution/map";
import { getConfig } from "@/lib/runtime-config";

function source(): "mock" | "evolution" {
  return getConfig().dataSource;
}

export function dataSource(): "mock" | "evolution" {
  return source();
}

export async function listLeads(): Promise<Lead[]> {
  if (source() === "mock") return LEADS;

  const chats = await findChats();
  const ts = (c: (typeof chats)[number]) =>
    c.lastMessage?.messageTimestamp ??
    (c.updatedAt ? Date.parse(c.updatedAt) / 1000 : 0);

  const leads = chats
    .filter((c) => isIndividual(c.remoteJid))
    // Más recientes primero.
    .sort((a, b) => ts(b) - ts(a))
    .map(chatToLead)
    // Descarta jids basura como "0"; admite sufijo -lid.
    .filter((l) => /^\d{8,}(-lid)?$/.test(l.id) && l.lastMessage !== "")
    // Cap: las 150 conversaciones más recientes (evita render de cientos).
    .slice(0, 150);
  return leads;
}

export async function getLeadMessages(id: string): Promise<ChatMessage[]> {
  if (source() === "mock") return getMockLead(id).messages;

  const remoteJid = idToJid(id);
  const raw = await findMessages(remoteJid);
  const ordered = [...raw].sort(
    (a, b) => (a.messageTimestamp ?? 0) - (b.messageTimestamp ?? 0),
  );
  return ordered.map(messageToChat);
}

export async function getLeadById(id: string): Promise<Lead> {
  if (source() === "mock") return getMockLead(id);

  const leads = await listLeads();
  const found = leads.find((l) => l.id === id);
  const base: Lead = found ?? {
    ...chatToLeadFallback(id),
  };
  base.messages = await getLeadMessages(id);
  if (base.messages.length > 0) {
    const last = [...base.messages].reverse().find((m) => m.type !== "system");
    if (last && "text" in last) base.lastMessage = last.text;
  }
  return base;
}

function chatToLeadFallback(id: string): Lead {
  return chatToLead({ remoteJid: idToJid(id) });
}
