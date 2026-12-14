// @concept:settled-status
// src/viewer/settleCheckApi.ts — 뷰어의 "확정 가능 여부 미리 보기"(GET /api/concept/:slug/settle-check).
// 확정(green) 조건은 엔진이 판정한다 — 검토 중은 settle(inspectSettle), 빨강은 승인(approve) 길.
// 여기서는 엔진의 읽기 전용 점검 결과를 그대로 받아 "왜 안 되는지"를 화면에 미리·계속 보여 줄 수 있게 한다.
// 쓰기는 하지 않는다 — 최종 판정은 항상 엔진이며, 이 점검이 통과해도 엔진이 거절하면 거절이 이긴다.
import { readConcept } from '../store/conceptStore.js';
import { inspectSettle as inspectEngineSettle, type SettleRefusal } from '../concept/settle.js';
import { SLUG_RE, type Concept } from '../schema/concept.js';

/** 막는 이유 — 엔진(settle)의 이유 코드와 문구를 그대로 쓴다(뷰어가 따로 판정하지 않는다). quality의 message는 못 채운 항목 목록이다. */
export type SettleBlocker = SettleRefusal;

export interface SettleCheckResult {
  status: number;
  json: unknown;
}

export interface SettleInspection {
  status: Concept['status'];
  blockers: SettleBlocker[];
}

// red→green은 승인(approve) 길이라 "검토 중이 아님"·"남은 충돌 사유"는 막는 이유가 아니다.
const NOT_APPLICABLE_TO_RED: ReadonlySet<SettleBlocker['code']> = new Set([
  'not-pending',
  'pending-conflict',
]);

// 없는 개념이면 null. 판정은 엔진의 읽기 전용 점검(inspectSettle)이 한다.
// green이면 확정할 일이 없으므로 이유를 비워 둔다.
export async function inspectSettle(root: string, slug: string): Promise<SettleInspection | null> {
  const concept = await readConcept(root, slug);
  if (!concept) return null;
  if (concept.status === 'green') return { status: concept.status, blockers: [] };
  const reasons = (await inspectEngineSettle(root, slug, 'human')) ?? [];
  const blockers =
    concept.status === 'red' ? reasons.filter((r) => !NOT_APPLICABLE_TO_RED.has(r.code)) : reasons;
  return { status: concept.status, blockers };
}

export async function handleSettleCheckApi(
  projectRoot: string,
  method: string,
  rawSlug: string
): Promise<SettleCheckResult> {
  if (method !== 'GET') return { status: 405, json: { error: 'method not allowed' } };
  let slug: string;
  try {
    slug = decodeURIComponent(rawSlug);
  } catch {
    return { status: 400, json: { error: 'invalid slug' } };
  }
  if (!SLUG_RE.test(slug)) return { status: 400, json: { error: 'invalid slug' } };
  try {
    const found = await inspectSettle(projectRoot, slug);
    if (!found) return { status: 404, json: { error: `Concept not found: ${slug}` } };
    return {
      status: 200,
      json: {
        slug,
        status: found.status,
        canSettle: found.status !== 'green' && found.blockers.length === 0,
        blockers: found.blockers,
      },
    };
  } catch (error) {
    return { status: 400, json: { error: (error as Error).message } };
  }
}
