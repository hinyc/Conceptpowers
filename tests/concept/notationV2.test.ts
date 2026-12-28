// @concept:concept-shape @concept:concept-scope
// 규칙 → 시나리오 (형식 표기 2판 문법 명세 11절 견본과 반례)
// concept-shape 불변 "규칙 칸은 모두 형식 표기로 쓴다 … 판정 이름 … 기준 줄" → 견본 결격 0, 기준 줄 없는 판정 이름·
//   부르지 않는 기준 줄·기준 줄 모양이 아닌 평문은 결격(C4·C5·C6), 2판 formal: 접두어 결격(C8).
// concept-shape 불변 "형식 표기의 예약어는 프로젝트 언어의 예약어 표로 쓰고 한 문서에 두 표를 섞지 않는다 …
//   그 언어의 표로 읽는다 … 타입 매개변수는 이름이 겹치지 않아야 한다" → ko·en 견본의 내부 표시가 같음(11-3),
//   두 표 섞기·언어 바꾸기·1판 낱말(C2·C3·C10·C13), 예약어를 이름으로(C12), notationLanguage 없음(C15).
// concept-shape 불변 "행동 선언에는 … 실패가 아닌 결과 갈래 하나 이상 … 저마다 이름" → C11, 갈래 중복, 선언 중복(C14).
// concept-shape 불변 "개념 사이의 사건 연결은 … 기능의 맞물림에 둔다" + concept-scope 제한 "개념 문서에서 다른 개념을
//   가리키는 것" → 개념 문서의 점 붙은 이름·@이름표 결격(C1·C7), 2판 개념의 atomic·sync·분류 feature 결격(C15),
//   기능 모드 파서가 맞물림 대조에 쓸 호출·묶인 이름을 낸다(11-4, F1·F3·F4·F5의 파서 몫).
// concept-scope 불변 "작동 원리에는 … 한 줄에 하나씩 적고 첫 줄을 목적을 이루는 장면으로" → 작동 원리 배열을
//   한 줄씩 읽고 칸 경로에 색인을 붙인다, 마지막 사건의 결과 필수.
// concept-shape 불변 "옛 표기 판 문서는 계속 읽고 옛 판의 표기 규칙을 따른다" → 모르는 판은 그 문서 하나의 결격.
import { describe, expect, it } from 'vitest';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseConcept, parseStoredConcept, type Concept } from '../../src/schema/concept.js';
import {
  flipMarkersToV2,
  notationEntries,
  notationIssues,
  notationWarnings,
  escapeLegacyMarkers,
} from '../../src/concept/notation.js';
import { parseNotation, NotationError } from '../../src/concept/notationParser.js';
import { listConceptEntries } from '../../src/store/conceptStore.js';
import { checkConceptQuality } from '../../src/concept/quality.js';
import { notationMessage, type NotationIssueCode } from '../../src/concept/notationMessages.js';

const passwordKo = {
  slug: 'password',
  category: ['behavior'],
  title: '비밀번호',
  notationVersion: 2,
  notationLanguage: 'ko',
  description: { definition: '사용자를 비밀번호로 확인한다' },
  purpose: { reason: '비밀번호를 아는 사람만 그 사용자로 인정해야 한다' },
  state: { managed: ['비밀번호: 사용자 → 문자열'] },
  actions: {
    signatures: [
      '설정(사용자, 비밀번호) → 완료 | 실패 "이미 있음"',
      '확인(사용자, 비밀번호) → 맞음 | 틀림',
    ],
    restrict: ['설정(u, p) 조건: 비밀번호(u) ≠ 없음 → 실패 "이미 있음"'],
  },
  principle: {
    immutableRules: ['설정(u, p) 뒤: 비밀번호(u) = p'],
    operationalPrinciple: ['설정(u, p) 뒤 확인(u, p) → 맞음', '확인(u, 다른값) → 틀림'],
  },
  sources: [{ kind: 'decision', supports: '계획 1-2 사용자 예시' }],
};

const passwordEn = {
  ...passwordKo,
  notationLanguage: 'en',
  state: { managed: ['비밀번호: 사용자 -> 문자열'] },
  actions: {
    signatures: [
      '설정(사용자, 비밀번호) -> 완료 | failure "이미 있음"',
      '확인(사용자, 비밀번호) → 맞음 | 틀림',
    ],
    restrict: ['설정(u, p) where: 비밀번호(u) != none → failure "이미 있음"'],
  },
  principle: {
    immutableRules: ['after 설정(u, p): 비밀번호(u) = p'],
    operationalPrinciple: ['after 설정(u, p), 확인(u, p) → 맞음', '확인(u, 다른값) → 틀림'],
  },
};

const IR_11_3 = {
  'state.managed[0]': '비밀번호 : 사용자 → 문자열',
  'actions.signatures[0]': '설정 ( 사용자 , 비밀번호 ) → 완료 | #KW_FAILURE "이미 있음"',
  'actions.signatures[1]': '확인 ( 사용자 , 비밀번호 ) → 맞음 | 틀림',
  'actions.restrict[0]':
    '설정 ( u , p ) #KW_WHERE : 비밀번호 ( u ) ≠ #KW_NONE → #KW_FAILURE "이미 있음"',
  'principle.immutableRules[0]': '#KW_AFTER 설정 ( u , p ) : 비밀번호 ( u ) = p',
  'principle.operationalPrinciple[0]': '#KW_AFTER 설정 ( u , p ) , 확인 ( u , p ) → 맞음',
  'principle.operationalPrinciple[1]': '확인 ( u , 다른값 ) → 틀림',
};

const post = {
  slug: 'post',
  category: ['behavior'],
  title: '글',
  notationVersion: 2,
  notationLanguage: 'ko',
  description: { definition: '쓰고 지울 수 있는 글' },
  purpose: { reason: '쓴 글을 다시 지울 수 있어야 한다' },
  state: { managed: ['내용: 글 → 문자열'] },
  actions: {
    signatures: ['쓰기(글, 문자열) → 완료', '삭제(글) → 완료 | 실패 "없는 글"'],
    restrict: ['삭제(g) 조건: 내용(g) = 없음 → 실패 "없는 글"'],
  },
  principle: {
    immutableRules: ['삭제(g) 뒤: 내용(g) = 없음'],
    operationalPrinciple: ['쓰기(g, s) 뒤 삭제(g) → 완료'],
  },
  sources: [{ kind: 'decision', supports: '문법 명세 견본' }],
};

const comment = {
  slug: 'comment',
  category: ['behavior'],
  title: '댓글',
  notationVersion: 2,
  notationLanguage: 'ko',
  typeParameters: ['항목'],
  description: { definition: '어떤 항목에 다는 짧은 글' },
  purpose: { reason: '항목마다 의견을 남길 수 있어야 한다' },
  state: { managed: ['대상: 댓글 → 항목'] },
  actions: {
    signatures: [
      '달기(댓글, 항목) → 완료',
      '삭제(댓글) → 완료 | 실패 "없는 댓글"',
      '보기(댓글) → 보임(항목) | 실패 "없는 댓글"',
    ],
    restrict: ['보기(c) 조건: 대상(c) = 없음 → 실패 "없는 댓글"'],
  },
  principle: {
    immutableRules: ['달기(c, t) 뒤: 대상(c) = t', '삭제(c) 뒤: 대상(c) = 없음'],
    operationalPrinciple: [
      '달기(c, t) 뒤 보기(c) → 보임(t)',
      '달기(c, t) 뒤 삭제(c) 뒤 보기(c) → 실패 "없는 댓글"',
    ],
  },
  sources: [{ kind: 'decision', supports: '문법 명세 견본' }],
};

const featureKo = {
  when: '글.삭제(글)',
  where: '댓글.대상(댓글) = 글',
  then: ['댓글.삭제(댓글)'],
  principle: '댓글.달기(c, g) 뒤 글.삭제(g) 뒤 댓글.보기(c) → 실패 "없는 댓글"',
  principleEn: 'after 댓글.달기(c, g), after 글.삭제(g), 댓글.보기(c) → failure "없는 댓글"',
};

type Doc = Record<string, unknown>;
const read = (doc: Doc): Concept => parseStoredConcept(doc);
const withActions = (over: Doc) => ({ ...passwordKo, actions: { ...passwordKo.actions, ...over } });
const withPrinciple = (over: Doc) => ({
  ...passwordKo,
  principle: { ...passwordKo.principle, ...over },
});
const where = (doc: Doc) =>
  notationIssues(read(doc)).map((i) => `${i.code} ${i.field}:${i.position}`);
const irOf = (doc: Doc, locale: 'ko' | 'en' = 'ko') =>
  Object.fromEntries(notationEntries(read(doc), locale).map((e) => [e.field, e.parsed?.ir]));
const feature = (
  kind: 'when' | 'where' | 'then' | 'operationalPrinciple',
  text: string,
  en = false
) => parseNotation(kind, text, { version: 2, language: en ? 'en' : 'ko', mode: 'feature' });
const parseError = (run: () => unknown): NotationError => {
  try {
    run();
  } catch (error) {
    if (error instanceof NotationError) return error;
    throw error;
  }
  throw new Error('expected a notation error');
};

describe('형식 표기 2판 견본 (명세 11-1 ~ 11-4)', () => {
  it('11-1 ko 비밀번호 견본은 표기 결격 0, 경고 0이다', () => {
    expect(notationIssues(read(passwordKo))).toEqual([]);
    expect(notationWarnings(read(passwordKo))).toEqual([]);
    expect(() => parseConcept(passwordKo)).not.toThrow();
  });
  it('11-2 en 견본은 결격 0이고 11-3 표대로 11-1과 같은 내부 표시를 낸다', () => {
    expect(notationIssues(read(passwordEn), [], 'en')).toEqual([]);
    expect(irOf(passwordKo)).toEqual(IR_11_3);
    expect(irOf(passwordEn)).toEqual(IR_11_3);
  });
  it('11-3 1판 형식 항목도 같은 내부 표시를 낸다 (4판 정규화는 그대로)', () => {
    const v1 = parseStoredConcept({
      ...passwordKo,
      notationVersion: 1,
      notationLanguage: undefined,
      state: { managed: ['formal: 비밀번호: 사용자 -> 문자열'] },
      actions: {
        restrict: ['formal: 설정(u, p) if 비밀번호(u) != null -> failure "이미 있음"'],
      },
      principle: { immutableRules: ['formal: after 설정(u, p) -> success: 비밀번호(u) = p'] },
    });
    const ir = Object.fromEntries(notationEntries(v1).map((e) => [e.field, e.parsed]));
    expect(ir['state.managed[0]']?.ir).toBe(IR_11_3['state.managed[0]']);
    expect(ir['actions.restrict[0]']?.ir).toBe(IR_11_3['actions.restrict[0]']);
    expect(ir['principle.immutableRules[0]']?.ir).toBe(IR_11_3['principle.immutableRules[0]']);
    expect(ir['actions.restrict[0]']?.normalized).toBe(
      '설정 ( u , p ) if 비밀번호 ( u ) != null -> failure "이미 있음"'
    );
  });
  it('11-4 쓰는 개념 post·comment는 결격 0이다', () => {
    expect(notationIssues(read(post))).toEqual([]);
    expect(notationIssues(read(comment))).toEqual([]);
    expect(notationWarnings(read(comment))).toEqual([]);
  });
  it('11-4 기능 맞물림·작동 원리는 기능 모드로 읽히고 ko·en 작동 원리의 내부 표시가 같다', () => {
    const when = feature('when', featureKo.when);
    const condition = feature('where', featureKo.where);
    const then = feature('then', featureKo.then[0]);
    expect(when.ir).toBe('글 . 삭제 ( 글 )');
    expect(when.bound).toEqual(['글']);
    expect(condition.ir).toBe('댓글 . 대상 ( 댓글 ) = 글');
    expect(condition.bound).toEqual(['댓글', '글']);
    expect(then.ir).toBe('댓글 . 삭제 ( 댓글 )');
    expect(then.calls).toEqual([
      { name: '삭제', target: '댓글', arity: 1, offset: 0, nameOffset: 3, role: 'action' },
    ]);
    const expected =
      '#KW_AFTER 댓글 . 달기 ( c , g ) , #KW_AFTER 글 . 삭제 ( g ) , 댓글 . 보기 ( c ) → #KW_FAILURE "없는 댓글"';
    expect(feature('operationalPrinciple', featureKo.principle).ir).toBe(expected);
    expect(feature('operationalPrinciple', featureKo.principleEn, true).ir).toBe(expected);
  });
});

describe('형식 표기 2판 반례 (명세 11-5, 파서·notationIssues 몫)', () => {
  it('C1 개념 규칙에 글.삭제(글)을 넣으면 점 붙은 이름 결격과 맞물림 안내를 낸다', () => {
    const [issue] = notationIssues(read(withActions({ allow: ['글.삭제(글)'] })));
    expect(issue).toMatchObject({ code: 'E_DOTTED_NAME', field: 'actions.allow[0]', position: 1 });
    expect(issue.message).toContain('개념 사이 연결은 기능의 맞물림에');
    expect(issue.message).toContain('글.삭제');
  });
  it.each([
    [
      'C2 두 표 섞기',
      withActions({ restrict: ['설정(u, p) where: 비밀번호(u) ≠ 없음 → 실패 "이미 있음"'] }),
      'E_KEYWORD_LANGUAGE actions.restrict[0]:10',
    ],
    [
      'C4 기준 줄 없는 판정 이름',
      withActions({ allow: ['설정(u, p) 조건: 충분히강함(p)'] }),
      'E_CRITERION_MISSING actions.allow[0]:14',
    ],
    [
      'C5 아무도 부르지 않는 기준 줄',
      withPrinciple({
        immutableRules: [
          ...passwordKo.principle.immutableRules,
          'plain: 잠김: 다섯 번 연달아 틀리면 잠긴다',
        ],
      }),
      'E_CRITERION_UNUSED principle.immutableRules[1]:8',
    ],
    [
      'C6 기준 줄 모양이 아닌 평문',
      withActions({ allow: ['plain: 비밀번호는 안전하게 다룬다'] }),
      'E_PLAIN_NOT_CRITERION actions.allow[0]:8',
    ],
    ['C7 @이름표', withActions({ allow: ['@post.삭제(글)'] }), 'E_AT_REFERENCE actions.allow[0]:1'],
    [
      'C8 2판 formal: 접두어',
      { ...passwordKo, state: { managed: ['formal: 비밀번호: 사용자 → 문자열'] } },
      'E_LEGACY_PREFIX state.managed[0]:1',
    ],
    [
      'C9 띄어 쓴 이름',
      withPrinciple({
        operationalPrinciple: ['설정(u, p) 뒤 확인(u, p) → 맞음', '확인(u, 다른 값) → 틀림'],
      }),
      'E_SPACE_IN_NAME principle.operationalPrinciple[1]:10',
    ],
    [
      'C10 1판 낱말 if',
      withActions({ restrict: ['설정(u, p) if 비밀번호(u) ≠ 없음 → 실패 "이미 있음"'] }),
      'E_LEGACY_WORD actions.restrict[0]:10',
    ],
    [
      'C11 실패 갈래뿐인 행동',
      withActions({
        signatures: [...passwordKo.actions.signatures, '지우기(사용자) → 실패 "없음"'],
      }),
      'E_NO_SUCCESS_BRANCH actions.signatures[2]:12',
    ],
    [
      'C12 예약어를 이름으로',
      { ...passwordKo, state: { managed: ['조건: 사용자 → 문자열'] } },
      'E_RESERVED_AS_NAME state.managed[0]:1',
    ],
    [
      'C13 ko 문서의 in',
      withPrinciple({ immutableRules: ['항상: 모든 x in 목록: 참'] }),
      'E_KEYWORD_LANGUAGE principle.immutableRules[0]:10',
    ],
    [
      'C14 상태·행동 이름 중복',
      withActions({ signatures: [...passwordKo.actions.signatures, '설정(사용자) → 완료'] }),
      'E_DUPLICATE_DECLARATION actions.signatures[2]:1',
    ],
  ])('%s → 적힌 코드와 칸:위치가 첫 결격이다', (_name, doc, expected) => {
    expect(where(doc)[0]).toBe(expected);
    expect(() => parseConcept(doc)).toThrow();
  });
  it('C3 언어만 en으로 바꾸면 ko 예약어 자리마다 첫 자리를 알린다', () => {
    expect(where({ ...passwordKo, notationLanguage: 'en' })).toEqual([
      'E_KEYWORD_LANGUAGE actions.restrict[0]:10',
      'E_KEYWORD_LANGUAGE principle.immutableRules[0]:10',
      'E_KEYWORD_LANGUAGE principle.operationalPrinciple[0]:10',
      'E_KEYWORD_LANGUAGE actions.signatures[0]:22',
    ]);
  });
  it('C4-고침 판정 이름의 기준 줄을 더하면 결격 0이다', () => {
    const doc = withActions({
      allow: [
        '설정(u, p) 조건: 충분히강함(p)',
        'plain: 충분히강함: 여덟 글자 이상이고 글자 종류가 둘 이상이면 충분히 강하다',
      ],
    });
    expect(notationIssues(read(doc))).toEqual([]);
    const criterion = notationEntries(read(doc)).find((e) => e.criterion)?.criterion;
    expect(criterion?.ir).toBe(
      '#KW_CRITERION 충분히강함 : "여덟 글자 이상이고 글자 종류가 둘 이상이면 충분히 강하다"'
    );
  });
  it('C15 2판 개념의 atomic·sync·분류 feature·언어 없음은 문서 칸 결격이다', () => {
    const { notationLanguage: _language, ...rest } = passwordKo;
    const doc = {
      ...rest,
      atomic: true,
      sync: [{ name: 'x', when: '설정(u, p)', then: ['확인(u, p)'] }],
      category: ['feature'],
    };
    expect(where(doc)).toEqual([
      'E_LANGUAGE notationLanguage:1',
      'E_ATOMIC_V2 atomic:1',
      'E_SYNC_IN_CONCEPT sync:1',
      'E_CATEGORY_FEATURE category[0]:1',
    ]);
  });
  it('F1·F3·F4·F5 기능 모드 파서는 맞물림 대조가 쓸 점 앞 이름·인자 수·위치를 낸다', () => {
    const at = (text: string, kind: 'where' | 'then' = 'then') =>
      feature(kind, text).calls.map(({ target, name, arity, offset, nameOffset }) => ({
        target,
        name,
        arity,
        offset,
        nameOffset,
      }));
    // F1 점 앞 이름 댓글은 syncs[0].where:1 · then[0]:1 · operationalPrinciple[0]:1
    expect(at(featureKo.where, 'where')[0]).toMatchObject({ target: '댓글', offset: 0 });
    expect(feature('operationalPrinciple', featureKo.principle).calls[0]).toMatchObject({
      target: '댓글',
      offset: 0,
    });
    // F3 점 없는 호출은 target이 없다
    expect(at('삭제(댓글)')).toEqual([
      { target: undefined, name: '삭제', arity: 1, offset: 0, nameOffset: 0 },
    ]);
    // F4 인자 2개
    expect(at('댓글.대상(댓글, 글) = 글', 'where')[0]).toMatchObject({ arity: 2, offset: 0 });
    // F5 점 뒤 이름 자리 (syncs[0].then[0]:4)
    expect(at('댓글.대상(댓글)')[0]).toMatchObject({ name: '대상', nameOffset: 3 });
  });
});

describe('형식 표기 2판 문법 세부', () => {
  const issues = (doc: Doc, locale: 'ko' | 'en' = 'ko') =>
    notationIssues(read(doc), [], locale).map((i) => `${i.code} ${i.field}:${i.position}`);
  it.each([
    ['폭 없는 공백은 토큰이 아니다', ['확인(u,\u200bp) → 틀림'], 'E_TOKEN'],
    ['사유가 비면 결격', ['확인(u, p) → 실패 "  "'], 'E_EMPTY_REASON'],
    ['마지막 사건은 결과를 적는다', ['설정(u, p) 뒤 확인(u, p)'], 'E_SYNTAX'],
    ['1판 낱말 null', ['확인(u, null) → 틀림'], 'E_LEGACY_WORD'],
    ['1판 낱말 success', ['확인(u, p) → success'], 'E_LEGACY_WORD'],
    ['참·거짓이 아닌 값은 혼자 설 수 없다', ['확인(u, p) → 틀림 뒤'], 'E_SYNTAX'],
  ])('작동 원리: %s', (_name, lines, code) => {
    const [first] = notationIssues(read(withPrinciple({ operationalPrinciple: lines })));
    expect(first.code).toBe(code);
    expect(first.field).toBe('principle.operationalPrinciple[0]');
  });
  it('작동 원리 문자열 하나도 받고 그때 칸 경로에 색인이 없다', () => {
    const doc = withPrinciple({ operationalPrinciple: '확인(u, 다른 값) → 틀림' });
    expect(issues(doc)[0]).toBe('E_SPACE_IN_NAME principle.operationalPrinciple:10');
    expect(notationEntries(read(withPrinciple({ operationalPrinciple: '' })))).toHaveLength(5);
  });
  it('조건의 우선순위·모든·속함·비교 철자를 내부 표시로 맞춘다', () => {
    const ko = parseNotation(
      'immutableRules',
      '항상: 아님 a(x) = 1 그리고 b 또는 (모든 y ∈ 목록: y ∈ 집합 그리고 y ≤ 3)',
      { version: 2, language: 'ko' }
    );
    const en = parseNotation(
      'immutableRules',
      'always: not a(x) = 1 and b or (forall y in 목록: y in 집합 and y <= 3)',
      { version: 2, language: 'en' }
    );
    const expected =
      '#KW_ALWAYS : #KW_NOT a ( x ) = 1 #KW_AND b #KW_OR ( #KW_FORALL y #KW_IN 목록 : y #KW_IN 집합 #KW_AND y ≤ 3 )';
    expect(ko.ir).toBe(expected);
    expect(en.ir).toBe(expected);
    expect(ko.predicates.map((p) => p.name)).toEqual(['b']);
    expect(ko.names.filter((n) => n.slot === 'forall').map((n) => n.name)).toEqual(['y']);
  });
  it('상태 머리·행동 매개변수 두 꼴·값 모음을 선언으로 낸다', () => {
    const computed = parseNotation('managed', '계산 개수: 수 = 보관수(목록)', { version: 2 });
    expect(computed.ir).toBe('#KW_COMPUTED 개수 : 수 = 보관수 ( 목록 )');
    expect(computed.owned).toBe(false);
    const external = parseNotation('managed', 'external 강도: {엄격, 표준}?', {
      version: 2,
      language: 'en',
    });
    expect(external.ir).toBe('#KW_EXTERNAL 강도 : { 엄격 , 표준 } ?');
    expect(external.declared[0]).toMatchObject({ state: 'external', constants: ['엄격', '표준'] });
    const relation = parseNotation('managed', '마감: 문서 → 사용자 -> (수 → 수?)[]', {
      version: 2,
    });
    expect(relation.declared[0]).toMatchObject({ name: '마감', arity: 2, state: 'owned' });
    const signature = parseNotation('signatures', '보내기(받는이: 사용자, 문장) → 보냄(수)', {
      version: 2,
    });
    expect(signature.ir).toBe('보내기 ( 받는이 : 사용자 , 문장 ) → 보냄 ( 수 )');
    expect(signature.declared[0]).toMatchObject({ name: '보내기', kind: 'action', arity: 2 });
  });
  it.each([
    ['managed', '계산: 수', 'E_RESERVED_AS_NAME', 0],
    ['managed', '항목: 문서.상태', 'E_DOTTED_NAME', 4],
    ['signatures', '보내기() → 완료 | 실패 "x" | 실패 "x"', 'E_DUPLICATE_BRANCH', 22],
    ['signatures', '보내기() → 완료 | 완료', 'E_DUPLICATE_BRANCH', 13],
    ['allow', `${'f('.repeat(200)}x${')'.repeat(200)}`, 'E_NESTING', 258],
    ['restrict', '금지 숨기기() 조건: 참', undefined, 0],
    ['restrict', '금지 숨기기() 조건', 'E_SYNTAX', 11],
    ['allow', '확인(u) 조건: "문자"', 'E_SYNTAX', 14],
    ['allow', '확인(u) 조건: a < b < c', 'E_SYNTAX', 16],
    ['typeParameters', '그리고', 'E_RESERVED_AS_NAME', 0],
  ] as const)('%s "%s" → %s', (kind, text, code, offset) => {
    if (code === undefined) {
      expect(parseNotation(kind, text, { version: 2 }).ir).toBe(
        '#KW_FORBID 숨기기 ( ) #KW_WHERE : #KW_TRUE'
      );
      return;
    }
    const error = parseError(() => parseNotation(kind, text, { version: 2 }));
    expect([error.code, error.offset]).toEqual([code, offset]);
  });
  it('기능 모드는 점 붙은 이름을 호출로만 받는다', () => {
    const error = parseError(() => feature('where', '댓글.대상 = 글'));
    expect([error.code, error.detail]).toEqual(['E_SYNTAX', ['(']]);
    expect(feature('where', '댓글.있음() 그리고 아님 c').predicates.map((p) => p.name)).toEqual([
      'c',
    ]);
    expect(feature('then', '알림.보내기(c)').bound).toEqual([]);
  });
  it('결격 메시지는 프로젝트 언어로, 예약어는 문서 언어 표의 철자로 적는다', () => {
    const doc = withActions({ restrict: ['설정(u, p) where: 비밀번호(u) ≠ 없음 → 실패 "x"'] });
    expect(notationIssues(read(doc), [], 'ko')[0].message).toBe(
      'where는 en 표의 예약어입니다 — 이 문서(ko)는 조건'
    );
    expect(notationIssues(read(doc), [], 'en')[0].message).toBe(
      'where is a reserved word of the en table — this document (ko) uses 조건'
    );
    const reserved = { ...passwordKo, state: { managed: ['조건: 사용자 → 문자열'] } };
    expect(notationIssues(read(reserved))[0].message).toBe('예약어 조건은 이름으로 쓸 수 없습니다');
    const legacy = withPrinciple({ operationalPrinciple: ['확인(u, p) → success'] });
    expect(notationIssues(read(legacy))[0].message).toBe(
      '1판 낱말 success — 2판은 결과 이름(예: 완료)'
    );
    expect(notationIssues(read(legacy), [], 'en')[0].message).toBe(
      'Version 1 word success — use a result name (e.g. 완료)'
    );
  });
  it('notationLanguage가 없으면 결격이고 프로젝트 언어 표로 읽어 다른 결격도 알린다', () => {
    const { notationLanguage: _language, ...rest } = passwordEn;
    expect(issues(rest, 'en')).toEqual(['E_LANGUAGE notationLanguage:1']);
    expect(issues(rest, 'ko')[1]).toBe('E_KEYWORD_LANGUAGE actions.restrict[0]:10');
  });
  it('기준 줄은 이름마다 하나이고 이름도 예약어 규칙을 따른다', () => {
    const criteria = (lines: string[]) =>
      issues(withActions({ allow: ['설정(u, p) 조건: 충분히강함(p)', ...lines] }));
    expect(criteria(['plain: 충분히강함: 첫 기준', 'plain:  충분히강함 : 둘째 기준'])).toEqual([
      'E_CRITERION_DUPLICATE actions.allow[2]:9',
    ]);
    expect(criteria(['plain: 충분히강함: 기준', 'plain: 설정: 선언된 이름'])).toEqual([
      'E_CRITERION_UNUSED actions.allow[2]:8',
    ]);
    expect(criteria(['plain: 그리고: 예약어'])[0]).toBe('E_RESERVED_AS_NAME actions.allow[1]:8');
    expect(criteria(['plain: where: 다른 표'])[0]).toBe('E_KEYWORD_LANGUAGE actions.allow[1]:8');
    expect(criteria(['plain: null: 1판 낱말'])[0]).toBe('E_LEGACY_WORD actions.allow[1]:8');
    expect(criteria(['plain: 충분히강함: 두\n줄'])[0]).toBe(
      'E_PLAIN_NOT_CRITERION actions.allow[1]:8'
    );
  });
  it('자리 표시·선언된 상태는 판정 이름이 아니고, 문법 오류가 있으면 판정 이름 검사를 건너뛴다', () => {
    const doc = withPrinciple({
      immutableRules: [
        '설정(u, p) 뒤: 비밀번호(u) = p',
        '항상: 모든 x ∈ 목록: x 그리고 비밀번호 그리고 유효(x)',
        '확인(u, p) → 틀림(q) 뒤: q 또는 잠김',
      ],
    });
    expect(issues(doc)).toEqual([
      'E_CRITERION_MISSING principle.immutableRules[1]:31',
      'E_CRITERION_MISSING principle.immutableRules[2]:26',
    ]);
    const broken = withActions({ allow: ['설정(u, p) 조건: 충분히강함(p'] });
    expect(issues(broken)).toEqual(['E_SYNTAX actions.allow[0]:21']);
  });
  it('조건에 혼자 선 행동 이름은 판정 이름이고, 선언된 이름의 기준 줄로는 고칠 수 없다', () => {
    const bare = withPrinciple({ immutableRules: ['항상: 확인'] });
    expect(issues(bare)).toEqual(['E_CRITERION_MISSING principle.immutableRules[0]:5']);
    const named = withPrinciple({ immutableRules: ['항상: 확인', 'plain: 확인: 맞게 확인한다'] });
    expect(issues(named)).toEqual(['E_CRITERION_UNUSED principle.immutableRules[1]:8']);
    expect(issues(withPrinciple({ immutableRules: ['항상: 비밀번호'] }))).toEqual([]);
  });
  it('2판 품질 하한은 형식 장면이 한 줄 이상 있어야 작동 원리로 센다', () => {
    const quality = (operationalPrinciple: unknown) =>
      checkConceptQuality(read(withPrinciple({ operationalPrinciple }))).deficiencies.filter((d) =>
        d.startsWith('no operational principle')
      );
    expect(quality([])).toHaveLength(1);
    expect(quality('')).toHaveLength(1);
    expect(quality(['plain: 맞음: 비밀번호가 같으면 맞다'])).toHaveLength(1);
    expect(quality(['확인(u, p) → 맞음'])).toEqual([]);
  });
  it('선언된 행동·상태를 다른 인자 수로 부르면 경고만 한다', () => {
    const doc = withPrinciple({
      immutableRules: ['설정(u) 뒤: 비밀번호(u, p) = p'],
      operationalPrinciple: ['설정(u, p) 뒤 확인(u, p) → 맞음'],
    });
    expect(notationIssues(read(doc))).toEqual([]);
    expect(notationWarnings(read(doc)).map((w) => `${w.field}:${w.position} ${w.message}`)).toEqual(
      [
        'principle.immutableRules[0]:1 설정은 인자 2개를 받습니다 (1개)',
        'principle.immutableRules[0]:10 비밀번호는 인자 1개를 받습니다 (2개)',
      ]
    );
    expect(notationWarnings(read(doc), 'en')[0].message).toBe('설정 takes 2 arguments (got 1)');
    expect(notationWarnings(read({ ...passwordKo, notationVersion: 1 }))).toEqual([]);
  });
  it('2판 타입 매개변수도 이름이 겹치면 결격이다', () => {
    expect(issues({ ...comment, typeParameters: ['항목', '항목'] })).toEqual([
      'E_DUPLICATE_NAME typeParameters[1]:1',
    ]);
  });
});

describe('판 표시와 판 올리기', () => {
  const v1 = {
    slug: 'trash',
    category: ['behavior'],
    title: '휴지통',
    notationVersion: 1,
    description: { definition: '삭제할 항목을 보관한다' },
    purpose: { reason: '복구할 수 있어야 한다' },
    state: { managed: ['formal: 보관: 항목 -> 수', 'plain: 손으로 적은 대상', '접두어 없음'] },
    actions: { allow: ['formal: 비우기(x)'], restrict: ['plain: 숨기기: 남이 못 보게 한다'] },
    principle: {
      immutableRules: ['formal: always: 참여(x)'],
      operationalPrinciple: '넣으면 남는다',
    },
  };
  it('모르는 판은 그 문서 하나의 결격이고 개념 목록 읽기는 무너지지 않는다', async () => {
    const doc = { ...passwordKo, notationVersion: 3 };
    expect(notationIssues(read(doc))).toEqual([
      {
        field: 'notationVersion',
        position: 1,
        code: 'E_VERSION',
        message: '지원하지 않는 표기 판 3입니다 — notationVersion은 1 또는 2입니다',
      },
    ]);
    const root = mkdtempSync(join(tmpdir(), 'cp-v3-'));
    try {
      const dir = join(root, 'docs/conceptpowers/concepts/data/auth');
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, 'password.json'), JSON.stringify(doc));
      writeFileSync(join(dir, 'post.json'), JSON.stringify(post));
      const entries = await listConceptEntries(root);
      expect(entries.map((e) => e.concept.slug).sort()).toEqual(['password', 'post']);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
  it('1판·판 표시 없는 문서의 notationLanguage·배열 작동 원리는 결격이다', () => {
    expect(where({ ...v1, notationLanguage: 'ko' })).toEqual(['E_V1_FIELD notationLanguage:1']);
    const { notationVersion: _version, ...none } = v1;
    expect(
      where({ ...none, principle: { ...v1.principle, operationalPrinciple: ['한 줄', '두 줄'] } })
    ).toEqual(['E_V1_FIELD principle.operationalPrinciple:1']);
  });
  it('2판으로 올릴 때 올리기 전과 같은 항목만 접두어를 뒤집는다', () => {
    const before = read(v1);
    const next = read({
      ...v1,
      notationVersion: 2,
      notationLanguage: 'ko',
      actions: { ...v1.actions, allow: ['formal: 비우기(x)', '새로 쓴 비우기(x)'] },
    });
    const flipped = flipMarkersToV2(before, next);
    expect(flipped.state.managed).toEqual([
      '보관: 항목 -> 수',
      'plain: 손으로 적은 대상',
      'plain: 접두어 없음',
    ]);
    expect(flipped.actions.allow).toEqual(['비우기(x)', '새로 쓴 비우기(x)']);
    expect(flipped.actions.restrict).toEqual(['plain: 숨기기: 남이 못 보게 한다']);
    expect(flipped.principle.immutableRules).toEqual(['always: 참여(x)']);
    expect(flipped.principle.operationalPrinciple).toEqual(['plain: 넣으면 남는다']);
    expect(next.state.managed[0]).toBe('formal: 보관: 항목 -> 수');
    expect(flipMarkersToV2(next, flipped)).toBe(flipped);
    const { notationVersion: _version, ...none } = v1;
    const fromNone = flipMarkersToV2(read(none), read({ ...none, notationVersion: 2 }));
    expect(fromNone.state.managed[0]).toBe('plain: formal: 보관: 항목 -> 수');
    const empty = read({ ...none, principle: { operationalPrinciple: '' } });
    expect(
      flipMarkersToV2(empty, read({ ...empty, notationVersion: 2 })).principle.operationalPrinciple
    ).toEqual([]);
  });
  it('모르는 판(3·0)에서 2판으로 쓸 때는 뒤집지 않는다 — 뒤집기는 1판·판 표시 없음에서 올릴 때만 (명세 8-4)', () => {
    const next = read({ ...v1, notationVersion: 2, notationLanguage: 'ko' });
    for (const version of [3, 0])
      expect(flipMarkersToV2(read({ ...v1, notationVersion: version }), next)).toBe(next);
  });
  it('1판 접두어 이스케이프는 1판으로 켤 때만 한다', () => {
    const { notationVersion: _version, ...none } = v1;
    const next = read({ ...none, notationVersion: 2 });
    escapeLegacyMarkers(read(none), next);
    expect(next.state.managed[0]).toBe('formal: 보관: 항목 -> 수');
    const toV1 = read({
      ...none,
      notationVersion: 1,
      principle: { operationalPrinciple: ['plain: 한 줄'] },
    });
    escapeLegacyMarkers(
      read({ ...none, principle: { operationalPrinciple: 'plain: 한 줄' } }),
      toV1
    );
    expect(toV1.state.managed[0]).toBe('plain: formal: 보관: 항목 -> 수');
    expect(toV1.principle.operationalPrinciple).toEqual(['plain: plain: 한 줄']);
  });
});

describe('결격·경고 문구', () => {
  const codes: NotationIssueCode[] = [
    'E_TOKEN',
    'E_SYNTAX',
    'E_NESTING',
    'E_EMPTY_REASON',
    'E_RESERVED_AS_NAME',
    'E_KEYWORD_LANGUAGE',
    'E_LEGACY_WORD',
    'E_AT_REFERENCE',
    'E_LEGACY_PREFIX',
    'E_DOTTED_NAME',
    'E_SPACE_IN_NAME',
    'E_NO_SUCCESS_BRANCH',
    'E_DUPLICATE_BRANCH',
    'E_PLAIN_NOT_CRITERION',
    'E_VERSION',
    'E_LANGUAGE',
    'E_V1_FIELD',
    'E_ATOMIC_V2',
    'E_SYNC_IN_CONCEPT',
    'E_CATEGORY_FEATURE',
    'E_DUPLICATE_NAME',
    'E_DUPLICATE_DECLARATION',
    'E_CRITERION_MISSING',
    'E_CRITERION_UNUSED',
    'E_CRITERION_DUPLICATE',
    'W_ARITY',
  ];
  it.each(codes)('%s는 ko·en 문구가 있고 넣은 낱말을 보인다', (code) => {
    const detail = ['잠김', 'y', 'en', 'ko'];
    const ko = notationMessage(code, detail, 'ko');
    const en = notationMessage(code, detail, 'en');
    expect(ko.trim()).not.toBe('');
    expect(ko).not.toBe(en);
    expect(en).toMatch(/^[\x20-\x7e가-힣—·]+$/u);
  });
  it('식별자·입력 끝·비교 연산자와 받침에 맞춘 조사를 쓴다', () => {
    expect(notationMessage('E_SYNTAX', ['end'], 'ko')).toBe('입력 끝 필요');
    expect(notationMessage('E_SYNTAX', ['comparison'], 'en')).toBe('Expected comparison');
    expect(notationMessage('E_SYNTAX', ['뒤'], 'ko')).toBe('뒤 필요');
    expect(notationMessage('E_CRITERION_UNUSED', ['잠김'], 'ko')).toBe(
      '기준 줄 잠김을 부르는 형식 항목이 없습니다'
    );
    expect(notationMessage('E_CRITERION_UNUSED', ['강도'], 'ko')).toBe(
      '기준 줄 강도를 부르는 형식 항목이 없습니다'
    );
  });
});
