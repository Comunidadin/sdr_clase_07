import { NextResponse } from "next/server";
import { sendText } from "@/lib/evolution/client";
import { idToSendTarget } from "@/lib/evolution/map";
import { getConfig } from "@/lib/runtime-config";

export async function POST(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const { id } = await ctx.params;
  const { text } = (await req.json().catch(() => ({}))) as { text?: string };

  if (!text || !text.trim()) {
    return NextResponse.json({ ok: false, error: "Texto vacío" }, { status: 200 });
  }
  if (getConfig().dataSource !== "evolution") {
    return NextResponse.json(
      { ok: false, error: "Modo mock: no se envían mensajes reales" },
      { status: 200 },
    );
  }

  try {
    const res = await sendText(idToSendTarget(id), text.trim());
    return NextResponse.json({ ok: res.ok, id: res.id });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "unknown" },
      { status: 200 },
    );
  }
}
