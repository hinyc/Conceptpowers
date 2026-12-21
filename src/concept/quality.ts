// @concept:settled-status @concept:concept-scope @concept:concept-provenance @concept:concept-shape
// src/concept/quality.ts
// green 승격의 결정론적 최소치. 규칙의 "의미적" 품질(위반 판별 가능한 문장인가)은
// update-concepts 스킬(LLM 루브릭)이 담당하고, 여기서는 기계 검증 가능한 결격만 거른다.
import type { Concept } from '../schema/concept.js';
import { findImplementationLeaks, describeLeak } from './implementationLeak.js';
import { ruleEntries, notationIssues, describeNotationIssue, ruleValue } from './notation.js';
import {
  findConceptReferences,
  describeConceptReference,
  slugOf,
  type KnownConcept,
} from './conceptReference.js';
import { findShapeWarnings } from './shape.js';
import type { Locale } from '../schema/initConfig.js';

export interface QualityReport {
  ok: boolean;
  deficiencies: string[];
  // 결격은 아니지만 사람이 한 번 봐야 하는 것들 — ok 판정에는 넣지 않는다.
  warnings: string[];
}

const MIN_RULE_LENGTH = 10;

// 용어 단독 개념의 계약은 정의+예시다 — 관리 대상·작동 원리·규칙 대신 example만 요구한다.
function checkTermConcept(c: Concept): string[] {
  return c.description.example.trim() === ''
    ? [
        "term concept requires a non-empty description.example (a term's contract is definition + example)",
      ]
    : [];
}

// 용어가 아닌 개념은 개념의 네 요소(목적·관리 대상·행동·작동 원리)를 모두 갖춰야 한다.
function checkFullConcept(c: Concept, rules: readonly string[]): string[] {
  const managed = ruleEntries(c).filter(
    (m) => m.kind === 'managed' && (m.formal ? m.parsed?.owned : m.text.trim())
  );
  const principle = ruleValue(c, c.principle.operationalPrinciple);
  return [
    ...(managed.length === 0
      ? [
          'no managed state: state.managed must name at least 1 thing this concept owns and its actions change',
        ]
      : []),
    ...(rules.length === 0
      ? [
          'no enforceable rule: actions.allow / actions.restrict / principle.immutableRules must contain at least 1 item in total',
        ]
      : []),
    ...(!principle.formal && principle.text.trim().length < MIN_RULE_LENGTH
      ? [
          `no operational principle: principle.operationalPrinciple must describe one archetypal scenario (>= ${MIN_RULE_LENGTH} chars after trim)`,
        ]
      : []),
  ];
}

// 근거가 없으면 초록으로 올리지 않는다(concept-provenance). 용어 단독 개념도 예외가 아니다 —
// 사람의 결정 하나만 적혀 있어도 통과하므로, 통과하려고 없는 좌표를 지어낼 이유가 없다.
function checkSources(c: Concept): string[] {
  return c.sources.length === 0
    ? ['no source: sources must name at least 1 origin (code / reference / decision)']
    : [];
}

// 기존 필수 칸 진단은 에이전트용이다. 형식·참조 안내와 문서 모양 경고에는 프로젝트 언어를 쓴다.
export function checkConceptQuality(
  c: Concept,
  known: readonly KnownConcept[] = [],
  locale: Locale = 'ko'
): QualityReport {
  const rules = [...c.actions.allow, ...c.actions.restrict, ...c.principle.immutableRules];
  const termOnly = c.category.length === 1 && c.category[0] === 'term';

  const deficiencies = [
    ...(termOnly ? checkTermConcept(c) : checkFullConcept(c, rules)),
    ...checkSources(c),
    ...notationIssues(c, known.map(slugOf), locale).map(describeNotationIssue),
    ...rules
      .map((rule) => ruleValue(c, rule))
      .filter((rule) => !rule.formal && rule.text.trim().length < MIN_RULE_LENGTH)
      .map((rule) => `rule too short (< ${MIN_RULE_LENGTH} chars after trim): "${rule.text}"`),
    ...findConceptReferences(c, known).map((f) => describeConceptReference(f, locale)),
  ];

  // 문서 모양(분류별 칸·길이·규칙 속 이력)은 경고다 — 결격이 아니므로 초록 승격을 막지 않는다(concept-shape).
  const warnings = [
    ...findImplementationLeaks(c).map((leak) => describeLeak(leak, locale)),
    ...findShapeWarnings(c, locale),
  ];

  return { ok: deficiencies.length === 0, deficiencies, warnings };
}
