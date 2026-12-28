// @concept:drift-reconcile @concept:feature-spec-bridge
// 계약 지문(contractHash)이 무엇에 반응하고 무엇에 반응하지 않는지 검증한다.
// 검증 대상 규칙 ↔ 시나리오:
//  - drift-reconcile 구성요소 "지문: 약속 부분만 모아 만든 짧은 표식" → 동일 계약이면 동일 해시(결정론적)
//  - drift-reconcile 불변 "약속에 해당하는 항목 중 하나라도 값이 바뀌면 반드시 다른 지문이 나온다"
//    → 계약 필드(definition)가 바뀌면 해시가 바뀐다
//    → 계약 필드(관리 대상)가 바뀌면 해시가 바뀐다
//    → 계약 필드(작동 원리)가 바뀌면 해시가 바뀐다
//  - drift-reconcile 불변 "약속 밖 항목만 바뀐 경우에는 지문이 달라지지 않는다"
//    → 비계약 필드(title/status/analogy)가 바뀌어도 해시는 불변
//    → 비계약 필드(sources)가 바뀌어도 해시는 불변 — concept-provenance는 계약 밖 메타다
//  - drift-reconcile 불변 "상호작용 항목은 개념 사이의 역할 경계만 서술한다 — 코드가 지켜야 할 판정
//    규칙은 상호작용이 아니라 허용 행동·제한 행동·불변 규칙에 적는다"
//    → 상호작용만 바뀌어도 지문은 달라지지 않는다 (상호작용은 약속 밖이다)
//  - drift-reconcile 구성요소 "지문: 약속 부분만 모아 만든 짧은 표식 — 지문에는 계산 규칙의
//    판(version)이 함께 적혀, 판이 다른 지문끼리는 견주지 않는다"
//    → 지문이 현재 판 접두로 시작한다 / 접두 없는 옛 지문은 1판으로 읽는다
import { describe, it, expect } from 'vitest';
import {
  contractHash,
  contractHashV4,
  featureHash,
  hashVersion,
  CONTRACT_HASH_VERSION,
  sameContractHash,
} from '../../src/drift/hash.js';
import { parseFeature } from '../../src/schema/feature.js';
import { passwordKo, passwordEn, readDoc } from '../concept/v2Samples.js';
import { parseConcept } from '../../src/schema/concept.js';

const base = {
  slug: 'auth-token',
  category: ['behavior'],
  title: 'Auth Token',
  description: { definition: '토큰 발급', components: ['만료'] },
  purpose: { reason: '세션 유지' },
  actions: { allow: ['발급'], restrict: ['무한 만료'] },
  principle: { immutableRules: ['만료는 1시간'] },
};

describe('contractHash', () => {
  it('동일 계약이면 동일 해시(결정론적)', () => {
    expect(contractHash(parseConcept(base))).toBe(contractHash(parseConcept(base)));
  });
  it('계약 필드(definition)가 바뀌면 해시가 바뀐다', () => {
    const a = contractHash(parseConcept(base));
    const b = contractHash(
      parseConcept({ ...base, description: { ...base.description, definition: '바뀐 정의' } })
    );
    expect(a).not.toBe(b);
  });
  it('계약 필드(관리 대상)가 바뀌면 해시가 바뀐다', () => {
    const a = contractHash(parseConcept(base));
    const b = contractHash(parseConcept({ ...base, state: { managed: ['발급된 토큰 목록'] } }));
    expect(a).not.toBe(b);
  });
  it('계약 필드(작동 원리)가 바뀌면 해시가 바뀐다', () => {
    const a = contractHash(parseConcept(base));
    const b = contractHash(
      parseConcept({
        ...base,
        principle: { ...base.principle, operationalPrinciple: '로그인하면 토큰이 나온다' },
      })
    );
    expect(a).not.toBe(b);
  });
  it('비계약 필드(title/status/analogy)가 바뀌어도 해시는 불변', () => {
    const a = contractHash(parseConcept(base));
    const b = contractHash(
      parseConcept({
        ...base,
        title: '다른 제목',
        status: 'green',
        description: { ...base.description, analogy: '다른 비유' },
      })
    );
    expect(a).toBe(b);
  });
  it('비계약 필드(sources)가 바뀌어도 해시는 불변 — concept-provenance는 계약 밖 메타다', () => {
    const a = contractHash(parseConcept(base));
    const b = contractHash(
      parseConcept({
        ...base,
        sources: [{ kind: 'decision', locator: '오늘', supports: '테스트' }],
      })
    );
    expect(a).toBe(b);
  });
  it('상호작용만 바뀌어도 지문은 달라지지 않는다 — 역할 경계 서술은 약속 밖이다', () => {
    const a = contractHash(parseConcept(base));
    const b = contractHash(
      parseConcept({
        ...base,
        actions: { ...base.actions, interaction: '다른 개념과의 역할 경계' },
      })
    );
    expect(a).toBe(b);
  });
  it('지문은 현재 판 접두로 시작하고, 접두 없는 옛 지문은 1판으로 읽는다', () => {
    const h = contractHash(parseConcept(base));
    expect(h.startsWith(CONTRACT_HASH_VERSION + ':')).toBe(true);
    expect(hashVersion(h)).toBe(CONTRACT_HASH_VERSION);
    expect(hashVersion('abc123def456')).toBe(1);
  });
});

describe('4판 지문 [규칙: 약속이 달라질 때만 지문이 달라진다]', () => {
  const sync = { name: '링크', when: 'A(x) -> success', where: 'x > 0', then: ['B(x)', 'C(x)'] };
  const fields = {
    notationVersion: 1,
    typeParameters: ['T'],
    actions: { signatures: ['A(x: T) -> success'], allow: ['formal: A("x  y")'] },
    sync: [sync],
  };
  const hash = (extra: Record<string, unknown> = {}) =>
    contractHashV4(parseConcept({ ...base, ...fields, ...extra }));
  it('문서 판·sync 이름·토큰 사이 공백은 계약에서 제외한다', () => {
    expect(hash()).toMatch(/^4:/);
    expect(hash({ sync: [{ ...sync, name: '이름 변경', when: 'A ( x )  ->success' }] })).toBe(
      hash()
    );
    expect(
      hash({ actions: { allow: ['formal: A ( "x  y" ) '], signatures: ['A ( x : T )->success'] } })
    ).toBe(hash());
    expect(contractHash(parseConcept({ ...base, notationVersion: 1, atomic: false }))).toBe(
      contractHash(parseConcept(base))
    );
  });
  it('평문·형식은 구별하고 이스케이프만 적용한 문장은 같다', () => {
    const raw = 'formal: A()';
    const legacy = contractHash(parseConcept({ ...base, actions: { allow: [raw] } }));
    const v1 = (rule: string) =>
      contractHash(parseConcept({ ...base, notationVersion: 1, actions: { allow: [rule] } }));
    expect(v1(raw)).not.toBe(legacy);
    expect(v1('plain: ' + raw)).toBe(legacy);
  });
  it.each([
    { atomic: true },
    { typeParameters: ['X'] },
    { sync: [] },
    { sync: [{ ...sync, where: undefined }] },
    { sync: [{ ...sync, when: 'A(x) -> failure "거부"' }] },
    { sync: [{ ...sync, then: ['C(x)', 'B(x)'] }] },
    { actions: { ...fields.actions, signatures: ['A(x: T?) -> success'] } },
    { actions: { ...fields.actions, allow: ['formal: A("x y")'] } },
  ])('계약 값·리터럴 공백·순서 변화가 지문을 바꾼다 %o', (over) =>
    expect(hash(over)).not.toBe(hash())
  );
});

describe('5판 지문', () => {
  it('1판과 2판에서 같은 상태 선언은 같지만 평문과 이름이 붙은 결과는 구분한다', () => {
    const v1 = readDoc({
      ...base,
      notationVersion: 1,
      state: { managed: ['formal: 내용: 글 -> 문자열'] },
      actions: {},
      principle: { operationalPrinciple: 'formal: after 삭제(g): 삭제(g) -> failure "없는 글"' },
    });
    const v2 = readDoc({
      ...base,
      notationVersion: 2,
      notationLanguage: 'ko',
      state: { managed: ['내용: 글 → 문자열'] },
      actions: {},
      principle: { operationalPrinciple: ['삭제(g) 뒤 삭제(g) → 실패 "없는 글"'] },
    });
    expect(contractHash(v1)).toBe(contractHash(v2));
    expect(contractHash({ ...v1, state: { managed: ['내용: 글 -> 문자열'] } })).not.toBe(
      contractHash(v1)
    );
    expect(
      contractHash({
        ...v1,
        actions: { ...v1.actions, signatures: ['삭제(g: 글) -> success | failure "없는 글"'] },
      })
    ).not.toBe(
      contractHash({
        ...v2,
        actions: { ...v2.actions, signatures: ['삭제(g: 글) → 완료 | 실패 "없는 글"'] },
      })
    );
  });

  it('예약어와 기호만 다르면 같은 약속이다. 4판 기록은 원래 표기와 대조한다', () => {
    const ko = readDoc(passwordKo);
    const en = readDoc(passwordEn);
    expect(contractHash(ko)).toMatch(/^5:/);
    expect(contractHash(ko)).toBe(contractHash(en));
    expect(contractHashV4(ko)).not.toBe(contractHashV4(en));
    expect(sameContractHash(contractHashV4(ko), contractHash(ko), ko)).toBe(true);
    expect(sameContractHash(contractHashV4(ko), contractHash(en), en)).toBe(false);
    expect(sameContractHash(contractHashV4(ko), contractHash(ko))).toBe(false);
  });

  it('1판의 atomic과 sync는 빼고 타입 매개변수와 행동 선언은 구분한다', () => {
    const v1 = { ...base, notationVersion: 1 };
    const hash = (extra: Record<string, unknown>) =>
      contractHash(parseConcept({ ...v1, ...extra }));
    expect(hash({ atomic: true, sync: [{ name: '연결', when: 'A(x)', then: ['B(x)'] }] })).toBe(
      hash({})
    );
    expect(hash({ typeParameters: ['T'] })).not.toBe(hash({}));
    expect(hash({ actions: { ...base.actions, signatures: ['A(x: T) -> success'] } })).not.toBe(
      hash({})
    );
  });

  it('기능은 목적·부르는 이름·호출·장면을 구분하고 제목·경로·맞물림 이름은 무시한다', () => {
    const sync = { name: '삭제', when: '글.삭제(g)', then: ['댓글.지우기(g)'] };
    const feature = parseFeature({
      slug: 'post-delete',
      title: '글 삭제',
      notationVersion: 2,
      notationLanguage: 'ko',
      purpose: '함께 지운다',
      concepts: ['post', 'comment'],
      conceptNames: { 글: 'post', 댓글: 'comment' },
      syncs: [sync],
      operationalPrinciple: ['글.삭제(g) 뒤 댓글.지우기(g) → 완료'],
    });
    const hash = featureHash(feature);
    expect(hash).toMatch(/^5:/);
    expect(
      featureHash({
        ...feature,
        title: '다른 제목',
        codePaths: ['other.ts'],
        syncs: [{ ...sync, name: '다른 이름' }],
        notationLanguage: 'en',
        operationalPrinciple: ['after 글.삭제(g), 댓글.지우기(g) -> 완료'],
      })
    ).toBe(hash);
    expect(featureHash({ ...feature, purpose: '다른 목적' })).not.toBe(hash);
    expect(featureHash({ ...feature, conceptNames: { 글: 'comment', 댓글: 'post' } })).not.toBe(
      hash
    );
    expect(featureHash({ ...feature, syncs: [{ ...sync, then: ['댓글.보관(g)'] }] })).not.toBe(
      hash
    );
    expect(featureHash({ ...feature, operationalPrinciple: ['글.삭제(g) → 완료'] })).not.toBe(hash);
  });
});
