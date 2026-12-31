import { NextResponse } from "next/server";
import { getFreshPublishedInsights } from "@/lib/insights";

export const dynamic = "force-dynamic";

export async function GET() {
  const result = await getFreshPublishedInsights();
  return NextResponse.json(result, {
    status: result.unavailable ? 503 : 200,
    headers: { "Cache-Control": "no-store" },
  });
}
