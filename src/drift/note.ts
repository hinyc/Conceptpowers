// @concept:drift-reconcile
import { readConcept } from '../store/conceptStore.js';
import { contractHash, featureHash } from './hash.js';
import { readFeature } from '../store/featureStore.js';
import { appendHistory } from './history.js';
import type { HistoryEntry } from '../schema/alignment.js';

// 개념 정의를 바꾼 직후, "왜 바꿨는지"를 현재 계약 해시와 함께 history에 남긴다.
export async function noteChange(
  root: string,
  slug: string,
  reason: string,
  at?: string
): Promise<HistoryEntry> {
  if (!reason.trim()) throw new Error('reason must not be empty');
  if (slug.startsWith('feature:')) {
    const feature = await readFeature(root, slug.slice('feature:'.length));
    if (feature?.notationVersion !== 2) throw new Error(`Version 2 feature not found: ${slug}`);
    return appendHistory(root, { slug, hash: featureHash(feature), reason: reason.trim(), at });
  }
  const concept = await readConcept(root, slug);
  if (!concept) throw new Error(`Concept not found: ${slug}`);
  return appendHistory(root, { slug, hash: contractHash(concept), reason: reason.trim(), at });
}
