import {
  Snapshot,
  channelTopVideo,
  playboardText,
} from "@/lib/data";
import { channelColor, fmtMan, fmtViews } from "@/lib/format";

export default function ComparisonTable({ snapshot }: { snapshot: Snapshot }) {
  return (
    <div className="table-wrap">
      <table className="compare">
        <thead>
          <tr>
            <th>채널</th>
            <th className="num">구독자</th>
            <th className="num">업로드 (일반/쇼츠/라이브)</th>
            <th>최다 조회 영상</th>
            <th className="num">슈퍼챗 최근 7일</th>
          </tr>
        </thead>
        <tbody>
          {snapshot.channels.map((ch) => {
            const top = channelTopVideo(ch);
            const minimum = ch.capped || (ch.unverified?.length ?? 0) > 0;
            return (
              <tr key={ch.name} className={ch.name === "오마이TV" ? "highlight" : ""}>
                <td>
                  <span
                    className="dot"
                    style={{ background: channelColor(ch.name) }}
                  />
                  {ch.name}
                </td>
                <td className="num">{fmtMan(ch.subscribers)}</td>
                <td className="num">
                  {ch.total}
                  {minimum ? "+" : ""}건 ({ch.counts["일반"] ?? 0}/
                  {ch.counts["쇼츠"] ?? 0}/{ch.counts["라이브"] ?? 0})
                </td>
                <td className="top-title">
                  {top ? (
                    <>
                      <a href={top.url} target="_blank" rel="noopener noreferrer">
                        {top.title}
                      </a>
                      <span className="muted">
                        {" "}
                        · {fmtViews(top.views, top.views_exact_flag)} · {top.format}
                      </span>
                    </>
                  ) : (
                    "확인 불가"
                  )}
                </td>
                <td className="num">{playboardText(ch)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
