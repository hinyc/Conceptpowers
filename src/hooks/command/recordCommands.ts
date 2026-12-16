// @concept:concept-driven-tests @concept:drift-reconcile @concept:settled-status @concept:human-owns-contract
// src/hooks/command/recordCommands.ts
// 사람의 판단을 기록하는 CLI 명령(검토 기록·코드무관 기록·빨강→초록 승인)을 실행하려는지 가려낸다. 이 기록은 커밋 문지기를
// 통과시키는 근거라 에이전트 혼자 남기면 문지기가 자기신고 한 줄로 사라진다 — 실행 전에 사람에게 묻는 재료다.
// 명령 단위의 단어로 본다: 따옴표 속 인자(grep "attest-no-code")는 명령 이름이 아니다. 셸 -c·eval·명령 치환 안도 본다.
// 실행 전 조기 안내일 뿐이다 — 어떤 방법으로 썼든 새 기록이 커밋에 들어오면 커밋 문지기가 다시 묻는다.
import { parseShellCommand } from './shellWords.js';
import {
  assignedValues,
  isCliTarget,
  isPluginCliTarget,
  isVariableTarget,
  plainVariables,
  signsAsAutoApprover,
  type SegmentWords,
} from './recordTarget.js';

// approve: 빨강을 초록으로 올리는 것은 사람이 명시적으로 요청했을 때만이다(settled-status) — 실행 전에 묻는다.
// settle: 검토 중을 초록으로 정착시키는 것도 사람의 확인(또는 사람이 켠 자동 승인)을 거친다.
export const HUMAN_RECORD_COMMANDS = [
  'attest-no-code',
  'attest-test-review',
  'approve',
  'settle',
] as const;

/** 찾은 기록 명령 하나 — 승인 에이전트(`--by auto-approver`)로 남기는가를 함께 적는다. */
export interface HumanRecordCall {
  command: string;
  byAutoApprover: boolean;
}
// 자동 승인이 켜져 있어도 사람만 하는 명령 — 참고자료 기준점 이동(reference-sync: 기준점은 사람의 명시적 명령으로만
// 옮긴다). 꺼져 있을 때는 예전처럼 묻지 않는다(기준점 명령은 영향 개념을 다시 본 뒤 --reviewed를 요구한다).
export const HUMAN_ONLY_UNDER_AUTO = ['reference-snapshot'] as const;
/** 명령 이름이 변수라 어떤 기록 명령인지 실행 전에 알 수 없는 호출 — 기록 명령일 수 있으므로 늘 묻는다. */
export const UNRESOLVED_RECORD_COMMAND = 'unresolved-command';
const RECORDS = new Set<string>([...HUMAN_RECORD_COMMANDS, ...HUMAN_ONLY_UNDER_AUTO]);
const SHELLS = new Set(['sh', 'bash', 'zsh', 'dash', 'ksh']);
const SHELL_C_FLAG = /^-[a-z]*c[a-z]*$/;
const MAX_DEPTH = 4;

type Assigned = ReadonlyMap<string, readonly string[]>;

// 실행 대상 바로 뒤(사이의 `--`는 건너뛴다)가 명령 이름 자리다.
const isCommandSlot = (words: readonly string[], target: number, at: number): boolean =>
  at > target && words.slice(target + 1, at).every((w) => w === '--');

// 한 명령 단위의 기록 명령 호출.
//  - CLI 경로 뒤에 기록 명령 이름이 온다(사이에 무엇이 있든 보수적으로 잡는다)
//  - 실행 대상이 변수면 명령 이름 자리에 기록 명령 이름이 올 때만 잡는다
//  - 명령 이름 자체가 변수면 이 플러그인의 CLI임이 분명할 때만 잡는다
// `plain`은 따옴표 없이 써도 한 단어로 읽히는 변수 이름들이다(값이 같은 명령에 글자로 다 적힌 평범한 값).
function callsIn(
  seg: SegmentWords,
  assigned: Assigned,
  plain: ReadonlySet<string>
): HumanRecordCall[] {
  const { words, dynamicWords, splitWords } = seg;
  const calls: HumanRecordCall[] = [];
  for (let i = 1; i < words.length; i++) {
    const targets = [...Array(i).keys()];
    if (RECORDS.has(words[i])) {
      const hit = targets.some(
        (j) => isCliTarget(seg, j) || (isCommandSlot(words, j, i) && isVariableTarget(seg, j))
      );
      if (!hit) continue;
      const adjacent = isCliTarget(seg, i - 1) || isVariableTarget(seg, i - 1);
      const auto = adjacent && signsAsAutoApprover(seg, i, plain);
      calls.push({ command: words[i], byAutoApprover: auto });
      // 끝까지 확실히 읽은 호출이면 뒤의 단어는 모두 그 인자다(`--note settle`).
      if (auto) return calls;
    } else if (
      (dynamicWords[i] || splitWords[i]) &&
      targets.some((j) => isCommandSlot(words, j, i) && isPluginCliTarget(seg, j, assigned))
    ) {
      calls.push({ command: UNRESOLVED_RECORD_COMMAND, byAutoApprover: false });
    }
  }
  return calls;
}

function scan(command: string, depth: number, outer: Assigned, found: HumanRecordCall[]): void {
  if (depth > MAX_DEPTH) return;
  const { segments } = parseShellCommand(command);
  const assigned = new Map([...outer, ...assignedValues(segments)]);
  const plain = plainVariables(segments, assigned);
  for (const seg of segments) {
    for (const sub of seg.substitutions) scan(sub, depth + 1, assigned, found);
    found.push(...callsIn(seg, assigned, plain));
    const words = seg.words;
    words.forEach((w, i) => {
      const base = w.slice(w.lastIndexOf('/') + 1);
      if (SHELLS.has(base) && SHELL_C_FLAG.test(words[i + 1] ?? '') && words[i + 2]) {
        scan(words[i + 2], depth + 1, assigned, found);
      }
      if (base === 'eval' && i + 1 < words.length) {
        scan(words.slice(i + 1).join(' '), depth + 1, assigned, found);
      }
    });
  }
}

/** 명령 안의 기록 명령 호출을 모두 찾는다(등장 순서). */
export function findHumanRecordCalls(command: string): HumanRecordCall[] {
  const found: HumanRecordCall[] = [];
  scan(command, 0, new Map(), found);
  return found;
}

export function findHumanRecordCommands(command: string): string[] {
  const found = new Set(findHumanRecordCalls(command).map((c) => c.command));
  return HUMAN_RECORD_COMMANDS.filter((c) => found.has(c));
}

const ASK_ORDER: readonly string[] = [
  ...HUMAN_RECORD_COMMANDS,
  ...HUMAN_ONLY_UNDER_AUTO,
  UNRESOLVED_RECORD_COMMAND,
];
const HUMAN_ONLY = new Set<string>(HUMAN_ONLY_UNDER_AUTO);

/**
 * 사람에게 물어야 할 명령. 자동 승인이 켜져 있으면 승인 에이전트로 남기는 기록 호출(`--by auto-approver`)은
 * 묻지 않는다 — 사람의 이름으로 남기는 호출은 그대로 묻는다(기록이 사람의 확인이라고 말하므로). 켜져 있을 때는
 * 사람만 하는 명령(참고자료 기준점 이동)을 묻는다 — 승인 에이전트가 대신할 수 없는 일이다(human-owns-contract).
 */
export function recordCommandsToAsk(command: string, autoApprove: boolean): string[] {
  const asked = new Set(
    findHumanRecordCalls(command)
      .filter((c) => (HUMAN_ONLY.has(c.command) ? autoApprove : !(autoApprove && c.byAutoApprover)))
      .map((c) => c.command)
  );
  return ASK_ORDER.filter((c) => asked.has(c));
}
