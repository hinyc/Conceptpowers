// @concept:concept-shape
// src/concept/shapeLimits.ts
// 개념 문서 모양 검사(경고)와 중복 탐지가 쓰는 기준값을 한 곳에 모은다(concept-shape: "구체 상한은 설정과 엔진이 정한다").
// 기준값은 ccs-front(개념 82개, 2026-12) 분포를 참고했다 — 본문 글자 수 중간값 약 3.7천·최대 약 17.8천,
// 규칙 한 문장 길이 95%가 170자 안쪽. 상한은 "드물게 긴 것"만 걸리도록 분포의 꼬리에 둔다.

/** 규칙 한 문장(형식은 접두어를 뺀 선언·호출·조건 한 건)의 글자 수 상한 */
export const RULE_MAX_CHARS = 200;

/** 정의(용어의 짧은 정의 / 행동의 기능 한 줄)의 글자 수 상한 */
export const DEFINITION_MAX_CHARS = 300;

/**
 * 개념 전체의 글자 수 상한 — 본문(출처·코드 연결 목록을 뺀 나머지)을 들여쓰기 2칸 JSON으로 적었을 때의 글자 수.
 * 출처와 코드 연결은 근거·연결 정보라 본문 분량에서 뺀다(근거를 많이 단 개념이 길다고 걸리지 않게).
 */
export const CONCEPT_MAX_CHARS = 10_000;

/** 중복 탐지: 두 규칙 문장을 "비슷하다"고 볼 글자 2-gram 유사도(Dice) 하한 */
export const DEDUPE_SIMILARITY_MIN = 0.6;

/** 중복 탐지: 너무 짧은 규칙은 우연히 겹치므로 견주지 않는다(정규화 뒤 글자 수) */
export const DEDUPE_MIN_RULE_CHARS = 12;

/** 중복 탐지: 이름·용어가 "반복 등장"한다고 볼 최소 개념 수(그 용어를 정의한 개념은 세지 않는다) */
export const DEDUPE_TERM_MIN_CONCEPTS = 2;

/** 중복 탐지: 정의되지 않은 낱말 묶음(두 낱말)이 반복 등장한다고 볼 최소 개념 수 */
export const DEDUPE_PHRASE_MIN_CONCEPTS = 4;

/** 중복 탐지: 정의되지 않은 반복 낱말 묶음을 보고할 최대 개수 */
export const DEDUPE_MAX_PHRASES = 30;

/** 주인 개념 추정: 정의와의 유사도가 이만큼 앞서야 한쪽을 주인으로 본다 */
export const DEDUPE_OWNER_MARGIN = 0.1;
