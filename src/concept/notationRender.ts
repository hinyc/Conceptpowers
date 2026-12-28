// @concept:concept-shape
// 언어와 무관한 내부 표시(ir)를 2판 원문으로 다시 적는다. 1판 형식 항목을 2판 초안으로 옮길 때 쓴다 —
// 예약어는 문서 언어 표의 철자로, 1판 `success`는 기본 결과 이름으로, ko는 `뒤`를 사건 뒤에 둔다.
import { NAME, type Grammar } from './notationCore.js';
import { keywordSpelling, type KeywordName, type NotationLanguage } from './notationKeywords.js';

/** 2판이 결과 이름을 요구하는 자리에 대신 고르는 이름 — 사람이 더 나은 이름으로 고칠 수 있다 */
export const DEFAULT_RESULT_NAME: Readonly<Record<NotationLanguage, string>> = {
  ko: '완료',
  en: 'done',
};

const SUCCESS = '#KW_SUCCESS';
const IR_TOKEN = /"(?:[^"\\]|\\.)*"|\S+/g;
const NO_SPACE_BEFORE: ReadonlySet<string> = new Set([')', ']', '}', ',', ':', '.', '?', '[']);
const NO_SPACE_AFTER: ReadonlySet<string> = new Set(['(', '[', '{', '.']);
const OPEN: ReadonlySet<string> = new Set(['(', '[', '{']);
const CLOSE: ReadonlySet<string> = new Set([')', ']', '}']);

const irTokens = (ir: string): string[] => ir.match(IR_TOKEN) ?? [];

function spell(token: string, language: NotationLanguage): string {
  if (token === SUCCESS) return DEFAULT_RESULT_NAME[language];
  if (token.startsWith('#KW_')) return keywordSpelling(language, token.slice(1) as KeywordName);
  return token;
}

// 호출 머리·결과 이름 뒤의 여는 괄호는 붙여 쓴다 — `설정(u, p)`, `완료(v)`.
function tight(previous: string, token: string): boolean {
  if (NO_SPACE_AFTER.has(previous) || NO_SPACE_BEFORE.has(token)) return true;
  return token === '(' && (previous === SUCCESS || NAME.test(previous));
}

function render(tokens: readonly string[], language: NotationLanguage): string {
  return tokens
    .map((token, i) => {
      const word = spell(token, language);
      return i === 0 || tight(tokens[i - 1], token) ? word : ` ${word}`;
    })
    .join('');
}

/** 괄호 밖에서 처음 나온 자리 (없으면 -1) */
function topIndex(tokens: readonly string[], value: string): number {
  let depth = 0;
  for (const [i, token] of tokens.entries()) {
    if (OPEN.has(token)) depth++;
    else if (CLOSE.has(token)) depth--;
    else if (depth === 0 && token === value) return i;
  }
  return -1;
}

function splitTop(tokens: readonly string[], value: string): string[][] {
  const at = topIndex(tokens, value);
  return at < 0 ? [[...tokens]] : [tokens.slice(0, at), ...splitTop(tokens.slice(at + 1), value)];
}

// 불변 `#KW_AFTER e : c` — ko `e 뒤: c`, en `after e: c`.
function renderAfterRule(tokens: readonly string[], language: NotationLanguage): string {
  const colon = topIndex(tokens, ':');
  if (colon < 0) return render(tokens, language);
  const event = render(tokens.slice(1, colon), language);
  const condition = render(tokens.slice(colon + 1), language);
  return language === 'ko'
    ? `${event} ${spell('#KW_AFTER', language)}: ${condition}`
    : `${spell('#KW_AFTER', language)} ${event}: ${condition}`;
}

// 장면 `#KW_AFTER e1 , … , eN` — ko `e1 뒤 … eN → 결과`, en `after e1, … eN → 결과`. 마지막 사건은 결과를 꼭 적는다.
function renderScene(tokens: readonly string[], language: NotationLanguage): string {
  const events = splitTop(tokens, ',').map((s) => (s[0] === '#KW_AFTER' ? s.slice(1) : s));
  const last = events[events.length - 1];
  const closed = topIndex(last, '→') < 0 ? [...last, '→', SUCCESS] : last;
  const before = events.slice(0, -1).map((e) => render(e, language));
  const after = spell('#KW_AFTER', language);
  return language === 'ko'
    ? [...before, render(closed, language)].join(` ${after} `)
    : [...before.map((e) => `${after} ${e}`), render(closed, language)].join(', ');
}

/** 형식 항목 하나의 ir을 문서 언어의 2판 원문으로 적는다. */
export function renderV2(kind: Grammar, ir: string, language: NotationLanguage): string {
  const tokens = irTokens(ir);
  if (kind === 'operationalPrinciple') return renderScene(tokens, language);
  if (kind === 'immutableRules' && tokens[0] === '#KW_AFTER')
    return renderAfterRule(tokens, language);
  return render(tokens, language);
}
