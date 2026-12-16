export const CHANNEL_COLORS: Record<string, string> = {
  오마이TV: "#e8590c",
  조선일보: "#1c4ed8",
  중앙일보: "#7048e8",
  동아일보: "#0b7285",
  한겨레TV: "#2b8a3e",
  경향TV: "#a61e4d",
  한국일보: "#e67700",
  연합뉴스: "#495057",
};

export function channelColor(name: string): string {
  return CHANNEL_COLORS[name] ?? "#868e96";
}

/** 361895 -> "36.2만", 160000 -> "16만", 87903 -> "8.8만", 9500 -> "9,500" */
export function fmtMan(n: number | null | undefined): string {
  if (n === null || n === undefined) return "확인 불가";
  if (n >= 10000) {
    const v = Math.round((n / 10000) * 10) / 10;
    return `${Number.isInteger(v) ? v.toFixed(0) : v.toFixed(1)}만`;
  }
  return n.toLocaleString("ko-KR");
}

export function fmtViews(
  views: number | null | undefined,
  exactFlag?: boolean,
): string {
  if (views === null || views === undefined) return "확인 불가";
  return fmtMan(views) + (exactFlag === false ? " (목록 기준)" : "");
}

export function fmtDateKo(date: string): string {
  const [y, m, d] = date.split("-").map(Number);
  const dow = ["일", "월", "화", "수", "목", "금", "토"][
    new Date(Date.UTC(y, m - 1, d)).getUTCDay()
  ];
  return `${y}년 ${m}월 ${d}일 (${dow})`;
}
