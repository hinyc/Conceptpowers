// @concept:settled-status @concept:human-owns-contract @concept:feature-spec-bridge @concept:concept-provenance
import { recordAttestFor } from '../concept/attest.js';
import { resolveComparedScope } from '../concept/attestScope.js';
import { assertApproverAllowed, type Approver } from '../concept/approver.js';
import { readSettleLogStrict, recordSettleFor } from '../concept/settleLog.js';
import type { Feature } from '../schema/feature.js';
import type { Locale } from '../schema/initConfig.js';
import { readProjectLocale } from '../init/readConfig.js';
import { listConcepts } from '../store/conceptStore.js';
import { listFeatureEntries, listFeatures, setFeatureStatus } from '../store/featureStore.js';
import { tryGit } from '../util/git.js';
import { featureHash, keyOf, scopeOf, featureRefusals } from './evidence.js';

export async function requireFeature(
  root: string,
  slug: string,
  peers: Feature[]
): Promise<Feature> {
  const feature = peers.find((f) => f.slug === slug);
  if (feature?.notationVersion !== 2)
    throw new Error(
      ((await readProjectLocale(root)) === 'ko'
        ? '2판 기능을 찾지 못했습니다: '
        : 'Version 2 feature not found: ') + slug
    );
  return feature;
}

async function context(root: string, slug: string, forDedupe = false) {
  const [concepts, peers] = await Promise.all([listConcepts(root), listFeatures(root)]);
  const feature = await requireFeature(root, slug, peers);
  return {
    feature,
    scope: scopeOf(
      feature,
      concepts.map((c) => c.slug),
      peers,
      forDedupe
    ),
  };
}

export async function featureScope(root: string, slug: string, forDedupe = false) {
  return (await context(root, slug, forDedupe)).scope;
}

export async function attestFeature(
  root: string,
  slug: string,
  result: 'pass' | 'conflict',
  requested: string[],
  note: string | undefined,
  locale: Locale,
  forDedupe = false
) {
  const { feature, scope } = await context(root, slug, forDedupe);
  const key = keyOf(feature);
  const compared = resolveComparedScope(key, requested, scope.all, scope, locale);
  return recordAttestFor(root, key, featureHash(feature), result, { compared, note });
}

export async function featureTouchError(
  root: string,
  feature: Feature,
  by: Approver,
  locale: Locale
) {
  if (by !== 'auto-approver') return;
  const entry = (await listFeatureEntries(root)).find((e) => e.feature.slug === feature.slug);
  const status = entry && (await tryGit(root, ['status', '--porcelain', '-z', '--', entry.rel]));
  if (!status?.trim())
    return locale === 'ko'
      ? `이번 작업에서 고치지 않은 기능입니다: ${feature.slug}`
      : `No uncommitted change for ${keyOf(feature)}.`;
}

async function promote(root: string, slug: string, from: 'red' | 'pending', by: Approver) {
  await assertApproverAllowed(root, by);
  const [concepts, peers, locale] = await Promise.all([
    listConcepts(root),
    listFeatures(root),
    readProjectLocale(root),
  ]);
  const feature = await requireFeature(root, slug, peers);
  const ko = locale === 'ko';
  if (from === 'red' && feature.status !== from)
    throw new Error(
      ko
        ? 'approve --feature는 빨강 기능만 승인합니다.'
        : 'approve --feature requires a red feature.'
    );
  const reasons = await featureRefusals(root, feature, concepts, peers);
  if (feature.status !== from)
    reasons.unshift({
      code: 'not-pending',
      message: ko
        ? 'settle --feature는 노랑 기능만 정착합니다.'
        : 'settle --feature requires a pending feature.',
    });
  const untouched = await featureTouchError(root, feature, by, locale);
  if (untouched) reasons.push({ code: 'not-touched', message: untouched });
  if (reasons.length) return { ok: false as const, reasons };
  await readSettleLogStrict(root);
  const settled = await setFeatureStatus(root, slug, 'green');
  const record = await recordSettleFor(root, keyOf(settled), featureHash(settled), from, by);
  return { ok: true as const, feature: settled, record };
}

export function settleFeature(root: string, slug: string, by: Approver = 'human') {
  return promote(root, slug, 'pending', by);
}

export async function approveFeature(root: string, slug: string, by: Approver = 'human') {
  const result = await promote(root, slug, 'red', by);
  if (!result.ok) throw new Error(result.reasons.map((r) => r.message).join('; '));
  return result;
}
