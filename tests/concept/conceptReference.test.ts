// @concept:concept-scope
// 규칙 문장에 남은 다른 개념 이름(findConceptReferences)을 검증한다.
// 검증 대상 규칙 ↔ 시나리오:
//  - concept-scope 독립성 — 규칙 다섯 칸에서 다른 개념을 부르는 것은 비원자→원자에 한한다.
//    → 원자 표시가 없는 다른 개념의 이름은 결격이다. 역할 경계와 사건 연결은 예외다.
//    → 자기 자신의 이름은 찾지 않는다 (자기 참조는 기대는 것이 아니다)
//    → 품질 최소치에서 결격으로 잡힌다
//  - "다른 이름의 일부로 겹쳐 든 조각은 찾지 않는다"는 개념 규칙이 아니라 이 판정이
//    오탐 없이 결정론적이어야 한다는 이 함수의 계약이다.
//  - concept-scope 불변 "다른 개념을 가리키지 않는다는 제한은 … 설명·목적·관리 대상·행동·규칙·작동 원리·
//    상호작용·관련 개념 목록 어디에나 적용한다. 자기 참조는 허용하고 … 근거 칸은 이 제한에 들지 않는다"
//    → 2판 개념의 그 칸에 다른 개념 이름표가 나오면 E_CONCEPT_REFERENCE 결격(명세 C16), 근거 칸·자기 이름표는
//    결격이 아니다(C16-대조), 원자 예외가 없다, 형식 항목의 점 붙은 이름은 표기 결격 하나로만 알린다
//  - concept-shape 불변 "옛 표기 판 문서는 … 옛 판의 표기 규칙을 따른다. 새 판에서 바뀐 규칙(… 다른 개념을
//    가리키지 않음 등)에 어긋난 곳은 … 고칠 곳으로 알린다" + settled-status 불변 "옛 표기 판 문서는 그 판의
//    기준으로 따지고, 새 판 기준에만 어긋난 것으로는 승격을 막지 않는다"
//    → 1판 문서의 허용되던 참조·상호작용·관련 목록·행동 선언·sync의 이름표는 W_V1_REFERENCE 경고(결격 아님),
//    지금 결격인 참조에는 경고를 겹쳐 내지 않는다
import { describe, it, expect } from 'vitest';
import {
  conceptReferenceIssues,
  findConceptReferences,
  v1ReferenceWarnings,
} from '../../src/concept/conceptReference.js';
import { checkConceptQuality } from '../../src/concept/quality.js';
import { parseConcept } from '../../src/schema/concept.js';
import { passwordKo, readDoc, withSection, type Doc } from './v2Samples.js';

const OTHERS = ['settled-status', 'governance-mode', 'scope', 'concept-scope'];

function makeConcept(over: Record<string, unknown> = {}) {
  return parseConcept({
    slug: 'concept-scope',
    category: ['behavior'],
    title: 'T',
    description: { definition: '정의' },
    purpose: { reason: '이유' },
    state: { managed: ['개념 자격 판정 결과'] },
    actions: { allow: [], restrict: [] },
    principle: { immutableRules: [], operationalPrinciple: '전형적인 장면 하나' },
    ...over,
  });
}

describe('findConceptReferences', () => {
  it('허용 행동에 적힌 다른 개념 이름을 찾아낸다', () => {
    const found = findConceptReferences(
      makeConcept({ actions: { allow: ['신호등(settled-status)을 따라 올리는 것'] } }),
      OTHERS
    );
    expect(found).toEqual([{ field: 'actions.allow[0]', slug: 'settled-status' }]);
  });

  it('제한 행동·불변 규칙·작동 원리도 함께 훑는다', () => {
    const found = findConceptReferences(
      makeConcept({
        actions: { restrict: ['governance-mode가 약할 때 건너뛰는 것'] },
        principle: {
          immutableRules: ['settled-status가 초록일 때만 판정한다'],
          operationalPrinciple: 'governance-mode를 읽어 판단한다',
        },
      }),
      OTHERS
    );
    expect(found.map((f) => f.field)).toEqual([
      'actions.restrict[0]',
      'principle.immutableRules[0]',
      'principle.operationalPrinciple',
    ]);
  });

  it('상호작용 자리의 다른 개념 이름은 찾지 않는다 — 맞물림을 적는 자리다', () => {
    const found = findConceptReferences(
      makeConcept({
        actions: { allow: ['규칙 하나'], interaction: '신호등(settled-status)과는 시점이 다르다' },
      }),
      OTHERS
    );
    expect(found).toEqual([]);
  });

  it('자기 자신의 이름은 찾지 않는다', () => {
    const found = findConceptReferences(
      makeConcept({ actions: { allow: ['concept-scope 기준을 그대로 적용하는 것'] } }),
      OTHERS
    );
    expect(found).toEqual([]);
  });

  it('다른 이름의 일부로 겹쳐 든 조각은 찾지 않는다', () => {
    // 'scope'는 개념 이름이지만 'concept-scope' 안에 겹쳐 든 것은 참조가 아니다.
    const found = findConceptReferences(
      makeConcept({
        slug: 'other-concept',
        actions: { allow: ['concept-scope 기준을 그대로 적용하는 것'] },
      }),
      OTHERS
    );
    expect(found).toEqual([{ field: 'actions.allow[0]', slug: 'concept-scope' }]);
  });

  it('아는 개념 이름이 없으면 아무것도 찾지 않는다', () => {
    expect(
      findConceptReferences(makeConcept({ actions: { allow: ['settled-status를 본다'] } }), [])
    ).toEqual([]);
  });

  it('품질 최소치에서 결격으로 잡힌다 (경고가 아니라 결격)', () => {
    const c = makeConcept({ actions: { allow: ['settled-status를 따라 올리는 것'] } });
    const r = checkConceptQuality(c, OTHERS);
    expect(r.ok).toBe(false);
    expect(r.deficiencies.join(' ')).toContain('settled-status');
  });

  it('입력 개념 객체를 변경하지 않는다(불변)', () => {
    const c = makeConcept({ actions: { allow: ['settled-status를 본다'] } });
    const before = JSON.stringify(c);
    findConceptReferences(c, OTHERS);
    expect(JSON.stringify(c)).toBe(before);
  });
});

const KNOWN_V2 = ['password', 'comment', 'post'];
const where = (issues: readonly { code?: string; field: string; position: number }[]) =>
  issues.map((i) => `${i.code} ${i.field}:${i.position}`);
const v2Issues = (
  doc: Doc,
  known: readonly (string | { slug: string; atomic?: boolean })[] = KNOWN_V2
) => conceptReferenceIssues(readDoc(doc), known);

describe('2판 개념의 다른 개념 참조 (E_CONCEPT_REFERENCE)', () => {
  it('C16 상호작용에 다른 개념 이름표를 쓰면 결격이고 이름표가 나온 자리를 알린다', () => {
    const doc = withSection(passwordKo, 'actions', { interaction: '댓글은 comment가 다룬다' });
    const issues = v2Issues(doc);
    expect(where(issues)).toEqual(['E_CONCEPT_REFERENCE actions.interaction:5']);
    expect(issues[0].message).toContain(
      '다른 개념 comment를 가리킵니다 — 개념 사이 연결은 기능의 맞물림에 적습니다'
    );
    expect(issues[0].message).toContain('일반 낱말');
    const quality = checkConceptQuality(readDoc(doc), KNOWN_V2);
    expect(quality.ok).toBe(false);
    expect(quality.deficiencies).toContain(`actions.interaction:5 — ${issues[0].message}`);
  });

  it('D47 일반 낱말도 이름표와 같으면 바꿔 쓰도록 알리고 긴 낱말의 일부는 세지 않는다', () => {
    const c = readDoc({
      ...passwordKo,
      notationLanguage: 'en',
      description: { definition: 'A user signs in.', example: 'Two users sign in.' },
    });
    const issues = conceptReferenceIssues(c, ['user'], 'en');
    expect(where(issues)).toEqual(['E_CONCEPT_REFERENCE description.definition:3']);
    expect(issues[0].message).toContain('References concept user');
    expect(issues[0].message).toContain('rephrase');
  });

  it('C16-대조 근거 칸에 쓴 다른 개념 이름표는 보지 않는다', () => {
    const doc = {
      ...passwordKo,
      sources: [{ kind: 'decision', supports: '댓글은 comment가 다룬다' }],
    };
    expect(v2Issues(doc)).toEqual([]);
    expect(checkConceptQuality(readDoc(doc), KNOWN_V2)).toMatchObject({
      ok: true,
      deficiencies: [],
    });
  });

  it('C16-대조 자기 이름표는 어느 칸에 나와도 참조로 세지 않는다', () => {
    const doc = withSection(passwordKo, 'actions', {
      interaction: 'password 밖의 일은 다루지 않는다',
    });
    expect(v2Issues(doc)).toEqual([]);
    expect(checkConceptQuality(readDoc(doc), KNOWN_V2).ok).toBe(true);
  });

  it('설명·목적·기준 줄의 글·관련 개념 목록도 보고, 원자 개념도 예외가 아니다', () => {
    const doc = {
      ...withSection(passwordKo, 'actions', {
        allow: [
          '설정(u, p) 조건: 충분히강함(p)',
          'plain: 충분히강함: post 규칙처럼 여덟 글자 이상',
        ],
      }),
      description: { definition: '사용자를 확인한다 (comment 아님)' },
      purpose: { reason: '이유', benefits: ['post를 지킨다'] },
      relations: { related: ['comment'] },
    };
    expect(where(v2Issues(doc, ['password', { slug: 'post', atomic: true }, 'comment']))).toEqual([
      'E_CONCEPT_REFERENCE description.definition:12',
      'E_CONCEPT_REFERENCE purpose.benefits[0]:1',
      'E_CONCEPT_REFERENCE actions.allow[1]:15',
      'E_CONCEPT_REFERENCE relations.related[0]:1',
    ]);
  });

  it('형식 항목의 점 붙은 이름은 표기 결격 하나로만 알린다 (참조 결격을 겹쳐 내지 않는다)', () => {
    const doc = withSection(passwordKo, 'actions', { allow: ['post.삭제(u)'] });
    expect(v2Issues(doc)).toEqual([]);
    const quality = checkConceptQuality(readDoc(doc), KNOWN_V2);
    expect(quality.deficiencies.filter((d) => d.startsWith('actions.allow[0]'))).toHaveLength(1);
    expect(quality.deficiencies.join('\n')).toContain('개념 사이 연결은 기능의 맞물림에');
  });

  it('1판 문서와 모르는 판에는 2판 참조 결격을 내지 않고 무너지지 않는다', () => {
    expect(v2Issues({ ...passwordKo, notationVersion: 1, notationLanguage: undefined })).toEqual(
      []
    );
    const unknown = readDoc({
      ...passwordKo,
      notationVersion: 3,
      actions: { interaction: 'comment' },
    });
    expect(conceptReferenceIssues(unknown, KNOWN_V2)).toEqual([]);
    expect(v1ReferenceWarnings(unknown, KNOWN_V2)).toEqual([]);
    expect(() => checkConceptQuality(unknown, KNOWN_V2)).not.toThrow();
  });
});

describe('1판 문서의 2판 이전 경고 (W_V1_REFERENCE)', () => {
  const formal = (over: Record<string, unknown>) =>
    parseConcept({
      slug: 'trash',
      category: ['behavior'],
      title: '휴지통',
      notationVersion: 1,
      description: { definition: '복구 가능한 항목을 관리한다' },
      purpose: { reason: '잘못 지운 항목을 복원한다' },
      state: { managed: ['formal: 보관: 항목 -> 참거짓'] },
      actions: { allow: ['formal: @delete.삭제(대상)'] },
      principle: { operationalPrinciple: '항목을 복구하면 원래 위치로 돌아간다' },
      sources: [{ kind: 'decision', supports: '시범' }],
      ...over,
    });
  const ATOMIC = [{ slug: 'delete', atomic: true }, 'settled-status', 'governance-mode'];

  it('허용되던 비원자→원자 참조는 결격이 아니라 경고다', () => {
    const c = formal({});
    expect(findConceptReferences(c, ATOMIC)).toEqual([]);
    const warnings = v1ReferenceWarnings(c, ATOMIC);
    expect(where(warnings)).toEqual(['W_V1_REFERENCE actions.allow[0]:9']);
    expect(warnings[0].message).toBe('2판으로 옮길 때 delete 참조를 기능의 맞물림으로 뺍니다');
    const quality = checkConceptQuality(c, ATOMIC);
    expect(quality.ok).toBe(true);
    expect(quality.warnings).toContain(`actions.allow[0]:9 — ${warnings[0].message}`);
  });

  it('행동 선언·sync의 @이름표와 설명·목적·상호작용·관련 목록의 이름표도 경고한다', () => {
    const c = formal({
      description: { definition: 'delete와 구별한다' },
      purpose: { reason: 'settled-status와 무관하게 복원한다' },
      actions: {
        allow: [],
        signatures: ['비우기(대상: @delete) -> success'],
        interaction: '신호등(settled-status)과는 시점이 다르다',
      },
      sync: [{ name: '알림', when: '비우기(대상)', then: ['@delete.삭제(대상)'] }],
      relations: { related: ['governance-mode'] },
    });
    expect(where(v1ReferenceWarnings(c, ATOMIC))).toEqual([
      'W_V1_REFERENCE description.definition:1',
      'W_V1_REFERENCE purpose.reason:1',
      'W_V1_REFERENCE actions.signatures[0]:9',
      'W_V1_REFERENCE sync[0].then[0]:1',
      'W_V1_REFERENCE actions.interaction:5',
      'W_V1_REFERENCE relations.related[0]:1',
    ]);
    for (const locale of ['ko', 'en'] as const) {
      const messages = v1ReferenceWarnings(c, ATOMIC, locale).map((issue) => issue.message);
      expect(messages[0]).toContain(locale === 'ko' ? '이름표' : 'slug');
      expect(messages[1]).toContain(locale === 'ko' ? '이름표' : 'slug');
      expect(messages[2]).toContain(locale === 'ko' ? '타입' : 'type');
      expect(messages[3]).toContain(locale === 'ko' ? '맞물림' : 'sync');
      expect(messages[4]).toContain(locale === 'ko' ? '경계' : 'boundary');
      expect(messages[5]).toContain(locale === 'ko' ? '목록' : 'list');
    }
  });

  it('지금 결격인 참조에는 경고를 겹쳐 내지 않는다', () => {
    const c = makeConcept({ actions: { allow: ['settled-status를 따라 올리는 것'] } });
    expect(findConceptReferences(c, OTHERS)).toEqual([
      { field: 'actions.allow[0]', slug: 'settled-status' },
    ]);
    expect(v1ReferenceWarnings(c, OTHERS)).toEqual([]);
  });
});
