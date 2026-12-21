// @concept:concept-scope
import type { Concept } from '../schema/concept.js';
import type { Locale } from '../schema/initConfig.js';
import { ruleEntries } from './notation.js';

export type KnownConcept = string | Pick<Concept, 'slug' | 'atomic'>;
export const slugOf = (c: KnownConcept): string => (typeof c === 'string' ? c : c.slug);

export interface ConceptReferenceFinding {
  field: string;
  slug: string;
}

// 이름표 경계 — 앞뒤가 영문·숫자·붙임표면 더 긴 이름의 일부다.
export function mentions(text: string, slug: string): boolean {
  const escaped = slug.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(?<![A-Za-z0-9-])${escaped}(?![A-Za-z0-9-])`).test(text);
}

// 규칙 다섯 칸만 본다. 형식에서는 명시 참조만, 평문에서는 기존 이름표 경계를 쓴다.
export function ruleReferences(
  c: Concept,
  knownSlugs: readonly string[]
): ConceptReferenceFinding[] {
  const others = knownSlugs.filter((s) => s !== c.slug).sort((a, b) => b.length - a.length);
  return ruleEntries(c).flatMap(({ field, text, formal, parsed }) =>
    others
      .filter((slug) =>
        formal ? parsed?.references.some((ref) => ref.slug === slug) : mentions(text, slug)
      )
      .map((slug) => ({ field, slug }))
  );
}

/** 결격 참조만 반환한다. 미등록 형식 참조는 notationIssues에서 위치와 함께 알린다. */
export function findConceptReferences(
  c: Concept,
  known: readonly KnownConcept[]
): readonly ConceptReferenceFinding[] {
  const restricted = known.filter(
    (target) => c.atomic || typeof target === 'string' || !target.atomic
  );
  return ruleReferences(c, restricted.map(slugOf));
}

export function describeConceptReference(
  f: ConceptReferenceFinding,
  locale: Locale = 'ko'
): string {
  return locale === 'ko'
    ? `${f.field} — "${f.slug}" 참조는 비원자 개념에서 원자 개념을 가리킬 때만 허용됩니다. 역할 경계는 actions.interaction에, 사건 연결은 sync에 적으세요.`
    : `${f.field} — a rule may reference another concept ("${f.slug}") only from a non-atomic concept to an atomic one. Describe boundaries in actions.interaction and event connections in sync.`;
}
