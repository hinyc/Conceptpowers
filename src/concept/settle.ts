// @concept:settled-status @concept:human-owns-contract
// src/concept/settle.ts
// 검토 중(pending) 개념을 초록으로 정착시킨다. 조건 — 검토 중일 것, 지금 내용에 묶인 통과 증빙이 있고 그 증빙이
// 지금의 비교 대상을 모두 덮을 것,
// 품질 최소치를 채울 것, 남은 충돌 사유가 없을 것. 하나라도 빠지면 이유를 모두 알리고 아무것도 바꾸지 않는다.
// 누가 확정했는지(사람·자동 승인)는 정착 기록에 남긴다. 빨강→초록은 approve가 맡는다.
import { readConcept, listConcepts, setConceptStatus } from '../store/conceptStore.js';
import { readProjectLocale } from '../init/readConfig.js';
import { checkConceptQuality } from './quality.js';
import { freshPassAttest, readAttestLog } from './attest.js';
import { uncoveredScope } from './compareScope.js';
import { readPendingConflictsStrict } from './pendingConflicts.js';
import { contractHash, sameContractHash } from '../drift/hash.js';
import { readSettleLogStrict, recordSettle } from './settleLog.js';
import { assertApproverAllowed, assertTouchedForApprover, type Approver } from './approver.js';
import { approveConcept } from './approve.js';
import type { Concept } from '../schema/concept.js';
import type { SettleEntry } from '../schema/alignment.js';

export type SettleRefusalCode =
  | 'not-pending'
  | 'no-attest'
  | 'attest-conflict'
  | 'attest-stale'
  | 'attest-scope'
  | 'quality'
  | 'pending-conflict'
  | 'not-touched';

export interface SettleRefusal {
  code: SettleRefusalCode;
  message: string;
  /** attest-scope — 증빙이 견주지 않은 비교 대상 개념 */
  missing?: string[];
}

export type SettleResult =
  { ok: true; concept: Concept; record: SettleEntry } | { ok: false; reasons: SettleRefusal[] };

function attestRefusal(
  entry: { hash: string; result: string } | undefined,
  concept: Concept
): SettleRefusal | null {
  if (!entry) {
    return {
      code: 'no-attest',
      message: `no consistency attestation — run the consistency check, then attest-consistency ${concept.slug} --result pass --compared <compare-scope list|all>`,
    };
  }
  if (entry.result !== 'pass') {
    return {
      code: 'attest-conflict',
      message: 'the latest consistency attestation is a conflict, not a pass',
    };
  }
  if (!sameContractHash(entry.hash, contractHash(concept), concept)) {
    return {
      code: 'attest-stale',
      message:
        'the consistency attestation is for an older version of the concept — re-run the check and attest again',
    };
  }
  return null;
}

// 증빙을 남긴 뒤 상호작용·관련 개념이 바뀌어 비교 대상이 늘었으면 그 증빙은 비교 대상 전부와 견준 기록이 아니다.
// 증빙이 없거나 낡은 경우는 다른 이유가 이미 막으므로 여기서는 지금 내용의 통과 증빙만 본다.
async function scopeRefusal(root: string, concept: Concept): Promise<SettleRefusal | null> {
  const log = await readAttestLog(root);
  if (!freshPassAttest(log, concept)) return null;
  const missing = await uncoveredScope(root, concept.slug, log[concept.slug].compared);
  if (missing.length === 0) return null;
  return {
    code: 'attest-scope',
    message: `the consistency attestation does not cover the current comparison scope — not compared: ${missing.join(', ')}. Re-run the check against compare-scope ${concept.slug} and attest again`,
    missing,
  };
}

// 모든 조건을 한 번에 살핀다 — 하나씩 고치고 다시 부르는 왕복을 줄인다.
async function settleRefusals(
  root: string,
  concept: Concept,
  by: Approver
): Promise<SettleRefusal[]> {
  const reasons: SettleRefusal[] = [];
  if (concept.status !== 'pending') {
    reasons.push({
      code: 'not-pending',
      message:
        concept.status === 'green'
          ? 'already settled (green)'
          : 'the concept is red — red→green goes through approve, not settle',
    });
  }
  const attest = attestRefusal((await readAttestLog(root))[concept.slug], concept);
  if (attest) reasons.push(attest);
  const scope = await scopeRefusal(root, concept);
  if (scope) reasons.push(scope);
  const quality = checkConceptQuality(
    concept,
    await listConcepts(root),
    await readProjectLocale(root)
  );
  if (!quality.ok) {
    reasons.push({ code: 'quality', message: quality.deficiencies.join('; ') });
  }
  const conflicts = await readPendingConflictsStrict(root);
  if (Object.prototype.hasOwnProperty.call(conflicts, concept.slug)) {
    reasons.push({
      code: 'pending-conflict',
      message: `an unresolved conflict is recorded: ${conflicts[concept.slug]} — passing the check again does not clear it: after resolving the conflict, clear the reason with resolve-conflict ${concept.slug}`,
    });
  }
  const untouched = await assertTouchedForApprover(root, concept.slug, by);
  if (untouched) reasons.push({ code: 'not-touched', message: untouched });
  return reasons;
}

/** 읽기 전용 점검 — 지금 정착시킬 수 있는지와 막는 이유(뷰어 미리 보기 등이 같은 잣대를 쓰게 한다). */
export async function inspectSettle(
  root: string,
  slug: string,
  by: Approver = 'human'
): Promise<SettleRefusal[] | null> {
  const concept = await readConcept(root, slug);
  return concept ? settleRefusals(root, concept, by) : null;
}

export async function settleConcept(
  root: string,
  slug: string,
  by: Approver = 'human'
): Promise<SettleResult> {
  await assertApproverAllowed(root, by);
  const concept = await readConcept(root, slug);
  if (!concept) throw new Error(`Concept not found: ${slug}`);
  const reasons = await settleRefusals(root, concept, by);
  if (reasons.length > 0) return { ok: false, reasons };
  await readSettleLogStrict(root); // 기록을 남길 수 없으면 개념도 바꾸지 않는다
  const settled = await setConceptStatus(root, slug, 'green');
  const record = await recordSettle(root, settled, 'pending', by);
  return { ok: true, concept: settled, record };
}

/**
 * 빨강→초록 승인에 누가 확정했는지를 함께 남긴다. 승인 에이전트도 이번 작업에서 손댄 개념만 올리고, 증빙은 지금의
 * 비교 대상을 덮어야 한다. 그 밖의 조건(빨강일 것·품질·증빙)은 approveConcept이 거부한다.
 */
export async function approveWithRecord(
  root: string,
  slug: string,
  by: Approver = 'human'
): Promise<{ concept: Concept; record: SettleEntry }> {
  await assertApproverAllowed(root, by);
  const untouched = await assertTouchedForApprover(root, slug, by);
  if (untouched) throw new Error(untouched);
  const current = await readConcept(root, slug);
  const scope = current?.status === 'red' ? await scopeRefusal(root, current) : null;
  if (scope) throw new Error(`Cannot approve ${slug}: ${scope.message}`);
  // 승인이 함께 쓰는 기록(정착 기록·충돌 사유)을 먼저 엄격하게 읽는다 — 깨졌으면 개념도 바꾸지 않는다.
  await Promise.all([readSettleLogStrict(root), readPendingConflictsStrict(root)]);
  const concept = await approveConcept(root, slug);
  const record = await recordSettle(root, concept, 'red', by);
  return { concept, record };
}
