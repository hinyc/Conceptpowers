// @concept:concept-shape @concept:concept-scope @concept:settled-status @concept:pending-diff @concept:drift-reconcile
// @concept:feature-spec-bridge @concept:human-owns-contract
// 규칙 → 형식과 평문을 보존하며 편집하고 문법·등록 오류면 저장하지 않는다.
// 확정본은 검토 직전의 판을 유지한다. 승격과 문지기가 원자 참조의 같은 품질 기준을 따른다.
// notation-draft — human-owns-contract "개념은 개념 쓰기 흐름으로만 바뀐다"에 따라 2판 초안을 출력만 하고 파일을 쓰지
//   않는다. concept-shape "예약어는 프로젝트 언어의 예약어 표로" → 형식 항목을 ko·en 표로 옮기고 결과 이름이 필요한
//   자리에 기본 이름(ko 완료 · en done)을 쓴다. concept-shape "새 판 문서에 분류 '기능'을 쓰지 않는다·개념 사이 연결은
//   기능의 맞물림에" + concept-scope "다른 개념을 가리키지 않는다" → 분류 feature는 behavior로, sync는 기능 맞물림
//   초안으로, 다른 개념 이름표가 나온 자리와 평문 항목은 목록으로 돌려준다.
import { describe, it, expect, beforeEach } from 'vitest';
import { mkdtemp, readFile, readdir, writeFile } from 'node:fs/promises';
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
import { parseNotation } from '../../src/concept/notationParser.js';
import { writeFeature } from '../../src/store/featureStore.js';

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

describe('notation-draft — 1판 개념의 2판 초안 (출력만)', () => {
  const legacy = {
    slug: 'trash',
    category: ['feature'],
    title: '휴지통',
    notationVersion: 1,
    typeParameters: ['항목'],
    description: { definition: '복구 가능한 항목을 관리한다' },
    purpose: { reason: '잘못 지운 항목을 복원한다' },
    state: { managed: ['formal: 보관: 항목 -> 참거짓', '보관한 항목은 지운 사람만 본다'] },
    actions: {
      signatures: [
        '비우기(대상: 항목) -> success | failure "빈 휴지통"',
        '꺼내기(대상: 항목) -> success(항목)',
      ],
      allow: ['formal: @delete.삭제(대상)'],
      restrict: ['formal: 비우기(대상) if 보관(대상) = false -> failure "빈 휴지통"'],
      interaction: '지우기는 delete가 맡는다',
    },
    principle: {
      immutableRules: ['formal: after 비우기(대상) -> success: not 보관(대상)'],
      operationalPrinciple: 'formal: after 비우기(대상): 꺼내기(대상) -> failure "없는 항목"',
    },
    sync: [
      { name: '비운 항목 알림', when: '비우기(대상) -> success', then: ['@delete.삭제(대상)'] },
    ],
    relations: { related: ['delete'] },
    sources: [{ kind: 'decision', supports: '시범' }],
  };
  const file = 'docs/conceptpowers/concepts/data/trash.json';

  it.each(['ko', 'en'] as const)(
    '기능 초안은 부르는 이름으로 맞물림을 옮기고 낡은 산출물도 쓰지 않는다 (%s)',
    async (locale) => {
      const root = await mkdtemp(join(tmpdir(), 'cp-feature-draft-'));
      await scaffoldInit(root, { locale });
      await writeConcept(root, { ...base, slug: 'delete', title: '항목 삭제', atomic: true });
      await writeConcept(root, legacy);
      const feature = await writeFeature(root, {
        slug: 'clean',
        title: '비우기',
        description: '항목 제거',
        concepts: ['trash', 'delete'],
      });
      const manifest = join(root, 'docs/conceptpowers/concepts/viewer/manifest.json');
      const stale = JSON.stringify({ generatorVersion: '0.0.1' });
      await writeFile(manifest, stale);
      const files = await readdir(root, { recursive: true });
      let output = '';
      expect(
        await runCli(['notation-draft', '--feature', 'clean', '--root', root], (s) => {
          output += s;
        })
      ).toBe(0);
      const out = JSON.parse(output);
      expect(out).toMatchObject({
        untranslated: [],
        missing: [],
        interactions: [{ slug: 'trash', text: legacy.actions.interaction }],
        draft: {
          ...feature,
          notationVersion: 2,
          notationLanguage: locale,
          status: 'red',
          purpose: '항목 제거',
          conceptNames: { 휴지통: 'trash', 항목삭제: 'delete' },
          syncs: [
            {
              // 1판의 값 없는 success는 2판에서 결과를 생략한 사건과 같다.
              when: '휴지통.비우기(대상)',
              then: ['항목삭제.삭제(대상)'],
            },
          ],
        },
      });
      expect(
        JSON.parse(await readFile(join(root, 'docs/conceptpowers/features/clean.json'), 'utf8'))
      ).toEqual(feature);
      expect(await readFile(manifest, 'utf8')).toBe(stale);
      expect(await readdir(root, { recursive: true })).toEqual(files);
    }
  );

  async function draft(locale: 'ko' | 'en', slug = 'trash') {
    const root = await mkdtemp(join(tmpdir(), 'cp-draft-'));
    await scaffoldInit(root, { locale });
    await writeConcept(root, { ...base, slug: 'delete', atomic: true });
    await writeConcept(root, legacy);
    const before = await readFile(join(root, file), 'utf8');
    const listing = await readdir(join(root, 'docs/conceptpowers'), { recursive: true });
    let output = '';
    const code = await runCli(['notation-draft', slug, '--root', root], (s) => {
      output += s;
    });
    expect(await readFile(join(root, file), 'utf8')).toBe(before);
    expect(await readdir(join(root, 'docs/conceptpowers'), { recursive: true })).toEqual(listing);
    return { code, out: JSON.parse(output) };
  }

  it('ko 프로젝트는 ko 표로 옮기고 결과 이름 자리에 완료를 쓴다 — 파일은 쓰지 않는다', async () => {
    const { code, out } = await draft('ko');
    expect(code).toBe(0);
    expect(out).toMatchObject({ slug: 'trash', from: 1, language: 'ko', resultName: '완료' });
    expect(out.draft).toMatchObject({
      notationVersion: 2,
      notationLanguage: 'ko',
      category: ['behavior'],
      typeParameters: ['항목'],
      state: { managed: ['보관: 항목 → 참거짓', 'plain: 보관한 항목은 지운 사람만 본다'] },
      actions: {
        signatures: [
          '비우기(대상: 항목) → 완료 | 실패 "빈 휴지통"',
          '꺼내기(대상: 항목) → 완료(항목)',
        ],
        allow: ['@delete.삭제(대상)'],
        restrict: ['비우기(대상) 조건: 보관(대상) = 거짓 → 실패 "빈 휴지통"'],
      },
      principle: {
        immutableRules: ['비우기(대상) 뒤: 아님 보관(대상)'],
        operationalPrinciple: ['비우기(대상) 뒤 꺼내기(대상) → 실패 "없는 항목"'],
      },
      relations: { related: [] },
    });
    expect('atomic' in out.draft || 'sync' in out.draft).toBe(false);
    expect(out.removed).toEqual(['sync', 'category', 'relations.related']);
    // 초안을 그대로 쓰면 걸릴 결격 — 기준 줄 모양이 아닌 평문, @이름표, 상호작용의 다른 개념 이름표.
    expect(out.issues.map((i: { code: string; field: string }) => `${i.code} ${i.field}`)).toEqual([
      'E_PLAIN_NOT_CRITERION state.managed[1]',
      'E_AT_REFERENCE actions.allow[0]',
      'E_CONCEPT_REFERENCE actions.interaction',
    ]);
    expect(out.plain).toEqual([
      { field: 'state.managed[1]', text: '보관한 항목은 지운 사람만 본다' },
    ]);
    expect(out.untranslated).toEqual([
      { field: 'actions.allow[0]', text: '@delete.삭제(대상)', code: 'E_AT_REFERENCE' },
    ]);
    expect(out.syncs).toEqual([
      { name: '비운 항목 알림', when: '비우기(대상)', then: ['@delete.삭제(대상)'] },
    ]);
    expect(
      out.references.map((r: { field: string; position: number }) => `${r.field}:${r.position}`)
    ).toEqual([
      'actions.allow[0]:9',
      'sync[0].then[0]:1',
      'actions.interaction:6',
      'relations.related[0]:1',
    ]);
  });

  it('옮긴 형식 항목은 뜻이 같은 1판 항목과 내부 표시가 같다', async () => {
    const { out } = await draft('ko');
    const v1 = parseNotation('restrict', legacy.actions.restrict[0].slice('formal: '.length));
    const v2 = parseNotation('restrict', out.draft.actions.restrict[0], {
      version: 2,
      language: 'ko',
    });
    expect(v2.ir).toBe(v1.ir);
  });

  it('en 프로젝트는 en 표로 옮기고 결과 이름 자리에 done을 쓴다', async () => {
    const { out } = await draft('en');
    expect(out).toMatchObject({ language: 'en', resultName: 'done' });
    expect(out.draft.actions.signatures).toEqual([
      '비우기(대상: 항목) → done | failure "빈 휴지통"',
      '꺼내기(대상: 항목) → done(항목)',
    ]);
    expect(out.draft.actions.restrict).toEqual([
      '비우기(대상) where: 보관(대상) = false → failure "빈 휴지통"',
    ]);
    expect(out.draft.principle).toMatchObject({
      immutableRules: ['after 비우기(대상): not 보관(대상)'],
      operationalPrinciple: ['after 비우기(대상), 꺼내기(대상) → failure "없는 항목"'],
    });
  });

  it('없는 개념은 오류로 알리고 아무것도 쓰지 않는다', async () => {
    const { code, out } = await draft('en', 'ghost');
    expect(code).toBe(1);
    expect(out.error).toContain('ghost');
  });
});
