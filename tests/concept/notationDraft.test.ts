// @concept:concept-shape @concept:concept-scope
// 규칙 → 시나리오 (형식 표기 2판 문법 명세 10-5 "1판 → 2판 대응표", notation-draft의 바탕)
// concept-shape 불변 "형식 표기의 예약어는 프로젝트 언어의 예약어 표로 쓰고 … 그 언어의 표로 읽는다" →
//   1판 형식 항목을 ko·en 표로 옮기고(`if` → 조건:/where:, `null` → 없음/none, `after E: C` → ko `E 뒤: C`),
//   2판이 결과 이름을 요구하는 자리(작동 원리 마지막 사건·`success`)에 기본 이름(완료·done)을 쓴다.
// concept-shape 불변 "행동 선언에는 … 실패가 아닌 결과 갈래 … 저마다 이름" → `-> success(T)`는 `→ 완료(T)`.
// concept-shape 불변 "옛 표기 판 문서는 계속 읽고 … 어긋난 곳은 … 새 판으로 옮길 때 고칠 곳으로 알린다" →
//   옮긴 뒤에도 2판 결격이 남는 항목(이름이 2판 예약어와 겹침 등)은 untranslated로 알린다.
// 2판 문서는 그대로 돌려주고, 모르는 판은 거부한다(초안을 지어내지 않는다).
import { describe, expect, it } from 'vitest';
import { buildNotationDraft } from '../../src/concept/notationDraft.js';
import { renderV2 } from '../../src/concept/notationRender.js';
import { parseNotation, type Grammar } from '../../src/concept/notationParser.js';
import { parseStoredConcept } from '../../src/schema/concept.js';
import { passwordEn, passwordKo, readDoc } from './v2Samples.js';

const v1ir = (kind: Grammar, text: string) => parseNotation(kind, text).ir;
const both = (kind: Grammar, text: string) => ({
  ko: renderV2(kind, v1ir(kind, text), 'ko'),
  en: renderV2(kind, v1ir(kind, text), 'en'),
});

describe('1판 형식 항목을 2판 원문으로 (명세 10-5)', () => {
  it.each<[Grammar, string, string, string]>([
    ['managed', '보관: 항목 -> 참거짓', '보관: 항목 → 참거짓', '보관: 항목 → 참거짓'],
    [
      'managed',
      'computed 개수: 목록 -> 수 = 세기(목록)',
      '계산 개수: 목록 → 수 = 세기(목록)',
      'computed 개수: 목록 → 수 = 세기(목록)',
    ],
    ['managed', 'external 시각: 시계', '입력 시각: 시계', 'external 시각: 시계'],
    [
      'managed',
      '상태: 글 -> {접수, 완료}[]?',
      '상태: 글 → {접수, 완료}[]?',
      '상태: 글 → {접수, 완료}[]?',
    ],
    ['allow', '보기(u, g) if 공개(g)', '보기(u, g) 조건: 공개(g)', '보기(u, g) where: 공개(g)'],
    [
      'restrict',
      'forbid 삭제(u, g) if not (주인(g) = u or 관리자(u))',
      '금지 삭제(u, g) 조건: 아님 (주인(g) = u 또는 관리자(u))',
      'forbid 삭제(u, g) where: not (주인(g) = u or 관리자(u))',
    ],
    [
      'restrict',
      '설정(u, p) if 비밀번호(u) != null -> failure "이미 있음"',
      '설정(u, p) 조건: 비밀번호(u) ≠ 없음 → 실패 "이미 있음"',
      '설정(u, p) where: 비밀번호(u) ≠ none → failure "이미 있음"',
    ],
    [
      'immutableRules',
      'always: forall g in 목록(u): 주인(g) = u and true',
      '항상: 모든 g ∈ 목록(u): 주인(g) = u 그리고 참',
      'always: forall g in 목록(u): 주인(g) = u and true',
    ],
    [
      'immutableRules',
      'after 설정(u, p) -> failure "이미 있음": 비밀번호(u) <= p',
      '설정(u, p) → 실패 "이미 있음" 뒤: 비밀번호(u) ≤ p',
      'after 설정(u, p) → failure "이미 있음": 비밀번호(u) ≤ p',
    ],
    [
      'operationalPrinciple',
      'after 설정(u, p): 확인(u, p)',
      '설정(u, p) 뒤 확인(u, p) → 완료',
      'after 설정(u, p), 확인(u, p) → done',
    ],
    [
      'operationalPrinciple',
      'after 쓰기(g, s) -> success: 보기(g) -> success(s)',
      '쓰기(g, s) 뒤 보기(g) → 완료(s)',
      'after 쓰기(g, s), 보기(g) → done(s)',
    ],
    [
      'signatures',
      '꺼내기(대상: 항목, 키: 문자열) -> success(항목) | failure "없음"',
      '꺼내기(대상: 항목, 키: 문자열) → 완료(항목) | 실패 "없음"',
      '꺼내기(대상: 항목, 키: 문자열) → done(항목) | failure "없음"',
    ],
  ])('%s %s', (kind, text, ko, en) => {
    expect(both(kind, text)).toEqual({ ko, en });
    for (const [language, written] of [
      ['ko', ko],
      ['en', en],
    ] as const)
      expect(() => parseNotation(kind, written, { version: 2, language })).not.toThrow();
  });

  it('"같음" 줄은 옮긴 뒤에도 내부 표시가 같다 (10-4의 2)', () => {
    for (const [kind, text] of [
      ['restrict', '설정(u, p) if 비밀번호(u) != null -> failure "이미 있음"'],
      ['immutableRules', 'after 설정(u, p) -> success: 비밀번호(u) = p'],
      ['managed', '비밀번호: 사용자 -> 문자열'],
    ] as const) {
      const ko = renderV2(kind, v1ir(kind, text), 'ko');
      expect(parseNotation(kind, ko, { version: 2, language: 'ko' }).ir).toBe(v1ir(kind, text));
    }
  });
});

describe('buildNotationDraft', () => {
  const legacy = (over: Record<string, unknown> = {}) =>
    parseStoredConcept({
      slug: 'trash',
      category: ['behavior', 'feature'],
      title: '휴지통',
      notationVersion: 1,
      description: { definition: '복구 가능한 항목을 관리한다' },
      purpose: { reason: '잘못 지운 항목을 복원한다' },
      state: { managed: ['formal: 보관: 입력 -> 참거짓'] },
      actions: { allow: ['plain: 지운 사람만 꺼낸다'] },
      principle: { operationalPrinciple: '' },
      atomic: true,
      ...over,
    });

  it('2판 예약어와 겹친 이름은 옮긴 글을 두고 untranslated로 알린다', () => {
    const out = buildNotationDraft(legacy(), [], 'ko');
    expect(out.draft.state.managed).toEqual(['보관: 입력 → 참거짓']);
    expect(out.untranslated).toEqual([
      { field: 'state.managed[0]', text: '보관: 입력 → 참거짓', code: 'E_RESERVED_AS_NAME' },
    ]);
    // 두 표의 예약어는 모든 2판 문서에서 이름으로 쓸 수 없다(명세 D2) — en 문서에서도 남는다.
    expect(buildNotationDraft(legacy(), [], 'en').untranslated.map((u) => u.code)).toEqual([
      'E_KEYWORD_LANGUAGE',
    ]);
  });

  it('평문은 plain: 줄로 두고 목록으로 돌려주며, 빈 작동 원리는 빈 배열이고 분류 feature는 behavior로 합친다', () => {
    const out = buildNotationDraft(legacy(), [], 'ko');
    expect(out.draft.actions.allow).toEqual(['plain: 지운 사람만 꺼낸다']);
    expect(out.plain).toEqual([{ field: 'actions.allow[0]', text: '지운 사람만 꺼낸다' }]);
    expect(out.draft.principle.operationalPrinciple).toEqual([]);
    expect(out.draft.category).toEqual(['behavior']);
    expect(out.removed).toEqual(['atomic', 'category']);
    expect('atomic' in out.draft).toBe(false);
  });

  it('판 표시 없는 문서는 모든 규칙 항목을 평문 줄로 옮긴다 (명세 8-4)', () => {
    const out = buildNotationDraft(
      legacy({ notationVersion: undefined, atomic: undefined }),
      [],
      'ko'
    );
    expect(out.from).toBeNull();
    expect(out.draft.state.managed).toEqual(['plain: formal: 보관: 입력 -> 참거짓']);
    expect(out.draft.actions.allow).toEqual(['plain: plain: 지운 사람만 꺼낸다']);
  });

  it('입력 개념을 바꾸지 않는다', () => {
    const c = legacy();
    const before = JSON.stringify(c);
    buildNotationDraft(c, [], 'ko');
    expect(JSON.stringify(c)).toBe(before);
  });

  it('2판 문서는 그대로 돌려주고, 모르는 판은 프로젝트 언어 문구로 거부한다', () => {
    const v2 = readDoc(passwordKo);
    expect(buildNotationDraft(v2, [], 'ko')).toMatchObject({ from: 2, draft: v2, plain: [] });
    expect(() => buildNotationDraft(legacy({ notationVersion: 3 }), [], 'ko')).toThrow(
      '지원하지 않는 표기 판 3입니다'
    );
    expect(() => buildNotationDraft(legacy({ notationVersion: 3 }), [], 'en')).toThrow(
      /Unsupported notationVersion 3/
    );
  });

  it('2판 문서는 문서 언어로 language·resultName을 낸다 — ko 프로젝트의 en 문서', () => {
    const en = readDoc(passwordEn);
    expect(buildNotationDraft(en, [], 'ko')).toMatchObject({
      from: 2,
      language: 'en',
      resultName: 'done',
      draft: en,
      issues: [],
    });
  });

  it('분류·관련 개념 목록이 원래 값과 달라지면 removed에 알린다 — 같으면 넣지 않는다', () => {
    // 지워진 개념처럼 아는 이름표가 아닌 항목은 references에 나오지 않으므로 removed가 유일한 알림이다.
    const out = buildNotationDraft(legacy({ relations: { related: ['gone'] } }), [], 'ko');
    expect(out.references).toEqual([]);
    expect(out.draft.relations.related).toEqual([]);
    expect(out.removed).toEqual(['atomic', 'category', 'relations.related']);
    const kept = buildNotationDraft(
      legacy({ category: ['behavior'], atomic: undefined }),
      [],
      'ko'
    );
    expect(kept.removed).toEqual([]);
  });
});

describe('buildNotationDraft — 초안을 그대로 쓰면 걸릴 결격 (issues)', () => {
  const passwordV1 = (over: Record<string, unknown> = {}) =>
    parseStoredConcept({
      slug: 'password',
      category: ['behavior'],
      title: '비밀번호',
      notationVersion: 1,
      description: { definition: '사용자를 비밀번호로 확인한다' },
      purpose: { reason: '비밀번호를 아는 사람만 그 사용자로 인정해야 한다' },
      state: { managed: ['formal: 비밀번호: 사용자 -> 문자열'] },
      actions: {
        signatures: ['설정(u: 사용자, p: 문자열) -> success | failure "이미 있음"'],
        allow: ['formal: 설정(u, p) if 충분히강함(p)'],
      },
      principle: {
        immutableRules: ['formal: after 설정(u, p) -> success: 비밀번호(u) = p'],
        operationalPrinciple: 'formal: after 설정(u, p): 설정(u, p) -> failure "이미 있음"',
      },
      ...over,
    });

  it('기준 줄 없는 판정 이름은 plain·untranslated가 비어도 issues에 나온다 (E_CRITERION_MISSING)', () => {
    const out = buildNotationDraft(passwordV1(), [], 'ko');
    expect(out.plain).toEqual([]);
    expect(out.untranslated).toEqual([]);
    const allow = out.draft.actions.allow[0];
    expect(allow).toBe('설정(u, p) 조건: 충분히강함(p)');
    expect(out.issues).toEqual([
      {
        field: 'actions.allow[0]',
        position: allow.indexOf('충분히강함') + 1,
        code: 'E_CRITERION_MISSING',
        message: '판정 이름 충분히강함의 기준 줄이 없습니다 — plain: 충분히강함: 한 문장',
      },
    ]);
  });

  it('기준 줄을 갖춘 문서는 issues가 비고, 선언 이름 중복과 다른 개념 참조는 issues에 싣는다', () => {
    const allow = ['formal: 설정(u, p) if 충분히강함(p)', '충분히강함: 여덟 글자 이상이다'];
    const clean = passwordV1({
      actions: { signatures: ['설정(u: 사용자, p: 문자열) -> success'], allow },
    });
    expect(buildNotationDraft(clean, ['session'], 'ko').issues).toEqual([]);
    const out = buildNotationDraft(
      passwordV1({
        description: { definition: '로그인한 사용자는 session이 기억한다' },
        actions: {
          signatures: ['설정(u: 사용자, p: 문자열) -> success', '비밀번호(u: 사용자) -> success'],
          allow,
        },
      }),
      ['session'],
      'en'
    );
    expect(out.issues.map((i) => `${i.code} ${i.field}:${i.position}`)).toEqual([
      'E_DUPLICATE_DECLARATION actions.signatures[1]:1',
      'E_CONCEPT_REFERENCE description.definition:11',
    ]);
    expect(out.issues[0].message).toBe('Duplicate state or action name: 비밀번호');
  });
});
