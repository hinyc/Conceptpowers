// @concept:settled-status
// src/viewer/statusApi.ts — 뷰어의 상태 변경 통로(POST /api/concept/:slug/status).
// 본문 편집 통로(serve.ts, concept-inline-edit)와 나눠 둔다 — 승인 상태 변경은 편집이 아니라
// 개념 상태의 별도 절차가 맡는다. 출처 확인(내 컴퓨터·같은 화면)은 앞단 serve.ts가 마친 뒤 부른다.
import { readConcept, setConceptStatus } from '../store/conceptStore.js';
import { approveWithRecord, settleConcept } from '../concept/settle.js';
import { ConceptStatus, SLUG_RE } from '../schema/concept.js';
import { refreshManifestData } from './render.js';
import { inspectSettle, type SettleBlocker } from './settleCheckApi.js';

export interface StatusApiResult {
  status: number;
  json: unknown;
}

// 엔진 에러 메시지를 HTTP 상태로 매핑한다. "not found"만 404, 나머지(가드 위반/중복/검증)는 400.
export function engineErrorStatus(error: unknown): number {
  return /not found/i.test((error as Error).message) ? 404 : 400;
}

// rawSlug: 경로에서 뽑은 그대로(인코딩된 값). 전이 규칙은 엔진이 판정한다 —
// 검토 중→초록은 settle, 빨강→초록은 approve(둘 다 정착 기록 포함), 그 밖의 전이는 setConceptStatus.
export async function handleStatusApi(
  projectRoot: string,
  method: string,
  rawSlug: string,
  body: string
): Promise<StatusApiResult> {
  if (method !== 'POST') return { status: 405, json: { error: 'method not allowed' } };
  const slug = decodeURIComponent(rawSlug);
  if (!SLUG_RE.test(slug)) return { status: 400, json: { error: 'invalid slug' } };
  let parsed: unknown;
  try {
    parsed = JSON.parse(body || '{}');
  } catch {
    return { status: 400, json: { error: 'invalid JSON body' } };
  }
  const status = ConceptStatus.safeParse((parsed as { status?: unknown } | null)?.status);
  if (!status.success) return { status: 400, json: { error: 'status must be green|pending|red' } };
  try {
    const current = await readConcept(projectRoot, slug);
    if (current?.status === 'pending' && status.data === 'green') {
      // 사람이 누른 확정이다 — CLI settle과 같은 판정·같은 정착 기록(by human)을 쓴다.
      const settled = await settleConcept(projectRoot, slug, 'human');
      if (!settled.ok) {
        return {
          status: 400,
          json: {
            error: `Cannot settle ${slug}: ${settled.reasons.map((r) => r.message).join('; ')}`,
            blockers: settled.reasons,
          },
        };
      }
      await refreshManifestData(projectRoot);
      return { status: 200, json: { ok: true, concept: settled.concept } };
    }
    // 사람이 누른 승인이다 — CLI approve와 같은 판정·같은 정착 기록(by human)을 쓴다.
    const concept =
      current?.status === 'red' && status.data === 'green'
        ? (await approveWithRecord(projectRoot, slug, 'human')).concept
        : await setConceptStatus(projectRoot, slug, status.data);
    await refreshManifestData(projectRoot);
    return { status: 200, json: { ok: true, concept } };
  } catch (error) {
    const code = engineErrorStatus(error);
    const blockers =
      code === 400 && status.data === 'green' ? await blockersAfterRefusal(projectRoot, slug) : [];
    return {
      status: code,
      json: { error: (error as Error).message, ...(blockers.length > 0 ? { blockers } : {}) },
    };
  }
}

// 확정이 거절됐을 때 화면이 이유를 보여 줄 수 있게 같은 조건을 다시 읽어 싣는다(실패해도 원래 오류가 우선).
async function blockersAfterRefusal(projectRoot: string, slug: string): Promise<SettleBlocker[]> {
  try {
    return (await inspectSettle(projectRoot, slug))?.blockers ?? [];
  } catch {
    return [];
  }
}
