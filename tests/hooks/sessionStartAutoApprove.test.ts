// @concept:human-owns-contract @concept:settled-status
// tests/hooks/sessionStartAutoApprove.test.ts
// 작업 시작 안내가 자동 승인 스위치의 상태와 좁힌 비교 범위를 알리는지 검증한다.
// 검증 대상 규칙 ↔ 시나리오:
//  - human-owns-contract 불변[0] "자동 승인 스위치는 사람만 켜고 끈다" — 기본은 켜짐(키가 없으면 켜짐), 끄려면 false
//    → 키가 없고 커밋돼 있으면 ON(기본값이라고 밝힌다), true면 ON 한 줄(사람에게 남는 일과 작업 끝 바뀐 개념 목록 안내 포함)
//    → false·깨진 값이면 OFF 한 줄(기본이 꺼짐이라고 말하지 않는다)
//    → 키가 없어도 커밋되지 않았으면 OFF이고 커밋해야 적용된다고 밝힌다
//  - human-owns-contract 불변 "자동 승인은 이번 작업에서 쓰거나 고친 개념에만 적용한다"
//    → ON이면 red 승인과 pending 정착 모두 별도 승인 경로를 알리고 손대지 않은 개념은 사람에게 맡긴다
//  - settled-status 불변 "검사 증빙은 비교 대상 개념 전부와 견준 기록이어야 한다" → 비교 대상 명령(compare-scope)을 안내한다
import { describe, it, expect, beforeEach } from 'vitest';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildSessionStartOutput } from '../../src/hooks/sessionStart.js';
import { scaffoldInit } from '../../src/init/scaffold.js';
import { writeConcept } from '../../src/store/conceptStore.js';
import { commitAutoApprove, writeAutoApprove } from '../helpers/autoApproveSwitch.js';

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
  it('키가 없고 커밋돼 있으면 기본값으로 ON을 알린다 [규칙: 기본은 켜짐]', async () => {
    commitAutoApprove(root, undefined);
    const ctx = await context();
    expect(ctx).toContain('- Auto-approval: ON');
    expect(ctx).toContain('on by default');
    expect(ctx).not.toContain('Auto-approval: OFF');
  });
  it('키가 없어도 커밋되지 않았으면 OFF와 커밋해야 적용된다고 알린다 [fail closed]', async () => {
    writeAutoApprove(root, undefined);
    const ctx = await context();
    expect(ctx).toContain('- Auto-approval: OFF');
    expect(ctx).toContain('init.json turns auto-approval on');
    expect(ctx).toMatch(/not committed/);
  });
  it('false면 OFF를 알리고 기본이 꺼짐이라고 말하지 않는다 [규칙: 끄려면 false]', async () => {
    commitAutoApprove(root, false);
    const ctx = await context();
    expect(ctx).toContain('- Auto-approval: OFF');
    expect(ctx).not.toContain('OFF (default');
    expect(ctx).not.toContain('init.json turns auto-approval on');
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
  it('ON이면 red 승인과 pending 정착을 별도 승인 에이전트에 맡길 수 있다고 일관되게 안내한다', async () => {
    commitAutoApprove(root, true);
    const draft = {
      category: ['behavior'],
      title: 'Rule',
      description: { definition: 'A rule' },
      purpose: { reason: 'Record the behavior' },
      actions: {},
      principle: {},
    };
    await writeConcept(root, { ...draft, slug: 'inferred-rule', status: 'red' });
    await writeConcept(root, { ...draft, slug: 'revised-rule', status: 'pending' });

    const ctx = await context();
    expect(ctx).toContain('Unapproved (status=red, 1): inferred-rule.');
    expect(ctx).toContain('Lingering pending (status=pending, 1): revised-rule.');
    expect(ctx).toContain('approve red concepts (approve <slug> --by auto-approver)');
    expect(ctx).toContain('settle pending concepts (settle <slug> --by auto-approver)');
    expect(ctx).toContain('written or changed in this work');
    expect(ctx).toContain("Untouched red and pending concepts still need the user's confirmation.");
    expect(ctx).toContain('An agent never confirms its own concept changes.');
    expect(ctx).not.toContain('Never auto-approve a red');
    expect(ctx).not.toContain("AND the user's confirmation");
  });
  it('정합성 검사의 비교 대상 명령을 안내한다', async () => {
    expect(await context()).toContain('compare-scope <slug>');
  });
});
