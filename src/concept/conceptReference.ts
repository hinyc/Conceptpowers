// @concept:concept-scope @concept:concept-shape @concept:settled-status
import type { Concept } from '../schema/concept.js';
import type { Locale } from '../schema/initConfig.js';
import {
  notationEntries,
  ruleEntries,
  type NotationEntry,
  type NotationIssue,
} from './notation.js';
import { notationMessage, type NotationIssueCode } from './notationMessages.js';

export type KnownConcept = string | Pick<Concept, 'slug' | 'atomic'>;
export const slugOf = (c: KnownConcept): string => (typeof c === 'string' ? c : c.slug);

export interface ConceptReferenceFinding {
  field: string;
  slug: string;
}

// 이름표 경계 — 앞뒤가 영문·숫자·붙임표면 더 긴 이름의 일부다.
export function mentionAt(text: string, slug: string): number {
  const escaped = slug.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = new RegExp(`(?<![A-Za-z0-9-])${escaped}(?![A-Za-z0-9-])`).exec(text);
  return match ? match.index : -1;
}

export function mentions(text: string, slug: string): boolean {
  return mentionAt(text, slug) >= 0;
}

// 규칙 다섯 칸만 본다. 형식에서는 명시 참조만, 평문에서는 기존 이름표 경계를 쓴다.
export function ruleReferences(
  c: Concept,
  knownSlugs: readonly string[],
  locale: Locale = 'ko'
): ConceptReferenceFinding[] {
  const others = knownSlugs.filter((s) => s !== c.slug).sort((a, b) => b.length - a.length);
  return ruleEntries(c, locale).flatMap(({ field, text, formal, parsed }) =>
    others
      .filter((slug) =>
        formal ? parsed?.references.some((ref) => ref.slug === slug) : mentions(text, slug)
      )
      .map((slug) => ({ field, slug }))
  );
}

const isV1 = (c: Concept): boolean => c.notationVersion === undefined || c.notationVersion === 1;

/** 1판·판 표시 없는 문서의 결격 참조만 반환한다. 미등록 형식 참조는 notationIssues에서 위치와 함께 알린다. */
export function findConceptReferences(
  c: Concept,
  known: readonly KnownConcept[],
  locale: Locale = 'ko'
): readonly ConceptReferenceFinding[] {
  if (!isV1(c)) return [];
  const restricted = known.filter(
    (target) => c.atomic || typeof target === 'string' || !target.atomic
  );
  return ruleReferences(c, restricted.map(slugOf), locale);
}

export function describeConceptReference(
  f: ConceptReferenceFinding,
  locale: Locale = 'ko'
): string {
  return locale === 'ko'
    ? `${f.field} — "${f.slug}" 참조는 비원자 개념에서 원자 개념을 가리킬 때만 허용됩니다. 역할 경계는 actions.interaction에, 사건 연결은 sync에 적으세요.`
    : `${f.field} — a rule may reference another concept ("${f.slug}") only from a non-atomic concept to an atomic one. Describe boundaries in actions.interaction and event connections in sync.`;
}

export interface ReferenceSpot {
  field: string;
  slug: string;
  /** 저장된 원문(접두어 포함)에서 1부터 세는 자리 */
  position: number;
  /** 이름표를 찾은 글 (형식·평문 항목은 접두어 뒤 글, 기준 줄은 문장) */
  text: string;
}

interface TextField {
  field: string;
  text: string;
}

const listFields = (field: string, items: readonly string[]): TextField[] =>
  items.map((text, i) => ({ field: `${field}[${i}]`, text }));

// 평문 칸 — 설명과 목적. 제목·별칭·근거·코드 연결·tradeoffs·lifecycle·prev·next는 보지 않는다.
function plainFields(c: Concept): TextField[] {
  const { description: d, purpose: p } = c;
  return [
    { field: 'description.definition', text: d.definition },
    ...listFields('description.components', d.components),
    { field: 'description.analogy', text: d.analogy },
    { field: 'description.example', text: d.example },
    { field: 'purpose.reason', text: p.reason },
    ...listFields('purpose.benefits', p.benefits),
    { field: 'purpose.vision', text: p.vision },
    ...listFields('purpose.painPoints', p.painPoints),
  ];
}

const relationFields = (c: Concept): TextField[] => [
  { field: 'actions.interaction', text: c.actions.interaction },
  ...listFields('relations.related', c.relations.related),
];

// 칸 하나에서 이름마다 처음 나온 자리 하나 — start는 text가 원문에서 시작하는 자리(0부터).
function textMentions(
  field: string,
  text: string,
  start: number,
  others: readonly string[]
): ReferenceSpot[] {
  return others
    .flatMap((slug) => {
      const at = mentionAt(text, slug);
      return at < 0 ? [] : [{ field, slug, position: 1 + start + at, text }];
    })
    .sort((a, b) => a.position - b.position);
}

const fieldMentions = (fields: readonly TextField[], others: readonly string[]): ReferenceSpot[] =>
  fields.flatMap(({ field, text }) => textMentions(field, text, 0, others));

// 2판 기준 줄은 글만 이름표 경계로 찾는다 — 이름에는 `:`가 없으므로 첫 `:` 뒤가 글이다.
function criterionMentions(entry: NotationEntry, others: readonly string[]): ReferenceSpot[] {
  if (!entry.criterion) return [];
  const start = entry.text.indexOf(':') + 1;
  return textMentions(entry.field, entry.text.slice(start), entry.prefixLength + start, others);
}

// 1판 항목 — 형식은 명시 참조(@이름표), 평문은 이름표 경계.
function entryMentions(entry: NotationEntry, others: readonly string[]): ReferenceSpot[] {
  const { field, text, prefixLength } = entry;
  if (!entry.formal) return textMentions(field, text, prefixLength, others);
  const refs = entry.parsed?.references ?? [];
  return others
    .flatMap((slug) => {
      const ref = refs.find((r) => r.slug === slug);
      return ref ? [{ field, slug, position: 1 + prefixLength + ref.offset, text }] : [];
    })
    .sort((a, b) => a.position - b.position);
}

const otherSlugs = (c: Concept, known: readonly KnownConcept[]): string[] =>
  [...new Set(known.map(slugOf))].filter((s) => s !== c.slug).sort((a, b) => b.length - a.length);

const toIssue =
  (code: NotationIssueCode, locale: Locale) =>
  ({ field, slug, position }: ReferenceSpot): NotationIssue => ({
    field,
    position,
    code,
    message: notationMessage(code, [slug, field], locale),
  });

/**
 * 2판 개념이 다른 개념을 가리키는 자리 — 설명·목적·관리 대상·행동·규칙·작동 원리·상호작용·관련 개념 목록.
 * 형식 항목의 점 붙은 이름·@이름표는 notationIssues가 알리므로 여기서는 평문 칸·기준 줄의 글·관련 목록만 본다.
 * 근거 칸은 보지 않고, 자기 이름표는 참조로 세지 않는다. 원자 예외는 없다.
 */
export function conceptReferenceIssues(
  c: Concept,
  known: readonly KnownConcept[],
  locale: Locale = 'ko'
): NotationIssue[] {
  if (c.notationVersion !== 2) return [];
  const others = otherSlugs(c, known);
  return [
    ...fieldMentions(plainFields(c), others),
    ...notationEntries(c, locale).flatMap((entry) => criterionMentions(entry, others)),
    ...fieldMentions(relationFields(c), others),
  ].map(toIssue('E_CONCEPT_REFERENCE', locale));
}

/** 1판·판 표시 없는 문서가 2판 검사 칸에서 다른 개념을 가리키는 자리 모두 — 지금 결격인 것도 든다. */
export function v1ReferenceSpots(
  c: Concept,
  known: readonly KnownConcept[],
  locale: Locale = 'ko'
): ReferenceSpot[] {
  if (!isV1(c)) return [];
  const others = otherSlugs(c, known);
  return [
    ...fieldMentions(plainFields(c), others),
    ...notationEntries(c, locale).flatMap((entry) => entryMentions(entry, others)),
    ...fieldMentions(relationFields(c), others),
  ];
}

/**
 * 1판 문서에서 2판으로 옮기면 결격이 될 참조 — 지금 결격인 참조는 빼고 경고로만 알린다(승격을 막지 않는다).
 * 허용되던 비원자→원자 참조, 행동 선언·sync의 @이름표, 설명·목적·상호작용·관련 목록의 이름표가 대상이다.
 */
export function v1ReferenceWarnings(
  c: Concept,
  known: readonly KnownConcept[],
  locale: Locale = 'ko'
): NotationIssue[] {
  const key = (f: ConceptReferenceFinding) => `${f.field}\n${f.slug}`;
  const blocked = new Set(findConceptReferences(c, known, locale).map(key));
  return v1ReferenceSpots(c, known, locale)
    .filter((spot) => !blocked.has(key(spot)))
    .map(toIssue('W_V1_REFERENCE', locale));
}
