import { NextResponse } from "next/server";
import { getAutopilotStatus, pollAndRespond } from "@/lib/ai/autopilot";
import { getConfig } from "@/lib/runtime-config";

// GET: estado del bucle (latido), sin forzar.
export async function GET() {
  return NextResponse.json({
    ...getAutopilotStatus(),
    config: getConfig(),
    now: Date.now(),
  });
}

// POST: fuerza un ciclo y devuelve cuántas respuestas envió.
export async function POST() {
  try {
    const result = await pollAndRespond();
    return NextResponse.json({ ...result, status: getAutopilotStatus() });
  } catch (err) {
    return NextResponse.json(
      { replied: 0, error: err instanceof Error ? err.message : "unknown" },
      { status: 200 },
    );
  }
}
