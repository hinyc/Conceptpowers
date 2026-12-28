// @concept:settled-status @concept:concept-scope @concept:concept-provenance @concept:concept-shape
// src/concept/quality.ts
// green 승격의 결정론적 최소치. 규칙의 "의미적" 품질(위반 판별 가능한 문장인가)은
// update-concepts 스킬(LLM 루브릭)이 담당하고, 여기서는 기계 검증 가능한 결격만 거른다.
import type { Concept } from '../schema/concept.js';
import { findImplementationLeaks, describeLeak } from './implementationLeak.js';
import {
  ruleEntries,
  notationIssues,
  notationWarnings,
  describeNotationIssue,
  ruleValue,
  type NotationEntry,
  type NotationIssue,
} from './notation.js';
import { notationMessage, type NotationIssueCode } from './notationMessages.js';
import {
  conceptReferenceIssues,
  findConceptReferences,
  describeConceptReference,
  slugOf,
  v1ReferenceWarnings,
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
const ENFORCEABLE: ReadonlySet<string> = new Set(['allow', 'restrict', 'immutableRules']);

// 용어 단독 개념의 계약은 정의+예시다 — 관리 대상·작동 원리·규칙 대신 example만 요구한다.
function checkTermConcept(c: Concept): string[] {
  return c.description.example.trim() === ''
    ? [
        "term concept requires a non-empty description.example (a term's contract is definition + example)",
      ]
    : [];
}

// 2판은 형식 장면이 한 줄 이상 있어야 한다 — 기준 줄은 장면으로 세지 않는다.
function hasPrinciple(c: Concept, entries: readonly NotationEntry[]): boolean {
  if (c.notationVersion === 2)
    return entries.some((e) => e.kind === 'operationalPrinciple' && e.formal);
  const lines = c.principle.operationalPrinciple;
  const principle = ruleValue(c, typeof lines === 'string' ? lines : (lines[0] ?? ''));
  return principle.formal || principle.text.trim().length >= MIN_RULE_LENGTH;
}

// 2판 규칙 칸의 평문은 기준 줄뿐이라 관리 대상·강제 규칙으로 세지 않는다. 1판·판 없음은 평문 항목도 센다.
const countsAsRule = (c: Concept, e: NotationEntry): boolean => e.formal || c.notationVersion !== 2;

function ownsState(c: Concept, e: NotationEntry): boolean {
  if (e.kind !== 'managed' || !countsAsRule(c, e)) return false;
  return e.formal ? !!e.parsed?.owned : e.text.trim() !== '';
}

const enforceableRules = (c: Concept, entries: readonly NotationEntry[]): NotationEntry[] =>
  entries.filter((e) => ENFORCEABLE.has(e.kind) && countsAsRule(c, e));

// 작동 원리 결격 문구는 그 판의 기준을 말한다 — 2판은 형식 장면 줄 수, 1판·판 없음은 글자 수.
const noPrinciple = (c: Concept): string =>
  c.notationVersion === 2
    ? 'no operational principle: principle.operationalPrinciple must have at least one formal scene line (criterion lines do not count)'
    : `no operational principle: principle.operationalPrinciple must describe one archetypal scenario (>= ${MIN_RULE_LENGTH} chars after trim)`;

// 용어가 아닌 개념은 개념의 네 요소(목적·관리 대상·행동·작동 원리)를 모두 갖춰야 한다.
function checkFullConcept(c: Concept, entries: readonly NotationEntry[]): string[] {
  return [
    ...(!entries.some((e) => ownsState(c, e))
      ? [
          'no managed state: state.managed must name at least 1 thing this concept owns and its actions change',
        ]
      : []),
    ...(enforceableRules(c, entries).length === 0
      ? [
          'no enforceable rule: actions.allow / actions.restrict / principle.immutableRules must contain at least 1 item in total',
        ]
      : []),
    ...(!hasPrinciple(c, entries) ? [noPrinciple(c)] : []),
  ];
}

// 근거가 없으면 초록으로 올리지 않는다(concept-provenance). 용어 단독 개념도 예외가 아니다 —
// 사람의 결정 하나만 적혀 있어도 통과하므로, 통과하려고 없는 좌표를 지어낼 이유가 없다.
function checkSources(c: Concept): string[] {
  return c.sources.length === 0
    ? ['no source: sources must name at least 1 origin (code / reference / decision)']
    : [];
}

// 짧은 평문 규칙은 1판·판 없음 문서만 본다 — 2판의 평문은 기준 줄이고 그 모양은 표기 검사가 맡는다.
function shortRules(c: Concept, entries: readonly NotationEntry[]): string[] {
  if (c.notationVersion === 2) return [];
  return enforceableRules(c, entries)
    .filter((rule) => !rule.formal && rule.text.trim().length < MIN_RULE_LENGTH)
    .map((rule) => `rule too short (< ${MIN_RULE_LENGTH} chars after trim): "${rule.text}"`);
}

// 1판에서만 쓰는 칸과 평문 규칙을 이전할 자리를 알린다. 판 표시 없는 일반 문서는 대상에서 뺀다.
function v1MigrationWarnings(
  c: Concept,
  entries: readonly NotationEntry[],
  locale: Locale
): NotationIssue[] {
  if (c.notationVersion !== 1) return [];
  const warnings: NotationIssue[] = [];
  function warn(field: string, code: NotationIssueCode, position = 1) {
    warnings.push({ field, position, code, message: notationMessage(code, [], locale) });
  }
  if (c.atomic !== undefined) warn('atomic', 'W_V1_ATOMIC');
  if (c.sync !== undefined) warn('sync', 'W_V1_SYNC');
  c.category.forEach((category, i) => {
    if (category === 'feature') warn(`category[${i}]`, 'W_V1_CATEGORY_FEATURE');
  });
  for (const entry of entries) {
    if (!entry.formal && entry.text.trim()) warn(entry.field, 'W_V1_PLAIN', entry.prefixLength + 1);
  }
  return warnings;
}

// 1판은 지금 결격 규칙 그대로, 2판은 검사 칸 어디서든 다른 개념을 가리키면 결격이다.
function referenceDeficiencies(
  c: Concept,
  known: readonly KnownConcept[],
  locale: Locale
): string[] {
  return [
    ...findConceptReferences(c, known, locale).map((f) => describeConceptReference(f, locale)),
    ...conceptReferenceIssues(c, known, locale).map(describeNotationIssue),
  ];
}

// 기존 필수 칸 진단은 에이전트용이다. 형식·참조 안내와 문서 모양 경고에는 프로젝트 언어를 쓴다.
export function checkConceptQuality(
  c: Concept,
  known: readonly KnownConcept[] = [],
  locale: Locale = 'ko'
): QualityReport {
  const entries = ruleEntries(c, locale);
  const termOnly = c.category.length === 1 && c.category[0] === 'term';

  const deficiencies = [
    ...(termOnly ? checkTermConcept(c) : checkFullConcept(c, entries)),
    ...checkSources(c),
    ...notationIssues(c, known.map(slugOf), locale).map(describeNotationIssue),
    ...shortRules(c, entries),
    ...referenceDeficiencies(c, known, locale),
  ];

  // 문서 모양(분류별 칸·길이·규칙 속 이력)·표기 경고·옛 판 참조는 경고다 — 초록 승격을 막지 않는다
  // (concept-shape, settled-status "새 판 기준에만 어긋난 것으로는 승격을 막지 않는다").
  const warnings = [
    ...findImplementationLeaks(c, locale).map((leak) => describeLeak(leak, locale)),
    ...findShapeWarnings(c, locale),
    ...notationWarnings(c, locale).map(describeNotationIssue),
    ...v1ReferenceWarnings(c, known, locale).map(describeNotationIssue),
    ...v1MigrationWarnings(c, entries, locale).map(describeNotationIssue),
  ];

  return { ok: deficiencies.length === 0, deficiencies, warnings };
}
