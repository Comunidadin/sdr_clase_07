import "server-only";

const BASE = process.env.EVOLUTION_API_URL ?? "";
const KEY = process.env.EVOLUTION_API_KEY ?? "";
const INSTANCE = process.env.EVOLUTION_INSTANCE ?? "";

function inst() {
  return encodeURIComponent(INSTANCE);
}

async function evoFetch<T>(
  path: string,
  init?: { method?: string; body?: unknown },
): Promise<T> {
  if (!BASE || !KEY) {
    throw new Error("Faltan EVOLUTION_API_URL / EVOLUTION_API_KEY en .env.local");
  }
  const res = await fetch(`${BASE}${path}`, {
    method: init?.method ?? "GET",
    headers: {
      apikey: KEY,
      "Content-Type": "application/json",
    },
    body: init?.body ? JSON.stringify(init.body) : undefined,
    cache: "no-store",
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Evolution ${res.status} en ${path}: ${text.slice(0, 300)}`);
  }
  return (await res.json()) as T;
}

export type EvoConnectionState = {
  instance?: { instanceName?: string; state?: string };
  state?: string;
};

export async function getInstanceStatus(): Promise<{
  connected: boolean;
  state: string;
  instance: string;
}> {
  const data = await evoFetch<EvoConnectionState>(
    `/instance/connectionState/${inst()}`,
  );
  const state = data.instance?.state ?? data.state ?? "unknown";
  return { connected: state === "open", state, instance: INSTANCE };
}

export type EvoChat = {
  remoteJid: string;
  pushName?: string | null;
  profilePicUrl?: string | null;
  updatedAt?: string;
  unreadCount?: number;
  lastMessage?: EvoMessage | null;
};

export type EvoMessage = {
  id?: string;
  key?: { id?: string; fromMe?: boolean; remoteJid?: string };
  pushName?: string | null;
  messageType?: string;
  message?: Record<string, unknown>;
  messageTimestamp?: number;
};

export async function findChats(): Promise<EvoChat[]> {
  return evoFetch<EvoChat[]>(`/chat/findChats/${inst()}`, {
    method: "POST",
    body: {},
  });
}

export async function findMessages(remoteJid: string): Promise<EvoMessage[]> {
  const data = await evoFetch<{ messages?: { records?: EvoMessage[] } }>(
    `/chat/findMessages/${inst()}`,
    { method: "POST", body: { where: { key: { remoteJid } } } },
  );
  return data.messages?.records ?? [];
}

export async function sendText(
  number: string,
  text: string,
): Promise<{ ok: boolean; id?: string }> {
  const data = await evoFetch<{ key?: { id?: string } }>(
    `/message/sendText/${inst()}`,
    { method: "POST", body: { number, text } },
  );
  return { ok: true, id: data.key?.id };
}

export async function getMediaBase64(
  messageId: string,
): Promise<{ base64: string; mimetype: string } | null> {
  try {
    const data = await evoFetch<{ base64?: string; mimetype?: string }>(
      `/chat/getBase64FromMediaMessage/${inst()}`,
      { method: "POST", body: { message: { key: { id: messageId } } } },
    );
    if (!data.base64) return null;
    return { base64: data.base64, mimetype: data.mimetype ?? "application/octet-stream" };
  } catch {
    return null;
  }
}

export function jidToNumber(remoteJid: string): string {
  return remoteJid.split("@")[0];
}
