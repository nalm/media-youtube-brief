import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { listDates } from "@/lib/data";

export const metadata: Metadata = {
  // 배포 도메인이 정해지면 Vercel 환경변수 NEXT_PUBLIC_SITE_URL에 넣으면 OG 이미지 주소가 절대경로로 바뀝니다.
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  ),
  title: "언론사 유튜브 비교 브리프",
  description:
    "오마이TV와 신문사 공식 유튜브 채널 7곳을 평일 아침마다 비교하는 브리프 아카이브입니다. 업로드 구성, 상위 영상, 채널별 추이를 날짜별로 보여 드립니다.",
  openGraph: {
    title: "언론사 유튜브 비교 브리프",
    description:
      "오마이TV와 신문사 유튜브 채널 7곳의 업로드·조회·상위권 점유를 날짜별로 비교합니다.",
    type: "website",
    locale: "ko_KR",
    images: ["/brief-2026-12-16.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "언론사 유튜브 비교 브리프",
    description:
      "오마이TV와 신문사 유튜브 채널 7곳의 업로드·조회·상위권 점유를 날짜별로 비교합니다.",
    images: ["/brief-2026-12-16.png"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const latest = listDates()[0];
  return (
    <html lang="ko">
      <body>
        <header className="site-header">
          <Link href="/" className="site-title">
            언론사 유튜브 비교 브리프
          </Link>
          <nav>
            <Link href="/">최신 브리프</Link>
            {latest && <Link href={`/brief/${latest}`}>날짜별 보기</Link>}
            <Link href="/trends">추이</Link>
          </nav>
        </header>
        <main>{children}</main>
        <footer className="site-footer">
          <p>
            평일 09:00(KST) 집계입니다. 월요일은 금요일 09:00부터 72시간, 그
            외 평일은 전날 09:00부터 24시간 창을 봅니다. 조회수는 수집 시점
            누적값이며 일부는 목록 반올림값(목록 기준)입니다. 구독자 공개값도
            반올림이라 작은 변화는 보이지 않을 수 있습니다. 슈퍼챗은
            플레이보드가 추적한 라이브만 넣은 표시 통화 기준 추정치이며, 확인하지
            못한 값은 "확인 불가"로 적습니다.
          </p>
        </footer>
      </body>
    </html>
  );
}
