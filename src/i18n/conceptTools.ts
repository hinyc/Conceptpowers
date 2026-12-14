// @concept:output-locale @concept:concept-shape @concept:human-owns-contract
// src/i18n/conceptTools.ts
// 개념 도구(품질 모양 경고·바뀐 개념 목록·중복 탐지)가 사람에게 보이는 문구를 ko/en 두 벌로 둔다.
// en은 `typeof ko`로 묶어 키·인자가 어긋나면 타입 오류가 난다(gateMessages와 같은 방식).
import type { Locale } from '../schema/initConfig.js';

const ko = {
  // --- 품질: 문서 모양 경고(concept-shape) ---------------------------------------
  shapeTermOnlyActions: (field: string) =>
    `[모양] 용어·역할로만 분류된 개념에 허용·제한 칸이 있습니다 — ${field}. 이 분류는 정의·구성 목록·불변 규칙으로 씁니다.`,
  shapeOutside: (field: string) =>
    `[모양] 분류에 정해진 칸 밖의 칸을 씁니다 — ${field}. 공통 칸이나 분류에 맞는 칸으로 옮기거나 지우는 것을 검토하세요.`,
  shapeRuleTooLong: (field: string, length: number, max: number) =>
    `[길이] 규칙 한 문장이 상한(${max}자)을 넘습니다 — ${field}: ${length}자.`,
  shapeDefinitionTooLong: (length: number, max: number) =>
    `[길이] 정의가 상한(${max}자)을 넘습니다 — description.definition: ${length}자.`,
  shapeConceptTooLong: (length: number, max: number) =>
    `[길이] 개념 전체(출처·코드 연결 제외)가 상한(${max}자)을 넘습니다 — ${length}자.`,
  shapeRuleHistory: (field: string, token: string) =>
    `[이력] 규칙 문장에 변경 내력으로 보이는 표기가 있습니다 — ${field}: "${token}". 경위·날짜·이슈 번호는 변경 기록(출처·이력)에 둡니다.`,

  // --- 바뀐 개념 목록(changed) ----------------------------------------------------
  changedTitle: (base: string) => `바뀐 개념 (기준: ${base})`,
  changedBaseApproved: '작업 전 승인본(.approved) — 없으면 마지막 커밋',
  changedNone: '바뀐 개념이 없습니다.',
  changedHeader: ['', '개념', '상태', '정착', '바뀐 이유', '차이 보기'],
  changedNew: '새 개념',
  changedDeleted: '삭제됨',
  changedStatusOnly: '내용 그대로',
  changedResettled: '내용 그대로, 다시 정착',
  changedFlagLoosened: '금지·불변 규칙이 줄거나 문장이 빠짐',
  changedFlagCode: '같은 작업에서 연결 코드도 바뀜',
  changedLegend:
    '⚠ 표시: R = 금지·불변 규칙이 줄거나 문장이 빠짐, C = 같은 작업에서 연결 코드도 바뀜',
  settledByHuman: '사람',
  settledByAuto: '자동 승인',

  // --- 중복 탐지(dedupe-scan) -----------------------------------------------------
  dedupeTitle: (concepts: number, rules: number) =>
    `개념 문서 중복 탐지 — 개념 ${concepts}개, 규칙 ${rules}문장`,
  dedupePairsTitle: (n: number) => `비슷한 규칙 쌍 ${n}건`,
  dedupeTermsTitle: (n: number) => `여러 개념의 규칙에 반복 등장하는 이름·용어 ${n}건`,
  dedupeOwner: (owner: string) => `추정 주인: ${owner}`,
  dedupeOwnerUnknown: '추정 주인: 판단 못 함',
  dedupeDefinedBy: (slug: string) => `정의한 개념: ${slug}`,
  dedupeUndefined: '정의한 개념 없음',
  dedupeNone: '찾은 것이 없습니다.',
};

export type ConceptToolText = typeof ko;

const en: ConceptToolText = {
  shapeTermOnlyActions: (field) =>
    `[shape] A concept categorized only as term/role has an allow/restrict field — ${field}. This category uses a definition, a component list and immutable rules.`,
  shapeOutside: (field) =>
    `[shape] Field outside the shape for this category — ${field}. Consider moving it to a common field or one that fits the category, or removing it.`,
  shapeRuleTooLong: (field, length, max) =>
    `[length] A rule sentence exceeds the limit (${max} chars) — ${field}: ${length} chars.`,
  shapeDefinitionTooLong: (length, max) =>
    `[length] The definition exceeds the limit (${max} chars) — description.definition: ${length} chars.`,
  shapeConceptTooLong: (length, max) =>
    `[length] The whole concept (excluding sources and code links) exceeds the limit (${max} chars) — ${length} chars.`,
  shapeRuleHistory: (field, token) =>
    `[history] A rule sentence contains what looks like change history — ${field}: "${token}". Keep rationale, dates and issue numbers in the change record (sources / history).`,

  changedTitle: (base) => `Changed concepts (base: ${base})`,
  changedBaseApproved: 'pre-work approved copy (.approved) — else the last commit',
  changedNone: 'No changed concepts.',
  changedHeader: ['', 'Concept', 'Status', 'Settled by', 'Reason', 'Diff'],
  changedNew: 'new concept',
  changedDeleted: 'deleted',
  changedStatusOnly: 'content unchanged',
  changedResettled: 'content unchanged, settled again',
  changedFlagLoosened: 'restrict/immutable rules shrank or a sentence was removed',
  changedFlagCode: 'linked code also changed in this work',
  changedLegend:
    '⚠ flags: R = restrict/immutable rules shrank or a sentence was removed, C = linked code also changed in this work',
  settledByHuman: 'human',
  settledByAuto: 'auto-approver',

  dedupeTitle: (concepts, rules) =>
    `Concept-document duplication scan — ${concepts} concepts, ${rules} rule sentences`,
  dedupePairsTitle: (n) => `${n} similar rule pair(s)`,
  dedupeTermsTitle: (n) => `${n} name(s)/term(s) repeated across the rules of several concepts`,
  dedupeOwner: (owner) => `likely owner: ${owner}`,
  dedupeOwnerUnknown: 'likely owner: undetermined',
  dedupeDefinedBy: (slug) => `defined by: ${slug}`,
  dedupeUndefined: 'not defined by any concept',
  dedupeNone: 'Nothing found.',
};

export const conceptToolText: Record<Locale, ConceptToolText> = { ko, en };
