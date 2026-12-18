"use client";

import { useId, useMemo, useState } from "react";
import { channelColor, fmtViews } from "@/lib/format";

export interface VideoRow {
  channel: string;
  video_id: string;
  title: string;
  format: string;
  views: number | null;
  views_exact_flag?: boolean;
  comments: number | null;
  url: string;
  published_at: string | null;
}

const FORMATS = ["전체", "일반", "쇼츠", "라이브"];

export default function VideoList({ videos }: { videos: VideoRow[] }) {
  const channels = useMemo(
    () => ["전체", ...Array.from(new Set(videos.map((v) => v.channel)))],
    [videos],
  );
  const [channel, setChannel] = useState("전체");
  const [format, setFormat] = useState("전체");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<"views" | "comments" | "recent">("views");
  const [open, setOpen] = useState(false);
  const bodyId = useId();

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = videos.filter(
      (v) =>
        (channel === "전체" || v.channel === channel) &&
        (format === "전체" || v.format === format) &&
        (!q || v.title.toLowerCase().includes(q)),
    );
    return [...filtered].sort((a, b) => {
      if (sort === "comments") return (b.comments ?? -1) - (a.comments ?? -1);
      if (sort === "recent")
        return (b.published_at ?? "").localeCompare(a.published_at ?? "");
      return (b.views ?? 0) - (a.views ?? 0);
    });
  }, [videos, channel, format, query, sort]);

  return (
    <section>
      <button
        type="button"
        className="video-toggle"
        aria-expanded={open}
        aria-controls={bodyId}
        onClick={() => setOpen((v) => !v)}
      >
        <span>
          전체 영상 목록 {open ? "접기" : "더보기"} ({videos.length}편)
        </span>
        <span className="video-toggle-mark" aria-hidden="true">
          {open ? "▴" : "▾"}
        </span>
      </button>
      <div id={bodyId} className="video-list-body" hidden={!open}>
      <div className="filters">
        <input
          type="search"
          placeholder="영상 제목 검색"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="영상 제목 검색"
        />
        <select
          value={channel}
          onChange={(e) => setChannel(e.target.value)}
          aria-label="채널 선택"
        >
          {channels.map((c) => (
            <option key={c} value={c}>
              {c === "전체" ? "전체 채널" : c}
            </option>
          ))}
        </select>
        <div className="chip-row" role="group" aria-label="형식 선택">
          {FORMATS.map((f) => (
            <button
              key={f}
              type="button"
              className={format === f ? "chip active" : "chip"}
              onClick={() => setFormat(f)}
            >
              {f}
            </button>
          ))}
        </div>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as typeof sort)}
          aria-label="정렬"
        >
          <option value="views">조회수순</option>
          <option value="comments">댓글순</option>
          <option value="recent">최신순</option>
        </select>
      </div>
      <p className="muted">
        전체 {videos.length}편 중 {rows.length}편을 보여 드립니다. 댓글 수는
        확인한 영상만 표시합니다.
      </p>
      <ol className="video-list">
        {rows.map((v) => (
          <li key={v.video_id}>
            <span
              className="dot"
              style={{ background: channelColor(v.channel) }}
            />
            <span className="video-main">
              <a href={v.url} target="_blank" rel="noopener noreferrer">
                {v.title}
              </a>
            </span>
            <span className="video-meta">
              [{v.channel}] · {v.format} · 조회{" "}
              {fmtViews(v.views, v.views_exact_flag)}
              {v.comments !== null && v.comments !== undefined
                ? ` · 댓글 ${v.comments.toLocaleString("ko-KR")}개`
                : ""}
            </span>
          </li>
        ))}
      </ol>
      {rows.length === 0 && <p>조건에 맞는 영상이 없습니다.</p>}
      </div>
    </section>
  );
}
