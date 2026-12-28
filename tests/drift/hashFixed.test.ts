// @concept:drift-reconcile
// 4판 계약 지문 고정값 — 형식 표기 2판을 읽게 된 뒤에도 1판·판 표시 없는 문서의 지문은 한 글자도 바뀌지 않는다.
// 검증 대상 규칙 ↔ 시나리오:
//  - drift-reconcile 구성요소 "지문: 약속 부분만 모아 만든 짧은 표식 — 지문에는 계산 규칙의 판(version)이 함께
//    적혀, 판이 다른 지문끼리는 견주지 않는다"
//    → 같은 판(4판)의 지문은 계산하는 엔진이 바뀌어도 같은 값이다. 기대값은 설치판 1.27.1 CLI(note-change)가
//      같은 견본 파일에 대해 기록한 지문이다 (1판 형식 항목·평문·접두어 없는 항목·깨진 형식 항목·시그니처·
//      타입 매개변수·sync·원자 여부가 든 견본과 판 표시 없는 평문 견본)
//  - drift-reconcile 불변 "약속에 해당하는 항목 중 하나라도 값이 바뀌면 반드시 다른 지문이 나온다"
//    → 2판 작동 원리는 여러 줄 전체가 지문에 든다
import { describe, it, expect } from 'vitest';
import { contractHash, contractHashV4, sameContractHash } from '../../src/drift/hash.js';
import { parseStoredConcept } from '../../src/schema/concept.js';

const v1Rich = {
  slug: 'trash',
  group: 'fixture',
  category: ['behavior'],
  title: '휴지통',
  atomic: true,
  notationVersion: 1,
  description: { definition: '삭제할 항목을 보관한다', components: ['보관함', '비우기'] },
  purpose: { reason: '복구할 수 있어야 한다' },
  sources: [{ kind: 'decision', supports: '시범' }],
  typeParameters: ['항목', 'T', 't'],
  state: {
    managed: [
      'formal: 보관: 항목 -> {비어있음, 들어있음}',
      'formal: computed 개수: 수 = count(보관)',
      'formal: external 용량: (수 -> 수?)[]',
      'plain: 손으로 적은 관리 대상',
    ],
  },
  actions: {
    signatures: [
      'emptyBin(대상: 항목, 범위: T?[]) -> success(항목[]) | failure "실패" | failure "미등록"',
    ],
    allow: [
      'formal: @delete.삭제(대상) if not (보관(대상) != 들어있음 or 용량 <= 0) and forall x in 목록: x in 보관',
      'plain: 평문 허용 규칙을 적는다',
      '접두어 없는 허용 규칙',
    ],
    restrict: [
      'formal: 비우기(대상) if 보관(대상) = 비어있음 -> failure "이미 비어 있음"',
      'formal: forbid 숨기기()',
      'formal: 문법이 깨진 항목(',
    ],
  },
  principle: {
    immutableRules: [
      'formal: after 비우기(대상) -> success: 보관(대상) = 비어있음',
      'formal: always: valid(-1.5e-2, true, false, null, "@unregistered")',
    ],
    operationalPrinciple: 'formal: after 넣기(대상) -> success(대상): 비우기(대상) -> success',
    lifecycle: ['넣기', '비우기'],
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

const plain = {
  slug: 'plain-doc',
  group: 'fixture',
  category: ['behavior'],
  title: '평문 문서',
  description: { definition: '판 표시 없는 평문 개념' },
  purpose: { reason: '옛 문서도 지문이 그대로여야 한다' },
  state: { managed: ['formal: 판 표시가 없으면 평문이다'] },
  actions: {
    allow: ['사용자는 항목을 넣을 수 있다'],
    restrict: ['plain: 남의 항목은 지울 수 없다'],
  },
  principle: {
    immutableRules: ['넣은 항목은 비우기 전까지 남는다'],
    operationalPrinciple: '항목을 넣고 비우면 보관함이 빈다',
  },
  sources: [{ kind: 'decision', supports: '지문 고정 견본' }],
};

describe('4판 계약 지문 고정값 (설치판 1.27.1과 같은 값)', () => {
  it.each([
    ['1판 형식 항목이 든 견본', v1Rich, '4:62bb389327b2'],
    ['판 표시 없는 평문 견본', plain, '4:51bf9e4face2'],
  ])('%s', (_name, doc, expected) => {
    const concept = parseStoredConcept(doc);
    expect(contractHashV4(concept)).toBe(expected);
    expect(sameContractHash(expected, contractHash(concept), concept)).toBe(true);
    const changed = parseStoredConcept({ ...doc, purpose: { reason: '달라진 목적' } });
    expect(sameContractHash(expected, contractHash(changed), changed)).toBe(false);
  });

  it('3판 평문을 그대로 인정하고 그 평문에 형식 선언을 덧붙이면 변경으로 본다', () => {
    const concept = parseStoredConcept(plain);
    const prior = '3:51bf9e4face2';
    expect(sameContractHash(prior, contractHash(concept), concept)).toBe(true);
    const changed = parseStoredConcept({
      ...plain,
      notationVersion: 1,
      typeParameters: ['T'],
      state: { managed: ['plain: ' + plain.state.managed[0]] },
      actions: { ...plain.actions, restrict: ['plain: ' + plain.actions.restrict[0]] },
    });
    expect(sameContractHash(prior, contractHash(changed), changed)).toBe(false);
  });

  it.each([contractHashV4, contractHash])(
    '2판 문서의 작동 원리 여러 줄이 모두 든다 (%s)',
    (hash) => {
      const v2 = {
        ...plain,
        notationVersion: 2,
        notationLanguage: 'ko',
        state: { managed: ['보관: 항목 → 수'] },
        actions: { allow: ['넣기(x)'] },
        principle: { operationalPrinciple: ['넣기(x) → 완료', '비우기(x) → 완료'] },
      };
      const first = hash(parseStoredConcept(v2));
      const changed = hash(
        parseStoredConcept({
          ...v2,
          principle: { operationalPrinciple: ['넣기(x) → 완료', '비우기(x) → 비움'] },
        })
      );
      expect(first.startsWith(hash === contractHashV4 ? '4:' : '5:')).toBe(true);
      expect(changed).not.toBe(first);
    }
  );
});
