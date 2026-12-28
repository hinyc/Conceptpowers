// @concept:feature-spec-bridge @concept:globally-unique-slug @concept:settled-status
// 기능은 개념 규칙을 복사하지 않고 행동·상태를 부른다. 맞물림 대조, 이름표 연결, 중복 경고를 확인한다.
import { describe, expect, it } from 'vitest';
import { parseConcept } from '../../src/schema/concept.js';
import { parseFeature } from '../../src/schema/feature.js';
import { checkFeature, featureContract } from '../../src/feature/check.js';

const concept = {
  category: ['behavior'],
  notationVersion: 2,
  notationLanguage: 'ko',
  description: { definition: '내용을 기록한다' },
  purpose: { reason: '이력을 남긴다' },
  principle: { operationalPrinciple: ['삭제(g) → 완료'] },
};
const post = parseConcept({
  ...concept,
  slug: 'post',
  title: '글',
  actions: { signatures: ['삭제(글) → 완료'] },
});
const comment = parseConcept({
  ...concept,
  slug: 'comment',
  title: '댓글',
  state: { managed: ['대상: 댓글 → 항목'] },
  actions: {
    signatures: [
      '삭제(댓글) → 완료',
      '달기(댓글, 항목) → 완료',
      '보기(댓글) → 보임(항목) | 실패 "없는 댓글"',
    ],
  },
});
const sync = {
  name: '글 지우면 댓글도 지움',
  when: '글.삭제(글)',
  where: '댓글.대상(댓글) = 글',
  then: ['댓글.삭제(댓글)'],
};
const feature = parseFeature({
  slug: 'post-delete',
  title: '글 지우기',
  notationVersion: 2,
  notationLanguage: 'ko',
  concepts: ['post', 'comment'],
  conceptNames: { 글: 'post', 댓글: 'comment' },
  syncs: [sync],
  operationalPrinciple: ['댓글.달기(c, g) 뒤 글.삭제(g) 뒤 댓글.보기(c) → 실패 "없는 댓글"'],
});
const concepts = [post, comment];
const check = (overrides: Partial<typeof sync>) =>
  checkFeature({ ...feature, syncs: [{ ...sync, ...overrides }] }, concepts);

describe('기능 맞물림 대조', () => {
  it('기능과 쓰는 개념의 언어는 서로 달라도 된다', () => {
    expect(check({})).toEqual([]);
    const en = {
      ...feature,
      notationLanguage: 'en' as const,
      operationalPrinciple: [
        'after 댓글.달기(c, g), after 글.삭제(g), 댓글.보기(c) → failure "없는 댓글"',
      ],
    };
    expect(checkFeature(en, concepts)).toEqual([]);
    expect(featureContract(en)).toBe(featureContract(feature));
  });
  it('F1 부르는 이름을 선언하지 않으면 각 항목 첫 지점만 지적한다', () => {
    const result = checkFeature({ ...feature, conceptNames: { 글: 'post' } }, concepts);
    expect(result.map((i) => [i.code, i.field, i.position])).toEqual([
      ['E_UNDECLARED_NAME', 'syncs[0].where', 1],
      ['E_UNDECLARED_NAME', 'syncs[0].then[0]', 1],
      ['E_UNDECLARED_NAME', 'operationalPrinciple[0]', 1],
    ]);
    expect(result[0].message).toBe('선언되지 않은 이름 댓글');
  });
  it.each<[Partial<typeof sync>, string, string, number]>([
    [{ then: [] }, 'E_EMPTY_THEN', 'then', 1],
    [{ then: ['삭제(댓글)'] }, 'E_UNDOTTED_CALL', 'then[0]', 1],
    [{ where: '댓글.대상(댓글, 글) = 글' }, 'E_ARITY', 'where', 1],
    [{ then: ['댓글.대상(댓글)'] }, 'E_NOT_ACTION', 'then[0]', 4],
    [{ where: '댓글.삭제(댓글) = 글' }, 'E_NOT_STATE', 'where', 4],
    [{ then: ['댓글.편집(댓글)'] }, 'E_UNKNOWN_MEMBER', 'then[0]', 4],
    [{ then: ['댓글.삭제(타인)'] }, 'E_UNBOUND_NAME', 'then[0]', 7],
    [{ where: '미등록' }, 'E_UNBOUND_NAME', 'where', 1],
    [{ when: 'plain: 판단: 예' }, 'E_PLAIN_IN_FEATURE', 'when', 1],
    [{ when: 'formal: 글.삭제(글)' }, 'E_LEGACY_PREFIX', 'when', 1],
    [{ where: '댓글.대상(댓글) = none' }, 'E_KEYWORD_LANGUAGE', 'where', 13],
    [{ name: ' ' }, 'E_SYNC_NAME', 'name', 1],
  ])('F2~F5 및 맞물림 제약 %j', (override, code, field, position) => {
    expect(check(override)[0]).toMatchObject({
      field: 'syncs[0].' + field,
      code,
      position,
      severity: 'error',
    });
  });
  it('쓰는 개념의 1판 형식 항목과 선언된 상수도 대조한다', () => {
    const old = parseConcept({
      ...post,
      notationVersion: 1,
      notationLanguage: undefined,
      principle: {},
      state: { managed: ['formal: 상태: 글 -> {삭제됨, 게시됨}'] },
      actions: { signatures: ['삭제(g: 글) -> success'] },
    });
    expect(
      checkFeature({ ...feature, syncs: [{ ...sync, then: ['글.삭제(삭제됨)'] }] }, [old, comment])
    ).toEqual([]);
  });
  it('이름표와 이름을 검사하고 같은 기능의 맞물림 이름은 NFC로 견준다', () => {
    expect(
      checkFeature(
        { ...feature, conceptNames: { 글: 'other', '두 낱말': 'post', where: 'comment' } },
        concepts
      )
        .slice(0, 3)
        .map((i) => i.code)
    ).toEqual(['E_NAME_NOT_IN_CONCEPTS', 'E_BAD_CONCEPT_NAME', 'E_BAD_CONCEPT_NAME']);
    expect(
      checkFeature(
        { ...feature, syncs: [sync, { ...sync, name: sync.name.normalize('NFD') + ' ' }] },
        concepts
      )[0]
    ).toMatchObject({ code: 'E_SYNC_NAME', field: 'syncs[1].name' });
  });
  it('다른 기능의 이름과 맞물림 제목이 달라도 같은 이름표의 맞물림은 경고한다', () => {
    const peer = {
      ...feature,
      slug: 'other',
      conceptNames: { 글: 'post', 덧글: 'comment' },
      syncs: [
        { ...sync, name: '별도 제목', where: '덧글.대상(댓글) = 글', then: ['덧글.삭제(댓글)'] },
      ],
    };
    expect(checkFeature(feature, concepts, [peer, feature])).toMatchObject([
      { code: 'W_SYNC_REPEATED', severity: 'warning', field: 'syncs[0].name' },
    ]);
    expect(featureContract(peer)).not.toBe(featureContract(feature));
    expect(featureContract({ ...feature, syncs: [{ ...sync, name: '다른 이름' }] })).toBe(
      featureContract(feature)
    );
  });
});
