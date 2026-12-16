import React from "react";

/** 브리프 본문용 최소 마크다운 렌더러: 제목(#, ##), 목록(-), 문단, 링크, 굵게만 지원 */
function renderInline(text: string, keyPrefix: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  // [label](url) 또는 **bold** 를 순서대로 분리. 라벨 안의 [..] 한 겹은 허용하되,
  // "[채널] [제목](url)"에서 채널 대괄호가 링크 라벨로 먹히지 않게 한다.
  const re = /\[((?:[^\[\]]|\[[^\]]*\])*)\]\((https?:[^)\s]+)\)|\*\*([^*]+)\*\*/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) nodes.push(text.slice(last, m.index));
    if (m[2]) {
      nodes.push(
        <a
          key={`${keyPrefix}-${i++}`}
          href={m[2]}
          target="_blank"
          rel="noopener noreferrer"
        >
          {m[1]}
        </a>,
      );
    } else if (m[3]) {
      nodes.push(<strong key={`${keyPrefix}-${i++}`}>{m[3]}</strong>);
    }
    last = m.index + m[0].length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

export default function Markdown({ source }: { source: string }) {
  const blocks = source.split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
  return (
    <div className="markdown">
      {blocks.map((block, bi) => {
        const lines = block.split("\n").map((l) => l.trim()).filter(Boolean);
        if (lines.length === 1 && lines[0].startsWith("## ")) {
          return <h2 key={bi}>{renderInline(lines[0].slice(3), `b${bi}`)}</h2>;
        }
        if (lines.length === 1 && lines[0].startsWith("# ")) {
          return null; // 제목은 페이지 헤더에서 따로 표시
        }
        if (lines.every((l) => l.startsWith("- "))) {
          return (
            <ul key={bi}>
              {lines.map((l, li) => (
                <li key={li}>{renderInline(l.slice(2), `b${bi}-${li}`)}</li>
              ))}
            </ul>
          );
        }
        return <p key={bi}>{renderInline(lines.join(" "), `b${bi}`)}</p>;
      })}
    </div>
  );
}
