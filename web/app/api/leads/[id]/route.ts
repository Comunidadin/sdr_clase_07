import { NextResponse } from "next/server";
import { getLeadById } from "@/lib/data";
import { enrichMessages } from "@/lib/ai/enrich";
import { isHumanMode } from "@/lib/ai/autopilot";

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const { id } = await ctx.params;
  try {
    const lead = await getLeadById(id);
    lead.messages = await enrichMessages(id, lead.messages);
    return NextResponse.json({ lead, humanMode: isHumanMode(id) });
  } catch (err) {
    return NextResponse.json(
      { lead: null, error: err instanceof Error ? err.message : "unknown" },
      { status: 200 },
    );
  }
}
