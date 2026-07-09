import { NextResponse } from "next/server";
import { resetTestState } from "@/lib/ai/autopilot";

// Reinicia el estado de pruebas (contadores, mensajes ya respondidos, modo
// humano). NO borra chats reales de WhatsApp.
export async function POST() {
  const result = resetTestState();
  return NextResponse.json({ ok: true, ...result });
}
