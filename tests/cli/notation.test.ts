// @concept:concept-shape @concept:concept-scope @concept:settled-status @concept:pending-diff @concept:drift-reconcile
// 규칙 → 형식과 평문을 보존하며 편집하고 문법·등록 오류면 저장하지 않는다.
// 확정본은 검토 직전의 판을 유지한다. 승격과 문지기가 원자 참조의 같은 품질 기준을 따른다.
import { describe, it, expect, beforeEach } from 'vitest';
import { mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { runCli } from '../../src/cli.js';
import { scaffoldInit } from '../../src/init/scaffold.js';
import { writeConcept, readConcept, editConceptContent } from '../../src/store/conceptStore.js';
import { readApprovedSnapshot } from '../../src/store/approvedSnapshot.js';
import { checkQualityFloor } from '../../src/hooks/gates/qualityGate.js';
import { contractHash } from '../../src/drift/hash.js';
import { readSettleLog } from '../../src/concept/settleLog.js';
import { readHistory } from '../../src/drift/history.js';
import { auditIntegrity } from '../../src/audit/audit.js';

const base = {
  slug: 'trash',
  category: ['feature'],
  title: '휴지통',
  description: { definition: '복구 가능한 항목을 관리한다' },
  purpose: { reason: '잘못 지운 항목을 복원한다' },
  state: { managed: ['보관함'] },
  actions: {
    allow: ['사용자가 항목을 복구할 수 있다'],
    restrict: ['다른 사람의 항목을 지울 수 없다'],
  },
  principle: { operationalPrinciple: '항목을 복구하면 원래 위치로 돌아간다' },
  sources: [{ kind: 'decision', supports: '시범' }],
};
const formal = {
  ...base,
  notationVersion: 1,
  typeParameters: ['항목'],
  actions: {
    ...base.actions,
    signatures: ['비우기(대상: 항목) -> success'],
    allow: ['formal: @delete.삭제(대상)'],
  },
  sync: [{ name: '비운 항목 알림', when: '비우기(대상)', then: ['알림(대상)'] }],
};
const doc = 'docs/conceptpowers/concepts/data/trash.json';

describe('형식 표기 편집과 승격', () => {
  let root: string;
  beforeEach(async () => {
    root = await mkdtemp(join(tmpdir(), 'cp-notation-'));
    await scaffoldInit(root, { locale: 'en' });
    await writeConcept(root, { ...base, slug: 'delete', atomic: true });
  });
  async function command(...args: string[]) {
    let output = '';
    const code = await runCli([...args, '--root', root], (s) => {
      output += s;
    });
    return { code, output };
  }
  async function edit(patch: unknown) {
    const file = join(root, 'patch.json');
    await writeFile(file, JSON.stringify(patch));
    return command('edit-concept', 'trash', '--file', file, '--reason', '표기 변경');
  }
  it('기존 평문 섹션은 교체하고 표기 도입 때 원래 접두어만 한 번 이스케이프한다', async () => {
    await writeConcept(root, base);
    const legacy = (
      await editConceptContent(root, 'trash', {
        actions: { allow: ['formal: 원래 문장', 'plain: 유의 사항'] },
      })
    ).concept;
    expect(legacy.actions.restrict).toEqual([]);
    expect((await edit({ notationVersion: 1 })).code).toBe(0);
    const c = await readConcept(root, 'trash');
    expect(c?.actions.allow).toEqual(['plain: formal: 원래 문장', 'plain: plain: 유의 사항']);
    expect(contractHash(c!)).toBe(contractHash(legacy));
    expect((await edit({ actions: { signatures: ['시작() -> success'] } })).code).toBe(0);
    expect((await readConcept(root, 'trash'))?.actions.allow).toEqual(c?.actions.allow);
  });
  it('기타 칸을 고쳐도 식과 승인본이 보존되며 빈 선택 배열은 저장하지 않는다', async () => {
    const before = await writeConcept(root, { ...formal, status: 'green' });
    expect((await edit({ actions: { interaction: '경계' } })).code).toBe(0);
    expect(await readConcept(root, 'trash')).toEqual({
      ...before,
      status: 'pending',
      actions: { ...before.actions, interaction: '경계' },
    });
    expect((await edit({ actions: { signatures: [] }, sync: [], typeParameters: [] })).code).toBe(
      0
    );
    expect(await readFile(join(root, doc), 'utf8')).not.toMatch(
      /"signatures"|"sync"|"typeParameters"/
    );
    expect((await readApprovedSnapshot(root, 'trash'))?.concept).toEqual(before);
  });
  it('저장 전 문법과 미등록 참조를 검사하고 본문·승인본·사유를 보존한다', async () => {
    const original = await writeConcept(root, { ...formal, status: 'green' });
    for (const [text, message] of [
      ['formal: 비우기(', 'Expected'],
      ['formal: @ghost.요청()', 'Unknown concept @ghost'],
    ]) {
      const result = await edit({ actions: { allow: [text] } });
      expect(result.code).toBe(1);
      expect(result.output).toContain('actions.allow[0]:');
      expect(result.output).toContain(message);
    }
    expect(await readConcept(root, 'trash')).toEqual(original);
    expect(await readApprovedSnapshot(root, 'trash')).toBeNull();
    expect(await readHistory(root)).toEqual([]);
  });
  it.each([
    ['red', 'approve'],
    ['pending', 'settle'],
  ])('원자 대상 참조를 quality와 %s 승격과 커밋 검사에 적용한다', async (status, cmd) => {
    await writeConcept(root, { ...formal, status });
    expect((await command('quality', 'trash')).code).toBe(0);
    expect((await command('quality')).code).toBe(0);
    expect(
      (await command('attest-consistency', 'trash', '--result', 'pass', '--compared', 'all')).code
    ).toBe(0);
    expect((await command(cmd, 'trash')).code).toBe(0);
    const input = {
      root,
      files: [doc],
      cfg: null,
      locale: 'en' as const,
      report: await auditIntegrity(root, []),
    };
    expect(await checkQualityFloor(input)).toBeNull();
    await editConceptContent(root, 'delete', { atomic: false });
    expect((await checkQualityFloor(input))?.reason).toContain('sync');
    expect((await command('quality', 'trash')).code).toBe(1);
  });
  it('손으로 쓴 형식 오류는 원문과 위치를 보존하고 정착을 거부한다', async () => {
    await writeConcept(root, formal);
    await writeFile(
      join(root, doc),
      JSON.stringify({ ...formal, status: 'pending', actions: { allow: ['formal: 깨짐('] } })
    );
    expect((await readConcept(root, 'trash'))?.actions.allow).toEqual(['formal: 깨짐(']);
    const result = await command('settle', 'trash');
    expect(result.code).toBe(1);
    expect(result.output).toContain('actions.allow[0]:12');
    expect(await readSettleLog(root)).toEqual({});
    expect((await readConcept(root, 'trash'))?.status).toBe('pending');
  });
});
