// @concept:drift-reconcile
import { listConceptEntries } from '../store/conceptStore.js';
import { listFeatureEntries } from '../store/featureStore.js';
import { readMappingCache } from '../mapping/scan.js';
import { readLock } from './lock.js';
import { readHistory } from './history.js';
import {
  contractHash,
  featureHash,
  sameContractHash,
  hashVersion,
  CONTRACT_HASH_VERSION,
} from './hash.js';
import { normalizeRel } from './safe.js';
import { pruneMissingPaths } from './follow.js';
import type { Concept } from '../schema/concept.js';
import type { Feature } from '../schema/feature.js';
import type { HistoryEntry } from '../schema/alignment.js';

export interface DriftItem {
  slug: string;
  currentHash: string;
  lockedHash: string;
  reason: string;
  relatedPaths: string[];
  /** 개념 또는 기능 문서(JSON)의 루트 기준 상대 경로 — 걸림 판정에 쓴다 */
  docPath: string;
}

const hasOwn = (o: object, k: string) => Object.prototype.hasOwnProperty.call(o, k);

// 개념에 연결된 코드 경로 — 표식 스캔(mapping) ∪ 기능 기록의 codePaths.
// 감사의 '연결 코드 없는 개념' 판정도 같은 잣대로 쓴다(concept-code-mapping).
export function collectRelatedPaths(
  slug: string,
  features: Feature[],
  mapping: Record<string, string[]>
): string[] {
  const fromFeatures = features
    .filter((f) => f.concepts.includes(slug))
    .flatMap((f) => f.codePaths);
  // 프로토타입 속성('constructor' 등)으로 인한 오조회/throw 방지: own 속성만 본다.
  const fromTags = hasOwn(mapping, slug) ? mapping[slug] : [];
  return [...new Set([...fromTags, ...fromFeatures].map(normalizeRel))];
}

// 이번 어긋남의 사유 — '실제 변경' 기록(aligned·ignored 제외)에서만 가져온다.
// 1순위: 지금 지문으로 남긴 사유(note-change는 편집 직후 지문으로 기록한다).
// 2순위: 기준선(lock)을 맞춘 뒤에 남긴, 기준선 지문이 아닌 사유(그 뒤 손으로 더 고친 경우).
// 기준선 지문과 같은 사유는 이미 결산된 지난 변경의 것이므로 절대 쓰지 않는다.
// 시각 비교: ISO 문자열이면 시각으로, 아니면 사전식으로 견준다(표기 혼재 방어).
function isAfter(a: string, b: string): boolean {
  const [x, y] = [Date.parse(a), Date.parse(b)];
  return Number.isNaN(x) || Number.isNaN(y) ? a > b : x > y;
}

function pickReason(
  history: HistoryEntry[],
  slug: string,
  currentHash: string,
  locked: { hash: string; at: string },
  concept?: Concept
): string {
  // 기준선을 맞춘 뒤의 기록만 후보다 — 되돌리기(v1→v2→v1)로 옛 지문이 재등장해도 옛 사유는 쓰지 않는다.
  const changes = [...history]
    .reverse()
    .filter((e) => e.slug === slug && !e.ignored && !e.aligned && isAfter(e.at, locked.at));
  const exact = changes.find((e) => sameContractHash(e.hash, currentHash, concept));
  const later = changes.find(
    (e) => !sameContractHash(locked.hash, e.hash) && !sameContractHash(e.hash, locked.hash)
  );
  return (exact ?? later)?.reason ?? '';
}

// 한 번 읽은 문서로 어긋남, 옛 증빙, 결산을 함께 판정한다. CLI에는 문서 원문을 내보내지 않는다.
interface Contract {
  slug: string;
  rel: string;
  green: boolean;
  currentHash: string;
  concept?: Concept;
  codePaths?: string[];
}

export async function readDriftState(root: string) {
  const [entries, featureEntries, mapping, lock, history] = await Promise.all([
    listConceptEntries(root),
    listFeatureEntries(root),
    readMappingCache(root),
    readLock(root),
    readHistory(root),
  ]);
  const features = featureEntries.map(({ feature }) => feature);
  const contracts: Contract[] = entries.map(({ concept, rel }) => ({
    slug: concept.slug,
    rel,
    green: concept.status === 'green',
    currentHash: contractHash(concept),
    concept,
  }));
  for (const { feature, rel } of featureEntries) {
    if (feature.notationVersion !== 2) continue;
    contracts.push({
      slug: `feature:${feature.slug}`,
      rel,
      green: feature.status === 'green',
      currentHash: featureHash(feature),
      codePaths: feature.codePaths,
    });
  }
  const drift: DriftItem[] = [];
  for (const { slug, rel, currentHash, concept, codePaths } of contracts) {
    if (!hasOwn(lock, slug)) continue;
    const locked = lock[slug];
    // 3·4판 개념의 열린 어긋남을 보존한다. 기능 기준선은 5판부터 생긴다.
    const version = hashVersion(locked.hash);
    if (version !== CONTRACT_HASH_VERSION && !(concept && (version === 3 || version === 4)))
      continue;
    if (sameContractHash(locked.hash, currentHash, concept)) continue;
    drift.push({
      slug,
      currentHash,
      lockedHash: locked.hash,
      reason: pickReason(history, slug, currentHash, locked, concept),
      relatedPaths: codePaths
        ? [...new Set(codePaths.map(normalizeRel))]
        : collectRelatedPaths(slug, features, mapping),
      docPath: normalizeRel(rel),
    });
  }
  const unique = [...new Set(drift.flatMap((d) => d.relatedPaths))];
  const alive = new Set(await pruneMissingPaths(root, unique));
  for (const d of drift) d.relatedPaths = d.relatedPaths.filter((p) => alive.has(p));
  return { drift, contracts, lock, features, concepts: entries.map(({ concept }) => concept) };
}

export async function computeDrift(root: string): Promise<DriftItem[]> {
  return (await readDriftState(root)).drift;
}
