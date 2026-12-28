// @concept:plugin-version-sync @concept:drift-reconcile @concept:settled-status @concept:feature-spec-bridge
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readDriftState } from '../drift/detect.js';
import { CONTRACT_HASH_VERSION, hashVersion } from '../drift/hash.js';
import { findPluginRoot, readInstalledVersion } from '../version/checkUpdate.js';

const NOTATION_VERSION = 2;

export function summarizeNotation(documents: { slug: string; notationVersion?: number }[]) {
  const outdated = documents
    .filter((d) => d.notationVersion !== NOTATION_VERSION)
    .map((d) => ({ slug: d.slug, notationVersion: d.notationVersion ?? null }))
    .sort((a, b) => a.slug.localeCompare(b.slug, 'en'));
  return { total: documents.length, outdated };
}

// 실행 중인 엔진의 판을 보고한다. 프로젝트의 버전이나 뷰어의 생성 도장은 다를 수 있다.
export async function notationStatus(root: string) {
  const plugin = findPluginRoot(dirname(fileURLToPath(import.meta.url)));
  const [version, { concepts, features, lock, drift }] = await Promise.all([
    plugin ? readInstalledVersion(plugin) : null,
    readDriftState(root),
  ]);
  const conceptInfo = summarizeNotation(concepts);
  const featureInfo = summarizeNotation(features);
  const byVersion: Record<number, number> = {};
  for (const { hash } of Object.values(lock)) {
    const v = hashVersion(hash);
    byVersion[v] = (byVersion[v] ?? 0) + 1;
  }
  // 옛 기능은 승인 상태가 없으므로 이전 대상에만 넣는다.
  const documents = [
    ...concepts.map((c) => ({ key: c.slug, status: c.status })),
    ...features
      .filter((f) => f.notationVersion === 2)
      .map((f) => ({ key: 'feature:' + f.slug, status: f.status ?? 'red' })),
  ];
  const keys = (status: 'pending' | 'red') =>
    documents
      .filter((d) => d.status === status)
      .map((d) => d.key)
      .sort();
  return {
    engine: { version, notation: NOTATION_VERSION, contractHash: CONTRACT_HASH_VERSION },
    concepts: conceptInfo,
    features: featureInfo,
    baselines: { byVersion },
    openDrift: drift.map((d) => d.slug).sort(),
    pending: keys('pending'),
    red: keys('red'),
    upToDate:
      !conceptInfo.outdated.length &&
      !featureInfo.outdated.length &&
      Object.values(lock).every((e) => hashVersion(e.hash) === CONTRACT_HASH_VERSION) &&
      documents.every(({ key }) => Object.hasOwn(lock, key)),
  };
}
