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

const baseName = (word: string): string => word.slice(word.lastIndexOf('/') + 1);

const atLead = (words: readonly string[], j: number): boolean =>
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

/** 명령 전체에서 `이름=값`으로 적힌 값들. */
export function assignedValues(segments: readonly SegmentWords[]): Map<string, string[]> {
  const values = new Map<string, string[]>();
  for (const word of segments.flatMap((s) => s.words)) {
    const m = ASSIGNMENT.exec(word);
    if (m) values.set(m[1], [...(values.get(m[1]) ?? []), m[2]]);
  }
  return values;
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

/**
 * 기록 명령 이름(words[at]) 뒤의 인자를 CLI와 같은 방식으로 읽어, 승인 에이전트로 남는 호출임이 확실한지 답한다.
 * `--by auto-approver`가 정확히 한 번, `--` 앞에, 다른 옵션의 값이 아닌 자리에 있어야 한다. 여러 단어로 갈라질 수
 * 있는 단어, 모르는 옵션, 남는 인자가 있으면 확실하지 않다.
 */
export function signsAsAutoApprover(seg: SegmentWords, at: number): boolean {
  const { words, splitWords } = seg;
  if (splitWords.slice(Math.max(0, at - 1)).some(Boolean)) return false;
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
    if (!VALUE_OPTIONS.has(name)) return false; // `--`와 모르는 옵션
    const value = eq < 0 ? words[++i] : word.slice(eq + 1);
    if (value === undefined) return false;
    if (name === '--by') approvers.push(value);
  }
  return concepts === 1 && approvers.length === 1 && approvers[0] === 'auto-approver';
}
