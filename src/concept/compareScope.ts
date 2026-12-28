// @concept:settled-status @concept:concept-shape
// src/concept/compareScope.ts
// 정합성 검사가 견줄 비교 대상(settled-status) — 고치기 전이나 후의 어느 판에서든
//  1) 관련 목록·상호작용, 규칙에서 허용된 참조 또는 sync의 명시 참조로 어느 한쪽이 가리키는 개념,
//  2) 코드 연결 목록이나 코드 첫머리 표식으로 같은 코드 파일에 함께 연결된 개념,
//  3) 묶음이 똑같은 개념,
//  4) 2판 개념끼리는 같은 기능에 함께 쓰인 개념(2판 개념은 서로를 가리키지 않는다).
// 비교 대상이 하나도 없거나 개념 문서의 중복 정리를 실행할 때는 다른 모든 개념과 견준다(requiresAll).
import { mentions, ruleReferences } from './conceptReference.js';
import { syncEntries } from './notation.js';
import { listConceptEntries } from '../store/conceptStore.js';
import { listFeatures } from '../store/featureStore.js';
import { readApprovedSnapshot } from '../store/approvedSnapshot.js';
import { readConceptsAtRef } from '../store/conceptAtRef.js';
import { currentCodeTags } from '../mapping/currentTags.js';
import { COMPARED_ALL } from './attestScope.js';
import type { Mapping } from '../mapping/scan.js';
import { normalizeRel } from '../drift/safe.js';
import type { Concept } from '../schema/concept.js';

export type ScopeReason =
  'names' | 'named-by' | 'shared-code' | 'same-group' | 'same-feature' | 'used-by-feature';

/** 기능이 쓰는 개념 묶음 — 같은 기능에 함께 쓰인 2판 개념끼리 견준다 */
export interface FeatureUse {
  slug: string;
  notationVersion?: number;
  concepts: readonly string[];
}

export interface CompareScopeOptions {
  forDedupe?: boolean;
  features?: readonly FeatureUse[];
}

export interface CompareScope {
  slug: string;
  /** 비교 대상 개념(자기 자신 제외), 이름표 순 */
  related: string[];
  /** 비교 대상마다 왜 대상인지 */
  reasons: Record<string, ScopeReason[]>;
  /** 다른 모든 개념과 견줘야 하는가 — 비교 대상이 없거나 중복 정리 실행 */
  requiresAll: boolean;
  /** requiresAll일 때 견줄 다른 모든 개념 */
  all: string[];
}

/** 개념 하나의 여러 판(지금·승인본·마지막 커밋) */
export type ConceptVersions = ReadonlyMap<string, readonly Concept[]>;

function names(version: Concept, slug: string, targets: readonly Concept[]): boolean {
  const r = version.relations;
  return (
    r.related.includes(slug) ||
    r.prev === slug ||
    r.next === slug ||
    mentions(version.actions.interaction, slug) ||
    (!version.atomic &&
      targets.some((t) => t.atomic) &&
      ruleReferences(version, [slug]).length > 0) ||
    syncEntries(version).some((e) => e.parsed?.references.some((r) => r.slug === slug))
  );
}

// 코드 연결 목록의 경로 — 줄 범위·자리 표기 꼬리(`:12`, `#L3`)는 떼고 파일만 본다.
function linkedFile(link: string): string {
  return normalizeRel(
    link
      .trim()
      .replace(/#.*$/, '')
      .replace(/:\d.*$/, '')
  );
}

function codeFilesOf(versions: readonly Concept[], slug: string, tags: Mapping): Set<string> {
  const fromLinks = versions.flatMap((v) => v.codeLinks.map(linkedFile));
  const fromTags = Object.prototype.hasOwnProperty.call(tags, slug) ? tags[slug] : [];
  return new Set([...fromLinks, ...fromTags.map(normalizeRel)].filter(Boolean));
}

function groupsOf(versions: readonly Concept[]): Set<string> {
  return new Set(versions.map((v) => v.group).filter((g) => g !== ''));
}

const isV2 = (versions: readonly Concept[]): boolean =>
  versions.some((v) => v.notationVersion === 2);

// 어느 판에서든 2판인 개념끼리만 — 1판 문서는 지금처럼 가리킴으로 견준다.
function sameFeature(
  a: string,
  mine: readonly Concept[],
  b: string,
  theirs: readonly Concept[],
  features: readonly FeatureUse[]
): boolean {
  return (
    isV2(mine) &&
    isV2(theirs) &&
    features.some((f) => f.concepts.includes(a) && f.concepts.includes(b))
  );
}

function addReason(reasons: Map<string, ScopeReason[]>, slug: string, reason: ScopeReason): void {
  const list = reasons.get(slug) ?? [];
  if (!list.includes(reason)) reasons.set(slug, [...list, reason]);
}

/** 순수 계산 — 판 묶음과 표식 지도로 비교 대상을 정한다. */
export function computeCompareScopeFrom(
  slug: string,
  versions: ConceptVersions,
  tags: Mapping,
  opts: CompareScopeOptions = {}
): CompareScope {
  const mine = versions.get(slug) ?? [];
  const myFiles = codeFilesOf(mine, slug, tags);
  const myGroups = groupsOf(mine);
  const reasons = new Map<string, ScopeReason[]>();
  for (const [other, theirs] of versions) {
    if (other === slug) continue;
    if (mine.some((v) => names(v, other, theirs))) addReason(reasons, other, 'names');
    if (theirs.some((v) => names(v, slug, mine))) addReason(reasons, other, 'named-by');
    const theirFiles = codeFilesOf(theirs, other, tags);
    if ([...theirFiles].some((f) => myFiles.has(f))) addReason(reasons, other, 'shared-code');
    if ([...groupsOf(theirs)].some((g) => myGroups.has(g))) addReason(reasons, other, 'same-group');
    if (sameFeature(slug, mine, other, theirs, opts.features ?? []))
      addReason(reasons, other, 'same-feature');
  }
  const features = isV2(mine)
    ? (opts.features ?? []).filter((f) => f.notationVersion === 2 && f.concepts.includes(slug))
    : [];
  for (const f of features) addReason(reasons, `feature:${f.slug}`, 'used-by-feature');
  const related = [...reasons.keys()].sort();
  const all = [...versions.keys(), ...features.map((f) => `feature:${f.slug}`)]
    .filter((s) => s !== slug)
    .sort();
  return {
    slug,
    related,
    reasons: Object.fromEntries(related.map((s) => [s, reasons.get(s) ?? []])),
    requiresAll: opts.forDedupe === true || related.length === 0,
    all,
  };
}

// 개념마다의 판: 지금 판, 확정본이 검토 중으로 내려가기 직전의 승인본, 마지막 커밋의 판(있으면).
async function collectVersions(root: string): Promise<Map<string, Concept[]>> {
  const [entries, head] = await Promise.all([
    listConceptEntries(root),
    readConceptsAtRef(root, 'HEAD'),
  ]);
  const versions = new Map<string, Concept[]>();
  for (const { concept } of entries) {
    const approved = await readApprovedSnapshot(root, concept.slug).catch(() => null);
    const committed = head.get(concept.slug)?.concept;
    versions.set(
      concept.slug,
      [concept, approved?.concept, committed].filter((c): c is Concept => c !== undefined)
    );
  }
  return versions;
}

export async function computeCompareScope(
  root: string,
  slug: string,
  opts: { forDedupe?: boolean } = {}
): Promise<CompareScope> {
  const [versions, tags] = await Promise.all([collectVersions(root), currentCodeTags(root)]);
  if (!versions.has(slug)) throw new Error(`Concept not found: ${slug}`);
  // 기능 기록은 대상 개념이 어느 판에서든 2판일 때만 읽는다 — same-feature는 2판 대상에만 붙으므로,
  // 1판·판 표시 없는 대상의 비교 대상과 실패 경로는 프로젝트에 2판 개념이 있어도 그대로다.
  const features = isV2(versions.get(slug) ?? []) ? await listFeatures(root) : [];
  return computeCompareScopeFrom(slug, versions, tags, { ...opts, features });
}

/**
 * 증빙의 비교 목록이 지금의 비교 대상 가운데 덮지 못한 개념. `all`로 적힌 증빙은 모두 덮은 것이고,
 * 비교 목록이 없는 옛 증빙은 무엇과 견줬는지 알 수 없으므로 여기서 판단하지 않는다(빈 목록).
 */
export async function uncoveredScope(
  root: string,
  slug: string,
  compared: readonly string[] | undefined
): Promise<string[]> {
  if (compared === undefined || compared.includes(COMPARED_ALL)) return [];
  const scope = await computeCompareScope(root, slug);
  const covered = new Set(compared);
  return (scope.requiresAll ? scope.all : scope.related).filter((s) => !covered.has(s));
}
