// @concept:human-owns-contract @concept:settled-status
// tests/hooks/recordLoopVariable.test.ts
// 승인 에이전트가 `for s in …; do … settle $s --by auto-approver …; done`처럼 슬러그를 따옴표 없는 변수로 적은 호출을
// 승인 에이전트 서명으로 읽는지 검증한다(승인 에이전트 정착 때마다 질문이 뜬 사례). 자동 승인이 켜져 있으면 지금은 서명이
// 없어도 묻지 않으므로(사용자 지시 2026-12-16) 서명 판독은 호출 찾기(findHumanRecordCalls)로 본다.
// 검증 대상 규칙 ↔ 시나리오:
//  - human-owns-contract 불변 "자동 승인이 켜져 있으면 … 기록은 남기기 전에 사람에게 묻지 않는다"
//    → 변수의 값이 같은 명령에 글자로 다 적혀 있고 모두 한 단어짜리 평범한 값이면 따옴표가 없어도 서명으로 읽는다
//    → 켜짐이면 서명이 없어도 묻지 않는다
//  - settled-status 제한 "AI가 스스로 판단해서 승인하는 것 — 자동 승인이 켜져 있으면 그 승인으로 갈음한다"
//    → 값을 알 수 없거나(선언 없음·명령 치환·읽어 들임) 옵션처럼 읽힐 수 있는 값이면 서명으로 읽지 않고, 꺼짐이면 묻는다
//    → 스위치가 꺼져 있으면 서명이 있어도 묻는다
import { describe, it, expect, beforeEach } from 'vitest';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  findHumanRecordCalls,
  recordCommandsToAsk,
} from '../../src/hooks/command/recordCommands.js';
import { decidePreToolUse } from '../../src/hooks/preToolUse.js';
import { scaffoldInit } from '../../src/init/scaffold.js';

const CLI = 'node dist/cli.js';

// 찾은 기록 호출이 모두 승인 에이전트 서명으로 읽히는가
const signed = (cmd: string): boolean => {
  const calls = findHumanRecordCalls(cmd);
  return calls.length > 0 && calls.every((c) => c.byAutoApprover);
};
// 서명으로 읽지 않은(사람으로 남을) 기록 호출의 명령 이름
const unsignedRead = (cmd: string): string[] => [
  ...new Set(
    findHumanRecordCalls(cmd)
      .filter((c) => !c.byAutoApprover)
      .map((c) => c.command)
  ),
];

describe('따옴표 없는 변수 슬러그 — 값이 글자로 다 적혀 있으면 서명으로 읽는다 [규칙: 승인 에이전트의 통과가 사람의 확인을 대신한다]', () => {
  const silent = [
    `for s in a b c; do ${CLI} settle $s --by auto-approver --root .; done`,
    `for s in a b c; do ${CLI} settle \${s} --by auto-approver --root .; done`,
    // 실제 승인 에이전트가 쓴 모양: 안내 출력과 파이프가 섞여 있다
    `for s in concept-inline-edit feature-spec-bridge; do echo "=== settle $s"; ${CLI} settle $s --by auto-approver --root . 2>&1 | head -c 700; echo; done`,
    `for s in a b; do ${CLI} settle $s --by auto-approver --root . | python3 -c "import json,sys;print(json.load(sys.stdin))"; done`,
    `for s in a b\ndo\n  ${CLI} settle $s --by auto-approver --root .\ndone`,
    `S=alpha; ${CLI} settle $S --by auto-approver --root .`,
    `for s in a b; do ${CLI} attest-no-code $s --note "문구만" --by auto-approver --root .; done`,
    `for s in a b; do ${CLI} attest-test-review $s --result no-impact --note "영향 없음" --by auto-approver --root .; done`,
    `for s in a b; do ${CLI} approve $s --by auto-approver --root .; done`,
    `bash -c 'for s in a b; do ${CLI} settle $s --by auto-approver --root .; done'`,
  ];
  for (const cmd of silent) {
    it(`서명으로 읽는다: ${cmd.replace(/\n/g, '⏎')}`, () => {
      expect(signed(cmd)).toBe(true);
    });
  }
});

describe('값을 알 수 없거나 옵션처럼 읽힐 수 있는 변수는 서명으로 읽지 않고, 꺼짐이면 묻는다 [규칙: AI가 스스로 판단해서 승인하는 것 금지]', () => {
  const asked: [string, string][] = [
    // 선언이 없는 변수
    [`for s in a b; do ${CLI} settle $t --by auto-approver; done`, 'settle'],
    [`${CLI} settle $X --by auto-approver`, 'settle'],
    // 목록을 글자로 알 수 없다
    [`for s in $(cat list.txt); do ${CLI} settle $s --by auto-approver; done`, 'settle'],
    [`for s in $LIST; do ${CLI} settle $s --by auto-approver; done`, 'settle'],
    [`for s in a*; do ${CLI} settle $s --by auto-approver; done`, 'settle'],
    [`for s in {a,b}; do ${CLI} settle $s --by auto-approver; done`, 'settle'],
    // 값이 여러 단어이거나 옵션처럼 읽힌다
    [`for s in a "b c"; do ${CLI} settle $s --by auto-approver; done`, 'settle'],
    [`for s in a --; do ${CLI} settle $s --by auto-approver; done`, 'settle'],
    [`for s in a -h; do ${CLI} settle $s --by auto-approver; done`, 'settle'],
    // 같은 이름을 다른 방법으로 바꾼다
    [`for s in a b; do read s; ${CLI} settle $s --by auto-approver; done`, 'settle'],
    [`for s in a b; do s="$X"; ${CLI} settle $s --by auto-approver; done`, 'settle'],
    [`S=a; ${CLI} settle $S --by auto-approver; S=--`, 'settle'],
    [`for s in a b; do printf -v s '%s' --; ${CLI} settle $s --by auto-approver; done`, 'settle'],
    // 변수가 슬러그 자리 밖에서 옵션·값을 이룬다
    [`for s in a b; do ${CLI} settle x $s --by auto-approver; done`, 'settle'],
    [`for s in a b; do ${CLI} settle x --by $s; done`, 'settle'],
    [`for s in a b; do ${CLI} settle x$s --by auto-approver; done`, 'settle'],
    [`for s in a b; do ${CLI} settle \${s:-x} --by auto-approver; done`, 'settle'],
    [`for s in a b; do ${CLI} settle $s --by auto-approver $X; done`, 'settle'],
  ];
  for (const [cmd, name] of asked) {
    it(`서명 아님·꺼짐 묻는다: ${cmd}`, () => {
      expect([unsignedRead(cmd), recordCommandsToAsk(cmd, false)]).toEqual([[name], [name]]);
    });
  }

  it('--by가 없거나 사람이면 서명으로 읽지 않지만, 켜짐이면 묻지 않는다', () => {
    for (const cmd of [
      `for s in a b; do ${CLI} settle $s --root .; done`,
      `for s in a b; do ${CLI} settle $s --by human --root .; done`,
    ]) {
      expect(unsignedRead(cmd)).toEqual(['settle']);
      expect(recordCommandsToAsk(cmd, true)).toEqual([]);
    }
  });
  it('스위치가 꺼져 있으면 --by auto-approver여도 묻는다', () => {
    expect(
      recordCommandsToAsk(`for s in a b; do ${CLI} settle $s --by auto-approver; done`, false)
    ).toEqual(['settle']);
  });
});

describe('엔진 CLI가 받는 모양대로만 서명으로 읽는다 — 슬러그 하나, 아는 옵션 한 번씩 [규칙: 승인 에이전트의 통과가 사람의 확인을 대신한다]', () => {
  const PLUGIN = 'node "${CLAUDE_PLUGIN_ROOT}/dist/cli.js"';
  const silent = [
    // 따옴표로 감싼 변수는 한 단어 한 자리다 — 값을 알 수 없어도(명령 치환·읽어 들임) 갈라지지 않는다
    `for s in $(echo a b); do ${PLUGIN} settle "$s" --by auto-approver --root .; done`,
    `while read s; do ${PLUGIN} settle "$s" --by auto-approver --root .; done < list.txt`,
    `${PLUGIN} settle a --by auto-approver --root "$PWD"`,
    // 이어 붙인 명령·파이프·리다이렉트는 각 호출을 따로 본다
    `cd /x && ${PLUGIN} settle a --by auto-approver && ${PLUGIN} settle b --by auto-approver`,
    `${PLUGIN} settle a --by auto-approver --root . 2>&1 | tail -5`,
    `${PLUGIN} settle a --by=auto-approver --root . > /tmp/out.json`,
    `${PLUGIN} attest-no-code a --note "문구만" --by auto-approver --root .`,
  ];
  for (const cmd of silent) {
    it(`서명으로 읽는다: ${cmd}`, () => {
      expect(signed(cmd)).toBe(true);
    });
  }

  // CLI는 `<slug>` 하나만 받고(남는 단어는 조용히 무시된다) 모르는 옵션은 거부한다 — 이런 모양은 의도대로 기록되지
  // 않으므로 서명으로 읽지 않는다(꺼짐이면 묻는다). `--by`를 두 번 적으면 CLI가 거부하고, 슬러그를 표준입력으로 넘기면 글자로 읽을 수 없다.
  const asked = [
    `${PLUGIN} settle a b c --by auto-approver --root .`,
    `${PLUGIN} settle a --by auto-approver --json`,
    `${PLUGIN} settle a --by auto-approver --by auto-approver`,
    `${PLUGIN} settle a --by auto-approver --by human`,
    `${PLUGIN} settle a -- --by auto-approver`,
    `${PLUGIN} settle a --by auto-approver --root $PWD`,
    `printf 'a\\nb\\n' | xargs -I{} ${PLUGIN} settle {} --by auto-approver`,
  ];
  for (const cmd of asked) {
    it(`서명 아님·꺼짐 묻는다: ${cmd.replace(/\n/g, '⏎')}`, () => {
      expect([unsignedRead(cmd), recordCommandsToAsk(cmd, false)]).toEqual([
        ['settle'],
        ['settle'],
      ]);
    });
  }
  it('스위치가 꺼져 있으면 CLI가 받는 모양이어도 묻는다', () => {
    expect(
      recordCommandsToAsk(`${PLUGIN} settle a --by auto-approver --root "$PWD"`, false)
    ).toEqual(['settle']);
  });
});

describe('훅 판정 — 커밋된 켜짐 설정에서 승인 에이전트의 반복 정착은 묻지 않는다', () => {
  const INIT = 'docs/conceptpowers/init.json';
  const LOOP = `for s in a b c; do ${CLI} settle $s --by auto-approver --root .; done`;
  let root: string;
  const git = (...args: string[]) =>
    execFileSync('git', ['-c', 'user.email=t@t', '-c', 'user.name=T', ...args], {
      cwd: root,
      stdio: 'pipe',
    });
  const commitConfig = (autoApprove: boolean) => {
    const p = join(root, INIT);
    const cfg = JSON.parse(readFileSync(p, 'utf8'));
    writeFileSync(p, JSON.stringify({ ...cfg, enforcement: 'standard', autoApprove }, null, 2));
    git('add', '-A');
    git('commit', '-qm', `config ${String(autoApprove)}`);
  };
  const bash = (command: string) => decidePreToolUse(root, { tool: 'Bash', input: { command } });

  beforeEach(async () => {
    root = mkdtempSync(join(tmpdir(), 'cp-loopvar-'));
    mkdirSync(join(root, 'src'), { recursive: true });
    await scaffoldInit(root, { locale: 'ko' });
    git('init', '-q');
  });

  it('켜짐이면 묻지 않는다', async () => {
    commitConfig(true);
    expect(await bash(LOOP)).toBeNull();
  });
  it('꺼짐이면 묻는다', async () => {
    commitConfig(false);
    expect((await bash(LOOP))?.hookSpecificOutput.permissionDecision).toBe('ask');
  });
  it('켜짐이면 --by 없이 사람 이름으로 남겨도 묻지 않는다', async () => {
    commitConfig(true);
    expect(await bash(`for s in a b c; do ${CLI} settle $s --root .; done`)).toBeNull();
  });
});
