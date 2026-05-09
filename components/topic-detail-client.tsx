"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import type { Topic } from "../lib/types";

export default function TopicDetailClient({ topic }: { topic: Topic }) {
  const [lang, setLang] = useState<"zh" | "en">("zh");
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const text = (value: { zh: string; en: string }) => value[lang] || value.zh;

  function play() {
    const audio = new Audio(topic.audioUrl);
    audioRef.current = audio;
    audio.play().catch(() => {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(new SpeechSynthesisUtterance(text(topic.broadcastText)));
      }
    });
  }

  return (
    <main className="shell">
      <article className="detail-page">
        <section className="hero">
          <div className={`cover ${topic.imageStyle}`} />
          <div className="topbar">
            <Link className="icon-btn" href="/">‹</Link>
            <button className="icon-btn lang" onClick={() => setLang(lang === "zh" ? "en" : "zh")}>{lang === "zh" ? "EN" : "中"}</button>
          </div>
          <div className="heading">
            <h1 className="title" dangerouslySetInnerHTML={{ __html: text(topic.title) }} />
            <div className="voice"><span>{text(topic.personality)} · {topic.date} · {formatTime(topic.durationSeconds)}</span></div>
          </div>
        </section>
        <section className="detail-content">
          <div className="audio-card">
            <div className="audio-head"><span>{lang === "zh" ? "播放音频" : "Play Audio"}</span><span>{formatTime(topic.durationSeconds)}</span></div>
            <div className="audio-line"><button className="play small" onClick={play}><span className="tri" /></button><Wave /><span className="duration">1.0x</span></div>
          </div>
          <h2 className="section-title">{lang === "zh" ? "内容摘要" : "Summary"}</h2>
          <p className="copy">{text(topic.longSummary)}</p>
          <h2 className="section-title">{lang === "zh" ? "播报原文" : "Broadcast Script"}</h2>
          <p className="copy">{text(topic.broadcastText)}</p>
          <h2 className="section-title">{lang === "zh" ? "外部链接" : "External Links"}</h2>
          <a className="link-card" href={topic.sourceUrl} target="_blank" rel="noreferrer">{topic.sourceName}</a>
          {topic.youtubeUrl && <a className="link-card" href={topic.youtubeUrl} target="_blank" rel="noreferrer">YouTube</a>}
          {topic.xUrl && <a className="link-card" href={topic.xUrl} target="_blank" rel="noreferrer">X / Twitter</a>}
        </section>
      </article>
      <aside className="mini">
        <div className="thumb" />
        <div><p className="mini-title">{text(topic.title).replace("<br>", "")}</p><div className="mini-sub">{text(topic.personality)} · {formatTime(topic.durationSeconds)}</div></div>
        <button className="play small" onClick={play}><span className="tri" /></button>
      </aside>
    </main>
  );
}

function Wave() {
  return <div className="wave">{Array.from({ length: 30 }, (_, i) => <span key={i} className="bar" />)}</div>;
}

function formatTime(seconds: number) {
  const m = String(Math.floor(seconds / 60)).padStart(2, "0");
  const s = String(seconds % 60).padStart(2, "0");
  return `${m}:${s}`;
}
