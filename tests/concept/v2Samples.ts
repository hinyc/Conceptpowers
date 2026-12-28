// @concept:concept-shape @concept:concept-scope
// 검사용 견본: 형식 표기 2판 문법 명세 11-1(개념 비밀번호, ko)과 11-4(쓰는 개념 post·comment).
// 여러 시험 파일이 같은 견본을 쓰도록 모아 둔다 — 시험 파일이 아니므로 vitest가 따로 돌리지 않는다.
import { parseStoredConcept, type Concept } from '../../src/schema/concept.js';

export type Doc = Record<string, unknown>;

export const passwordKo: Doc = {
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

export const postKo: Doc = {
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

export const commentKo: Doc = {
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

/** 명세 11-2 — 11-1과 같은 뜻의 en 문서(이름은 그대로, 예약어만 en 표) */
export const passwordEn: Doc = {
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

export const readDoc = (doc: Doc): Concept => parseStoredConcept(doc);

/** 견본의 한 칸 묶음만 바꾼 문서 — 나머지 칸은 그대로 둔다. */
export const withSection = (doc: Doc, section: string, over: Doc): Doc => ({
  ...doc,
  [section]: { ...(doc[section] as Doc), ...over },
});
