import { promises as fs } from "fs";
import path from "path";
import type { DailyFeed, FeedStore } from "./types";

const root = process.cwd();
export const dataDir = path.join(root, "data");
export const feedPath = path.join(dataDir, "feed.json");

export async function ensureDataDirs() {
  await fs.mkdir(dataDir, { recursive: true });
  await fs.mkdir(path.join(root, "public", "audio"), { recursive: true });
}

export async function readFeedStore(): Promise<FeedStore> {
  await ensureDataDirs();
  try {
    const raw = await fs.readFile(feedPath, "utf8");
    return JSON.parse(raw) as FeedStore;
  } catch {
    return { generatedAt: new Date().toISOString(), feeds: [] };
  }
}

export async function writeFeedStore(store: FeedStore) {
  await ensureDataDirs();
  await fs.writeFile(feedPath, JSON.stringify(store, null, 2), "utf8");
}

export async function upsertDailyFeed(feed: DailyFeed) {
  const store = await readFeedStore();
  const rest = store.feeds.filter((item) => item.date !== feed.date);
  const cutoff = new Date(feed.date);
  cutoff.setDate(cutoff.getDate() - 30);
  const feeds = [feed, ...rest]
    .filter((item) => new Date(item.date) >= cutoff)
    .sort((a, b) => b.date.localeCompare(a.date));
  await writeFeedStore({ generatedAt: new Date().toISOString(), feeds });
  return { generatedAt: new Date().toISOString(), feeds };
}

export async function findTopic(id: string) {
  const store = await readFeedStore();
  return store.feeds.flatMap((feed) => feed.topics).find((topic) => topic.id === id);
}
