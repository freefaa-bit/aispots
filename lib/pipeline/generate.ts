import { promises as fs } from "fs";
import path from "path";
import type { DailyFeed, SourceItem, Topic } from "../types";
import { generateDraftsWithDeepSeek } from "../ai/deepseek";
import { synthesizeSpeech } from "../tts/volcano";
import { upsertDailyFeed } from "../storage";

export async function generateTodayFeed(date = new Date().toISOString().slice(0, 10)) {
  const sourcesPath = path.join(process.cwd(), "data", "sources.json");
  const sources = JSON.parse(await fs.readFile(sourcesPath, "utf8")) as SourceItem[];
  const drafts = await generateDraftsWithDeepSeek(sources);
  const feedId = `feed-${date}`;
  const createdAt = new Date().toISOString();
  const styles: Topic["imageStyle"][] = ["warm", "blue", "cyan", "violet", "warm"];

  const topics: Topic[] = [];
  for (let index = 0; index < drafts.length; index++) {
    const draft = drafts[index];
    const source = sources[index % sources.length];
    const id = `${date}-${source.id}`;
    const durationSeconds = Math.max(30, Math.min(60, Math.ceil(draft.broadcastZh.length / 4)));
    const tts = await synthesizeSpeech({
      id,
      text: draft.broadcastZh,
      seconds: Math.min(12, durationSeconds)
    });
    topics.push({
      id,
      feedId,
      date,
      index,
      title: { zh: draft.titleZh, en: draft.titleEn },
      shortSummary: { zh: draft.shortZh, en: draft.shortEn },
      longSummary: { zh: draft.longZh, en: draft.longEn },
      broadcastText: { zh: draft.broadcastZh, en: draft.broadcastEn },
      audioUrl: tts.url,
      imageStyle: styles[index % styles.length],
      personality: { zh: draft.personalityZh, en: draft.personalityEn },
      sourceName: source.source,
      sourceUrl: source.url,
      youtubeUrl: index < 2 ? "https://youtube.com" : undefined,
      xUrl: "https://x.com",
      durationSeconds,
      createdAt
    });
  }

  const feed: DailyFeed = {
    id: feedId,
    date,
    title: { zh: "今日 AI 速报", en: "Today AI Brief" },
    createdAt,
    topics
  };

  await upsertDailyFeed(feed);
  return feed;
}
