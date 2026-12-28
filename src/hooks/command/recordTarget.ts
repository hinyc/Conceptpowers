// @concept:drift-reconcile @concept:concept-driven-tests @concept:human-owns-contract
// src/hooks/command/recordTarget.ts
// 명령 단위 하나에서 "엔진 CLI가 실행 대상 자리에 있는가"와 "승인 에이전트로 남는 호출인가"를 읽는다.
// CLI가 실제로 읽는 방식(commander)과 같은 결론만 확실한 것으로 치고, 갈릴 수 있으면 확실하지 않다고 답한다.
import type { ShellSegment } from './shellWords.js';

export type SegmentWords = Pick<ShellSegment, 'words' | 'dynamicWords' | 'splitWords'>;

// 엔진 CLI를 가리키는 단어 — 기록 명령 이름은 같은 명령 단위에서 이 단어 뒤에 올 때만 명령이다(vitest -t attest-no-code는 아니다).
const CLI_WORD = /(?:^|\/)(?:cli(?:\.(?:m?js|ts))?|conceptpowers)$/;
// CLI 경로가 실행 대상 자리(명령 첫 단어이거나 실행기 바로 뒤)에 올 때만 엔진 CLI다 — `vitest run tests/cli`는 아니다.
// 값을 받는 실행기 옵션은 실행기마다 다르다: node 계열은 모르는 옵션의 다음 단어를 값일 수 있다고 보고,
// 꾸러미 실행기는 정해진 옵션만 값을 받는다(그 밖의 다음 단어가 곧 실행할 꾸러미다).
const SCRIPT_RUNNERS = new Set(['node', 'bun', 'deno', 'tsx']);
const PACKAGE_RUNNERS = new Set(['npx', 'exec', 'dlx', 'x']);
const PACKAGE_VALUE_OPTIONS = new Set(['-p', '--package', '-w', '--workspace', '--prefix']);
// 실행 대상 앞에 올 수 있는 셸 예약어와 실행 감싸개.
const LEADS = new Set(
  'do then else elif if while until time ! { env command nohup builtin'.split(' ')
);
const ASSIGNMENT = /^([A-Za-z_]\w*)=(.*)$/s;
const VARIABLE = /^\$(?:(\w+)|\{(\w+)\})$/;
const VARIABLE_NAME = /^[A-Za-z_]\w*$/;

const baseName = (word: string): string => word.slice(word.lastIndexOf('/') + 1);

/** words[j] 앞이 셸 예약어·실행 감싸개·변수 대입뿐이라 words[j]가 명령 이름 자리인가. */
export const atLead = (words: readonly string[], j: number): boolean =>
  words.slice(0, j).every((w) => LEADS.has(w) || ASSIGNMENT.test(w));

// 실행기와 대상 사이의 단어가 모두 실행기 옵션(과 그 값)인가.
function onlyRunnerOptions(between: readonly string[], packageRunner: boolean): boolean {
  return between.every((w, n) => {
    if (w.startsWith('-')) return true;
    const before = between[n - 1];
    if (before === undefined || !before.startsWith('-') || before === '--') return false;
    return packageRunner ? PACKAGE_VALUE_OPTIONS.has(before) : !before.includes('=');
  });
}

/** words[j]가 실행 대상 자리인가 — 명령 첫 자리이거나, 실행기 뒤에 실행기 옵션만 두고 온다. */
function atTarget(seg: SegmentWords, j: number): boolean {
  const { words, dynamicWords } = seg;
  if (atLead(words, j)) return true;
  for (let k = j - 1; k >= 0; k--) {
    const name = baseName(words[k]);
    const packageRunner = PACKAGE_RUNNERS.has(name);
    const runner =
      packageRunner || SCRIPT_RUNNERS.has(name) || (dynamicWords[k] && atLead(words, k));
    if (runner && onlyRunnerOptions(words.slice(k + 1, j), packageRunner)) return true;
  }
  return false;
}

/** 경로로 적힌 CLI가 실행 대상 자리에 있는가. */
export const isCliTarget = (seg: SegmentWords, j: number): boolean =>
  CLI_WORD.test(seg.words[j]) && atTarget(seg, j);

/** 변수로 적혀 무엇인지 알 수 없는 실행 대상인가. */
export const isVariableTarget = (seg: SegmentWords, j: number): boolean =>
  seg.dynamicWords[j] && !CLI_WORD.test(seg.words[j]) && atTarget(seg, j);

/** 명령 전체에서 변수가 가질 수 있다고 글자로 적힌 값들 — `이름=값`과 `for 이름 in 값…`의 목록. */
export function assignedValues(segments: readonly SegmentWords[]): Map<string, string[]> {
  const values = new Map<string, string[]>();
  const add = (name: string, more: readonly string[]) =>
    values.set(name, [...(values.get(name) ?? []), ...more]);
  for (const { words } of segments) {
    if (words[0] === 'for' && words[2] === 'in' && VARIABLE_NAME.test(words[1])) {
      add(words[1], words.slice(3));
    }
    for (const word of words) {
      const m = ASSIGNMENT.exec(word);
      if (m) add(m[1], [m[2]]);
    }
  }
  return values;
}

// 한 단어로만 읽히고 옵션으로 보일 수 없는 평범한 값(슬러그·경로 모양) — 변수의 값이 모두 이런 글자면 따옴표 없이 써도
// 그 변수는 한 단어 한 자리로 읽힌다. 따옴표·`$`·글자 패턴·중괄호·공백이 있거나 `-`로 시작하면 아니다.
const PLAIN_VALUE = /^[\p{L}\p{N}_.][\p{L}\p{N}_.:@%+=,/-]*$/u;

// 이 이름을 `for` 반복의 이름 자리 밖에서 단어로 적는 명령(`read s`·`printf -v s`·`select s in`·`unset s` …)이 있는가 —
// 글자로 다 읽히지 않는 방법으로 값이 바뀔 수 있다.
const reboundElsewhere = (segments: readonly SegmentWords[], name: string): boolean =>
  segments.some(({ words }) =>
    words.some((w, n) => w === name && !(n === 1 && words[0] === 'for'))
  );

/**
 * 따옴표 없이 써도 한 단어로 읽히는 변수 이름들 — 같은 명령에 가질 수 있는 값이 글자로 다 적혀 있고(`이름=값`·
 * `for 이름 in 값…`) 모두 평범한 한 단어이며, 그 밖의 방법으로 값이 바뀌지 않는 변수. 선언이 없거나 명령 치환·글자 패턴·
 * 옵션처럼 읽히는 값이 하나라도 있으면 들지 않는다.
 */
export function plainVariables(
  segments: readonly SegmentWords[],
  assigned: ReadonlyMap<string, readonly string[]>
): Set<string> {
  const plain = new Set<string>();
  for (const [name, values] of assigned) {
    const known = values.length > 0 && values.every((v) => PLAIN_VALUE.test(v));
    if (known && !reboundElsewhere(segments, name)) plain.add(name);
  }
  return plain;
}

const isPlainVariable = (word: string, plain: ReadonlySet<string>): boolean => {
  const m = VARIABLE.exec(word);
  return m !== null && plain.has(m[1] ?? m[2]);
};

/**
 * 단어 하나(`$X`·`${X}`)가 가질 수 있는 값이 글자로 다 적힌 평범한 변수면 그 값들, 아니면 null(무엇이든 될 수 있다).
 * 명령 이름 자리의 변수가 어떤 하위 명령일 수 있는지 좁히는 데 쓴다.
 */
export function knownValues(
  word: string,
  plain: ReadonlySet<string>,
  assigned: ReadonlyMap<string, readonly string[]>
): readonly string[] | null {
  const m = VARIABLE.exec(word);
  const name = m ? (m[1] ?? m[2]) : null;
  return name !== null && plain.has(name) ? (assigned.get(name) ?? null) : null;
}

// 이 플러그인의 CLI임이 분명한 경로인가 — 다른 프로젝트의 cli.js와 가르기 위해 경로에 플러그인 이름이 있어야 한다.
const isPluginCliPath = (path: string): boolean =>
  CLI_WORD.test(path) && /conceptpowers/i.test(path);

/** 이 플러그인의 CLI가 분명한 실행 대상인가 — 경로에 드러나거나, 같은 명령에서 그 경로를 담은 변수다. */
export function isPluginCliTarget(
  seg: SegmentWords,
  j: number,
  assigned: ReadonlyMap<string, readonly string[]>
): boolean {
  const word = seg.words[j];
  const variable = VARIABLE.exec(word);
  const paths = variable ? (assigned.get(variable[1] ?? variable[2]) ?? []) : [word];
  return paths.some(isPluginCliPath) && atTarget(seg, j);
}

// 기록 명령들이 받는 옵션 — 모두 값 하나를 받는다.
const VALUE_OPTIONS = new Set(['--by', '--root', '--note', '--tests', '--result']);
// 기록 명령들이 받는 값 없는 옵션(기준점 찍기의 --reviewed).
const FLAG_OPTIONS = new Set(['--reviewed']);
const isFeatureFlag = (command: string, word: string) =>
  word === '--feature' && ['approve', 'settle', 'attest-no-code'].includes(command);
// CLI(commander)가 도움말만 보이고 끝내는 옵션 — 이 두 글자 그대로일 때만이다(`-hx`·`--help=x`는 아니다).
const HELP_FLAGS = new Set(['--help', '-h']);

// words[from]부터 여러 단어로 갈라질 수 있는 단어가 있는가 — `plain`에 든 변수를 그대로 쓴 단어는 한 단어다.
const splitsFrom = (seg: SegmentWords, from: number, plain: ReadonlySet<string>): boolean =>
  seg.splitWords
    .slice(from)
    .some((split, n) => split && !isPlainVariable(seg.words[from + n], plain));

/**
 * 기록 명령 이름(words[at])이 CLI 바로 뒤에서 도움말만 보고 끝나는 호출인가 — 기록을 남기지 않는다.
 * `help <명령>` 꼴이거나, 명령 이름 뒤 `--` 앞에서 다른 옵션의 값이 아닌 자리에 `--help`·`-h`가 있을 때만 확실하다.
 * 갈라질 수 있는 단어나 모르는 옵션이 있으면 확실하지 않다(기록 명령으로 본다).
 */
export function isHelpCall(
  seg: SegmentWords,
  at: number,
  plain: ReadonlySet<string> = new Set()
): boolean {
  const { words } = seg;
  const targetAt = (j: number) => j >= 0 && (isCliTarget(seg, j) || isVariableTarget(seg, j));
  if (words[at - 1] === 'help' && targetAt(at - 2)) return !splitsFrom(seg, at - 2, plain);
  if (!targetAt(at - 1) || splitsFrom(seg, at - 1, plain)) return false;
  for (let i = at + 1; i < words.length; i++) {
    const word = words[i];
    if (HELP_FLAGS.has(word)) return true;
    if (!word.startsWith('-')) continue;
    const eq = word.indexOf('=');
    const name = eq < 0 ? word : word.slice(0, eq);
    if ((FLAG_OPTIONS.has(name) && eq < 0) || isFeatureFlag(words[at], word)) continue;
    if (!VALUE_OPTIONS.has(name)) return false; // `--`와 모르는 옵션
    if (eq < 0) i++;
  }
  return false;
}

/**
 * 기록 명령 이름(words[at]) 뒤의 인자를 CLI와 같은 방식으로 읽어, 승인 에이전트로 남는 호출임이 확실한지 답한다.
 * `--by auto-approver`가 정확히 한 번, `--` 앞에, 다른 옵션의 값이 아닌 자리에 있어야 한다. 여러 단어로 갈라질 수
 * 있는 단어, 모르는 옵션, 남는 인자가 있으면 확실하지 않다. 갈라질 수 있어 보여도 `plain`에 든 변수(값이 같은
 * 명령에 글자로 다 적혀 있고 모두 평범한 한 단어 — `for s in a b; do … settle $s …`)를 그대로 쓴 단어는 한 단어다.
 */
export function signsAsAutoApprover(
  seg: SegmentWords,
  at: number,
  plain: ReadonlySet<string> = new Set()
): boolean {
  const { words } = seg;
  if (splitsFrom(seg, Math.max(0, at - 1), plain)) return false;
  const approvers: string[] = [];
  let concepts = 0;
  for (let i = at + 1; i < words.length; i++) {
    const word = words[i];
    if (!word.startsWith('-')) {
      concepts++;
      continue;
    }
    const eq = word.indexOf('=');
    const name = eq < 0 ? word : word.slice(0, eq);
    if (isFeatureFlag(words[at], word)) continue;
    if (!VALUE_OPTIONS.has(name)) return false; // `--`와 모르는 옵션
    const value = eq < 0 ? words[++i] : word.slice(eq + 1);
    if (value === undefined) return false;
    if (name === '--by') approvers.push(value);
  }
  return concepts === 1 && approvers.length === 1 && approvers[0] === 'auto-approver';
}
