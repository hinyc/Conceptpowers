// @concept:concept-shape @concept:concept-scope @concept:settled-status
// 규칙 → 시나리오
// 문서 모양의 형식 문법·분류·길이·중복 → 필드별 유효·무효 표기와 위치, sync·시그니처도 확인.
// 독립성의 다섯 칸·코드 표기 예외 → 원자 여부 4가지, 문자열·평문·자기 참조, 구현 누출.
// 정착 품질·정합성 비교 범위 → 소유 상태, 형식 참조 등록 여부, 이전 판과 양방향 참조.
import { describe, expect, it } from 'vitest';
import { parseConcept, parseStoredConcept } from '../../src/schema/concept.js';
import { notationIssues, explicitReferences } from '../../src/concept/notation.js';
import { findImplementationLeaks } from '../../src/concept/implementationLeak.js';
import { checkConceptQuality } from '../../src/concept/quality.js';
import { findConceptReferences } from '../../src/concept/conceptReference.js';
import { computeCompareScopeFrom } from '../../src/concept/compareScope.js';
import { scanDuplicates } from '../../src/concept/dedupe.js';
import { findShapeWarnings } from '../../src/concept/shape.js';

const base = {
  slug: 'trash',
  category: ['behavior'],
  title: '휴지통',
  notationVersion: 1,
  description: { definition: '삭제할 항목을 보관한다' },
  purpose: { reason: '복구할 수 있어야 한다' },
  sources: [{ kind: 'decision', supports: '시범' }],
  typeParameters: ['항목', 'T', 't'],
  state: {
    managed: [
      'formal: 보관: 항목 -> {비어있음, 들어있음}',
      'formal: computed 개수: 수 = count(보관)',
      'formal: external 용량: (수 -> 수?)[]',
    ],
  },
  actions: {
    signatures: [
      'emptyBin(대상: 항목, 범위: T?[]) -> success(항목[]) | failure "실패" | failure "미등록"',
    ],
    allow: [
      'formal: @delete.삭제(대상) if not (보관(대상) != 들어있음 or 용량 <= 0) and forall x in 목록: x in 보관',
    ],
    restrict: [
      'formal: 비우기(대상) if 보관(대상) = 비어있음 -> failure "이미 비어 있음"',
      'formal: forbid 숨기기()',
    ],
  },
  principle: {
    immutableRules: [
      'formal: after 비우기(대상) -> success: 보관(대상) = 비어있음',
      'formal: always: valid(-1.5e-2, true, false, null, "@unregistered")',
    ],
    operationalPrinciple: 'formal: after 넣기(대상) -> success(대상): 비우기(대상) -> success',
  },
  sync: [
    {
      name: '비운 항목 알림',
      when: 'emptyBin(대상) -> success(결과)',
      where: '결과 != null',
      then: ['@notify.sendNotice(대상)', 'logResult(결과)'],
    },
  ],
};
const known = [{ slug: 'delete', atomic: true }, { slug: 'notify' }];
const concept = (over: Record<string, unknown> = {}) => parseConcept({ ...base, ...over });

describe('형식 표기 1판', () => {
  it('상태·규칙·시그니처·sync 문법과 리터럴 참조 예외를 함께 적용한다', () => {
    const c = concept();
    expect(explicitReferences(c)).toEqual(['delete', 'notify']);
    expect(checkConceptQuality(c, known)).toEqual({ ok: true, deficiencies: [], warnings: [] });
  });
  it.each([
    ['state.managed[0]', { state: { managed: ['formal: computed 개수: 수'] } }],
    ['actions.signatures[0]', { actions: { signatures: ['비우기() -> failure "이유"'] } }],
    ['actions.signatures[0]', { actions: { signatures: ['비우기() -> success | success'] } }],
    ['actions.allow[0]', { actions: { allow: ['formal: 비우기() if (참 and)'] } }],
    ['actions.restrict[0]', { actions: { restrict: ['formal: 비우기() -> failure "실패"'] } }],
    [
      'principle.immutableRules[0]',
      { principle: { immutableRules: ['formal: always: x < y < z'] } },
    ],
    [
      'principle.operationalPrinciple',
      { principle: { operationalPrinciple: 'formal: after A(): B() C()' } },
    ],
    ['sync[0].when', { sync: [{ ...base.sync[0], when: '비우기() -> failure 이유' }] }],
    ['sync[0].where', { sync: [{ ...base.sync[0], where: '정보 and' }] }],
    ['sync[0].then[0]', { sync: [{ ...base.sync[0], then: ['알림() -> success'] }] }],
    ['typeParameters[0]', { typeParameters: ['잘 못'] }],
  ] as const)('%s 문법 오류는 위치를 표시하고 저장과 정착을 막는다', (field, over) => {
    const draft = parseStoredConcept({ ...base, ...over });
    expect(notationIssues(draft)[0]).toMatchObject({ field, position: expect.any(Number) });
    expect(checkConceptQuality(draft, known).ok).toBe(false);
    expect(() => concept(over)).toThrow(field);
  });
  it.each([
    { actions: { allow: [`formal: ${'F('.repeat(5000)}x${')'.repeat(5000)}`] } },
    { state: { managed: [`formal: 항목: ${'('.repeat(5000)}T${')'.repeat(5000)}`] } },
    {
      principle: { immutableRules: [`formal: always: ${'forall x in xs: '.repeat(5000)}valid(x)`] },
    },
  ])('지나친 중첩은 문법 오류와 같이 위치를 표시한다', (over) => {
    const issue = notationIssues(parseStoredConcept({ ...base, ...over }))[0];
    expect(issue.message).toContain('중첩');
    expect(issue.position).toBeGreaterThan(1);
  });
  it('공백·미등록 이름표를 구별하고 참조 위치를 원문 기준으로 알린다', () => {
    const c = concept({ actions: { allow: ['formal:  @ghost.삭제("알림")'] } });
    expect(notationIssues(c, ['notify'], 'en')).toEqual([
      { field: 'actions.allow[0]', position: 10, message: 'Unknown concept @ghost' },
    ]);
    expect(notationIssues(c, ['ghost'])[0]).toMatchObject({
      field: 'sync[0].then[0]',
      position: 1,
    });
  });
  it('형식화한 호출은 코드로 오인하지 않고 평문과 실패 사유는 검사한다', () => {
    const c = concept({
      actions: {
        ...base.actions,
        signatures: ['emptyBin() -> success | failure "src/bin.ts 내부의 clearAll()"'],
        interaction: 'runBatch()',
      },
    });
    expect(findImplementationLeaks(c).map((x) => x.token)).toEqual([
      'src/bin.ts',
      'clearAll()',
      'runBatch()',
    ]);
  });
  it('computed와 external만으로는 소유 상태를 충족하지 않는다', () => {
    const c = concept({ state: { managed: base.state.managed.slice(1) } });
    expect(checkConceptQuality(c, known).deficiencies).toEqual([
      expect.stringContaining('no managed state'),
    ]);
  });
  it.each([
    [false, true, 0],
    [false, false, 5],
    [true, true, 5],
    [true, false, 5],
  ] as const)('원자 여부가 출발 %s, 대상 %s일 때 다섯 칸에만 적용한다', (atomic, target, count) => {
    const c = concept({
      atomic,
      state: { managed: ['formal: 저장: @delete'] },
      actions: {
        allow: ['formal: @delete.없애기()', 'formal: @trash.검사()'],
        restrict: ['delete가 처리할 때에는 취소를 막는다'],
        interaction: 'notify',
      },
      principle: {
        immutableRules: ['formal: always: @delete.유효(대상)'],
        operationalPrinciple: 'formal: after 지우기(): @delete.삭제()',
      },
    });
    const targets = [{ slug: 'delete', atomic: target }, { slug: 'notify' }, c];
    expect(findConceptReferences(c, targets)).toHaveLength(count);
    expect(checkConceptQuality(c, targets).ok).toBe(count === 0);
  });
  it('허용된 규칙의 신구판 참조와 sync는 양방향 비교하고 문자열은 제외한다', () => {
    const others = (slug: string, atomic = false) =>
      concept({ slug, atomic, actions: {}, sync: [], principle: {} });
    const versions = new Map([
      [
        'trash',
        [
          concept({ sync: [], actions: { allow: ['clean으로 옮기는 동작을 요청한다'] } }),
          concept(),
        ],
      ],
      ['delete', [others('delete'), others('delete', true)]],
      ['notify', [others('notify')]],
      ['clean', [others('clean', true)]],
      ['unregistered', [others('unregistered', true)]],
    ]);
    expect(computeCompareScopeFrom('trash', versions, {}).reasons).toEqual({
      delete: ['names'],
      notify: ['names'],
      clean: ['names'],
    });
    for (const slug of ['delete', 'notify', 'clean'])
      expect(computeCompareScopeFrom(slug, versions, {}).reasons.trash).toContain('named-by');
  });
  it('시그니처·sync의 분류와 길이를 검사하고 반복된 계약을 찾는다', () => {
    const warnings = findShapeWarnings(
      concept({
        category: ['role'],
        sync: [{ ...base.sync[0], then: [`알림("${'가'.repeat(201)}")`] }],
      })
    );
    expect(warnings.join(' ')).toContain('actions.signatures');
    expect(warnings.join(' ')).toContain('sync[0].then[0]');
    const pairs = scanDuplicates([concept(), concept({ slug: 'other' })]).pairs;
    for (const field of ['actions.signatures[0]', 'sync[0].then[0]', 'actions.allow[0]'])
      expect(
        pairs.some((p) => p.a.field === field && p.b.field === field && p.similarity === 1)
      ).toBe(true);
  });
});
