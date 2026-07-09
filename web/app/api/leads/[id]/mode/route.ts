import { NextResponse } from "next/server";
import { isHumanMode, setHumanMode } from "@/lib/ai/autopilot";

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const { id } = await ctx.params;
  return NextResponse.json({ humanMode: isHumanMode(id) });
}

export async function POST(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const { id } = await ctx.params;
  const { on } = (await req.json().catch(() => ({}))) as { on?: boolean };
  setHumanMode(id, !!on);
  return NextResponse.json({ humanMode: !!on });
}
