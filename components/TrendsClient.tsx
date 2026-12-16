"use client";

import { useMemo, useState } from "react";
import type { TrendDay } from "@/lib/data";
import { channelColor, fmtMan } from "@/lib/format";

const PERIODS = [
  { label: "전체 기간", days: Infinity },
  { label: "최근 30회차", days: 30 },
  { label: "최근 7회차", days: 7 },
];

function LineChart({
  days,
  pick,
  formatValue,
  unit,
}: {
  days: TrendDay[];
  pick: (d: TrendDay, name: string) => number | null;
  formatValue: (v: number) => string;
  unit: string;
}) {
  const names = days[days.length - 1]?.channels.map((c) => c.name) ?? [];
  const W = 720;
  const H = 260;
  const PAD = { l: 48, r: 12, t: 12, b: 28 };
  const all = days.flatMap((d) =>
    names.map((n) => pick(d, n)).filter((v): v is number => v !== null),
  );
  const max = Math.max(...all, 1);
  const x = (i: number) =>
    days.length === 1
      ? (PAD.l + W - PAD.r) / 2
      : PAD.l + (i / (days.length - 1)) * (W - PAD.l - PAD.r);
  const y = (v: number) => PAD.t + (1 - v / max) * (H - PAD.t - PAD.b);

  return (
    <div className="chart-frame">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="chart"
        role="img"
        aria-label={`채널별 ${unit} 추이 그래프`}
      >
        {[0, 0.5, 1].map((r) => (
          <g key={r}>
            <line
              x1={PAD.l}
              x2={W - PAD.r}
              y1={y(max * r)}
              y2={y(max * r)}
              stroke="#ddd5bf"
            />
            <text x={PAD.l - 6} y={y(max * r) + 4} textAnchor="end" fontSize="11" fill="#7d7663">
              {formatValue(max * r)}
            </text>
          </g>
        ))}
        {names.map((name) => {
          const pts = days
            .map((d, i) => ({ d, i, v: pick(d, name) }))
            .filter((p): p is { d: TrendDay; i: number; v: number } => p.v !== null);
          const color = channelColor(name);
          const width = name === "오마이TV" ? 3 : 1.6;
          return (
            <g key={name}>
              {pts.length > 1 && (
                <polyline
                  fill="none"
                  stroke={color}
                  strokeWidth={width}
                  points={pts.map((p) => `${x(p.i)},${y(p.v)}`).join(" ")}
                />
              )}
              {pts.map((p) => (
                <circle key={p.d.date} cx={x(p.i)} cy={y(p.v)} r={name === "오마이TV" ? 4 : 3} fill={color}>
                  <title>{`${p.d.date} ${name} ${formatValue(p.v)}`}</title>
                </circle>
              ))}
            </g>
          );
        })}
        <text x={PAD.l} y={H - 6} fontSize="11" fill="#7d7663">
          {days[0]?.date}
        </text>
        {days.length > 1 && (
          <text x={W - PAD.r} y={H - 6} fontSize="11" fill="#7d7663" textAnchor="end">
            {days[days.length - 1].date}
          </text>
        )}
      </svg>
      <div className="legend">
        {names.map((n) => (
          <span key={n}>
            <span className="dot" style={{ background: channelColor(n) }} />
            {n}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function TrendsClient({ days }: { days: TrendDay[] }) {
  const [period, setPeriod] = useState(Infinity);
  const shown = useMemo(
    () => (period === Infinity ? days : days.slice(-period)),
    [days, period],
  );
  const latest = shown[shown.length - 1];

  if (!days.length) return <p>아직 쌓인 데이터가 없습니다.</p>;

  return (
    <div>
      <div className="filters">
        <div className="chip-row" role="group" aria-label="기간 선택">
          {PERIODS.map((p) => (
            <button
              key={p.label}
              type="button"
              className={period === p.days ? "chip active" : "chip"}
              onClick={() => setPeriod(p.days)}
            >
              {p.label}
            </button>
          ))}
        </div>
        <span className="muted">{shown.length}회차 표시 중</span>
      </div>

      {days.length < 2 && (
        <p className="notice">
          아직 데이터가 {days.length}일치뿐이라 추이선은 그려지지 않습니다.
          평일마다 브리프가 쌓이면 채널별 흐름이 선으로 표시됩니다.
        </p>
      )}

      <h2>상위권 점유 — 전체 상위 10편 중 채널별 편수</h2>
      <LineChart
        days={shown}
        unit="상위권 점유"
        pick={(d, name) => d.channels.find((c) => c.name === name)?.top10 ?? null}
        formatValue={(v) => `${Math.round(v)}편`}
      />

      <h2>최다 조회 — 채널별 그날 가장 많이 본 영상</h2>
      <LineChart
        days={shown}
        unit="최다 조회"
        pick={(d, name) => d.channels.find((c) => c.name === name)?.maxViews ?? null}
        formatValue={(v) => fmtMan(Math.round(v))}
      />

      <h2>보조 지표 — 가장 최근 회차 ({latest.date})</h2>
      <p className="muted">
        업로드는 집계 창 길이로 나눈 하루 평균입니다. 월요일은 72시간 창이라
        하루 평균으로 환산해 비교합니다.
      </p>
      <div className="table-wrap">
        <table className="compare">
          <thead>
            <tr>
              <th>채널</th>
              <th className="num">구독자</th>
              <th className="num">업로드 하루 평균</th>
              <th className="num">구성 (일반/쇼츠/라이브)</th>
              <th className="num">상위 10 점유</th>
              <th className="num">최다 조회</th>
            </tr>
          </thead>
          <tbody>
            {latest.channels.map((c) => (
              <tr key={c.name} className={c.name === "오마이TV" ? "highlight" : ""}>
                <td>
                  <span className="dot" style={{ background: channelColor(c.name) }} />
                  {c.name}
                </td>
                <td className="num">{fmtMan(c.subscribers)}</td>
                <td className="num">{c.uploadsPerDay}건</td>
                <td className="num">
                  {c.counts["일반"] ?? 0}/{c.counts["쇼츠"] ?? 0}/
                  {c.counts["라이브"] ?? 0}
                </td>
                <td className="num">{c.top10}편</td>
                <td className="num">{fmtMan(c.maxViews)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
