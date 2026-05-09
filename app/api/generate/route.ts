import { NextResponse } from "next/server";
import { generateTodayFeed } from "../../../lib/pipeline/generate";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const feed = await generateTodayFeed(body.date);
  return NextResponse.json({ ok: true, feed });
}
