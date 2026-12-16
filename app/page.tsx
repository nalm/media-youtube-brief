import Link from "next/link";
import ComparisonTable from "@/components/ComparisonTable";
import Markdown from "@/components/Markdown";
import {
  getBriefMarkdown,
  getSnapshot,
  listDates,
} from "@/lib/data";
import { channelColor, fmtDateKo, fmtViews } from "@/lib/format";

export default function HomePage() {
  const dates = listDates();
  const latestDate = dates[0];
  if (!latestDate) {
    return (
      <>
        <h1>언론사 유튜브 비교 브리프</h1>
        <p>아직 쌓인 브리프가 없습니다. 평일 아침 첫 브리프가 올라옵니다.</p>
      </>
    );
  }
  const snapshot = getSnapshot(latestDate);
  const brief = getBriefMarkdown(latestDate);
  const top5 = snapshot.top_overall.slice(0, 5);
  const ohmyTop10 = snapshot.top_overall.filter(
    (v) => v.channel === "오마이TV",
  ).length;

  return (
    <>
      <p className="doc-kicker">Daily Briefing · 최신 회차</p>
      <h1>언론사 유튜브 비교 브리프 — {fmtDateKo(latestDate)}</h1>
      <p className="dateline">
        <span>
          <b>집계 창</b>
          {snapshot.window_start} ~ {snapshot.window_end} KST (
          {snapshot.window_hours}시간)
        </span>
        <span>
          <b>수집</b>
          {snapshot.collected_at}
        </span>
        <span>
          <b>비교 대상</b>오마이TV · 신문사 공식 채널 7곳
        </span>
      </p>

      {brief ? (
        <Markdown source={brief} />
      ) : (
        <p>이 날짜의 브리프 본문은 아직 준비되지 않았습니다.</p>
      )}

      <h2>반응이 컸던 영상 다섯 편</h2>
      <ol className="top-cards">
        {top5.map((v, i) => (
          <li key={v.video_id}>
            <span className="rank">{i + 1}</span>
            <div>
              <div className="top-title">
                <a href={v.url} target="_blank" rel="noopener noreferrer">
                  {v.title}
                </a>
              </div>
              <div className="channel-line">
                <span
                  className="dot"
                  style={{ background: channelColor(v.channel) }}
                />
                [{v.channel}] · {v.format}
              </div>
            </div>
            <div className="metrics">
              <div className="metric">
                <b>{fmtViews(v.views, v.views_exact_flag)}</b>
                <span>조회</span>
              </div>
              <div className="metric">
                <b>
                  {v.comments !== null && v.comments !== undefined
                    ? `${v.comments.toLocaleString("ko-KR")}개`
                    : "확인 불가"}
                </b>
                <span>댓글</span>
              </div>
            </div>
          </li>
        ))}
      </ol>

      <h2>채널 비교</h2>
      <ComparisonTable snapshot={snapshot} />
      <figure className="brief-figure">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="brief-image"
          src={`/brief-${latestDate}.png`}
          alt={`${latestDate} 채널 비교표`}
        />
        <figcaption>
          <b>표</b>
          {fmtDateKo(latestDate)} 채널 비교표
        </figcaption>
      </figure>

      <h2>추이 요약</h2>
      {dates.length < 2 ? (
        <p className="notice">
          아직 데이터가 {dates.length}일치뿐이라 추이는 표시되지 않습니다.
          평일마다 브리프가 쌓이면 상위권 점유와 최다 조회 흐름을{" "}
          <Link href="/trends">추이 페이지</Link>에서 보여 드립니다. 오늘
          오마이TV는 전체 상위 10편 중 {ohmyTop10}편을 차지했습니다.
        </p>
      ) : (
        <p>
          지금까지 {dates.length}회차가 쌓였습니다. 채널별 상위권 점유와 최다
          조회 흐름은 <Link href="/trends">추이 페이지</Link>에서 확인하실 수
          있습니다.
        </p>
      )}

      <h2>날짜별 아카이브</h2>
      <ul className="archive">
        {dates.map((d) => (
          <li key={d}>
            <Link href={`/brief/${d}`}>
              <span>{fmtDateKo(d)} 브리프</span>
              <span className="go">열람 →</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
