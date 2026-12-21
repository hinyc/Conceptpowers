// @concept:human-owns-contract
// tests/cli/approverGuards.test.ts
// 승인 에이전트(--by auto-approver)로 남기는 명령의 빈틈을 CLI에서 막는지 검증한다(레드팀 재현 사례).
// 검증 대상 규칙 ↔ 시나리오:
//  - human-owns-contract 불변 "승인 에이전트의 통과가 사람의 확인을 대신한다"
//    → 누가 확인했는지가 갈리는 명령(--by를 두 번 이상)은 네 명령 모두 거부한다
//  - human-owns-contract 불변 "자동 승인은 이번 작업에서 쓰거나 고친 개념에만 적용한다"
//    → 손대지 않은 개념에는 승인 에이전트가 코드무관·검토 기록을 남기지 못한다(사람은 남길 수 있다)
import { describe, it, expect, beforeEach } from 'vitest';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { runCli } from '../../src/cli.js';
import { scaffoldInit } from '../../src/init/scaffold.js';
import { readConcept, writeConcept } from '../../src/store/conceptStore.js';
import { recordAttest, readAttestLog } from '../../src/concept/attest.js';
import { readNoCodeLog } from '../../src/drift/noCode.js';
import { readTestReviewLog } from '../../src/concept/testReview.js';

const concept = (title = '결제 규칙') => ({
  slug: 'pay-rule',
  category: ['behavior'],
  title,
  description: { definition: '결제가 끝난 주문의 가격은 바뀌지 않는다' },
  purpose: { reason: '결제 금액이 나중에 달라지면 신뢰가 깨진다' },
  state: { managed: ['결제가 끝난 주문의 가격'] },
  actions: { restrict: ['결제가 끝난 주문의 가격을 바꾸는 것'] },
  principle: { operationalPrinciple: '결제를 마치면 그 주문의 가격이 고정된다' },
  sources: [{ kind: 'decision', supports: '검사용 결정' }],
  status: 'pending',
});
const NO_CODE = ['attest-no-code', 'pay-rule', '--note', '문구만'];
const REVIEW = ['attest-test-review', 'pay-rule', '--result', 'no-tests', '--note', '없음'];

describe('cli: 승인 에이전트 표시의 빈틈', () => {
  let root: string;
  const git = (...args: string[]) =>
    execFileSync('git', ['-c', 'user.email=t@t', '-c', 'user.name=T', ...args], {
      cwd: root,
      stdio: 'pipe',
    });
  const run = async (...args: string[]) => {
    let output = '';
    const code = await runCli([...args, '--root', root], (s) => {
      output += s;
    });
    return { code, json: JSON.parse(output) };
  };
  const expectNoRecords = async () => {
    expect(await readNoCodeLog(root)).toEqual({});
    expect(await readTestReviewLog(root)).toEqual({});
  };

  beforeEach(async () => {
    root = mkdtempSync(join(tmpdir(), 'cp-approver-guard-'));
    await scaffoldInit(root, { locale: 'ko' });
    const init = join(root, 'docs/conceptpowers/init.json');
    const cfg = JSON.parse(readFileSync(init, 'utf8'));
    writeFileSync(init, JSON.stringify({ ...cfg, autoApprove: true }, null, 2));
    await writeConcept(root, concept());
  });

  it('대상이 모호하면 승인·증빙 명령이 남는 인자를 거부하고 기존 개념과 기록을 보존한다', async () => {
    await recordAttest(root, (await readConcept(root, 'pay-rule'))!, 'pass');
    const before = await readAttestLog(root);
    for (const args of [
      ['settle', 'pay-rule'],
      ['approve', 'pay-rule'],
      NO_CODE,
      REVIEW,
      ['attest-consistency', 'pay-rule', '--result', 'conflict', '--compared', 'all'],
    ]) {
      const { code, json } = await run(...args, 'unexpected');
      expect(code, args[0]).toBe(1);
      expect(json.error, args[0]).toContain('too many arguments');
    }
    expect((await readConcept(root, 'pay-rule'))?.status).toBe('pending');
    expect(await readAttestLog(root)).toEqual(before);
    await expectNoRecords();
  });

  it('--by를 두 번 이상 적으면 네 명령 모두 거부한다', async () => {
    await recordAttest(root, (await readConcept(root, 'pay-rule'))!, 'pass');
    for (const args of [['settle', 'pay-rule'], ['approve', 'pay-rule'], NO_CODE, REVIEW]) {
      const { code, json } = await run(...args, '--by', 'auto-approver', '--by', 'human');
      expect(code, args[0]).toBe(1);
      expect(json.error, args[0]).toMatch(/--by.*once/);
    }
    expect((await readConcept(root, 'pay-rule'))?.status).toBe('pending');
    await expectNoRecords();
  });

  it('손대지 않은 개념에는 승인 에이전트가 판단 기록을 남기지 못한다 [규칙: 이번 작업에서 쓰거나 고친 개념에만]', async () => {
    git('init', '-q');
    git('add', '-A');
    git('commit', '-qm', 'base');
    for (const args of [NO_CODE, REVIEW]) {
      const { code, json } = await run(...args, '--by', 'auto-approver');
      expect(code, args[0]).toBe(1);
      expect(json.error, args[0]).toMatch(/no uncommitted change/);
    }
    await expectNoRecords();
    expect((await run(...NO_CODE)).code).toBe(0);
    await writeConcept(root, concept('고친 제목'));
    for (const args of [NO_CODE, REVIEW]) {
      expect((await run(...args, '--by', 'auto-approver')).code, args[0]).toBe(0);
    }
  });
});
