import { NextResponse } from "next/server";
import { listLeads } from "@/lib/data";

export async function GET() {
  try {
    const leads = await listLeads();
    return NextResponse.json({ leads });
  } catch (err) {
    return NextResponse.json(
      { leads: [], error: err instanceof Error ? err.message : "unknown" },
      { status: 200 },
    );
  }
}
