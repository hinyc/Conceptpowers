// @concept:human-owns-contract @concept:settled-status @concept:drift-reconcile
// tests/hooks/recordHelpCall.test.ts
// 기록 명령의 도움말만 보는 호출(`settle --help`·`help settle`)을 실행 전 질문이 어떻게 읽는지 검증한다.
// 검증 대상 규칙 ↔ 시나리오:
//  - settled-status 제한 "AI가 스스로 판단해서 승인하는 것" + drift-reconcile 불변 "코드 변경이 필요 없다는 기록은 사람의
//    확인을 거쳐 남긴다" — 묻는 대상은 기록을 남기는 호출이다
//    → 도움말만 보이고 끝나는 호출은 기록을 남기지 않으므로 자동 승인이 켜졌든 꺼졌든 묻지 않는다
//      (승인 에이전트가 `attest-test-review --help; attest-no-code --help; settle --help`로 질문에 걸린 사례를 재현한다)
//    → 도움말 옵션이 다른 옵션의 값이거나 `--` 뒤에 있거나, 모르는 옵션·갈라질 수 있는 단어가 있으면 기록 호출로 보고 묻는다
//  - human-owns-contract 불변 "자동 승인이 켜져 있으면 … 기록은 남기기 전에 사람에게 묻지 않는다"
//    → 켜져 있으면 서명(`--by auto-approver`)이 있든 없든 기록 호출을 묻지 않는다(사용자 지시 2026-12-16 — 작업 끝 목록으로 본다)
//    → 꺼져 있으면 기록을 남길 수 있는 호출은 묻는다
//  - human-owns-contract 불변 "자동 승인이 켜져 있어도 다음은 사람이 한다 — … 참고자료 기준점 이동 …"
//    → 켜져 있어도 기준점 찍기는 묻는다(도움말만 볼 때는 묻지 않는다)
import { describe, it, expect, beforeEach } from 'vitest';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { decidePreToolUse } from '../../src/hooks/preToolUse.js';
import {
  findHumanRecordCalls,
  recordCommandsToAsk,
} from '../../src/hooks/command/recordCommands.js';
import { scaffoldInit } from '../../src/init/scaffold.js';

const CLI = 'node dist/cli.js';
const REPORTED = `${CLI} attest-test-review --help; ${CLI} attest-no-code --help; ${CLI} settle --help`;
const askBoth = (cmd: string) => [recordCommandsToAsk(cmd, true), recordCommandsToAsk(cmd, false)];
// 기록 호출로 읽는가(켜짐·꺼짐과 무관한 판독)와, 꺼짐에서 묻는가
const readAndAskOff = (cmd: string) => [
  findHumanRecordCalls(cmd).map((c) => c.command),
  recordCommandsToAsk(cmd, false),
];

describe('도움말만 보는 호출은 켜짐·꺼짐 모두 묻지 않는다', () => {
  const silent = [
    REPORTED,
    `${CLI} approve --help`,
    `${CLI} settle -h`,
    `${CLI} settle alpha --by auto-approver --help`,
    `${CLI} attest-no-code alpha --note "문구만" --help`,
    `${CLI} attest-no-code alpha --note=x -h`,
    `${CLI} attest-test-review alpha --result no-tests --tests a.ts --help`,
    `${CLI} reference-snapshot --reviewed --help`,
    `${CLI} help settle`,
    `${CLI} help attest-no-code`,
    `npx conceptpowers settle --help`,
    `for s in a b; do ${CLI} settle $s --help; done`,
  ];
  for (const cmd of silent) {
    it(cmd, () => {
      expect(askBoth(cmd)).toEqual([[], []]);
      expect(findHumanRecordCalls(cmd)).toEqual([]);
    });
  }
});

describe('기록을 남길 수 있는 호출은 도움말 글자가 있어도 기록 호출로 읽고, 꺼짐이면 묻는다', () => {
  const asked: [string, string][] = [
    // --note의 값으로 읽혀 기록이 남는다
    [`${CLI} attest-no-code alpha --note --help`, 'attest-no-code'],
    // `--` 뒤는 옵션이 아니다
    [`${CLI} settle alpha -- --help`, 'settle'],
    // 모르는 옵션 — 확실하지 않다
    [`${CLI} settle alpha --bogus --help`, 'settle'],
    // 갈라질 수 있는 단어 — 무엇이 될지 모른다
    [`${CLI} settle $ARGS --help`, 'settle'],
    // 도움말 꼴이 아닌 글자
    [`${CLI} settle alpha --help=x`, 'settle'],
    [`${CLI} settle alpha -hx`, 'settle'],
    // 다른 명령 단위의 도움말은 이 호출과 무관하다
    [`${CLI} settle alpha; ${CLI} settle --help`, 'settle'],
  ];
  for (const [cmd, name] of asked) {
    it(cmd, () => {
      expect(readAndAskOff(cmd)).toEqual([[name], [name]]);
    });
  }
});

describe('훅 판정 — 자동 승인 켜짐·꺼짐', () => {
  let root: string;
  const git = (...args: string[]) =>
    execFileSync('git', ['-c', 'user.email=t@t', '-c', 'user.name=T', ...args], {
      cwd: root,
      stdio: 'pipe',
    });
  const commitConfig = (autoApprove: boolean) => {
    const p = join(root, 'docs/conceptpowers/init.json');
    const cfg = JSON.parse(readFileSync(p, 'utf8'));
    writeFileSync(p, JSON.stringify({ ...cfg, enforcement: 'standard', autoApprove }, null, 2));
    git('add', '-A');
    git('commit', '-qm', 'config');
  };
  const bash = (command: string) => decidePreToolUse(root, { tool: 'Bash', input: { command } });

  beforeEach(async () => {
    root = mkdtempSync(join(tmpdir(), 'cp-help-'));
    await scaffoldInit(root, { locale: 'ko' });
    git('init', '-q');
  });

  for (const on of [true, false]) {
    it(`자동 승인 ${on ? '켜짐' : '꺼짐'}: 보고된 도움말 명령은 판정 없이 지나간다`, async () => {
      commitConfig(on);
      expect(await bash(REPORTED)).toBeNull();
      expect(await bash(`${CLI} help settle`)).toBeNull();
    });
  }

  it('켜짐: 기록 호출은 서명이 있든 없든 묻지 않는다', async () => {
    commitConfig(true);
    expect(await bash(`${CLI} settle alpha --by auto-approver`)).toBeNull();
    expect(await bash(`${CLI} attest-no-code alpha --note n --by auto-approver`)).toBeNull();
    expect(await bash(`${CLI} settle alpha`)).toBeNull();
  });

  it('켜짐: 기준점 찍기는 묻고, 그 도움말은 묻지 않는다', async () => {
    commitConfig(true);
    const r = await bash(`${CLI} reference-snapshot --reviewed`);
    expect(r?.hookSpecificOutput.permissionDecision).toBe('ask');
    expect(await bash(`${CLI} reference-snapshot --help`)).toBeNull();
  });

  it('꺼짐: 기록 호출은 서명이 있어도 묻는다', async () => {
    commitConfig(false);
    const r = await bash(`${CLI} settle alpha --by auto-approver`);
    expect(r?.hookSpecificOutput.permissionDecision).toBe('ask');
  });
});
