import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { listDates } from "@/lib/data";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://media-youtube-brief.pages.dev",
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
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;700&family=Noto+Serif+KR:wght@600;700;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <div className="sheet">
        <header className="site-header">
          <div className="masthead-kicker">
            <span>Media YouTube Brief</span>
            <span>평일 아침 발행</span>
            <span>오마이TV · 신문사 7곳</span>
          </div>
          <Link href="/" className="site-title">
            언론사 유튜브 비교 브리프
          </Link>
          <p className="masthead-sub">
            오마이TV와 신문사 공식 유튜브 채널의 업로드와 반응을 날짜별로
            비교합니다
          </p>
          <nav>
            <Link href="/">최신 브리프</Link>
            {latest && <Link href={`/brief/${latest}`}>날짜별 보기</Link>}
            <Link href="/trends">추이</Link>
          </nav>
        </header>
        <main>{children}</main>
        <footer className="site-footer">
          <div className="colophon">
            <span>언론사 유튜브 비교 브리프</span>
            <span>집계 기준과 한계</span>
          </div>
          <p>
            평일 09:00(KST) 집계입니다. 월요일은 금요일 09:00부터 72시간, 그
            외 평일은 전날 09:00부터 24시간 창을 봅니다. 조회수는 수집 시점
            누적값이며 일부는 목록 반올림값(목록 기준)입니다. 구독자 공개값도
            반올림이라 작은 변화는 보이지 않을 수 있습니다. 슈퍼챗은
            플레이보드가 추적한 라이브만 넣은 표시 통화 기준 추정치이며, 확인하지
            못한 값은 "확인 불가"로 적습니다.
          </p>
        </footer>
        </div>
      </body>
    </html>
  );
}
