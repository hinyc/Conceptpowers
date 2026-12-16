// @concept:settled-status @concept:human-owns-contract
// tests/cli/settle.test.ts
// 정착·승인·판단 기록 명령의 `--by`(누가 확인했는가)를 CLI로 검증한다.
// 검증 대상 규칙 ↔ 시나리오:
//  - settled-status 불변[0] "초록이 되려면 두 가지가 갖춰져야 한다 — … 지킬 수 있는 규칙이 실제로 적혀 있을
//    것(품질 최소치), … 검사한 기록이 있을 것(검사 증빙)" → settle이 조건을 못 채우면 이유를 JSON으로 알리고
//    exit 1
//    → 조건을 채우면 exit 0, 초록, 뷰어를 다시 그린다(manifest에 초록으로 실린다)
//  - human-owns-contract 불변 "자동 승인 스위치는 사람만 켜고 끈다 — 기본은 꺼짐"
//    → 꺼져 있으면 approve·settle·attest-no-code·attest-test-review의 --by auto-approver를 모두 거부한다
//  - human-owns-contract 허용 "자동 승인이 켜져 있을 때, 승인 에이전트가 코드 변경이 필요 없다는 기록과 테스트 검토
//    기록을 사람 대신 남기는 것" → 켜져 있으면 기록에 by: auto-approver가 남는다 / 사람의 기록에는 by를 적지 않는다
import { describe, it, expect, beforeEach } from 'vitest';
import { mkdtemp, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { runCli } from '../../src/cli.js';
import { scaffoldInit } from '../../src/init/scaffold.js';
import { readConcept, writeConcept } from '../../src/store/conceptStore.js';
import { recordAttest } from '../../src/concept/attest.js';
import { readNoCodeLog } from '../../src/drift/noCode.js';
import { readTestReviewLog } from '../../src/concept/testReview.js';
import { parseConcept } from '../../src/schema/concept.js';
import { commitAutoApprove } from '../helpers/autoApproveSwitch.js';

const concept = (status: string) => ({
  slug: 'pay-rule',
  category: ['behavior'],
  title: '결제 규칙',
  description: { definition: '결제가 끝난 주문의 가격은 바뀌지 않는다' },
  purpose: { reason: '결제 금액이 나중에 달라지면 신뢰가 깨진다' },
  state: { managed: ['결제가 끝난 주문의 가격'] },
  actions: { restrict: ['결제가 끝난 주문의 가격을 바꾸는 것'] },
  principle: { operationalPrinciple: '결제를 마치면 그 주문의 가격이 고정된다' },
  sources: [{ kind: 'decision', supports: '검사용 결정' }],
  status,
});

describe('cli: settle / --by', () => {
  let root: string;
  let output: string;
  const out = (s: string) => {
    output += s;
  };
  const run = async (...args: string[]) => {
    output = '';
    const code = await runCli([...args, '--root', root], out);
    return { code, json: JSON.parse(output) };
  };
  // 스위치는 사람이 켜고 커밋한 값만 켜짐이다 — 설정 파일만 커밋해 둔다(개념 문서는 이번 작업의 변경으로 남는다).
  const setAutoApprove = async (on: boolean) => commitAutoApprove(root, on);

  beforeEach(async () => {
    root = await mkdtemp(join(tmpdir(), 'cp-cli-settle-'));
    await scaffoldInit(root, { locale: 'ko' });
    await writeConcept(root, concept('pending'));
  });

  it('조건을 못 채우면 이유를 알리고 exit 1, 개념은 그대로다', async () => {
    const { code, json } = await run('settle', 'pay-rule');
    expect(code).toBe(1);
    expect(json.ok).toBe(false);
    expect(json.reasons.map((r: { code: string }) => r.code)).toEqual(['no-attest']);
    expect((await readConcept(root, 'pay-rule'))?.status).toBe('pending');
  });

  it('조건을 채우면 초록으로 정착시키고 뷰어를 다시 그린다', async () => {
    await recordAttest(root, parseConcept(concept('pending')), 'pass');
    const { code, json } = await run('settle', 'pay-rule');
    expect(code).toBe(0);
    expect(json).toMatchObject({ ok: true, status: 'green', by: 'human', from: 'pending' });
    const manifest = await readFile(
      join(root, 'docs/conceptpowers/concepts/viewer/manifest.json'),
      'utf8'
    );
    expect(manifest).toMatch(/"slug": "pay-rule"[\s\S]*?"status": "green"/);
  });

  it('--by 값이 정해진 두 값 밖이면 거부한다', async () => {
    const { code, json } = await run('settle', 'pay-rule', '--by', 'robot');
    expect(code).toBe(1);
    expect(json.error).toMatch(/--by/);
  });

  it('스위치가 꺼져 있으면 승인 에이전트 명령을 모두 거부한다 [규칙: 기본은 꺼짐]', async () => {
    await recordAttest(root, parseConcept(concept('pending')), 'pass');
    for (const args of [
      ['settle', 'pay-rule'],
      ['attest-no-code', 'pay-rule', '--note', '문구만 고침'],
      ['attest-test-review', 'pay-rule', '--result', 'no-tests', '--note', '검사 없음'],
    ]) {
      const { code, json } = await run(...args, '--by', 'auto-approver');
      expect(code).toBe(1);
      expect(json.error).toMatch(/auto-approval is off/);
    }
    await writeConcept(root, concept('red'));
    const { code } = await run('approve', 'pay-rule', '--by', 'auto-approver');
    expect(code).toBe(1);
    expect(await readNoCodeLog(root)).toEqual({});
    expect(await readTestReviewLog(root)).toEqual({});
  });

  it('스위치가 켜져 있으면 승인 에이전트의 기록에 by: auto-approver가 남는다', async () => {
    await setAutoApprove(true);
    expect(
      (await run('attest-no-code', 'pay-rule', '--note', '문구만', '--by', 'auto-approver')).code
    ).toBe(0);
    expect(
      (
        await run(
          'attest-test-review',
          'pay-rule',
          '--result',
          'no-impact',
          '--note',
          '검사 영향 없음',
          '--by',
          'auto-approver'
        )
      ).code
    ).toBe(0);
    expect((await readNoCodeLog(root))['pay-rule']?.by).toBe('auto-approver');
    expect((await readTestReviewLog(root))['pay-rule']?.by).toBe('auto-approver');
  });

  it('사람의 기록에는 by를 적지 않는다(옛 기록과 같은 모양)', async () => {
    await run('attest-no-code', 'pay-rule', '--note', '문구만');
    expect((await readNoCodeLog(root))['pay-rule']).not.toHaveProperty('by');
  });

  it('approve --by auto-approver는 스위치가 켜져 있을 때 정착 기록에 남는다', async () => {
    await setAutoApprove(true);
    await writeConcept(root, concept('red'));
    await recordAttest(root, parseConcept(concept('red')), 'pass');
    const { code, json } = await run('approve', 'pay-rule', '--by', 'auto-approver');
    expect(code).toBe(0);
    expect(json.by).toBe('auto-approver');
  });
});
