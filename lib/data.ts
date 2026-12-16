import fs from "fs";
import path from "path";

export interface Upload {
  video_id: string;
  title: string;
  format: string; // 일반 | 쇼츠 | 라이브
  views: number | null;
  views_exact_flag?: boolean;
  comments: number | null;
  url: string;
  published_at: string | null;
  is_live?: boolean;
}

export interface Playboard {
  currency: string;
  amount_7d: number;
  chats_7d: number;
}

export interface Channel {
  name: string;
  path?: string;
  channel_id?: string;
  subscribers: number | null;
  counts: Record<string, number>;
  total: number;
  capped?: boolean;
  unverified?: unknown[];
  playboard: Playboard | null;
  errors?: string[];
  uploads: Upload[];
}

export interface TopVideo {
  channel: string;
  video_id: string;
  title: string;
  format: string;
  views: number | null;
  views_exact_flag?: boolean;
  comments: number | null;
  url: string;
  published_at?: string | null;
}

export interface Snapshot {
  date: string;
  window_start: string;
  window_end: string;
  window_hours: number;
  collected_at: string;
  channels: Channel[];
  top_overall: TopVideo[];
  comment_checked: TopVideo[];
}

const DATA_DIR = path.join(process.cwd(), "data");
const DATE_RE = /^(\d{4}-\d{2}-\d{2})\.json$/;

/** data/ 안의 날짜별 스냅샷 목록 (최신순). 파일만 추가하면 자동으로 늘어난다. */
export function listDates(): string[] {
  if (!fs.existsSync(DATA_DIR)) return [];
  return fs
    .readdirSync(DATA_DIR)
    .map((f) => f.match(DATE_RE)?.[1])
    .filter((d): d is string => Boolean(d))
    .sort()
    .reverse();
}

export function getSnapshot(date: string): Snapshot {
  const raw = fs.readFileSync(path.join(DATA_DIR, `${date}.json`), "utf-8");
  return JSON.parse(raw) as Snapshot;
}

export function getBriefMarkdown(date: string): string | null {
  const p = path.join(DATA_DIR, `brief-${date}.md`);
  return fs.existsSync(p) ? fs.readFileSync(p, "utf-8") : null;
}

export function getAllSnapshots(): Snapshot[] {
  return listDates()
    .map(getSnapshot)
    .sort((a, b) => a.date.localeCompare(b.date));
}

export function channelTopVideo(ch: Channel): Upload | null {
  if (!ch.uploads.length) return null;
  return [...ch.uploads].sort((a, b) => (b.views ?? 0) - (a.views ?? 0))[0];
}

export function playboardText(ch: Channel): string {
  if (!ch.playboard) return "확인 불가";
  const pb = ch.playboard;
  return `${pb.currency}${pb.amount_7d.toLocaleString("ko-KR")} · ${pb.chats_7d.toLocaleString("ko-KR")}건`;
}

/** 추이 화면용 요약: 날짜별 채널 상위권 점유·최다 조회·업로드·구독자 */
export interface TrendDay {
  date: string;
  windowHours: number;
  channels: {
    name: string;
    top10: number;
    maxViews: number | null;
    uploadsPerDay: number;
    counts: Record<string, number>;
    subscribers: number | null;
  }[];
}

export function getTrendDays(): TrendDay[] {
  return getAllSnapshots().map((s) => ({
    date: s.date,
    windowHours: s.window_hours,
    channels: s.channels.map((ch) => ({
      name: ch.name,
      top10: s.top_overall.filter((v) => v.channel === ch.name).length,
      maxViews: channelTopVideo(ch)?.views ?? null,
      uploadsPerDay:
        Math.round((ch.total / (s.window_hours / 24)) * 10) / 10,
      counts: ch.counts,
      subscribers: ch.subscribers,
    })),
  }));
}
