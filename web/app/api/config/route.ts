import { NextResponse } from "next/server";
import { getConfig, setConfig } from "@/lib/runtime-config";

export async function GET() {
  return NextResponse.json(getConfig());
}

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as {
    dataSource?: "mock" | "evolution";
    autopilot?: boolean;
    scope?: "all" | "whitelist";
    whitelist?: string[];
    autopilotSince?: number;
  };
  const next = setConfig(body);
  return NextResponse.json(next);
}
