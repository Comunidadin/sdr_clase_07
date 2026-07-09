import { NextResponse } from "next/server";
import { getLeadMessages } from "@/lib/data";
import { enrichMessages } from "@/lib/ai/enrich";
import { runSdrAgent } from "@/lib/ai/sdr-agent";
import { canAutoReply, incAutoCount } from "@/lib/ai/safety";
import { sendText } from "@/lib/evolution/client";
import { idToSendTarget } from "@/lib/evolution/map";
import { getConfig } from "@/lib/runtime-config";

export async function POST(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const { id } = await ctx.params;
  const body = (await req.json().catch(() => ({}))) as {
    send?: boolean;
    paused?: boolean;
  };

  try {
    const history = await enrichMessages(id, await getLeadMessages(id));
    const draft = await runSdrAgent(history);

    let sent = false;
    let reason = "draft-only";

    if (body.send) {
      const decision = canAutoReply(id, body.paused ?? false);
      if (decision.ok && getConfig().dataSource === "evolution") {
        await sendText(idToSendTarget(id), draft.reply);
        incAutoCount(id);
        sent = true;
        reason = "sent";
      } else {
        reason = decision.reason;
      }
    }

    return NextResponse.json({ draft, sent, reason });
  } catch (err) {
    return NextResponse.json(
      { draft: null, sent: false, error: err instanceof Error ? err.message : "unknown" },
      { status: 200 },
    );
  }
}
