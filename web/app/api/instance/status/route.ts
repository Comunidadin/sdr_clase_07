import { NextResponse } from "next/server";
import { getInstanceStatus } from "@/lib/evolution/client";
import { dataSource } from "@/lib/data";

export async function GET() {
  try {
    const status = await getInstanceStatus();
    return NextResponse.json({ ...status, dataSource: dataSource() });
  } catch (err) {
    return NextResponse.json(
      {
        connected: false,
        state: "error",
        error: err instanceof Error ? err.message : "unknown",
        dataSource: dataSource(),
      },
      { status: 200 },
    );
  }
}
