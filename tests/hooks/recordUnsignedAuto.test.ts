// @concept:human-owns-contract @concept:settled-status @concept:drift-reconcile
// tests/hooks/recordUnsignedAuto.test.ts
// 자동 승인이 켜져 있으면 판단 기록 명령을 서명(`--by auto-approver`) 없이 불러도 실행 전에 묻지 않는지 검증한다
// (사용자 지시 2026-12-16: "서명 없이 기록 명령해도 자동으로 해 — 최종 목록을 사람이 본다, 책임은 사람이 진다").
// 검증 대상 규칙 ↔ 시나리오:
//  - human-owns-contract 불변 "자동 승인이 켜져 있으면 … 기록은 남기기 전에 사람에게 묻지 않는다 — 남긴 기록은 작업이
//    끝날 때 사람에게 보여 준다"
//    → 켜짐: 서명 없는(사람 이름으로 남는) settle·approve·attest-no-code·attest-test-review 호출도 묻지 않는다
//    → 켜짐: 무엇을 실행하는지 해석할 수 없는 호출(unresolved-command)도 사람 몫 명령일 수 없으면 묻지 않는다
//      — 남은 기록은 작업 끝 목록에 실린다
//  - human-owns-contract 불변 "자동 승인이 켜져 있어도 다음은 사람이 한다 — … 참고자료 기준점 이동 …"
//    → 켜짐이어도 기준점 찍기(reference-snapshot)는 묻고, 그것일 수 있는 해석 불가 호출도 묻는다
//  - settled-status 제한 "AI가 스스로 판단해서 승인하는 것 — 자동 승인이 켜져 있으면 그 승인으로 갈음한다"
//    → 꺼짐: 서명이 있든 없든, 해석할 수 없든 지금처럼 묻는다
import { describe, it, expect, beforeEach } from 'vitest';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { decidePreToolUse } from '../../src/hooks/preToolUse.js';
import {
  recordCommandsToAsk,
  UNRESOLVED_RECORD_COMMAND,
} from '../../src/hooks/command/recordCommands.js';
import { scaffoldInit } from '../../src/init/scaffold.js';

const CLI = 'node dist/cli.js';
// 명령 이름이 변수인 호출은 이 플러그인의 CLI임이 분명할 때만 기록 명령으로 본다 — 설치판 경로를 쓴다.
const PLUGIN = '/p/cache/conceptpowers/1.24.1/dist/cli.js';
const DEF = `cp() { node ${PLUGIN} "$@"; }`;

const UNSIGNED: [string, string][] = [
  [`${CLI} settle x --root .`, 'settle'],
  [`${CLI} approve redc --root .`, 'approve'],
  [`${CLI} attest-no-code x --note "문구만" --root .`, 'attest-no-code'],
  [`${CLI} attest-test-review x --result no-impact --note "영향 없음"`, 'attest-test-review'],
  [`${CLI} settle x --by human`, 'settle'],
  [`for s in a b; do ${CLI} settle $s; done`, 'settle'],
  [`${CLI} settle a b --by auto-approver`, 'settle'],
];

// 해석할 수 없지만 사람 몫 명령(기준점 찍기)일 수는 없는 호출 — 값이 글자로 다 적힌 변수, 본문이 정해진 기록 명령만 부르는 함수
const UNRESOLVED = [
  `CMD=settle; node ${PLUGIN} $CMD alpha`,
  `for c in settle approve; do node ${PLUGIN} $c alpha; done`,
  `run() { node ${PLUGIN} settle "$1"; }; X=$(run alpha)`,
];

// 해석할 수 없고 사람 몫 명령일 수도 있는 호출 — 값을 모르는 변수, 무엇이든 넘기는 함수, 값에 기준점 찍기가 든 변수
const MAY_BE_HUMAN_ONLY = [
  `node "${PLUGIN}" "$CMD" alpha --by auto-approver`,
  `${DEF}; eval cp settle alpha`,
  `CMD=reference-snapshot; node ${PLUGIN} $CMD --reviewed`,
  `for c in settle reference-snapshot; do node ${PLUGIN} $c; done`,
  `run() { node ${PLUGIN} reference-snapshot "$1"; }; X=$(run --reviewed)`,
];

describe('자동 승인 켜짐 — 서명 없는 기록 호출도 묻지 않는다', () => {
  for (const [cmd, name] of UNSIGNED) {
    it(`켜짐 묻지 않음 · 꺼짐 묻음: ${cmd}`, () => {
      expect(recordCommandsToAsk(cmd, true)).toEqual([]);
      expect(recordCommandsToAsk(cmd, false)).toEqual([name]);
    });
  }
});

describe('자동 승인 켜짐 — 사람 몫 명령일 수 없는 해석 불가 호출은 묻지 않는다', () => {
  for (const cmd of UNRESOLVED) {
    it(`켜짐 묻지 않음 · 꺼짐 묻음: ${cmd}`, () => {
      expect(recordCommandsToAsk(cmd, true)).toEqual([]);
      expect(recordCommandsToAsk(cmd, false)).toEqual([UNRESOLVED_RECORD_COMMAND]);
    });
  }
});

describe('자동 승인 켜짐 — 사람 몫 명령일 수 있는 해석 불가 호출은 묻는다 [규칙: 참고자료 기준점 이동은 사람이 한다]', () => {
  for (const cmd of MAY_BE_HUMAN_ONLY) {
    it(`켜짐·꺼짐 모두 묻음: ${cmd}`, () => {
      expect(recordCommandsToAsk(cmd, true)).toEqual([UNRESOLVED_RECORD_COMMAND]);
      expect(recordCommandsToAsk(cmd, false)).toEqual([UNRESOLVED_RECORD_COMMAND]);
    });
  }
});

describe('자동 승인 켜짐이어도 사람 몫은 묻는다 [규칙: 참고자료 기준점 이동은 사람이 한다]', () => {
  it('기준점 찍기는 서명 없는 기록 호출과 섞여 있어도 묻는다', () => {
    expect(recordCommandsToAsk(`${CLI} reference-snapshot --reviewed`, true)).toEqual([
      'reference-snapshot',
    ]);
    expect(
      recordCommandsToAsk(`${CLI} settle x && ${CLI} reference-snapshot --reviewed`, true)
    ).toEqual(['reference-snapshot']);
  });
});

describe('훅 판정 — 서명 없는 기록 호출', () => {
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
    root = mkdtempSync(join(tmpdir(), 'cp-unsigned-'));
    await scaffoldInit(root, { locale: 'ko' });
    git('init', '-q');
  });

  it('켜짐: 서명 없는 settle·해석할 수 없는 호출은 판정 없이 지나간다', async () => {
    commitConfig(true);
    expect(await bash(`${CLI} settle x --root .`)).toBeNull();
    expect(await bash(`${CLI} attest-no-code x --note n`)).toBeNull();
    for (const cmd of UNRESOLVED) expect(await bash(cmd)).toBeNull();
  });

  it('켜짐: 사람 몫 명령일 수 있는 해석 불가 호출은 묻는다', async () => {
    commitConfig(true);
    for (const cmd of MAY_BE_HUMAN_ONLY) {
      const r = await bash(cmd);
      expect(r?.hookSpecificOutput.permissionDecision, cmd).toBe('ask');
    }
  });

  it('꺼짐: 서명 없는 settle·해석할 수 없는 호출은 묻는다', async () => {
    commitConfig(false);
    for (const cmd of [`${CLI} settle x --root .`, ...UNRESOLVED]) {
      const r = await bash(cmd);
      expect(r?.hookSpecificOutput.permissionDecision).toBe('ask');
    }
  });

  it('켜짐이 커밋되지 않았으면(작업 트리에서만 켬) 꺼짐처럼 묻는다', async () => {
    commitConfig(false);
    const p = join(root, 'docs/conceptpowers/init.json');
    writeFileSync(p, JSON.stringify({ ...JSON.parse(readFileSync(p, 'utf8')), autoApprove: true }));
    const r = await bash(`${CLI} settle x --root .`);
    expect(r?.hookSpecificOutput.permissionDecision).toBe('ask');
  });
});
