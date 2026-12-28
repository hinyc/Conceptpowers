// @concept:settled-status @concept:output-locale
import type { Locale } from '../schema/initConfig.js';
// src/concept/attestScope.ts
// 검사 증빙의 비교 범위. 증빙은 에이전트의 자기신고라 "무엇과 견줬는가"가 유일한 실체다 — 자기 자신과
// 견준 기록이나 비교 대상 일부를 뺀 기록은 증빙으로 받지 않는다. 비교 대상(compareScope)이 정해지면 그 대상을
// 모두 담은 목록을, 비교 대상이 없거나 중복 정리 실행이면 다른 모든 개념을 요구한다.
// `all`은 다른 개념 전부로 풀어 기록에는 실제 slug 목록이 남게 한다.

export const COMPARED_ALL = 'all';

/** 견줘야 할 대상 — 없으면(옛 호출) 다른 모든 개념을 요구한다. */
export interface RequiredScope {
  related: readonly string[];
  requiresAll: boolean;
}

export function resolveComparedScope(
  slug: string,
  requested: readonly string[],
  knownSlugs: readonly string[],
  scope: RequiredScope = { related: [], requiresAll: true },
  locale: Locale = 'ko'
): string[] {
  const others = knownSlugs.filter((s) => s !== slug);
  // `all`과 함께 적은 항목도 똑같이 검증한다 — `all`이 잘못된 항목을 덮어 주지 않는다.
  if (requested.includes(slug)) {
    throw new Error(
      locale === 'ko'
        ? `--compared에 자기 자신(${slug})은 넣을 수 없습니다 — 정합성 검사는 다른 개념과 견주는 것입니다`
        : `--compared cannot include the concept itself (${slug}). Compare it with other concepts.`
    );
  }
  const known = new Set(knownSlugs);
  const unknown = requested.filter((s) => s !== COMPARED_ALL && !known.has(s));
  if (unknown.length > 0) {
    throw new Error(
      locale === 'ko'
        ? `--compared에서 찾을 수 없는 개념이 있습니다: ${unknown.join(', ')}`
        : `--compared has unknown concept slug(s): ${unknown.join(', ')}`
    );
  }
  if (requested.includes(COMPARED_ALL)) return [...others];
  const requestedSet = new Set(requested);
  const required = scope.requiresAll ? others : scope.related.filter((s) => s !== slug);
  const missing = required.filter((s) => !requestedSet.has(s));
  if (missing.length > 0) {
    const target = slug.startsWith('feature:')
      ? '--feature ' + slug.slice('feature:'.length)
      : slug;
    if (locale === 'en') {
      const hint = scope.requiresAll
        ? 'Compare against all other concepts.'
        : `Run compare-scope ${target} to list the required comparisons.`;
      throw new Error(
        `--compared is missing ${missing.join(', ')}. ${hint} Use --compared all to include every other concept.`
      );
    }
    throw new Error(
      scope.requiresAll
        ? `--compared 범위가 좁습니다 — 견주지 않은 개념: ${missing.join(', ')}. 비교 대상이 없거나 중복 정리 실행이면 다른 모든 개념과 견줍니다(--compared all 로 전부를 지정할 수 있습니다)`
        : `--compared 범위가 좁습니다 — 견주지 않은 비교 대상: ${missing.join(', ')}. 비교 대상은 compare-scope ${target} 로 확인합니다(--compared all 로 전부를 지정할 수도 있습니다)`
    );
  }
  return [...new Set(requested)];
}
