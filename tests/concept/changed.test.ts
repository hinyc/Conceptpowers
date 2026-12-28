// @concept:human-owns-contract
// tests/concept/changed.test.ts
// 바뀐 개념 목록(changed)을 검증한다 — 자동 승인으로 정착한 개념을 작업 끝에 사람에게 다시 보여 주는 재료다.
// 검증 대상 규칙 ↔ 시나리오:
//  - human-owns-contract 불변[9] "자동 승인으로 정착한 개념이 있거나 개념을 쓴 쪽이 남긴 표시가 있으면 작업이
//    끝날 때 바뀐 개념 목록과 표시 목록을 사람에게 보여 준다 — 바뀐 개념마다 바뀐 이유 한 줄과 작업 전
//    승인본과의 차이를 볼 수 있는 자리를 싣고, …"
//    → 승인본 대비 계약이 바뀐 개념만 싣고, 바뀐 이유·차이 볼 자리·누가 정착시켰는지(auto-approver)를 싣는다
//    → 계약 밖(제목)만 바뀐 개념은 싣지 않는다 / 마지막 커밋에 없던 새 개념은 새 개념으로 싣는다
//  - human-owns-contract 불변 "그 목록에서 금지·불변 규칙이 줄거나 느슨해진 개념과, 같은 작업에서 연결된 코드도 바뀐
//    개념에는 따로 표시를 붙인다" → 금지 문장이 빠지면 R, 연결 코드가 바뀌면 C / 허용만 늘면 표시가 없다
//  - --since <git 시점> 기준 → 그 시점 이후 바뀐 개념과 지워진 개념 / 없는 시점이면 거부
import { describe, it, expect, beforeEach } from 'vitest';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { scaffoldInit } from '../../src/init/scaffold.js';
import { editConceptWithNote } from '../../src/store/conceptEdit.js';
import { writeConcept } from '../../src/store/conceptStore.js';
import { listChangedConcepts, loosenedRules } from '../../src/concept/changed.js';
import { recordAttest } from '../../src/concept/attest.js';
import { settleConcept } from '../../src/concept/settle.js';
import { recordSettleFor } from '../../src/concept/settleLog.js';
import { contractHashV4 } from '../../src/drift/hash.js';
import { appendHistory } from '../../src/drift/history.js';
import { readConcept } from '../../src/store/conceptStore.js';
import { parseConcept } from '../../src/schema/concept.js';
import { runCli } from '../../src/cli.js';
import { commitAutoApprove } from '../helpers/autoApproveSwitch.js';

const make = (slug: string, extra: Record<string, unknown> = {}) => ({
  slug,
  group: 'billing',
  category: ['behavior'],
  title: slug,
  description: { definition: '결제가 끝난 주문의 가격은 바뀌지 않는다' },
  purpose: { reason: '결제 금액이 나중에 달라지면 신뢰가 깨진다' },
  state: { managed: ['결제가 끝난 주문의 가격'] },
  actions: {
    allow: ['영수증을 다시 보내는 것'],
    restrict: ['결제가 끝난 주문의 가격을 바꾸는 것'],
  },
  principle: {
    immutableRules: ['결제가 끝나면 가격은 고정된다'],
    operationalPrinciple: '결제를 마치면 그 주문의 가격이 고정된다',
  },
  sources: [{ kind: 'decision', supports: '검사용 결정' }],
  status: 'green',
  ...extra,
});

let root: string;
const git = (...args: string[]) =>
  execFileSync('git', ['-c', 'user.email=t@t', '-c', 'user.name=T', ...args], {
    cwd: root,
    stdio: 'pipe',
  }).toString();

beforeEach(async () => {
  root = mkdtempSync(join(tmpdir(), 'cp-changed-'));
  await scaffoldInit(root, { locale: 'ko' });
  mkdirSync(join(root, 'src'), { recursive: true });
  await writeConcept(root, make('pay-rule'));
  await writeConcept(root, make('refund-rule', { group: 'refund' }));
  await writeConcept(root, make('title-only', { group: 'misc' }));
  writeFileSync(join(root, 'src/pay.ts'), '// @concept:pay-rule\nexport const pay = 1;\n');
  git('init', '-q');
  git('add', '-A');
  git('commit', '-qm', 'base');
});

describe('loosenedRules', () => {
  it('금지·불변 문장이 빠지면 느슨해진 것이다 — 허용만 늘면 아니다', () => {
    const base = parseConcept(make('a'));
    expect(
      loosenedRules(
        base,
        parseConcept(
          make('a', {
            actions: { allow: ['새 허용'], restrict: ['결제가 끝난 주문의 가격을 바꾸는 것'] },
          })
        )
      )
    ).toEqual({ loosened: false, removed: [] });
    const r = loosenedRules(base, parseConcept(make('a', { actions: { restrict: [] } })));
    expect(r).toEqual({ loosened: true, removed: ['결제가 끝난 주문의 가격을 바꾸는 것'] });
  });
});

describe('listChangedConcepts (기본 기준: 승인본, 없으면 마지막 커밋)', () => {
  it('4판 정착 기록과 지금 계약이 같으면 정착 주체와 그때의 사유를 보인다', async () => {
    const slug = 'pay-rule';
    const hash = contractHashV4(parseConcept(make(slug)));
    await recordSettleFor(root, slug, hash, 'pending', 'auto-approver');
    await appendHistory(root, { slug, hash, reason: '같은 계약 재검토' });
    expect((await listChangedConcepts(root)).concepts).toMatchObject([
      { slug, kind: 'status', settledBy: 'auto-approver', reason: '같은 계약 재검토' },
    ]);
  });

  it('계약이 바뀐 개념만 싣고 바뀐 이유·차이 볼 자리를 싣는다 [규칙: 바뀐 이유 한 줄과 차이를 볼 자리]', async () => {
    await editConceptWithNote(
      root,
      'pay-rule',
      { actions: { allow: [], restrict: [] } },
      '제한을 환불 개념으로 옮김'
    );
    await writeConcept(root, { ...make('title-only', { group: 'misc' }), title: '제목만 바꿈' });
    const report = await listChangedConcepts(root);
    expect(report.concepts.map((c) => c.slug)).toEqual(['pay-rule']);
    const [pay] = report.concepts;
    expect(pay).toMatchObject({
      kind: 'changed',
      status: 'pending',
      base: 'approved',
      reason: '제한을 환불 개념으로 옮김',
    });
    expect(pay.diff).toContain('.approved/pay-rule.json');
  });

  it('금지 문장이 빠지면 R, 연결 코드도 바뀌면 C 표시를 붙인다 [규칙: 따로 표시를 붙인다]', async () => {
    await editConceptWithNote(
      root,
      'pay-rule',
      { actions: { allow: [], restrict: [] } },
      '제한 삭제'
    );
    writeFileSync(join(root, 'src/pay.ts'), '// @concept:pay-rule\nexport const pay = 2;\n');
    const [pay] = (await listChangedConcepts(root)).concepts;
    expect(pay.flags).toEqual({ rulesLoosened: true, codeChanged: true });
    expect(pay.removedRules).toEqual(['결제가 끝난 주문의 가격을 바꾸는 것']);
    expect(pay.changedCode).toEqual(['src/pay.ts']);
  });

  it('규칙을 늘리기만 하고 코드가 그대로면 표시가 없다', async () => {
    await editConceptWithNote(
      root,
      'refund-rule',
      {
        actions: {
          allow: ['부분 환불을 하는 것'],
          restrict: ['결제가 끝난 주문의 가격을 바꾸는 것'],
        },
      },
      '허용 추가'
    );
    const [refund] = (await listChangedConcepts(root)).concepts;
    expect(refund.flags).toEqual({ rulesLoosened: false, codeChanged: false });
  });

  // 정착하면 승인본은 지워진다(pending-diff) — 커밋 전이면 마지막 커밋의 판이 작업 전 기준이다.
  it('자동 승인으로 정착했으면 누가 정착시켰는지 싣는다', async () => {
    // 켜짐은 사람이 켜고 커밋한 값뿐이다 — 설정 파일만 커밋한다(개념은 그 뒤에 고친다)
    commitAutoApprove(root, true);
    await editConceptWithNote(
      root,
      'pay-rule',
      {
        actions: {
          allow: ['영수증을 다시 보내는 것', '새 허용 규칙을 더한다'],
          restrict: ['결제가 끝난 주문의 가격을 바꾸는 것'],
        },
      },
      '허용 추가'
    );
    await recordAttest(root, (await readConcept(root, 'pay-rule'))!, 'pass');
    expect((await settleConcept(root, 'pay-rule', 'auto-approver')).ok).toBe(true);
    const [pay] = (await listChangedConcepts(root)).concepts;
    expect(pay).toMatchObject({ status: 'green', settledBy: 'auto-approver', base: 'head' });
  });

  it('마지막 커밋에 없던 개념은 새 개념으로 싣는다', async () => {
    await writeConcept(root, make('brand-new', { group: 'misc', status: 'pending' }));
    const row = (await listChangedConcepts(root)).concepts.find((c) => c.slug === 'brand-new');
    expect(row).toMatchObject({ kind: 'new', base: 'none' });
  });
});

describe('--since <git 시점>', () => {
  it('그 시점 이후 바뀐 개념과 지워진 개념을 싣는다', async () => {
    const base = git('rev-parse', 'HEAD').trim();
    await writeConcept(
      root,
      make('pay-rule', {
        principle: {
          immutableRules: [],
          operationalPrinciple: '결제를 마치면 그 주문의 가격이 고정된다',
        },
      })
    );
    rmSync(join(root, 'docs/conceptpowers/concepts/data/refund/refund-rule.json'));
    git('add', '-A');
    git('commit', '-qm', 'change');
    const report = await listChangedConcepts(root, { since: base });
    expect(report.base).toBe(base);
    const bySlug = Object.fromEntries(report.concepts.map((c) => [c.slug, c]));
    expect(bySlug['pay-rule']).toMatchObject({
      kind: 'changed',
      base: 'ref',
      flags: { rulesLoosened: true },
    });
    expect(bySlug['refund-rule']).toMatchObject({ kind: 'deleted', status: 'deleted' });
    expect(bySlug['title-only']).toBeUndefined();
  });

  it('cli: 사람이 보는 표와 --json, 없는 시점은 거부한다', async () => {
    await editConceptWithNote(
      root,
      'pay-rule',
      { actions: { allow: [], restrict: [] } },
      '제한 삭제'
    );
    let output = '';
    const out = (s: string) => {
      output += s;
    };
    expect(await runCli(['changed', '--root', root], out)).toBe(0);
    expect(output).toContain('바뀐 개념');
    expect(output).toContain('⚠R');
    expect(output).toContain('pay-rule');
    output = '';
    expect(await runCli(['changed', '--json', '--root', root], out)).toBe(0);
    expect(JSON.parse(output).concepts[0].slug).toBe('pay-rule');
    output = '';
    expect(await runCli(['changed', '--since', 'no-such-ref', '--root', root], out)).toBe(1);
    expect(JSON.parse(output).error).toContain('no-such-ref');
    output = '';
    expect(await runCli(['changed', '--since', '--output=x', '--root', root], out)).toBe(1);
  });
});
