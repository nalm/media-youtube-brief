import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ComparisonTable from "@/components/ComparisonTable";
import Markdown from "@/components/Markdown";
import VideoList, { VideoRow } from "@/components/VideoList";
import {
  channelTopVideo,
  getBriefMarkdown,
  getSnapshot,
  listDates,
  playboardText,
} from "@/lib/data";
import { channelColor, fmtDateKo, fmtMan, fmtViews } from "@/lib/format";

export function generateStaticParams() {
  return listDates().map((date) => ({ date }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ date: string }>;
}): Promise<Metadata> {
  const { date } = await params;
  return {
    title: `${date} 브리프 | 언론사 유튜브 비교 브리프`,
    description: `${fmtDateKo(date)} 오마이TV와 신문사 유튜브 채널 7곳 비교 브리프입니다.`,
    openGraph: {
      title: `언론사 유튜브 비교 브리프 ${date}`,
      description: `${fmtDateKo(date)} 채널별 업로드·조회 비교와 전체 영상 목록입니다.`,
      type: "article",
      locale: "ko_KR",
      images: [`/brief-${date}.png`],
    },
  };
}

export default async function BriefPage({
  params,
}: {
  params: Promise<{ date: string }>;
}) {
  const { date } = await params;
  const dates = listDates();
  if (!dates.includes(date)) notFound();
  const snapshot = getSnapshot(date);
  const brief = getBriefMarkdown(date);
  const idx = dates.indexOf(date);
  const newer = dates[idx - 1];
  const older = dates[idx + 1];

  const videos: VideoRow[] = snapshot.channels.flatMap((ch) =>
    ch.uploads.map((v) => ({
      channel: ch.name,
      video_id: v.video_id,
      title: v.title,
      format: v.format,
      views: v.views,
      views_exact_flag: v.views_exact_flag,
      comments: v.comments ?? null,
      url: v.url,
      published_at: v.published_at,
    })),
  );

  return (
    <>
      <h1>{fmtDateKo(date)} 브리프</h1>
      <p className="window">
        집계 창 {snapshot.window_start} ~ {snapshot.window_end} KST (
        {snapshot.window_hours}시간) · {snapshot.collected_at} 수집
      </p>
      <p className="muted">
        {older && <Link href={`/brief/${older}`}>← 이전 브리프</Link>}
        {older && newer && " · "}
        {newer && <Link href={`/brief/${newer}`}>다음 브리프 →</Link>}
      </p>

      {brief ? (
        <Markdown source={brief} />
      ) : (
        <p>이 날짜의 브리프 본문은 아직 준비되지 않았습니다.</p>
      )}

      <h2>채널 비교</h2>
      <ComparisonTable snapshot={snapshot} />
      <p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="brief-image"
          src={`/brief-${date}.png`}
          alt={`${date} 채널 비교표`}
        />
      </p>

      <h2>채널별 카드</h2>
      <div className="channel-cards">
        {snapshot.channels.map((ch) => {
          const top = channelTopVideo(ch);
          const minimum = ch.capped || (ch.unverified?.length ?? 0) > 0;
          return (
            <article
              key={ch.name}
              className={ch.name === "오마이TV" ? "highlight" : ""}
            >
              <h3>
                <span
                  className="dot"
                  style={{ background: channelColor(ch.name) }}
                />
                {ch.name}
              </h3>
              <p>구독자 {fmtMan(ch.subscribers)}</p>
              <p>
                업로드 {ch.total}
                {minimum ? "+" : ""}건 (일반 {ch.counts["일반"] ?? 0} / 쇼츠{" "}
                {ch.counts["쇼츠"] ?? 0} / 라이브 {ch.counts["라이브"] ?? 0})
              </p>
              <p>슈퍼챗 최근 7일 {playboardText(ch)}</p>
              {top && (
                <p>
                  최다 조회{" "}
                  <a href={top.url} target="_blank" rel="noopener noreferrer">
                    {top.title}
                  </a>{" "}
                  <span className="muted">
                    {fmtViews(top.views, top.views_exact_flag)}
                  </span>
                </p>
              )}
            </article>
          );
        })}
      </div>

      <h2>전체 영상 목록</h2>
      <VideoList videos={videos} />
    </>
  );
}
