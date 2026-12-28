// @concept:settled-status @concept:feature-spec-bridge @concept:concept-provenance
import { featureHash } from '../drift/hash.js';
import { readAttestLog } from '../concept/attest.js';
import { readPendingConflictsStrict } from '../concept/pendingConflicts.js';
import type { SettleRefusal } from '../concept/settle.js';
import type { Concept } from '../schema/concept.js';
import type { Feature } from '../schema/feature.js';
import { checkFeature } from './check.js';
import { readProjectLocale } from '../init/readConfig.js';

// 개념과 기능의 이름표가 같아도 한쪽의 증빙으로 다른 쪽을 승인할 수 없다.
export const keyOf = (feature: Feature) => `feature:${feature.slug}`;
export { featureHash };

export function scopeOf(feature: Feature, concepts: string[], peers: Feature[], forDedupe = false) {
  const used = new Set(feature.concepts);
  const others = peers.filter((f) => f.slug !== feature.slug);
  const shared = others.filter((f) => f.concepts.some((c) => used.has(c))).map(keyOf);
  const related = [...used, ...shared].sort();
  return {
    slug: feature.slug,
    related,
    reasons: Object.fromEntries(
      related.map((key) => [key, [used.has(key) ? 'uses' : 'shared-concept']])
    ),
    requiresAll: forDedupe || related.length === 0,
    all: [...concepts, ...others.map(keyOf)].sort(),
  };
}

// 승격 직전에 현재 내용과 비교 범위를 다시 본다. 증빙 이후 새로 생긴 기능도 비교해야 한다.
export async function featureRefusals(
  root: string,
  feature: Feature,
  concepts: Concept[],
  peers: Feature[]
): Promise<SettleRefusal[]> {
  const key = keyOf(feature);
  const [log, conflicts, locale] = await Promise.all([
    readAttestLog(root),
    readPendingConflictsStrict(root),
    readProjectLocale(root),
  ]);
  const ko = locale === 'ko';
  const reasons: SettleRefusal[] = [];
  for (const issue of checkFeature(feature, concepts, peers, locale)) {
    if (issue.severity === 'error')
      reasons.push({
        code: 'quality',
        message: `${issue.field}:${issue.position} — ${issue.message} (${issue.code})`,
      });
  }
  if (!feature.purpose?.trim() || !feature.operationalPrinciple?.length) {
    reasons.push({
      code: 'quality',
      message: ko
        ? '기능의 목적과 작동 원리가 필요합니다.'
        : 'A feature requires a purpose and an operational principle.',
    });
  }
  const green = new Set(concepts.filter((c) => c.status === 'green').map((c) => c.slug));
  const missing = feature.concepts.filter((c) => !green.has(c));
  if (missing.length)
    reasons.push({
      code: 'quality',
      message: (ko ? '초록이 아닌 개념: ' : 'Concepts must be green: ') + missing.join(', '),
    });
  if (feature.syncs?.length && !feature.sources?.length) {
    reasons.push({
      code: 'quality',
      message: ko
        ? '맞물림이 있는 기능에는 근거가 하나 이상 필요합니다.'
        : 'A feature with syncs requires at least one source.',
    });
  }
  if (Object.hasOwn(conflicts, key))
    reasons.push({
      code: 'pending-conflict',
      message: (ko ? '남은 충돌 사유: ' : 'Unresolved conflict: ') + conflicts[key],
    });
  const entry = log[key];
  if (!entry)
    reasons.push({
      code: 'no-attest',
      message: ko
        ? `attest-consistency --feature ${feature.slug}로 먼저 증빙을 남기세요.`
        : `Run attest-consistency --feature ${feature.slug} first.`,
    });
  else if (entry.result !== 'pass')
    reasons.push({
      code: 'attest-conflict',
      message: ko
        ? '마지막 정합성 검사 결과가 충돌입니다.'
        : 'The latest consistency check reports a conflict.',
    });
  else if (entry.hash !== featureHash(feature))
    reasons.push({
      code: 'attest-stale',
      message: ko
        ? '이전 기능 내용에 대한 증빙입니다.'
        : 'The consistency evidence is for an older feature contract.',
    });
  else {
    const scope = scopeOf(
      feature,
      concepts.map((c) => c.slug),
      peers
    );
    const compared = new Set(entry.compared);
    const uncovered = (scope.requiresAll ? scope.all : scope.related).filter(
      (s) => !compared.has(s)
    );
    if (uncovered.length)
      reasons.push({
        code: 'attest-scope',
        message: (ko ? '견주지 않은 대상: ' : 'Not compared: ') + uncovered.join(', '),
        missing: uncovered,
      });
  }
  return reasons;
}
