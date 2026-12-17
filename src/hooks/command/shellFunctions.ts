// @concept:human-owns-contract @concept:settled-status
// src/hooks/command/shellFunctions.ts
// 같은 명령 안에서 정의한 셸 함수(`이름() { … }`·`function 이름 { … }`)를 읽고, 부르는 곳마다 본문의 위치 인자
// ("$@"·"$*"·"$1")를 부른 쪽 인자로 바꿔 펼친다 — CLI를 함수로 감싸 불러도 하위 명령 이름을 실행 전에 알 수 있다.
import { atLead, type SegmentWords } from './recordTarget.js';
import type { ShellSegment } from './shellWords.js';

type Segment = SegmentWords & Pick<ShellSegment, 'connector' | 'depth'>;

export interface ShellFunction {
  name: string;
  /** 본문의 명령 단위들(여는 `{`부터, 닫는 `}` 단위는 빼고) */
  body: readonly SegmentWords[];
  /** 정의가 차지하는 명령 단위의 자리(닫는 `}` 단위까지) */
  segments: readonly number[];
}

// 셸 함수 이름으로 흔히 쓰는 글자만 정의로 본다.
const NAME = /^[A-Za-z_][\w-]*$/;
const ALL_ARGS = /^\$(?:[@*]|\{[@*]\})$/;
const ONE_ARG = /^\$(?:([1-9])|\{([1-9]\d*)\})$/;

const wordsFrom = (seg: SegmentWords, from: number): SegmentWords => ({
  words: seg.words.slice(from),
  dynamicWords: seg.dynamicWords.slice(from),
  splitWords: seg.splitWords.slice(from),
});

const fixedName = (seg: SegmentWords, at: number): string | null => {
  const word = seg.words[at];
  return word !== undefined && !seg.dynamicWords[at] && NAME.test(word) ? word : null;
};

interface Header {
  name: string;
  /** 본문 첫 명령 단위의 자리와, 그 단위에서 본문이 시작하는 단어들 */
  start: number;
  first: SegmentWords;
}

// segments[i]에서 함수 정의가 시작하는가 — `function 이름 {`, `이름() {`, `function 이름() {`.
function headerAt(segments: readonly Segment[], i: number): Header | null {
  const seg = segments[i];
  const { words } = seg;
  if (words[0] === 'function' && words[2] === '{') {
    const name = fixedName(seg, 1);
    return name ? { name, start: i, first: wordsFrom(seg, 2) } : null;
  }
  const at = words.length === 1 ? 0 : words.length === 2 && words[0] === 'function' ? 1 : -1;
  const name = at < 0 ? null : fixedName(seg, at);
  const next = segments[i + 1];
  // 깊이가 그대로여야 빈 `()`다 — 깊이가 내려갔으면 서브셸 괄호다.
  if (!name || seg.connector !== '(' || next?.words[0] !== '{' || next.depth !== seg.depth) {
    return null;
  }
  return { name, start: i + 1, first: next };
}

// 본문을 닫는 `}` 단위의 자리 — 닫히지 않으면 null.
function closingAt(segments: readonly SegmentWords[], header: Header): number | null {
  let open = 0;
  for (let k = header.start; k < segments.length; k++) {
    const { words } = k === header.start ? header.first : segments[k];
    open += words.filter((w) => w === '{').length;
    if (words[0] === '}' && --open === 0) return k;
  }
  return null;
}

/** 끝까지 읽히는 셸 함수 정의를 모은다 — 닫히지 않은 정의는 정의로 치지 않는다(본문을 그대로 읽게 둔다). */
export function shellFunctions(segments: readonly Segment[]): ShellFunction[] {
  const found: ShellFunction[] = [];
  for (let i = 0; i < segments.length; i++) {
    const header = headerAt(segments, i);
    const end = header ? closingAt(segments, header) : null;
    if (!header || end === null) continue;
    found.push({
      name: header.name,
      body: [header.first, ...segments.slice(header.start + 1, end)],
      segments: Array.from({ length: end - i + 1 }, (_, n) => i + n),
    });
    i = end;
  }
  return found;
}

type Word = readonly [word: string, dynamic: boolean, split: boolean];
const wordAt = (seg: SegmentWords, n: number): Word => [
  seg.words[n],
  seg.dynamicWords[n],
  seg.splitWords[n],
];

// 위치 인자 자리에 부른 쪽 단어를 "셸이 바꿀 수 있는가" 표시째 옮겨야 변수 인자가 확실한 이름으로 둔갑하지 않는다.
function bindArgs(seg: SegmentWords, args: SegmentWords): SegmentWords {
  const bound = seg.words.flatMap((word, n): Word[] => {
    if (!seg.dynamicWords[n]) return [wordAt(seg, n)];
    if (ALL_ARGS.test(word)) return args.words.map((_, a) => wordAt(args, a));
    const one = ONE_ARG.exec(word);
    if (!one) return [wordAt(seg, n)];
    const at = Number(one[1] ?? one[2]) - 1;
    return at < args.words.length ? [wordAt(args, at)] : [];
  });
  return {
    words: bound.map(([w]) => w),
    dynamicWords: bound.map(([, d]) => d),
    splitWords: bound.map(([, , s]) => s),
  };
}

/** 이 명령 단위가 함수를 부르면 그 이름과, 인자를 넣어 펼친 본문(같은 이름의 정의마다)을 돌려준다. */
export function expandCall(
  seg: SegmentWords,
  fns: readonly ShellFunction[]
): { name: string; runs: SegmentWords[] } | null {
  const names = new Set(fns.map((f) => f.name));
  const at = seg.words.findIndex(
    (w, k) => names.has(w) && !seg.dynamicWords[k] && atLead(seg.words, k)
  );
  if (at < 0) return null;
  const name = seg.words[at];
  const args = wordsFrom(seg, at + 1);
  const runs = fns
    .filter((f) => f.name === name)
    .flatMap((f) => f.body.map((b) => bindArgs(b, args)));
  return { name, runs };
}

const escapeRegExp = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** 명령 글자에서 이 이름이 한 단어로 나오는 횟수 — 펼쳐 읽지 못한 자리(치환·heredoc·다른 셸 안)를 가려내는 데 쓴다. */
export function nameOccurrences(command: string, name: string): number {
  const word = new RegExp(`(?<![\\w./$-])${escapeRegExp(name)}(?![\\w./-])`, 'g');
  return command.match(word)?.length ?? 0;
}
