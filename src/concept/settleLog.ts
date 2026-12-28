// @concept:human-owns-contract @concept:settled-status
// src/concept/settleLog.ts
// 정착 기록 — 개념을 초록으로 올린 순간의 지문과 누가 확정했는지(사람·자동 승인). 자동 승인으로 정착한 개념을
// 작업 끝에 사람에게 다시 보여 줄 때(changed) 이 기록으로 가려낸다.
import { relative } from 'node:path';
import { cpPaths } from '../paths.js';
import { readJsonRecordStrict } from '../util/readJsonStrict.js';
import { writeFileAtomic } from '../util/atomicWrite.js';
import { SettleEntry, SettleLog, type Approver } from '../schema/alignment.js';
import { normalizeRel } from '../drift/safe.js';
import { tryGit } from '../util/git.js';
import { contractHash } from '../drift/hash.js';
import type { Concept } from '../schema/concept.js';

// 읽기 판정용: 어떤 실패든 빈 기록이다(표시용 재료라 판정을 막지 않는다).
export async function readSettleLog(root: string): Promise<SettleLog> {
  try {
    return await readSettleLogStrict(root);
  } catch {
    return {};
  }
}

// 쓰기 경로용: 파일이 없을 때만 빈 기록. 깨진 파일은 던져서 다른 개념의 기록을 빈 값으로 덮어쓰지 않는다.
// 정착·승인은 개념을 바꾸기 전에도 이것으로 먼저 읽어, 기록을 남길 수 없으면 아무것도 바꾸지 않는다.
export function readSettleLogStrict(root: string): Promise<SettleLog> {
  return readJsonRecordStrict(cpPaths(root).settledFile, SettleLog, root, {
    ko: '정착 기록 파일',
    en: 'settlement log',
  });
}

/** git의 한 시점에 있던 정착 기록. 저장소가 아니거나 그 시점에 파일이 없거나 깨졌으면 빈 기록이다. */
export async function readSettleLogAtRef(root: string, ref: string): Promise<SettleLog> {
  const rel = normalizeRel(relative(root, cpPaths(root).settledFile));
  const text = await tryGit(root, ['show', `${ref}:./${rel}`]);
  if (text === null) return {};
  try {
    return SettleLog.parse(JSON.parse(text));
  } catch {
    return {};
  }
}

export async function recordSettle(
  root: string,
  concept: Concept,
  from: SettleEntry['from'],
  by: Approver
): Promise<SettleEntry> {
  return recordSettleFor(root, concept.slug, contractHash(concept), from, by);
}

export async function recordSettleFor(
  root: string,
  key: string,
  hash: string,
  from: SettleEntry['from'],
  by: Approver
): Promise<SettleEntry> {
  const entry = SettleEntry.parse({
    hash,
    by,
    from,
    at: new Date().toISOString(),
  });
  const next: SettleLog = { ...(await readSettleLogStrict(root)), [key]: entry };
  await writeFileAtomic(cpPaths(root).settledFile, JSON.stringify(next, null, 2) + '\n');
  return entry;
}
