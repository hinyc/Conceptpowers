// @concept:settled-status @concept:human-owns-contract
// tests/concept/settle.test.ts
// 검토 중 → 초록 정착(settle)과 누가 확정했는지의 기록을 검증한다.
// 검증 대상 규칙 ↔ 시나리오:
//  - settled-status 불변[0] "초록이 되려면 두 가지가 갖춰져야 한다 — … 지킬 수 있는 규칙이 실제로 적혀 있을
//    것(품질 최소치), … 검사한 기록이 있을 것(검사 증빙)"
//    → 증빙이 없으면·충돌 결과면·옛 내용의 증빙이면 거부 / 품질 결격이면 거부 (이유를 알리고 바꾸지 않는다)
//  - settled-status 불변 "충돌한 개념은 확정으로 올리지 않고 검토 중 상태에 머무르게 한다"
//    → 남은 충돌 사유가 있으면 거부
//  - settled-status 허용 "검사 증빙을 갖춘 노랑을 초록으로 올리는 것" → 조건을 모두 갖추면 초록이 되고 정착 기록이 남는다
//    → 검토 중이 아니면(빨강·초록) settle은 거부한다
//  - human-owns-contract 불변 "자동 승인 스위치는 사람만 켜고 끈다 — 설정값이 없으면 켜짐" + 허용 "자동 승인이 켜져 있을 때,
//    승인 에이전트가 … 통과시킨 개념을 사람의 확인 없이 정착시키는 것"
//    → --by auto-approver는 스위치가 꺼져 있으면 거부, 켜져 있으면 정착 기록에 auto-approver로 남는다
//  - human-owns-contract 불변 "자동 승인은 이번 작업에서 쓰거나 고친 개념에만 적용한다"
//    → git 저장소에서 마지막 커밋과 같은(손대지 않은) 개념은 승인 에이전트가 올리지 못한다
import { describe, it, expect, beforeEach } from 'vitest';
import { execFileSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { scaffoldInit } from '../../src/init/scaffold.js';
import { readConcept, writeConcept } from '../../src/store/conceptStore.js';
import { recordAttest, recordAttestFor } from '../../src/concept/attest.js';
import { setPendingConflict } from '../../src/concept/pendingConflicts.js';
import { approveWithRecord, inspectSettle, settleConcept } from '../../src/concept/settle.js';
import { readSettleLog } from '../../src/concept/settleLog.js';
import { parseConcept } from '../../src/schema/concept.js';
import { contractHash, contractHashV4 } from '../../src/drift/hash.js';
import { commitAutoApprove } from '../helpers/autoApproveSwitch.js';

const pending = {
  slug: 'pay-rule',
  group: 'billing',
  category: ['behavior'],
  title: '결제 규칙',
  description: { definition: '결제가 끝난 주문의 가격은 바뀌지 않는다' },
  purpose: { reason: '결제 금액이 나중에 달라지면 신뢰가 깨진다' },
  state: { managed: ['결제가 끝난 주문의 가격'] },
  actions: { restrict: ['결제가 끝난 주문의 가격을 바꾸는 것'] },
  principle: { operationalPrinciple: '결제를 마치면 그 주문의 가격이 고정된다' },
  sources: [{ kind: 'decision', supports: '검사용 결정' }],
  status: 'pending',
};

// 마지막 커밋과 작업 트리 양쪽에서 켜짐으로 읽혀야 한다 — 설정 파일만 커밋해 둔다(개념 문서는 이번 작업의 변경으로 남는다).
function setAutoApprove(root: string, on: unknown): void {
  commitAutoApprove(root, on);
}

describe('settleConcept', () => {
  let root: string;
  beforeEach(async () => {
    root = mkdtempSync(join(tmpdir(), 'cp-settle-'));
    await scaffoldInit(root, { locale: 'ko' });
    await writeConcept(root, pending);
  });

  const codes = async (by?: 'human' | 'auto-approver') => {
    const r = await settleConcept(root, 'pay-rule', by);
    return r.ok ? [] : r.reasons.map((x) => x.code);
  };

  it('증빙이 없으면 거부하고 바꾸지 않는다 [규칙: 검사 증빙이 있을 것]', async () => {
    expect(await codes()).toEqual(['no-attest']);
    expect((await readConcept(root, 'pay-rule'))?.status).toBe('pending');
  });

  it('4판에서 통과한 증빙으로 같은 계약을 정착하면 5판 기록을 남긴다', async () => {
    const concept = parseConcept(pending);
    await recordAttestFor(root, concept.slug, contractHashV4(concept), 'pass', {});
    expect(await codes()).toEqual([]);
    expect((await readSettleLog(root))[concept.slug].hash).toBe(contractHash(concept));
  });

  it('충돌 결과의 증빙이면 거부한다 [규칙: 검사 증빙 — 통과한 기록]', async () => {
    await recordAttest(root, parseConcept(pending), 'conflict');
    expect(await codes()).toEqual(['attest-conflict']);
  });

  it('옛 내용에 묶인 증빙이면 거부한다 [규칙: 지금 내용의 증빙]', async () => {
    await recordAttest(root, parseConcept(pending), 'pass');
    await writeConcept(root, {
      ...pending,
      actions: { restrict: ['결제가 끝난 주문의 가격과 수량을 바꾸는 것'] },
    });
    expect(await codes()).toEqual(['attest-stale']);
  });

  it('품질 최소치를 못 채우면 거부한다 [규칙: 품질 최소치]', async () => {
    const thin = { ...pending, state: { managed: [] } };
    await writeConcept(root, thin);
    await recordAttest(root, parseConcept(thin), 'pass');
    expect(await codes()).toEqual(['quality']);
  });

  it('남은 충돌 사유가 있으면 거부하고 사유를 지우지 않는다 [규칙: 충돌한 개념은 검토 중에 머무른다]', async () => {
    await recordAttest(root, parseConcept(pending), 'pass');
    await setPendingConflict(root, 'pay-rule', 'refund-rule과 충돌');
    const r = await settleConcept(root, 'pay-rule');
    expect(r.ok).toBe(false);
    expect(!r.ok && r.reasons[0].message).toContain('refund-rule과 충돌');
    expect((await readConcept(root, 'pay-rule'))?.status).toBe('pending');
  });

  it('검토 중이 아니면 거부한다 — 빨강은 approve가 맡는다', async () => {
    await writeConcept(root, { ...pending, status: 'red' });
    await recordAttest(root, parseConcept({ ...pending, status: 'red' }), 'pass');
    expect(await codes()).toEqual(['not-pending']);
  });

  it('여러 조건이 빠지면 이유를 한 번에 모두 알린다', async () => {
    await writeConcept(root, { ...pending, state: { managed: [] } });
    await setPendingConflict(root, 'pay-rule', '충돌');
    expect(await codes()).toEqual(['no-attest', 'quality', 'pending-conflict']);
  });

  it('조건을 모두 갖추면 초록이 되고 사람이 확정했다는 정착 기록이 남는다 [규칙: 증빙을 갖춘 노랑을 초록으로]', async () => {
    await recordAttest(root, parseConcept(pending), 'pass');
    expect(await inspectSettle(root, 'pay-rule')).toEqual([]);
    const r = await settleConcept(root, 'pay-rule');
    expect(r.ok).toBe(true);
    expect((await readConcept(root, 'pay-rule'))?.status).toBe('green');
    const log = await readSettleLog(root);
    expect(log['pay-rule']).toMatchObject({
      by: 'human',
      from: 'pending',
      hash: contractHash(parseConcept(pending)),
    });
  });

  it('자동 승인이 꺼져 있으면 --by auto-approver를 거부한다 [규칙: 스위치는 사람만 켠다, 설정값이 없으면 켜짐]', async () => {
    await recordAttest(root, parseConcept(pending), 'pass');
    await expect(settleConcept(root, 'pay-rule', 'auto-approver')).rejects.toThrow(
      /auto-approval is off/
    );
    setAutoApprove(root, 'yes');
    await expect(settleConcept(root, 'pay-rule', 'auto-approver')).rejects.toThrow(
      /auto-approval is off/
    );
    expect((await readConcept(root, 'pay-rule'))?.status).toBe('pending');
  });

  it('자동 승인이 켜져 있으면 승인 에이전트가 정착시키고 기록에 auto-approver로 남는다 [규칙: 승인 에이전트가 사람의 확인을 대신한다]', async () => {
    setAutoApprove(root, true);
    await recordAttest(root, parseConcept(pending), 'pass');
    const r = await settleConcept(root, 'pay-rule', 'auto-approver');
    expect(r.ok).toBe(true);
    expect((await readSettleLog(root))['pay-rule']?.by).toBe('auto-approver');
  });

  it('승인 에이전트는 이번 작업에서 손대지 않은 개념을 올리지 않는다 [규칙: 이번 작업에서 쓰거나 고친 개념에만]', async () => {
    setAutoApprove(root, true);
    await recordAttest(root, parseConcept(pending), 'pass');
    const git = (...args: string[]) => execFileSync('git', args, { cwd: root, stdio: 'pipe' });
    git('init', '-q');
    git('config', 'user.email', 't@t');
    git('config', 'user.name', 't');
    git('add', '-A');
    git('commit', '-q', '-m', 'init');
    expect(await codes('auto-approver')).toEqual(['not-touched']);
    // 사람은 손대지 않은 개념도 확정할 수 있다
    expect(await codes('human')).toEqual([]);
  });
});

describe('approveWithRecord', () => {
  let root: string;
  const red = { ...pending, status: 'red' };
  beforeEach(async () => {
    root = mkdtempSync(join(tmpdir(), 'cp-approve-rec-'));
    await scaffoldInit(root, { locale: 'ko' });
    await writeConcept(root, red);
    await recordAttest(root, parseConcept(red), 'pass');
  });

  it('빨강을 초록으로 올리고 누가 확정했는지 남긴다', async () => {
    const { concept, record } = await approveWithRecord(root, 'pay-rule');
    expect(concept.status).toBe('green');
    expect(record).toMatchObject({ by: 'human', from: 'red' });
  });

  it('자동 승인이 꺼져 있으면 승인 에이전트의 승인을 거부한다', async () => {
    await expect(approveWithRecord(root, 'pay-rule', 'auto-approver')).rejects.toThrow(
      /auto-approval is off/
    );
    expect((await readConcept(root, 'pay-rule'))?.status).toBe('red');
  });

  it('자동 승인이 켜져 있으면 승인 에이전트로 기록한다', async () => {
    setAutoApprove(root, true);
    const { record } = await approveWithRecord(root, 'pay-rule', 'auto-approver');
    expect(record.by).toBe('auto-approver');
  });
});
