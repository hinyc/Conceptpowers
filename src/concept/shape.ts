// @concept:concept-shape
// src/concept/shape.ts
// 개념 문서의 모양 검사 — 분류에 맞는 칸, 칸마다의 길이 상한, 규칙 문장 속 변경 내력.
// 모두 경고다(품질 최소치의 결격이 아니다): 정리 기능이 찾아 알리고, 고치는 일은 사람의 확인 절차를 거친다.
import type { Concept, ConceptCategory } from '../schema/concept.js';
import type { Locale } from '../schema/initConfig.js';
import { notationEntries } from './notation.js';
import { conceptToolText, type ConceptToolText } from '../i18n/conceptTools.js';
import { CONCEPT_MAX_CHARS, DEFINITION_MAX_CHARS, RULE_MAX_CHARS } from './shapeLimits.js';

const TERM_FRAME: ReadonlySet<ConceptCategory> = new Set(['term', 'role']);
// 권한은 행동의 틀을 쓴다(2026-12-11 사용자 결정) — 행동·기능·권한은 같은 칸을 쓴다.
const BEHAVIOR_FRAME: ReadonlySet<ConceptCategory> = new Set(['behavior', 'feature', 'permission']);

interface Frames {
  term: boolean;
  behavior: boolean;
  /** 뜻만 정하는 용어 — 예시 칸을 둘 수 있다 */
  hasTerm: boolean;
  /** 표기 2판 문서 — 개념 안 맞물림 칸이 없다 */
  v2: boolean;
}

function framesOf(c: Concept): Frames {
  return {
    term: c.category.some((k) => TERM_FRAME.has(k)),
    behavior: c.category.some((k) => BEHAVIOR_FRAME.has(k)),
    hasTerm: c.category.includes('term'),
    v2: c.notationVersion === 2,
  };
}

const filledText = (s: string): boolean => s.trim() !== '';
const filledList = (items: readonly string[]): boolean => items.some(filledText);

interface FieldRule {
  field: string;
  filled: (c: Concept) => boolean;
  allowed: (f: Frames) => boolean;
}

// 분류에 따라 쓸 수 있는 칸. 공통 칸(제목·분류·별칭·관련 개념 목록·코드 연결 목록·존재 이유·관리 대상·작동 원리·
// 상호작용·출처)과 모든 분류가 쓰는 정의·불변 규칙은 여기 없다 — 언제나 허용이다.
const FIELD_RULES: readonly FieldRule[] = [
  {
    field: 'actions.signatures',
    filled: (c) => filledList(c.actions.signatures ?? []),
    allowed: (f) => f.behavior,
  },
  // 2판 개념의 맞물림은 기능에 둔다 — 칸이 있으면 표기 결격(E_SYNC_IN_CONCEPT)이고 여기서도 분류 밖 칸이다.
  { field: 'sync', filled: (c) => !!c.sync?.length, allowed: (f) => f.behavior && !f.v2 },
  {
    field: 'description.components',
    filled: (c) => filledList(c.description.components),
    allowed: (f) => f.term,
  },
  {
    field: 'description.example',
    filled: (c) => filledText(c.description.example),
    allowed: (f) => f.hasTerm,
  },
  { field: 'description.analogy', filled: (c) => filledText(c.description.analogy), allowed: no },
  { field: 'purpose.benefits', filled: (c) => filledList(c.purpose.benefits), allowed: no },
  { field: 'purpose.vision', filled: (c) => filledText(c.purpose.vision), allowed: no },
  { field: 'purpose.painPoints', filled: (c) => filledList(c.purpose.painPoints), allowed: no },
  { field: 'principle.tradeoffs', filled: (c) => filledText(c.principle.tradeoffs), allowed: no },
  { field: 'principle.lifecycle', filled: (c) => filledList(c.principle.lifecycle), allowed: no },
  { field: 'relations.prev', filled: (c) => filledText(c.relations.prev), allowed: no },
  { field: 'relations.next', filled: (c) => filledText(c.relations.next), allowed: no },
];

function no(): boolean {
  return false;
}

function fieldWarnings(c: Concept, frames: Frames, t: ConceptToolText): string[] {
  const actions = (['allow', 'restrict'] as const)
    .filter((k) => filledList(c.actions[k]))
    .map((k) => `actions.${k}`);
  const actionWarnings = frames.behavior ? [] : actions.map((f) => t.shapeTermOnlyActions(f));
  const outside = FIELD_RULES.filter((r) => r.filled(c) && !r.allowed(frames)).map((r) =>
    t.shapeOutside(r.field)
  );
  return [...actionWarnings, ...outside];
}

interface RuleSentence {
  field: string;
  text: string;
}

export function ruleSentences(c: Concept, locale: Locale = 'ko'): RuleSentence[] {
  // 평문 문서의 기존 탐지 범위는 유지한다. 형식은 관리 대상·작동 원리와 시그니처·sync도 센다.
  // 2판은 규칙 칸이 모두 형식이거나 기준 줄이라 작동 원리 여러 줄까지 모두 센다.
  return notationEntries(c, locale)
    .filter(
      (e) =>
        e.formal ||
        c.notationVersion === 2 ||
        (e.kind !== 'managed' && e.kind !== 'operationalPrinciple')
    )
    .map(({ field, text }) => ({ field, text }));
}

// 본문 분량: 출처·코드 연결 목록을 뺀 나머지를 들여쓰기 2칸 JSON으로 적은 글자 수.
export function conceptBodyChars(c: Concept): number {
  const { sources: _sources, codeLinks: _codeLinks, ...body } = c;
  return JSON.stringify(body, null, 2).length;
}

function lengthWarnings(c: Concept, t: ConceptToolText, locale: Locale): string[] {
  const rules = ruleSentences(c, locale)
    .filter((r) => r.text.trim().length > RULE_MAX_CHARS)
    .map((r) => t.shapeRuleTooLong(r.field, r.text.trim().length, RULE_MAX_CHARS));
  const definition = c.description.definition.trim().length;
  const body = conceptBodyChars(c);
  return [
    ...rules,
    ...(definition > DEFINITION_MAX_CHARS
      ? [t.shapeDefinitionTooLong(definition, DEFINITION_MAX_CHARS)]
      : []),
    ...(body > CONCEPT_MAX_CHARS ? [t.shapeConceptTooLong(body, CONCEPT_MAX_CHARS)] : []),
  ];
}

// 규칙 문장에 들어간 변경 내력 — 근거 표기, 날짜, 이슈·티켓 번호, 커밋 해시.
const HISTORY_PATTERNS: readonly RegExp[] = [
  /근거\s*[:：]/,
  /\b(?:rationale|background)\s*:/i,
  /\b(?:19|20)\d{2}[-./](?:0?[1-9]|1[0-2])[-./](?:0?[1-9]|[12]\d|3[01])\b/,
  /(?:19|20)\d{2}\s*년\s*\d{1,2}\s*월(?:\s*\d{1,2}\s*일)?/,
  /(?:이슈|지라|티켓|issue|jira|ticket|PR)\s*[A-Z]*-?#?\d+/i,
  /(?<![\w&])#\d+\b/,
  /(?:커밋|commit)\s+[0-9a-f]{7,40}\b/i,
];

export function findRuleHistory(text: string): string | null {
  for (const pattern of HISTORY_PATTERNS) {
    const m = pattern.exec(text);
    if (m) return m[0].trim();
  }
  return null;
}

function historyWarnings(c: Concept, t: ConceptToolText, locale: Locale): string[] {
  return ruleSentences(c, locale).flatMap((r) => {
    const token = findRuleHistory(r.text);
    return token ? [t.shapeRuleHistory(r.field, token)] : [];
  });
}

/** 문서 모양 경고 — 분류별 칸, 길이 상한, 규칙 속 이력. 결격이 아니므로 품질 통과 여부에 넣지 않는다. */
export function findShapeWarnings(c: Concept, locale: Locale = 'ko'): string[] {
  const t = conceptToolText[locale];
  return [
    ...fieldWarnings(c, framesOf(c), t),
    ...lengthWarnings(c, t, locale),
    ...historyWarnings(c, t, locale),
  ];
}
