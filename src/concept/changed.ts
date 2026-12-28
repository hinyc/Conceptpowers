// @concept:human-owns-contract
// src/concept/changed.ts
// 바뀐 개념 목록 — 작업 전 기준과 견줘 계약(지문)이 바뀐 개념과, 내용은 그대로이고 상태·정착 기록만 달라진 개념을 모은다. 자동 승인으로 정착한 개념을 작업 끝에
// 사람에게 다시 보여 주는 재료다: 바뀐 이유 한 줄, 차이를 볼 자리, 그리고 따로 표시할 두 가지 —
// 금지·불변 규칙이 줄거나 문장이 빠진 개념(R), 같은 작업에서 연결된 코드도 바뀐 개념(C).
// 기준: 기본은 개념마다 작업 전 승인본(.approved) — 없으면 마지막 커밋의 판. `since`를 주면 그 시점의 판.
import { CP_REL } from '../paths.js';
import { listConceptEntries } from '../store/conceptStore.js';
import { readApprovedSnapshot } from '../store/approvedSnapshot.js';
import { readConceptsAtRef } from '../store/conceptAtRef.js';
import { currentCodeTags } from '../mapping/currentTags.js';
import { readHistory } from '../drift/history.js';
import { contractHash, sameContractHash } from '../drift/hash.js';
import { normalizeRel } from '../drift/safe.js';
import { readSettleLog, readSettleLogAtRef } from './settleLog.js';
import { canonicalJson } from '../util/canonicalJson.js';
import { tryGit } from '../util/git.js';
import type { Concept, ConceptStatus } from '../schema/concept.js';
import type { Approver, HistoryEntry, SettleLog } from '../schema/alignment.js';
import type { Mapping } from '../mapping/scan.js';

/** status: 계약은 그대로이고 상태나 정착 기록만 달라짐(빨강 → 초록 승인, 다시 정착 등) */
export type ChangeKind = 'changed' | 'status' | 'new' | 'deleted';
export type BaseKind = 'approved' | 'head' | 'ref' | 'none';

export interface ChangedConcept {
  slug: string;
  kind: ChangeKind;
  status: ConceptStatus | 'deleted';
  /** 기준 판의 상태 — 기준 판이 없으면(새 개념) null */
  baseStatus: ConceptStatus | null;
  base: BaseKind;
  /** 바뀐 이유 한 줄(변경 이력의 마지막 사유) — 없으면 빈 문자열 */
  reason: string;
  /** 지금 내용으로 정착시킨 주체 — 지금 내용으로 정착한 기록이 없으면 null */
  settledBy: Approver | null;
  flags: { rulesLoosened: boolean; codeChanged: boolean };
  /** 기준 판에 있던 금지·불변 규칙 가운데 지금 없는 문장 */
  removedRules: string[];
  /** 연결된 코드 가운데 이번 작업에서 바뀐 파일 */
  changedCode: string[];
  /** 차이를 볼 자리 */
  diff: string;
}

export interface ChangedReport {
  base: string;
  concepts: ChangedConcept[];
}

interface BaseVersion {
  concept: Concept;
  kind: BaseKind;
  rel?: string;
}

const guardedRules = (c: Concept): string[] =>
  [...c.actions.restrict, ...c.principle.immutableRules].map((r) => r.trim()).filter(Boolean);

/** 금지·불변 규칙이 줄었거나 기준 판의 문장이 빠졌는가 — 빠진 문장 목록을 함께 돌려준다. */
export function loosenedRules(
  base: Concept,
  current: Concept
): { loosened: boolean; removed: string[] } {
  const before = guardedRules(base);
  const now = new Set(guardedRules(current));
  const removed = before.filter((r) => !now.has(r));
  return { loosened: removed.length > 0 || now.size < before.length, removed };
}

/** 개념에 연결된 코드 파일 — 개념 문서의 코드 연결 목록과 코드 첫머리 표식을 합친다. */
export function linkedFiles(slug: string, versions: readonly Concept[], tags: Mapping): string[] {
  const links = versions.flatMap((v) =>
    v.codeLinks.map((l) => l.replace(/#.*$/, '').replace(/:\d.*$/, ''))
  );
  const fromTags = Object.prototype.hasOwnProperty.call(tags, slug) ? tags[slug] : [];
  return [...new Set([...links, ...fromTags].map(normalizeRel).filter(Boolean))];
}

// 이번 작업에서 바뀐 파일 — 기준 시점(마지막 커밋 또는 since)과 작업 트리의 차이, 그리고 아직 추적되지 않은 새 파일.
async function workChangedFiles(root: string, ref: string): Promise<Set<string>> {
  const [diff, untracked] = await Promise.all([
    tryGit(root, ['diff', '--name-only', '-z', '--relative', ref]),
    tryGit(root, ['ls-files', '-z', '--others', '--exclude-standard']),
  ]);
  return new Set(
    [diff, untracked].flatMap((out) => (out ?? '').split('\0').filter(Boolean)).map(normalizeRel)
  );
}

// 상태만 달라진 개념에는 지금 내용의 사유만 싣는다 — 예전 내용의 사유는 이번에 달라진 이유가 아니다.
export function pickReason(
  history: readonly HistoryEntry[],
  slug: string,
  hash: string,
  exactOnly: boolean,
  concept?: Concept
): string {
  const changes = history.filter((e) => e.slug === slug && !e.aligned && !e.ignored && e.reason);
  const exact = [...changes].reverse().find((e) => sameContractHash(e.hash, hash, concept));
  return (exact ?? (exactOnly ? undefined : changes[changes.length - 1]))?.reason ?? '';
}

// 기준 판과 견준 달라짐의 종류. 달라진 것이 없으면 null.
function changeKind(
  base: Concept | null,
  current: Concept,
  settledBefore: SettleLog,
  settledNow: SettleLog
): ChangeKind | null {
  if (!base) return 'new';
  if (contractHash(base) !== contractHash(current)) return 'changed';
  const entryOf = (log: SettleLog) =>
    Object.prototype.hasOwnProperty.call(log, current.slug) ? log[current.slug] : null;
  const now = entryOf(settledNow);
  const resettled = now !== null && canonicalJson(now) !== canonicalJson(entryOf(settledBefore));
  return base.status !== current.status || resettled ? 'status' : null;
}

async function defaultBase(
  root: string,
  slug: string,
  head: Map<string, { concept: Concept; rel: string }>
): Promise<BaseVersion | null> {
  const approved = await readApprovedSnapshot(root, slug).catch(() => null);
  if (approved) return { concept: approved.concept, kind: 'approved' };
  const committed = head.get(slug);
  return committed ? { concept: committed.concept, kind: 'head', rel: committed.rel } : null;
}

function diffPlace(slug: string, rel: string, base: BaseVersion | null, ref: string): string {
  if (!base) return rel;
  if (base.kind === 'approved') return `${CP_REL}/concepts/.approved/${slug}.json ↔ ${rel}`;
  return `git diff ${ref} -- ${rel}`;
}

export interface ChangedOptions {
  /** 기준으로 삼을 git 시점 — 없으면 개념마다 승인본, 없으면 마지막 커밋 */
  since?: string;
}

export async function listChangedConcepts(
  root: string,
  opts: ChangedOptions = {}
): Promise<ChangedReport> {
  const ref = opts.since ?? 'HEAD';
  const [entries, atRef, tags, history, settled, settledAtRef, workFiles] = await Promise.all([
    listConceptEntries(root),
    readConceptsAtRef(root, ref),
    currentCodeTags(root),
    readHistory(root),
    readSettleLog(root),
    readSettleLogAtRef(root, ref),
    workChangedFiles(root, ref),
  ]);
  const rows: ChangedConcept[] = [];
  for (const { concept, rel: rawRel } of entries) {
    const rel = normalizeRel(rawRel);
    const base: BaseVersion | null = opts.since
      ? atRef.has(concept.slug)
        ? { concept: atRef.get(concept.slug)!.concept, kind: 'ref' }
        : null
      : await defaultBase(root, concept.slug, atRef);
    const hash = contractHash(concept);
    const kind = changeKind(base?.concept ?? null, concept, settledAtRef, settled);
    if (kind === null) continue;
    const rules = base ? loosenedRules(base.concept, concept) : { loosened: false, removed: [] };
    const versions = base ? [concept, base.concept] : [concept];
    const changedCode = linkedFiles(concept.slug, versions, tags).filter((f) => workFiles.has(f));
    const settle = settled[concept.slug];
    rows.push({
      slug: concept.slug,
      kind,
      status: concept.status,
      baseStatus: base?.concept.status ?? null,
      base: base?.kind ?? 'none',
      reason: pickReason(history, concept.slug, hash, kind === 'status', concept),
      settledBy: settle && sameContractHash(settle.hash, hash, concept) ? settle.by : null,
      flags: { rulesLoosened: rules.loosened, codeChanged: changedCode.length > 0 },
      removedRules: rules.removed,
      changedCode,
      diff: diffPlace(concept.slug, rel, base, ref),
    });
  }
  if (opts.since)
    rows.push(
      ...deletedSince(
        entries.map((e) => e.concept.slug),
        atRef,
        ref
      )
    );
  return {
    base: opts.since ?? 'approved',
    concepts: rows.sort((a, b) => a.slug.localeCompare(b.slug)),
  };
}

function deletedSince(
  live: readonly string[],
  atRef: Map<string, { concept: Concept; rel: string }>,
  ref: string
): ChangedConcept[] {
  const alive = new Set(live);
  return [...atRef.values()]
    .filter(({ concept }) => !alive.has(concept.slug))
    .map(({ concept, rel }) => ({
      slug: concept.slug,
      kind: 'deleted' as const,
      status: 'deleted' as const,
      baseStatus: concept.status,
      base: 'ref' as const,
      reason: '',
      settledBy: null,
      flags: { rulesLoosened: guardedRules(concept).length > 0, codeChanged: false },
      removedRules: guardedRules(concept),
      changedCode: [],
      diff: `git show ${ref}:./${rel}`,
    }));
}
