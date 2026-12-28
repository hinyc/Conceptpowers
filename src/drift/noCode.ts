// @concept:drift-reconcile @concept:human-owns-contract
// src/drift/noCode.ts
// 개념 수정이 코드 변경을 필요로 하지 않는다는 사람의 판단을 남기는 코드무관 기록.
// 문서만 커밋해도 문지기(driftGate)가 막지 않는 정식 통과 근거이며, 결산(reconcile)은
// 이 기록의 사유를 무시함(ignored) 이력에 함께 남긴다 — 검토 기록(test-review)과 같은 태도.
import { readFile } from 'node:fs/promises';
import { relative, sep } from 'node:path';
import { cpPaths } from '../paths.js';
import { NoCodeEntry, NoCodeLog, type Approver } from '../schema/alignment.js';
import { writeFileAtomic } from '../util/atomicWrite.js';
import { git, isGitRepo } from '../util/git.js';
import { contractHash, featureHash, sameContractHash } from './hash.js';
import type { Concept } from '../schema/concept.js';
import type { Feature } from '../schema/feature.js';

export async function readNoCodeLog(root: string): Promise<NoCodeLog> {
  try {
    return NoCodeLog.parse(JSON.parse(await readFile(cpPaths(root).noCodeFile, 'utf8')));
  } catch {
    return {};
  }
}

// 커밋에 정착한 기록 — 결산은 커밋되지 않은 기록을 무시함의 사유로 삼지 않는다(drift-reconcile 불변).
// git 저장소가 아니면(커밋이라는 개념이 없는 환경) 디스크 기록을 쓴다. 저장소인데 읽지 못하면 빈 기록이다.
export async function readCommittedNoCodeLog(root: string): Promise<NoCodeLog> {
  if (!(await isGitRepo(root))) return readNoCodeLog(root);
  const rel = relative(root, cpPaths(root).noCodeFile).split(sep).join('/');
  try {
    const stdout = await git(root, ['show', `HEAD:./${rel}`]);
    return NoCodeLog.parse(JSON.parse(stdout));
  } catch {
    return {};
  }
}

export async function recordNoCode(
  root: string,
  concept: Concept,
  note: string,
  by: Approver = 'human'
): Promise<NoCodeEntry> {
  return recordNoCodeFor(root, concept.slug, contractHash(concept), note, by);
}

export async function recordFeatureNoCode(
  root: string,
  feature: Feature,
  note: string,
  by: Approver = 'human'
): Promise<NoCodeEntry> {
  if (feature.notationVersion !== 2) throw new Error('Expected a version 2 feature');
  return recordNoCodeFor(root, `feature:${feature.slug}`, featureHash(feature), note, by);
}

async function recordNoCodeFor(
  root: string,
  key: string,
  hash: string,
  note: string,
  by: Approver
): Promise<NoCodeEntry> {
  // 스키마(zod)가 유일한 검문소: 빈 사유는 여기서 throw로 끝나고 기존 로그는 손대지 않는다.
  // 자동 승인이 남긴 기록에만 by를 적는다 — 사람의 기록은 예전 모양 그대로 둔다(human-owns-contract).
  const entry: NoCodeEntry = NoCodeEntry.parse({
    hash,
    note,
    at: new Date().toISOString(),
    ...(by === 'auto-approver' ? { by } : {}),
  });
  const next: NoCodeLog = { ...(await readNoCodeLog(root)), [key]: entry };
  await writeFileAtomic(cpPaths(root).noCodeFile, JSON.stringify(next, null, 2) + '\n');
  return entry;
}

// 사라진 개념의 낡은 기록을 지운다. 증빙(attest)·검토 기록(test-review)과 같은 규칙이다.
export async function pruneNoCodeLog(
  root: string,
  liveSlugs: ReadonlySet<string>
): Promise<string[]> {
  const log = await readNoCodeLog(root);
  const dead = Object.keys(log).filter((slug) => !liveSlugs.has(slug));
  if (dead.length === 0) return [];
  const next: NoCodeLog = Object.fromEntries(
    Object.entries(log).filter(([slug]) => liveSlugs.has(slug))
  );
  await writeFileAtomic(cpPaths(root).noCodeFile, JSON.stringify(next, null, 2) + '\n');
  return dead;
}

// 지금의 개념 계약에 붙은 기록만 유효하다 — 개념을 다시 고치면 지난 기록은 효력을 잃는다.
// 3·4판 증빙을 대조할 때만 개념에서 옛 지문을 다시 계산한다.
export function freshNoCode(
  log: NoCodeLog,
  slug: string,
  currentHash: string,
  concept?: Concept
): boolean {
  const entry = log[slug];
  return !!entry && sameContractHash(entry.hash, currentHash, concept);
}
