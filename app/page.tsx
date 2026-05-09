"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { FeedStore, Topic } from "../lib/types";

type Lang = "zh" | "en";

export default function HomePage() {
  const [store, setStore] = useState<FeedStore | null>(null);
  const [tab, setTab] = useState<"today" | "archive">("today");
  const [lang, setLang] = useState<Lang>("zh");
  const [index, setIndex] = useState(0);
  const [query, setQuery] = useState("");
  const [playingId, setPlayingId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    fetch("/api/feed").then((res) => res.json()).then(setStore);
  }, []);

  const topics = useMemo(() => store?.feeds.flatMap((feed) => feed.topics) || [], [store]);
  const todayTopics = store?.feeds[0]?.topics || [];
  const current = todayTopics[index] || todayTopics[0];

  useEffect(() => {
    if (!current || playingId !== current.id) return;
    playAudio(current);
  }, [current, playingId]);

  function text(value: { zh: string; en: string }) {
    return value[lang] || value.zh;
  }

  async function regenerate() {
    const res = await fetch("/api/generate", { method: "POST" });
    const json = await res.json();
    setStore({ generatedAt: new Date().toISOString(), feeds: [json.feed] });
    setIndex(0);
  }

  function playAudio(topic: Topic) {
    setPlayingId((old) => old === topic.id ? null : topic.id);
    if (playingId === topic.id) {
      audioRef.current?.pause();
      return;
    }
    const audio = new Audio(topic.audioUrl);
    audioRef.current = audio;
    audio.play().catch(() => {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(new SpeechSynthesisUtterance(text(topic.broadcastText)));
      }
    });
    audio.onended = () => {
      if (tab === "today" && todayTopics.length) setIndex((i) => (i + 1) % todayTopics.length);
      else setPlayingId(null);
    };
    if ("mediaSession" in navigator) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: text(topic.title),
        artist: `${text(topic.personality)} · AI SPOTs`,
        album: topic.date
      });
    }
  }

  function next(step: number) {
    setIndex((old) => (old + step + todayTopics.length) % todayTopics.length);
  }

  const filtered = topics.filter((topic) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return `${text(topic.title)} ${text(topic.shortSummary)} ${topic.sourceName}`.toLowerCase().includes(q);
  });
  const grouped = filtered.reduce<Record<string, Topic[]>>((acc, topic) => {
    (acc[topic.date] ||= []).push(topic);
    return acc;
  }, {});

  return (
    <main className="shell">
      <Header lang={lang} setLang={setLang} onGenerate={regenerate} />
      {tab === "today" && current && (
        <section className="today-card" onWheel={(e) => Math.abs(e.deltaY) > 30 && next(e.deltaY > 0 ? 1 : -1)}>
          <div className={`cover ${current.imageStyle}`} />
          <div className="today-content">
            <p className="kicker">{lang === "zh" ? "今日精选" : "Today Pick"}</p>
            <h1 className="title" dangerouslySetInnerHTML={{ __html: text(current.title) }} />
            <p className="summary">{text(current.shortSummary)}</p>
            <div className="player">
              <button className={`play ${playingId === current.id ? "playing" : ""}`} onClick={() => playAudio(current)}><span className="tri" /></button>
              <Wave />
              <span className="duration">{formatTime(current.durationSeconds)}</span>
            </div>
            <div className="meta">
              <div className="voice"><Avatars />{text(current.personality)}</div>
              <Link className="icon-btn" href={`/topic/${current.id}`}>⌁</Link>
            </div>
          </div>
          <div className="pager">{todayTopics.map((_, i) => <span key={i} className={`dot ${i === index ? "active" : ""}`} />)}</div>
        </section>
      )}
      {tab === "archive" && (
        <section className="scroll-page">
          <h1 className="page-title">{lang === "zh" ? "归档" : "Archive"}</h1>
          <input className="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={lang === "zh" ? "搜索标题、来源或关键词" : "Search topics, sources, or keywords"} />
          {Object.entries(grouped).map(([date, items]) => (
            <div key={date}>
              <h2 className="date">{formatDate(date, lang)} ({items.length})</h2>
              {items.map((topic) => (
                <article className="row" key={topic.id}>
                  <Link className={`thumb ${topic.imageStyle}`} href={`/topic/${topic.id}`} />
                  <Link href={`/topic/${topic.id}`}>
                    <h3 className="row-title">{text(topic.title).replace("<br>", "")}</h3>
                    <div className="row-sub">{text(topic.personality)} · {topic.sourceName}</div>
                  </Link>
                  <div className="row-actions">
                    <span>{formatTime(topic.durationSeconds)}</span>
                    <button className="row-play" onClick={() => playAudio(topic)}><span className="tri" /></button>
                  </div>
                </article>
              ))}
            </div>
          ))}
        </section>
      )}
      <nav className="tabs">
        <button className={`tab ${tab === "today" ? "active" : ""}`} onClick={() => setTab("today")}><span className="tab-ico" /><span>{lang === "zh" ? "今日" : "Today"}</span></button>
        <button className={`tab ${tab === "archive" ? "active" : ""}`} onClick={() => setTab("archive")}><span className="tab-ico archive-ico" /><span>{lang === "zh" ? "归档" : "Archive"}</span></button>
      </nav>
    </main>
  );
}

function Header({ lang, setLang, onGenerate }: { lang: Lang; setLang: (lang: Lang) => void; onGenerate: () => void }) {
  return (
    <header className="brand">
      <div>
        <div className="brand-main"><Logo />AI SPOTs</div>
        <span className="brand-sub">{lang === "zh" ? "极简 · 专注 · 每日AI洞察" : "Minimal · Focused · Daily AI Briefs"}</span>
      </div>
      <div className="actions">
        <button className="icon-btn lang" onClick={() => setLang(lang === "zh" ? "en" : "zh")}>{lang === "zh" ? "EN" : "中"}</button>
        <button className="icon-btn" onClick={onGenerate}>↻</button>
      </div>
    </header>
  );
}

function Logo() {
  return <span className="logo" aria-hidden="true"><span /><span /><span /><span /><span /></span>;
}

function Avatars() {
  return <span className="avatars"><span className="avatar" /><span className="avatar" /><span className="avatar" /></span>;
}

function Wave() {
  return <div className="wave">{Array.from({ length: 34 }, (_, i) => <span key={i} className="bar" />)}</div>;
}

function formatTime(seconds: number) {
  const m = String(Math.floor(seconds / 60)).padStart(2, "0");
  const s = String(seconds % 60).padStart(2, "0");
  return `${m}:${s}`;
}

function formatDate(date: string, lang: Lang) {
  return new Date(`${date}T00:00:00`).toLocaleDateString(lang === "zh" ? "zh-CN" : "en-US", { year: "numeric", month: "short", day: "numeric" });
}
