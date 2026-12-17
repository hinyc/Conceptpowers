// @concept:human-owns-contract @concept:settled-status
// tests/hooks/recordShellFunction.test.ts
// CLI를 셸 함수로 감싸 부른 명령(`cp() { node …/cli.js "$@"; }; cp quality …`)을 기록 명령 질문이 어떻게 읽는지 검증한다.
// 검증 대상 규칙 ↔ 시나리오:
//  - settled-status 제한 "AI가 스스로 판단해서 승인하는 것" + human-owns-contract 불변 "자동 승인이 켜져 있으면 승인
//    에이전트의 통과가 사람의 확인을 대신한다"
//    → 함수로 감싼 기록 명령(settle·approve·attest-no-code)은 감싸지 않은 호출과 똑같이 읽고, 꺼짐이면 묻는다
//    → 함수 본문이 무엇을 받는지 알 수 없는 호출(변수 인자, 치환·eval·다른 셸 안의 호출, 닫히지 않은 본문)은
//      해석할 수 없는 호출로 읽고, 꺼짐이면 묻는다
//    → 켜짐이면 기록 명령은 묻지 않는다(사용자 지시 2026-12-16). 해석할 수 없는 호출은 사람 몫 명령(기준점 찍기)일 수
//      있으면 켜짐에서도 묻는다
//  - 읽기 전용 하위 명령(quality·changed·compare-scope)을 함수로 감싸 부르면 사람에게 묻지 않는다 — 다른 프로젝트 세션에서
//    `cp quality …`가 [HUMAN RECORD] unresolved-command로 사람 확인에 올라간 사례를 재현한다
import { describe, it, expect, beforeEach } from 'vitest';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { decidePreToolUse } from '../../src/hooks/preToolUse.js';
import {
  findHumanRecordCalls,
  recordCommandsToAsk,
  UNRESOLVED_RECORD_COMMAND,
} from '../../src/hooks/command/recordCommands.js';
import { scaffoldInit } from '../../src/init/scaffold.js';

const HOME_CLI = '$HOME/.claude/plugins/cache/conceptpowers-dev/conceptpowers/1.24.1/dist/cli.js';
const CLI = '/p/cache/conceptpowers/1.24.1/dist/cli.js';
const DEF = `cp() { node ${HOME_CLI} "$@"; }`;
const REPORTED = `${DEF}; cp quality corrupted-certificate-regeneration --root . 2>&1 | head -30`;
const short = (cmd: string) => cmd.replaceAll(HOME_CLI, 'CLI').replaceAll(CLI, 'CLI');

// [기록 호출로 읽는 것(켜짐·꺼짐과 무관한 판독), 꺼짐에서 묻는 것, 켜짐에서 묻는 것]
const readAndAsk = (cmd: string) => [
  [...new Set(findHumanRecordCalls(cmd).map((c) => c.command))],
  recordCommandsToAsk(cmd, false),
  recordCommandsToAsk(cmd, true),
];

describe('함수로 감싼 읽기 전용 호출은 묻지 않는다', () => {
  const silent = [
    REPORTED,
    `${DEF}; cp changed --root .`,
    `${DEF}; cp compare-scope alpha --root .`,
    `${DEF}; cp quality alpha --root . && cp compare-scope alpha --root .`,
    `function cp { node ${HOME_CLI} "$@"; }; cp quality alpha --root .`,
    `function cp() { node "${CLI}" "$@"; }; cp quality alpha`,
    `cp() {\n  node ${HOME_CLI} "$@"\n}\ncp quality alpha --root .`,
    `cp() { cd /x && node ${CLI} "$@"; }; cp quality alpha`,
    `run() { node ${CLI} "$1" alpha --root .; }; run quality`,
    `cp() { node ${CLI} "\${@}"; }; cp drift --root .`,
    `cp() { node ${CLI} "$@"; }`,
  ];
  for (const cmd of silent) {
    it(`묻지 않는다: ${short(cmd)}`, () => {
      expect(readAndAsk(cmd)).toEqual([[], [], []]);
    });
  }
  it('읽기 전용 호출은 감싸든 감싸지 않든 같은 판정이다 — 검사 증빙(attest-consistency)도 이 질문 대상이 아니다', () => {
    for (const sub of ['quality alpha', 'attest-consistency alpha --result pass --compared all']) {
      expect(readAndAsk(`${DEF}; cp ${sub}`)).toEqual(readAndAsk(`node ${HOME_CLI} ${sub}`));
    }
  });
});

describe('함수로 감싼 기록 명령은 그 명령으로 읽고 꺼짐이면 묻는다 [규칙: AI가 스스로 판단해서 승인하지 않는다]', () => {
  const asked: [string, string[]][] = [
    [`${DEF}; cp settle alpha`, ['settle']],
    [`${DEF}; cp approve redc --root .`, ['approve']],
    [`${DEF}; cp attest-no-code alpha --note x`, ['attest-no-code']],
    [`${DEF}; cp attest-test-review alpha --result no-tests --note x`, ['attest-test-review']],
    [`${DEF}; cp quality alpha; cp settle alpha`, ['settle']],
    [`${DEF}; cp quality alpha && cp approve redc`, ['approve']],
    [`function cp { node ${CLI} "$@"; }; cp settle alpha`, ['settle']],
    [`run() { node ${CLI} "$1" alpha; }; run settle`, ['settle']],
    [`${DEF}; if cp settle alpha; then echo ok; fi`, ['settle']],
  ];
  for (const [cmd, names] of asked) {
    it(`묻는다: ${short(cmd)}`, () => {
      expect(readAndAsk(cmd)).toEqual([names, names, []]);
    });
  }

  it('승인 에이전트 서명은 감싸지 않은 호출과 같게 읽는다', () => {
    const def = `cp() { node "${CLI}" "$@"; }`;
    for (const sub of ['settle alpha --by auto-approver', 'settle alpha --by human']) {
      expect(readAndAsk(`${def}; cp ${sub}`)).toEqual(readAndAsk(`node "${CLI}" ${sub}`));
    }
    expect(findHumanRecordCalls(`${def}; cp settle alpha --by auto-approver`)).toEqual([
      { command: 'settle', byAutoApprover: true },
    ]);
  });
});

describe('함수가 무엇을 받는지 알 수 없으면 해석할 수 없는 호출로 읽고 묻는다', () => {
  const unresolved = [
    `${DEF}; cp $CMD alpha`,
    `${DEF}; cp "$@"`,
    `${DEF}; X=$(cp settle alpha)`,
    `${DEF}; eval cp settle alpha`,
    `${DEF}; bash -c 'cp settle alpha'`,
    `${DEF}; xargs -n1 cp settle < list.txt`,
    `cp() { node ${HOME_CLI} "$@"; cp quality alpha`,
  ];
  for (const cmd of unresolved) {
    it(`묻는다: ${short(cmd)}`, () => {
      // 본문이 "$@"라 무엇이든(사람 몫인 기준점 찍기도) 될 수 있다 — 켜짐에서도 묻는다
      const u = [UNRESOLVED_RECORD_COMMAND];
      expect(readAndAsk(cmd)).toEqual([u, u, u]);
    });
  }

  it('본문이 이 플러그인의 CLI를 부르지 않으면 예전처럼 상관없다', () => {
    for (const cmd of [
      'g() { git "$@"; }; g settle alpha',
      'g() { node /other/tool/cli.js "$@"; }; g quality alpha',
      'g() { node /other/tool/cli.js "$@"; }; g settle alpha',
    ]) {
      expect(readAndAsk(cmd), cmd).toEqual([[], [], []]);
    }
  });
});

describe('PreToolUse에서 — 보고된 사례', () => {
  let root: string;
  beforeEach(async () => {
    root = mkdtempSync(join(tmpdir(), 'cp-record-fn-'));
    await scaffoldInit(root, { locale: 'ko' });
  });
  const run = (command: string) => decidePreToolUse(root, { tool: 'Bash', input: { command } });

  it('함수로 감싼 quality 호출은 사람 확인 없이 통과한다', async () => {
    expect(await run(REPORTED)).toBeNull();
  });
  it('함수로 감싼 settle 호출은 여전히 묻는다', async () => {
    const r = await run(`${DEF}; cp settle alpha`);
    expect(r!.hookSpecificOutput.permissionDecision).toBe('ask');
    expect(r!.hookSpecificOutput.permissionDecisionReason).toContain('HUMAN RECORD');
  });
});
