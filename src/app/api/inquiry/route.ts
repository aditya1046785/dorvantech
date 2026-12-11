import { NextResponse } from "next/server";
import { boundedJson, JsonBodyError } from "@/lib/bounded-json";
import { processInquiry } from "@/logic/inquiry";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const json = await boundedJson(req);
    const forwardedHeader = req.headers.get("x-forwarded-for");
    const ip = forwardedHeader
      ? forwardedHeader.split(",")[0].trim()
      : "127.0.0.1";
    const outcome = await processInquiry(json, ip);
    return NextResponse.json(outcome.body, { status: outcome.status });
  } catch (error) {
    const status = error instanceof JsonBodyError ? error.status : 500;
    return NextResponse.json({ ok: false }, { status });
  }
}
