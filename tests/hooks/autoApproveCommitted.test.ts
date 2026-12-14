// @concept:human-owns-contract @concept:governance-mode
// tests/hooks/autoApproveCommitted.test.ts
// 훅이 자동 승인 스위치를 마지막 커밋(HEAD)과 작업 트리 둘 다에서 켜져 있을 때만 켜짐으로 보는지 검증한다.
// 검증 대상 규칙 ↔ 시나리오:
//  - human-owns-contract 제한 "도구나 에이전트가 자동 승인 스위치를 켜거나 끄는 것"
//    + 불변 "자동 승인 스위치는 사람만 켜고 끈다 — … 꺼진 것으로 본다"
//    → 작업 트리에서만 켠 스위치(커밋되지 않은 켜짐)로는 settle·approve·attest의 --by auto-approver 질문을 생략하지 않는다
//    → 작업 트리에서만 켠 스위치로는 개념 문서 편집 질문을 생략하지 않는다
//    → 커밋은 켜짐인데 작업 트리에서 끈 경우도 꺼짐으로 묻는다
//    → 사람이 켜고 커밋했으면 지금처럼 묻지 않는다(정상 흐름)
//  - human-owns-contract 불변 "자동 승인이 꺼져 있으면 개념 문서의 내용 변경은 반드시 사람의 확인을 거친다"
//    + governance-mode 불변 "자동 승인이 켜져 있어도 문지기가 검사하는 항목은 줄지 않는다"
//    → 커밋 게이트도 같은 기준: 작업 트리에서만 켠 채 들어오는 auto-approver 정착·판단 기록은 묻는다
//  - 작업 시작 안내는 실제로 적용되는 상태를 알린다 → 커밋되지 않은 켜짐은 OFF로 알리고 커밋해야 적용된다고 밝힌다
import { describe, it, expect, beforeEach } from 'vitest';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { decidePreToolUse, decidePreToolUseSafe } from '../../src/hooks/preToolUse.js';
import { buildSessionStartOutput } from '../../src/hooks/sessionStart.js';
import { scaffoldInit } from '../../src/init/scaffold.js';

const INIT = 'docs/conceptpowers/init.json';
const NOCODE = 'docs/conceptpowers/concepts/.alignment/no-code.json';
const SETTLED = 'docs/conceptpowers/concepts/.alignment/settled.json';
const DOC = 'docs/conceptpowers/concepts/data/billing/pay-rule.json';

let root: string;
const git = (...args: string[]) =>
  execFileSync('git', ['-c', 'user.email=t@t', '-c', 'user.name=T', ...args], {
    cwd: root,
    stdio: 'pipe',
  });
const setSwitch = (on: boolean) => {
  const p = join(root, INIT);
  const cfg = JSON.parse(readFileSync(p, 'utf8'));
  writeFileSync(p, JSON.stringify({ ...cfg, enforcement: 'standard', autoApprove: on }, null, 2));
};
const commitConfig = (on: boolean) => {
  setSwitch(on);
  git('add', '-A');
  git('commit', '-qm', `config ${String(on)}`);
};
const bash = (command: string, changedFiles?: string[]) =>
  decidePreToolUse(root, {
    tool: 'Bash',
    input: { command },
    ...(changedFiles ? { changedFiles } : {}),
  });
const edit = (file: string) =>
  decidePreToolUse(root, { tool: 'Edit', input: { file_path: join(root, file) } });
const decision = (r: Awaited<ReturnType<typeof bash>>) => r?.hookSpecificOutput.permissionDecision;
const text = (r: Awaited<ReturnType<typeof bash>>) =>
  `${r?.hookSpecificOutput.permissionDecisionReason ?? ''} ${r?.hookSpecificOutput.additionalContext ?? ''}`;

const RECORD_COMMANDS = [
  'node dist/cli.js settle pay-rule --by auto-approver',
  'node dist/cli.js approve pay-rule --by auto-approver',
  'node dist/cli.js attest-no-code pay-rule --note "문구만" --by auto-approver',
  'node dist/cli.js attest-test-review pay-rule --result no-tests --note "없음" --by auto-approver',
];

beforeEach(async () => {
  root = mkdtempSync(join(tmpdir(), 'cp-auto-committed-'));
  mkdirSync(join(root, 'src'), { recursive: true });
  await scaffoldInit(root, { locale: 'ko' });
  git('init', '-q');
});

describe('커밋은 꺼짐, 작업 트리에서만 켜짐 → 꺼짐으로 본다', () => {
  beforeEach(() => {
    commitConfig(false);
    setSwitch(true);
  });

  for (const command of RECORD_COMMANDS) {
    it(`${command.split(' ')[2]} --by auto-approver를 묻는다`, async () => {
      expect(decision(await bash(command))).toBe('ask');
      expect(decision(await decidePreToolUseSafe(root, { tool: 'Bash', input: { command } }))).toBe(
        'ask'
      );
    });
  }

  it('개념 문서 편집을 묻는다', async () => {
    expect(decision(await edit(DOC))).toBe('ask');
  });

  it('커밋에 들어오는 auto-approver 정착 기록을 묻는다', async () => {
    writeFileSync(
      join(root, SETTLED),
      JSON.stringify({ 'pay-rule': { hash: '3:a', by: 'auto-approver', from: 'pending', at: 'a' } })
    );
    const r = await bash('git commit -m x', [SETTLED]);
    expect(decision(r)).toBe('ask');
    expect(text(r)).toContain('HUMAN RECORD');
    expect(text(r)).toContain('pay-rule(settled)');
  });

  it('커밋에 들어오는 auto-approver 판단 기록을 묻는다', async () => {
    writeFileSync(
      join(root, NOCODE),
      JSON.stringify({ x: { hash: '3:a', note: 'n', at: 'a', by: 'auto-approver' } })
    );
    const r = await bash('git commit -m x', [NOCODE]);
    expect(decision(r)).toBe('ask');
    expect(text(r)).toContain('x(no-code)');
  });

  it('커밋 파일을 확정할 수 없는 명령에서도 auto-approver 정착 기록을 묻는다', async () => {
    writeFileSync(
      join(root, SETTLED),
      JSON.stringify({ 'pay-rule': { hash: '3:a', by: 'auto-approver', from: 'pending', at: 'a' } })
    );
    git('add', SETTLED);
    const r = await bash(`git add -A && git commit -m x`);
    expect(decision(r)).toBe('ask');
    expect(text(r)).toContain('pay-rule(settled)');
  });

  it('작업 시작 안내는 OFF로 알리고 커밋해야 적용된다고 밝힌다', async () => {
    const ctx = (await buildSessionStartOutput(root, '/plugin'))!.hookSpecificOutput
      .additionalContext;
    expect(ctx).toContain('- Auto-approval: OFF');
    expect(ctx).not.toContain('Auto-approval: ON');
    expect(ctx).toMatch(/not committed/);
  });
});

describe('커밋은 켜짐, 작업 트리에서 끔 → 꺼짐으로 본다', () => {
  beforeEach(() => {
    commitConfig(true);
    setSwitch(false);
  });
  it('settle --by auto-approver를 묻는다', async () => {
    expect(decision(await bash(RECORD_COMMANDS[0]))).toBe('ask');
  });
  it('개념 문서 편집을 묻는다', async () => {
    expect(decision(await edit(DOC))).toBe('ask');
  });
});

describe('사람이 켜고 커밋했으면 지금처럼 묻지 않는다', () => {
  beforeEach(() => commitConfig(true));

  for (const command of RECORD_COMMANDS) {
    it(`${command.split(' ')[2]} --by auto-approver는 묻지 않는다`, async () => {
      expect(await bash(command)).toBeNull();
    });
  }
  it('개념 문서 편집은 묻지 않는다', async () => {
    expect(decision(await edit(DOC))).toBeUndefined();
  });
  it('auto-approver 정착 기록의 커밋은 묻지 않는다', async () => {
    writeFileSync(
      join(root, SETTLED),
      JSON.stringify({ 'pay-rule': { hash: '3:a', by: 'auto-approver', from: 'pending', at: 'a' } })
    );
    const r = await bash('git commit -m x', [SETTLED]);
    expect(text(r)).not.toContain('pay-rule(settled)');
  });
  it('작업 시작 안내는 ON을 알린다', async () => {
    const ctx = (await buildSessionStartOutput(root, '/plugin'))!.hookSpecificOutput
      .additionalContext;
    expect(ctx).toContain('- Auto-approval: ON');
  });
});
