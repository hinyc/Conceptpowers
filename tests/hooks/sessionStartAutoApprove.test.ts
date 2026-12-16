// @concept:human-owns-contract @concept:settled-status
// tests/hooks/sessionStartAutoApprove.test.ts
// 작업 시작 안내가 자동 승인 스위치의 상태와 좁힌 비교 범위를 알리는지 검증한다.
// 검증 대상 규칙 ↔ 시나리오:
//  - human-owns-contract 불변[0] "자동 승인 스위치는 사람만 켜고 끈다 — 기본은 꺼짐이고, 설정이 없거나
//    깨졌거나, … 꺼진 것으로 본다"
//    → 키가 없거나 깨진 값이면 OFF 한 줄, true면 ON 한 줄(사람에게 남는 일과 작업 끝 바뀐 개념 목록 안내 포함)
//  - settled-status 불변 "검사 증빙은 비교 대상 개념 전부와 견준 기록이어야 한다" → 비교 대상 명령(compare-scope)을 안내한다
import { describe, it, expect, beforeEach } from 'vitest';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildSessionStartOutput } from '../../src/hooks/sessionStart.js';
import { scaffoldInit } from '../../src/init/scaffold.js';
import { commitAutoApprove } from '../helpers/autoApproveSwitch.js';

let root: string;
const setAutoApprove = (value: unknown) => {
  const file = join(root, 'docs/conceptpowers/init.json');
  const cfg = JSON.parse(readFileSync(file, 'utf8'));
  writeFileSync(file, JSON.stringify({ ...cfg, autoApprove: value }, null, 2) + '\n');
};
const context = async () =>
  (await buildSessionStartOutput(root, '/plugin'))!.hookSpecificOutput.additionalContext;

beforeEach(async () => {
  root = mkdtempSync(join(tmpdir(), 'cp-ss-auto-'));
  await scaffoldInit(root, { locale: 'ko' });
});

describe('작업 시작 안내의 자동 승인 줄', () => {
  it('키가 없으면 OFF를 알린다 [규칙: 기본은 꺼짐]', async () => {
    const ctx = await context();
    expect(ctx).toContain('- Auto-approval: OFF');
    expect(ctx).not.toContain('Auto-approval: ON');
  });
  it('깨진 값이면 OFF를 알린다 [규칙: 깨졌으면 꺼진 것으로 본다]', async () => {
    setAutoApprove('yes');
    expect(await context()).toContain('- Auto-approval: OFF');
  });
  it('true면 ON과 사람에게 남는 일, 작업 끝 바뀐 개념 목록을 알린다', async () => {
    // 켜짐은 사람이 켜고 커밋한 값뿐이다
    commitAutoApprove(root, true);
    const ctx = await context();
    expect(ctx).toContain('- Auto-approval: ON');
    expect(ctx).toContain('--by auto-approver');
    expect(ctx).toContain('reference-snapshot');
    // 작업 중에 커밋해도 목록이 비지 않게 시작 시점의 커밋과 견준다
    expect(ctx).toContain('git rev-parse HEAD');
    expect(ctx).toMatch(/changed --since <[^>]+> --root \./);
    expect(ctx).not.toContain('changed --root .');
  });
  it('정합성 검사의 비교 대상 명령을 안내한다', async () => {
    expect(await context()).toContain('compare-scope <slug>');
  });
});
