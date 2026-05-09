export type LocalizedText = {
  zh: string;
  en: string;
};

export type Topic = {
  id: string;
  feedId: string;
  date: string;
  index: number;
  title: LocalizedText;
  shortSummary: LocalizedText;
  longSummary: LocalizedText;
  broadcastText: LocalizedText;
  audioUrl: string;
  imageStyle: "warm" | "blue" | "violet" | "cyan";
  personality: LocalizedText;
  sourceName: string;
  sourceUrl: string;
  youtubeUrl?: string;
  xUrl?: string;
  durationSeconds: number;
  createdAt: string;
};

export type DailyFeed = {
  id: string;
  date: string;
  title: LocalizedText;
  createdAt: string;
  topics: Topic[];
};

export type FeedStore = {
  generatedAt: string;
  feeds: DailyFeed[];
};

export type SourceItem = {
  id: string;
  source: string;
  url: string;
  title: string;
  summary: string;
  category: string;
};
