// @concept:concept-shape @concept:globally-unique-slug @concept:settled-status @concept:concept-provenance
// 개념 본문의 스키마를 검증한다.
// 검증 대상 규칙 ↔ 시나리오:
//  - globally-unique-slug 불변 "이름표는 소문자·숫자·붙임표만으로 이루어진다"
//    → 잘못된 slug를 거부한다
//  - globally-unique-slug 불변 "예약어는 어떤 경우에도 실제 개념이나 기능의 이름표가 될 수 없다"
//    → 예약어 slug(constructor/__proto__/none)를 거부한다
//  - globally-unique-slug 허용 "묶음 구조와 무관하게 이름표만으로 개념이나 기능을 찾아가는 것"
//    → 유효한 group 값을 허용하고 group 경로 traversal은 거부한다 (묶음은 주소일 뿐 탈출구가 아니다)
//  - settled-status 구성요소[0] "초록: 검증된 기준 — 코드가 따라야 할 약속" / 구성요소[1] "노랑: 검토 중인
//    초안" / 구성요소[2] "빨강: AI 추측 또는 미승인"
//    → status 기본값은 red / green·pending을 허용 / 알 수 없는 status 값을 거부한다
//  - concept-scope 불변 "개념에는 자기가 관리하는 대상과 그 대상을 바꾸는 행동이 각각 하나 이상 있다"
//    → 관리 대상을 본문 칸으로 받는다 (없던 본문은 빈 값으로 그대로 읽힌다)
//  - concept-scope 불변[2] "개념에는 목적이 이루어지는 전형적인 한 장면이 한 문장으로 적혀 있다" + 허용[2] "…
//    한 문장으로 적어 개념을 읽는 입구로 삼는 것"
//    → 작동 원리를 본문 칸으로 받는다
//  - concept-provenance 불변 "모든 개념은 근거를 하나 이상 밝힌다"
//    → sources 기본값은 빈 배열(옛 개념 본문도 그대로 읽힌다)
//  - concept-provenance 정의 "모든 개념은 자신이 어디서 왔는지 코드 자리·참고자료 좌표·사람의 결정 가운데 하나
//    이상으로 밝힌다"
//    → kind가 code/reference/decision 셋 중 하나가 아니면 거부한다
//  - concept-provenance 구성요소[2] "사람의 결정: 코드에도 참고자료에도 없이 판단해 정했다는 기록과 그 판단이
//    무엇에 기댔는지의 요약" → decision은 path 없이도 허용되지만 supports는 필수다
//  - concept-provenance 정의 "코드 자리·참고자료 좌표"는 path로 가리킨다
//    → code/reference는 path가 비면 거부한다
//  - "유효한 개념을 파싱하고 기본값을 채운다", "category가 비면·알 수 없는 값이면 거부한다"는
//    개념 본문이 갖춰야 할 형식으로, settled-status 불변 "지킬 수 있는 규칙이 실제로 적혀 있을 것"의
//    형식 쪽 최소치에 해당한다.
import { describe, it, expect } from 'vitest';
import { ConceptSchema, parseConcept } from '../../src/schema/concept.js';

const valid = {
  slug: 'admin-role',
  group: 'auth',
  category: ['role'],
  title: 'Admin Role',
  description: { definition: '운영자 권한 계층' },
  purpose: { reason: '리소스 배분' },
  actions: { allow: ['역할 지정'], restrict: ['직접 개발 불가'] },
  principle: { immutableRules: ['모든 변경은 감사 로그'] },
};

describe('ConceptSchema', () => {
  it('유효한 개념을 파싱하고 기본값을 채운다', () => {
    const c = parseConcept(valid);
    expect(c.slug).toBe('admin-role');
    expect(c.category).toEqual(['role']);
    expect(c.relations.related).toEqual([]); // 기본값
    expect(c.codeLinks).toEqual([]);
    expect(c.state.managed).toEqual([]); // 기본값 — 옛 개념 본문도 그대로 읽힌다
    expect(c.principle.operationalPrinciple).toBe(''); // 기본값
  });
  it('관리 대상과 작동 원리를 본문 칸으로 받는다', () => {
    const c = parseConcept({
      ...valid,
      state: { managed: ['부여된 역할 목록'] },
      principle: { ...valid.principle, operationalPrinciple: '역할을 주면 그 자원만 열린다' },
    });
    expect(c.state.managed).toEqual(['부여된 역할 목록']);
    expect(c.principle.operationalPrinciple).toBe('역할을 주면 그 자원만 열린다');
  });
  it('잘못된 slug를 거부한다', () => {
    expect(() => parseConcept({ ...valid, slug: 'Admin Role' })).toThrow();
  });
  it('예약어 slug(constructor/__proto__/none)를 거부한다 (보안 C-1 · none 마커 예약)', () => {
    expect(() => parseConcept({ ...valid, slug: 'constructor' })).toThrow();
    expect(() => parseConcept({ ...valid, slug: 'prototype' })).toThrow();
    expect(() => parseConcept({ ...valid, slug: 'none' })).toThrow(); // @concept:none 마커와 충돌 방지
  });
  it('category가 비면 거부한다', () => {
    expect(() => parseConcept({ ...valid, category: [] })).toThrow();
  });
  it('알 수 없는 category 값을 거부한다', () => {
    expect(() => parseConcept({ ...valid, category: ['nope'] })).toThrow();
  });
  it('group 경로 traversal을 거부한다 (C2)', () => {
    expect(() => parseConcept({ ...valid, group: '../../../tmp/evil' })).toThrow();
    expect(() => parseConcept({ ...valid, group: '../../etc' })).toThrow();
    expect(() => parseConcept({ ...valid, group: '/abs/path' })).toThrow();
  });
  it('유효한 group 값을 허용한다 (C2)', () => {
    expect(() => parseConcept({ ...valid, group: 'auth' })).not.toThrow();
    expect(() => parseConcept({ ...valid, group: 'auth/admin' })).not.toThrow();
    expect(() => parseConcept({ ...valid, group: '' })).not.toThrow();
    expect(() => parseConcept({ ...valid, group: 'my-group/sub-section' })).not.toThrow();
  });
  it('status 기본값은 red(미승인)이다', () => {
    expect(parseConcept(valid).status).toBe('red');
  });
  it('status green을 허용한다', () => {
    expect(parseConcept({ ...valid, status: 'green' }).status).toBe('green');
  });
  it('status pending을 허용한다', () => {
    expect(parseConcept({ ...valid, status: 'pending' }).status).toBe('pending');
  });
  it('알 수 없는 status 값을 거부한다', () => {
    expect(() => parseConcept({ ...valid, status: 'yellow' })).toThrow();
  });
  it('sources 기본값은 빈 배열이다(옛 개념 본문도 그대로 읽힌다)', () => {
    expect(parseConcept(valid).sources).toEqual([]);
  });
  it('code/reference/decision 근거를 받는다', () => {
    const c = parseConcept({
      ...valid,
      sources: [
        {
          kind: 'code',
          path: 'src/drift/hash.ts',
          locator: 'contractHash()',
          supports: '계약 필드만 해시한다',
        },
        {
          kind: 'reference',
          path: 'concept-centric-software-design.md',
          locator: 'p.12',
          supports: '개념은 혼자 서야 한다',
        },
        { kind: 'decision', locator: '2026-09-12 설계', supports: '위조 방지 출구가 필요하다' },
      ],
    });
    expect(c.sources).toHaveLength(3);
    expect(c.sources[2].kind).toBe('decision');
    expect(c.sources[2].path).toBe(''); // 기본값
  });
  it('알 수 없는 kind 값을 거부한다', () => {
    expect(() =>
      parseConcept({ ...valid, sources: [{ kind: 'guess', path: 'x', supports: 'y' }] })
    ).toThrow();
  });
  it('code/reference 근거는 path가 비면 거부한다', () => {
    expect(() =>
      parseConcept({ ...valid, sources: [{ kind: 'code', path: '', supports: 'x' }] })
    ).toThrow();
    expect(() =>
      parseConcept({ ...valid, sources: [{ kind: 'reference', path: '  ', supports: 'x' }] })
    ).toThrow();
  });
  it('decision 근거는 supports가 비면 거부한다', () => {
    expect(() =>
      parseConcept({ ...valid, sources: [{ kind: 'decision', locator: 'today' }] })
    ).toThrow();
  });
  it('decision 근거는 path 없이 허용된다', () => {
    expect(() =>
      parseConcept({
        ...valid,
        sources: [{ kind: 'decision', locator: 'today', supports: '사람이 정함' }],
      })
    ).not.toThrow();
  });
});

describe('형식 표기 구조 [규칙: 형식 칸의 판·이름·sync]', () => {
  const sync = { name: '동기화', when: '보관()', then: ['알림()'] };
  it('기존 평문 접두어는 문법으로 해석하지 않으며 빈 선택 배열은 쓰지 않는다', () => {
    const c = parseConcept({
      ...valid,
      typeParameters: [],
      sync: [],
      actions: { signatures: [], allow: ['formal: 이것은 평문이다.'] },
    });
    expect(c.actions.allow).toEqual(['formal: 이것은 평문이다.']);
    expect(JSON.stringify(c)).not.toMatch(/notationVersion|sync|signatures|typeParameters/);
  });
  it.each([
    { notationVersion: 2 },
    { atomic: 1 },
    { typeParameters: ['T'] },
    { actions: { signatures: ['A() -> success'] } },
    { sync: [sync] },
    { notationVersion: 1, typeParameters: ['가', '가'.normalize('NFD')] },
    { notationVersion: 1, sync: [sync, sync] },
    { notationVersion: 1, sync: [{ ...sync, then: [] }] },
  ])('미지원 판, 판 누락, 중복 이름과 빈 호출 목록을 거부한다 %o', (over) => {
    expect(ConceptSchema.safeParse({ ...valid, ...over }).success).toBe(false);
  });
});
