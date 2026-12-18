import React from "react";

/**
 * 브리프 본문용 마크다운 렌더러.
 * 줄 단위로 파싱하므로 제목(##)과 항목(-, 1.) 사이에 빈 줄이 없어도
 * 마크다운 기호가 화면에 그대로 노출되지 않는다.
 * 지원: 제목(#은 페이지 헤더와 중복이라 생략, ##, ###), 개조식 목록(-),
 * 번호 목록(1. — 순위표로 조판), 문단, 링크, 굵게, 기울임, 코드 표기.
 * 항목 앞의 [채널] 표시는 채널 태그로, "라벨:" 앞부분은 굵은 라벨로,
 * 조회·댓글 등 수치는 굵게 강조해 문서답게 조판한다.
 */

const NUM_RE =
  /(\d[\d,]*(?:\.\d+)?\s?(?:만|억|건|개|회|명|편|%|£|원)|\d[\d,]*(?:\.\d+)?만)/g;

function emphasizeNumbers(text: string, keyPrefix: string): React.ReactNode[] {
  const parts = text.split(NUM_RE);
  if (parts.length === 1) return [text];
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={`${keyPrefix}-n${i}`} className="num">
        {part}
      </strong>
    ) : (
      part
    ),
  );
}

function renderInline(text: string, keyPrefix: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  // [label](url), **bold**, *italic*, `code` 를 순서대로 분리.
  // 라벨 안의 [..] 한 겹은 허용하되, "[채널] [제목](url)"에서
  // 채널 대괄호가 링크 라벨로 먹히지 않게 한다.
  const re =
    /\[((?:[^\[\]]|\[[^\]]*\])*)\]\((https?:[^)\s]+)\)|\*\*([^*]+)\*\*|\*([^*\n]+)\*|`([^`]+)`/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last)
      nodes.push(...emphasizeNumbers(text.slice(last, m.index), `${keyPrefix}-${i}`));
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
    } else if (m[4]) {
      nodes.push(<em key={`${keyPrefix}-${i++}`}>{m[4]}</em>);
    } else if (m[5]) {
      nodes.push(<code key={`${keyPrefix}-${i++}`}>{m[5]}</code>);
    }
    last = m.index + m[0].length;
  }
  if (last < text.length)
    nodes.push(...emphasizeNumbers(text.slice(last), `${keyPrefix}-tail`));
  return nodes;
}

/** 항목 앞 "[채널] "를 태그로 분리. 링크([제목](url))는 건드리지 않는다. */
function splitChannelTag(text: string): { tag: string | null; rest: string } {
  const m = text.match(/^\[([^\[\]]{1,20})\]\s+(?=\S)/);
  if (m && !text.slice(m[0].length).startsWith("(")) {
    return { tag: m[1], rest: text.slice(m[0].length) };
  }
  return { tag: null, rest: text };
}

/** "라벨: 내용" 형태면 라벨을 굵게. 시각(09:00) 같은 콜론은 제외. */
function renderItemBody(text: string, keyPrefix: string): React.ReactNode[] {
  const { tag, rest } = splitChannelTag(text);
  const nodes: React.ReactNode[] = [];
  if (tag) {
    nodes.push(
      <span key={`${keyPrefix}-tag`} className="channel-tag">
        {tag}
      </span>,
    );
  }
  const label = rest.match(/^([^:\[\]()]{2,20}):\s+(?=\S)/);
  if (label && !/\d$/.test(label[1])) {
    nodes.push(
      <strong key={`${keyPrefix}-label`} className="item-label">
        {label[1]}
      </strong>,
    );
    nodes.push(...renderInline(rest.slice(label[0].length), keyPrefix));
  } else {
    nodes.push(...renderInline(rest, keyPrefix));
  }
  return nodes;
}

/** 번호 목록 항목에서 " — 조회·댓글" 꼬리를 지표 열로 분리. */
function splitMetrics(text: string): { main: string; metrics: string | null } {
  const idx = text.lastIndexOf(" — ");
  if (idx > 0) {
    const tail = text.slice(idx + 3);
    if (/(만|댓글|조회|확인 불가)/.test(tail) && tail.length <= 40) {
      return { main: text.slice(0, idx), metrics: tail };
    }
  }
  return { main: text, metrics: null };
}

type Block =
  | { kind: "h2" | "h3"; text: string }
  | { kind: "ul"; items: string[] }
  | { kind: "ol"; items: { rank: string; text: string }[] }
  | { kind: "p"; text: string };

function parseBlocks(source: string): Block[] {
  const blocks: Block[] = [];
  let para: string[] = [];
  const flushPara = () => {
    if (para.length) blocks.push({ kind: "p", text: para.join(" ") });
    para = [];
  };

  for (const raw of source.split("\n")) {
    const line = raw.trim();
    if (!line) {
      flushPara();
      continue;
    }
    const heading = line.match(/^(#{1,3})\s+(.*)$/);
    if (heading) {
      flushPara();
      if (heading[1].length >= 2) {
        blocks.push({
          kind: heading[1].length === 2 ? "h2" : "h3",
          text: heading[2].trim(),
        });
      } // # 제목은 페이지 헤더에서 따로 표시
      continue;
    }
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(line)) {
      flushPara();
      continue;
    }
    const bullet = line.match(/^[-*•]\s+(.*)$/);
    if (bullet) {
      flushPara();
      const prev = blocks[blocks.length - 1];
      if (prev?.kind === "ul") prev.items.push(bullet[1]);
      else blocks.push({ kind: "ul", items: [bullet[1]] });
      continue;
    }
    const ordered = line.match(/^(\d{1,2})[.)]\s+(.*)$/);
    if (ordered) {
      flushPara();
      const prev = blocks[blocks.length - 1];
      const item = { rank: ordered[1], text: ordered[2] };
      if (prev?.kind === "ol") prev.items.push(item);
      else blocks.push({ kind: "ol", items: [item] });
      continue;
    }
    para.push(line.replace(/^>\s?/, ""));
  }
  flushPara();
  return blocks;
}

export default function Markdown({ source }: { source: string }) {
  const blocks = parseBlocks(source);
  return (
    <div className="markdown">
      {blocks.map((block, bi) => {
        switch (block.kind) {
          case "h2":
            return <h2 key={bi}>{renderInline(block.text, `b${bi}`)}</h2>;
          case "h3":
            return <h3 key={bi}>{renderInline(block.text, `b${bi}`)}</h3>;
          case "ul":
            return (
              <ul key={bi}>
                {block.items.map((item, li) => (
                  <li key={li}>{renderItemBody(item, `b${bi}-${li}`)}</li>
                ))}
              </ul>
            );
          case "ol":
            return (
              <ol key={bi} className="ranked">
                {block.items.map((item, li) => {
                  const { main, metrics } = splitMetrics(item.text);
                  return (
                    <li key={li}>
                      <span className="rank-num" aria-hidden="true">
                        {item.rank}
                      </span>
                      <span className="rank-main">
                        {renderItemBody(main, `b${bi}-${li}`)}
                      </span>
                      {metrics && (
                        <span className="rank-metrics">
                          {renderInline(metrics, `b${bi}-${li}-m`)}
                        </span>
                      )}
                    </li>
                  );
                })}
              </ol>
            );
          default:
            return <p key={bi}>{renderInline(block.text, `b${bi}`)}</p>;
        }
      })}
    </div>
  );
}
