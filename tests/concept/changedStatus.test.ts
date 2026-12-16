// @concept:human-owns-contract
// tests/concept/changedStatus.test.ts
// 바뀐 개념 목록이 내용은 그대로이고 상태·정착 기록만 달라진 개념도 싣는지 검증한다(레드팀 재현 사례 —
// 자동 승인으로 빨강 → 초록이 된 개념은 내용 지문이 그대로라 목록에서 빠졌다).
// 검증 대상 규칙 ↔ 시나리오:
//  - human-owns-contract 불변[9] "자동 승인으로 정착한 개념이 있거나 개념을 쓴 쪽이 남긴 표시가 있으면 작업이
//    끝날 때 바뀐 개념 목록과 표시 목록을 사람에게 보여 준다"
//    → 기준 시점과 상태가 달라졌거나 정착 기록이 새로 생기거나 달라진 개념을 싣고, 상태만 바뀐 것임을 표시한다
//  - human-owns-contract 불변 "그 목록에서 금지·불변 규칙이 줄거나 느슨해진 개념과, … 코드도 바뀐 개념에는 따로 표시"
//    → 상태만 바뀐 개념에는 규칙이 줄었다는 표시(R)가 붙지 않는다
import { describe, it, expect, beforeEach } from 'vitest';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { runCli } from '../../src/cli.js';
import { scaffoldInit } from '../../src/init/scaffold.js';
import { readConcept, writeConcept } from '../../src/store/conceptStore.js';
import { recordAttest } from '../../src/concept/attest.js';
import { listChangedConcepts } from '../../src/concept/changed.js';
import { approveWithRecord } from '../../src/concept/settle.js';
import { recordSettle } from '../../src/concept/settleLog.js';

const make = (status: string, title = '결제 규칙') => ({
  slug: 'pay-rule',
  group: 'billing',
  category: ['behavior'],
  title,
  description: { definition: '결제가 끝난 주문의 가격은 바뀌지 않는다' },
  purpose: { reason: '결제 금액이 나중에 달라지면 신뢰가 깨진다' },
  state: { managed: ['결제가 끝난 주문의 가격'] },
  actions: { restrict: ['결제가 끝난 주문의 가격을 바꾸는 것'] },
  principle: { operationalPrinciple: '결제를 마치면 그 주문의 가격이 고정된다' },
  sources: [{ kind: 'decision', supports: '검사용 결정' }],
  status,
});

let root: string;
const git = (...args: string[]) =>
  execFileSync('git', ['-c', 'user.email=t@t', '-c', 'user.name=T', ...args], {
    cwd: root,
    stdio: 'pipe',
  }).toString();
const commitAll = (): string => {
  git('add', '-A');
  git('commit', '-qm', 'step');
  return git('rev-parse', 'HEAD').trim();
};
const rows = async (since?: string) => (await listChangedConcepts(root, { since })).concepts;
const cli = async (...args: string[]) => {
  let output = '';
  const code = await runCli([...args, '--root', root], (s) => {
    output += s;
  });
  expect(code).toBe(0);
  return output;
};

async function setup(status: string): Promise<string> {
  root = mkdtempSync(join(tmpdir(), 'cp-changed-status-'));
  await scaffoldInit(root, { locale: 'ko' });
  const init = join(root, 'docs/conceptpowers/init.json');
  const cfg = JSON.parse(readFileSync(init, 'utf8'));
  writeFileSync(init, JSON.stringify({ ...cfg, autoApprove: true }, null, 2));
  await writeConcept(root, make(status));
  git('init', '-q');
  return commitAll();
}

describe('자동 승인으로 빨강 → 초록이 된 개념 [규칙: 정착한 개념 목록을 보여 준다]', () => {
  const expected = {
    slug: 'pay-rule',
    kind: 'status',
    status: 'green',
    baseStatus: 'red',
    settledBy: 'auto-approver',
    flags: { rulesLoosened: false, codeChanged: false },
  };
  let start: string;
  beforeEach(async () => {
    start = await setup('red');
    // 제목만 고쳐 이번 작업에서 손댄 개념이 된다 — 계약 지문은 그대로다
    await writeConcept(root, make('red', '새 제목'));
    await recordAttest(root, (await readConcept(root, 'pay-rule'))!, 'pass');
    await approveWithRecord(root, 'pay-rule', 'auto-approver');
  });

  it('상태만 바뀐 것으로 싣고, 작업 중에 커밋해도 --since로 보인다', async () => {
    expect(await rows()).toMatchObject([expected]);
    commitAll();
    expect(await rows()).toEqual([]);
    expect(await rows(start)).toMatchObject([expected]);
  });

  it('cli: 표에서는 내용이 그대로임을 알리고 --json에도 같은 정보가 있다', async () => {
    expect(await cli('changed', '--since', start)).toContain('red → green (내용 그대로)');
    expect(JSON.parse(await cli('changed', '--since', start, '--json')).concepts).toMatchObject([
      expected,
    ]);
  });
});

it('상태가 같아도 정착 기록이 새로 생기거나 달라졌으면 싣는다', async () => {
  await setup('green');
  expect(await rows()).toEqual([]);
  const pay = (await readConcept(root, 'pay-rule'))!;
  await recordSettle(root, pay, 'pending', 'auto-approver');
  expect(await rows()).toMatchObject([
    { kind: 'status', baseStatus: 'green', settledBy: 'auto-approver' },
  ]);
  expect(await cli('changed')).toContain('green (내용 그대로, 다시 정착)');
  commitAll();
  expect(await rows()).toEqual([]);
  await recordSettle(root, pay, 'pending', 'human');
  expect(await rows()).toMatchObject([{ kind: 'status', settledBy: 'human' }]);
});
