import { NextResponse } from "next/server";
import { readFeedStore } from "../../../lib/storage";
import { generateTodayFeed } from "../../../lib/pipeline/generate";

export const dynamic = "force-dynamic";

export async function GET() {
  let store = await readFeedStore();
  if (!store.feeds.length) {
    await generateTodayFeed();
    store = await readFeedStore();
  }
  return NextResponse.json(store);
}
