import type { Metadata } from "next";
import TrendsClient from "@/components/TrendsClient";
import { getTrendDays } from "@/lib/data";

export const metadata: Metadata = {
  title: "추이 | 언론사 유튜브 비교 브리프",
  description:
    "채널별 상위권 점유와 최다 조회 추이를 기간별로 비교합니다. 월요일 72시간 창은 하루 평균으로 환산합니다.",
};

export default function TrendsPage() {
  const days = getTrendDays();
  return (
    <>
      <p className="doc-kicker">Trend Report · 기간 비교</p>
      <h1>채널별 추이</h1>
      <p className="dateline">
        <span>
          <b>중심 지표</b>상위권 점유 · 최다 조회
        </span>
        <span>
          <b>보조 지표</b>업로드 구성 · 구독자
        </span>
      </p>
      <p className="window">
        중심 지표는 상위권 점유(전체 상위 10편 중 채널별 편수)와 최다
        조회입니다. 업로드 구성과 구독자는 보조 지표로 함께 보여 드립니다.
      </p>
      <TrendsClient days={days} />
    </>
  );
}
