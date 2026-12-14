// @concept:human-owns-contract
// tests/cli/autoApproveCommitted.test.ts
// CLI가 승인 에이전트(--by auto-approver)를 마지막 커밋과 작업 트리 둘 다 켜져 있을 때만 받아들이는지 검증한다.
// 검증 대상 규칙 ↔ 시나리오:
//  - human-owns-contract 제한 "도구나 에이전트가 자동 승인 스위치를 켜거나 끄는 것"
//    + 불변 "자동 승인 스위치는 사람만 켜고 끈다 — … 꺼진 것으로 본다"
//    → 작업 트리에서만 켠 스위치로는 네 명령의 --by auto-approver가 꺼짐일 때와 똑같이 거부되고 아무것도 남지 않는다
//    → 사람이 켜고 커밋했으면 승인 에이전트의 정착이 받아들여진다(정상 흐름)
import { describe, it, expect, beforeEach } from 'vitest';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { runCli } from '../../src/cli.js';
import { scaffoldInit } from '../../src/init/scaffold.js';
import { readConcept, writeConcept } from '../../src/store/conceptStore.js';
import { recordAttest } from '../../src/concept/attest.js';
import { readNoCodeLog } from '../../src/drift/noCode.js';
import { readTestReviewLog } from '../../src/concept/testReview.js';
import { readSettleLog } from '../../src/concept/settleLog.js';

const INIT = 'docs/conceptpowers/init.json';
const concept = {
  slug: 'pay-rule',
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
const COMMANDS = [
  ['settle', 'pay-rule'],
  ['approve', 'pay-rule'],
  ['attest-no-code', 'pay-rule', '--note', '문구만'],
  ['attest-test-review', 'pay-rule', '--result', 'no-tests', '--note', '없음'],
];

describe('cli: 커밋되지 않은 자동 승인 켜짐은 꺼짐과 같다', () => {
  let root: string;
  const git = (...args: string[]) =>
    execFileSync('git', ['-c', 'user.email=t@t', '-c', 'user.name=T', ...args], {
      cwd: root,
      stdio: 'pipe',
    });
  const setSwitch = (on: boolean) => {
    const p = join(root, INIT);
    const cfg = JSON.parse(readFileSync(p, 'utf8'));
    writeFileSync(p, JSON.stringify({ ...cfg, autoApprove: on }, null, 2) + '\n');
  };
  // 설정 파일만 커밋한다 — 개념 문서는 커밋하지 않아 "이번 작업에서 고친 개념"으로 남는다.
  const commitSwitch = (on: boolean) => {
    setSwitch(on);
    git('add', '--', INIT);
    git('commit', '-qm', `config ${String(on)}`, '--', INIT);
  };
  const run = async (...args: string[]) => {
    let output = '';
    const code = await runCli([...args, '--root', root], (s) => {
      output += s;
    });
    return { code, json: JSON.parse(output) };
  };

  beforeEach(async () => {
    root = mkdtempSync(join(tmpdir(), 'cp-cli-auto-committed-'));
    await scaffoldInit(root, { locale: 'ko' });
    git('init', '-q');
    await writeConcept(root, concept);
    await recordAttest(root, (await readConcept(root, 'pay-rule'))!, 'pass');
  });

  it('작업 트리에서만 켜면 네 명령 모두 꺼짐일 때와 같은 결과로 거부한다', async () => {
    commitSwitch(false);
    const off = [];
    for (const args of COMMANDS) off.push(await run(...args, '--by', 'auto-approver'));
    setSwitch(true);
    for (const [i, args] of COMMANDS.entries()) {
      const r = await run(...args, '--by', 'auto-approver');
      expect(r.code, args[0]).toBe(1);
      expect(r, args[0]).toEqual(off[i]);
      expect(r.json.error, args[0]).toMatch(/auto-approval is off/);
    }
    expect((await readConcept(root, 'pay-rule'))?.status).toBe('pending');
    expect(await readSettleLog(root)).toEqual({});
    expect(await readNoCodeLog(root)).toEqual({});
    expect(await readTestReviewLog(root)).toEqual({});
  });

  it('사람이 켜고 커밋했으면 승인 에이전트의 정착을 받아들인다', async () => {
    commitSwitch(true);
    const { code, json } = await run('settle', 'pay-rule', '--by', 'auto-approver');
    expect(code).toBe(0);
    expect(json).toMatchObject({ ok: true, status: 'green', by: 'auto-approver' });
  });
});
