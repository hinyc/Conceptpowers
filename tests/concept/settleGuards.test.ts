// @concept:settled-status @concept:human-owns-contract
// tests/concept/settleGuards.test.ts
// 정착·승인 순간의 빈틈(비교 범위가 좁아진 증빙, 깨진 기록 파일)을 막는지 검증한다(레드팀 재현 사례).
// 검증 대상 규칙 ↔ 시나리오:
//  - settled-status 불변 "검사 증빙은 비교 대상 개념 전부와 견준 기록이어야 한다 — … 비교 대상 일부를 뺀 기록으로는 성립하지 않는다"
//    → 증빙 뒤 비교 대상이 늘면 settle·approve가 빠진 개념 이름을 알리고 거부한다 / 범위를 덮거나 all이면 통과
//    → 비교 목록이 없는 옛 증빙은 기존처럼 다룬다
//  - settled-status 불변 "충돌로 확정을 미룰 때는 반드시 그 사유를 함께 기록한다" + "확정되는 순간 … 지운다"
//    → 남은 충돌 사유로 막을 때 사유를 지우는 명령(resolve-conflict)을 알린다
//  - human-owns-contract 불변[9] "자동 승인으로 정착한 개념이 있거나 … 바뀐 개념 목록과 표시 목록을 사람에게
//    보여 준다"
//    → 정착 기록을 남길 수 없으면(깨진 파일) 개념을 초록으로 바꾸지 않는다
import { describe, it, expect, beforeEach } from 'vitest';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { cpPaths } from '../../src/paths.js';
import { scaffoldInit } from '../../src/init/scaffold.js';
import { readConcept, writeConcept } from '../../src/store/conceptStore.js';
import { recordAttest } from '../../src/concept/attest.js';
import { setPendingConflict } from '../../src/concept/pendingConflicts.js';
import { approveWithRecord, inspectSettle, settleConcept } from '../../src/concept/settle.js';
import { handleStatusApi } from '../../src/viewer/statusApi.js';
import { readSettleLog } from '../../src/concept/settleLog.js';

const make = (slug: string, extra: Record<string, unknown> = {}) => ({
  slug,
  group: slug,
  category: ['behavior'],
  title: slug,
  description: { definition: '결제가 끝난 주문의 가격은 바뀌지 않는다' },
  purpose: { reason: '결제 금액이 나중에 달라지면 신뢰가 깨진다' },
  state: { managed: ['결제가 끝난 주문의 가격'] },
  actions: { restrict: ['결제가 끝난 주문의 가격을 바꾸는 것'] },
  principle: { operationalPrinciple: '결제를 마치면 그 주문의 가격이 고정된다' },
  sources: [{ kind: 'decision', supports: '검사용 결정' }],
  status: 'green',
  ...extra,
});

let root: string;
const status = async () => (await readConcept(root, 'alpha'))?.status;
// alpha는 beta만 가리킨다. gamma가 나중에 alpha를 가리키면 비교 대상이 늘어난다.
const attestAlpha = async (compared?: string[]) =>
  recordAttest(root, (await readConcept(root, 'alpha'))!, 'pass', { compared });
const widenScope = () =>
  writeConcept(root, make('gamma', { actions: { interaction: 'alpha와 짝을 이룬다' } }));

async function setup(alphaStatus: 'pending' | 'red'): Promise<void> {
  root = mkdtempSync(join(tmpdir(), 'cp-settle-guard-'));
  await scaffoldInit(root, { locale: 'ko' });
  await writeConcept(root, make('beta'));
  await writeConcept(root, make('gamma'));
  await writeConcept(
    root,
    make('alpha', { status: alphaStatus, relations: { related: ['beta'] } })
  );
}

describe('settle: 증빙의 비교 범위 [규칙: 비교 대상 개념 전부와 견준 기록]', () => {
  beforeEach(() => setup('pending'));

  it('증빙 뒤 비교 대상이 늘면 빠진 개념을 알리고 거부한다', async () => {
    await attestAlpha(['beta']);
    expect(await inspectSettle(root, 'alpha')).toEqual([]);
    await widenScope();
    const r = await settleConcept(root, 'alpha');
    expect(r.ok).toBe(false);
    expect(!r.ok && r.reasons).toMatchObject([{ code: 'attest-scope', missing: ['gamma'] }]);
    expect(!r.ok && r.reasons[0].message).toContain('gamma');
    expect(await status()).toBe('pending');
  });

  it('늘어난 범위까지 덮거나 all이면 통과한다', async () => {
    await widenScope();
    await attestAlpha(['all']);
    expect(await inspectSettle(root, 'alpha')).toEqual([]);
    await attestAlpha(['beta', 'gamma']);
    expect((await settleConcept(root, 'alpha')).ok).toBe(true);
  });

  it('비교 목록이 없는 옛 증빙은 막지 않는다', async () => {
    await attestAlpha();
    await widenScope();
    expect((await settleConcept(root, 'alpha')).ok).toBe(true);
  });
});

describe('approve: 증빙의 비교 범위', () => {
  beforeEach(() => setup('red'));

  it('비교 대상이 늘었으면 빠진 개념을 알리고 빨강으로 둔다', async () => {
    await attestAlpha(['beta']);
    await widenScope();
    await expect(approveWithRecord(root, 'alpha')).rejects.toThrow(/gamma/);
    expect(await status()).toBe('red');
    await attestAlpha(['beta', 'gamma']);
    expect((await approveWithRecord(root, 'alpha')).concept.status).toBe('green');
  });

  it('뷰어의 승인도 같은 잣대와 같은 정착 기록을 쓴다', async () => {
    const approve = () => handleStatusApi(root, 'POST', 'alpha', '{"status":"green"}');
    await attestAlpha(['beta']);
    await widenScope();
    const refused = await approve();
    expect(refused.status).toBe(400);
    expect(refused.json).toMatchObject({ blockers: [{ code: 'attest-scope' }] });
    expect(await status()).toBe('red');
    await attestAlpha(['beta', 'gamma']);
    expect((await approve()).status).toBe(200);
    expect((await readSettleLog(root)).alpha).toMatchObject({ by: 'human', from: 'red' });
  });
});

describe('깨진 기록 파일이면 아무것도 바꾸지 않는다 [규칙: 정착한 개념 목록을 보여 준다]', () => {
  it('settle: 정착 기록이 깨졌으면 검토 중으로 남는다', async () => {
    await setup('pending');
    await attestAlpha(['beta']);
    writeFileSync(cpPaths(root).settledFile, '{ 깨짐');
    await expect(settleConcept(root, 'alpha')).rejects.toThrow(/정착 기록 파일/);
    expect(await status()).toBe('pending');
  });

  it('approve: 정착 기록이나 충돌 사유 기록이 깨졌으면 빨강으로 남는다', async () => {
    await setup('red');
    await attestAlpha(['beta']);
    writeFileSync(cpPaths(root).settledFile, '{ 깨짐');
    await expect(approveWithRecord(root, 'alpha')).rejects.toThrow(/정착 기록 파일/);
    expect(await status()).toBe('red');
    writeFileSync(cpPaths(root).settledFile, '{}');
    writeFileSync(cpPaths(root).pendingConflicts, '{ 깨짐');
    await expect(approveWithRecord(root, 'alpha')).rejects.toThrow(/충돌 사유 기록 파일/);
    expect(await status()).toBe('red');
  });
});

it('남은 충돌 사유로 막을 때 resolve-conflict를 알린다 [규칙: 충돌 사유 기록]', async () => {
  await setup('pending');
  await attestAlpha(['beta']);
  await setPendingConflict(root, 'alpha', 'beta와 충돌');
  const r = await settleConcept(root, 'alpha');
  expect(!r.ok && r.reasons).toMatchObject([{ code: 'pending-conflict' }]);
  expect(!r.ok && r.reasons[0].message).toContain('resolve-conflict alpha');
});
