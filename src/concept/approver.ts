// @concept:human-owns-contract
// src/concept/approver.ts
// 사람의 확인을 누가 하는가 — 사람(기본), 또는 사람이 켜 둔 자동 승인 스위치 아래의 승인 에이전트.
// 승인 에이전트는 스위치가 켜져 있을 때만, 이번 작업에서 쓰거나 고친 개념에만 사람을 대신한다.
import { Approver } from '../schema/alignment.js';
import { readAutoApprove } from '../init/readConfig.js';
import { isGitRepo, tryGit } from '../util/git.js';
import { listConceptEntries } from '../store/conceptStore.js';
import { normalizeRel } from '../drift/safe.js';

export type { Approver };

/** `--by` 값을 읽는다. 빠지면 사람이다. 정해진 두 값 밖이면 던진다. */
export function parseApprover(value: unknown): Approver {
  if (value === undefined) return 'human';
  const parsed = Approver.safeParse(value);
  if (!parsed.success) {
    throw new Error(`--by must be human|auto-approver, got: ${String(value)}`);
  }
  return parsed.data;
}

/**
 * `--by` 옵션 판독(commander의 값 처리 함수). 두 번 이상 적으면 누가 확인했는지가 갈리므로 거부한다 —
 * 마지막 값을 조용히 고르면 실행 전 질문의 판정과 실제 기록이 어긋난다.
 */
export function collectApprover(value: string, previous: string | undefined): string {
  if (previous !== undefined) {
    throw new Error(`--by must be given once, got: ${previous}, ${value}`);
  }
  return value;
}

/**
 * 자동 승인 스위치가 꺼져 있으면 승인 에이전트는 아무것도 대신하지 못한다. 기본은 켜짐(키가 없으면 켜짐)이지만 켜짐은
 * 커밋된 값과 작업 트리 둘 다 켜져 있을 때뿐이다 — 작업 트리에서만 켠 값은 꺼짐과 똑같이 거부한다(readAutoApprove).
 */
export async function assertApproverAllowed(root: string, by: Approver): Promise<void> {
  if (by !== 'auto-approver') return;
  if (!(await readAutoApprove(root))) {
    throw new Error(
      'auto-approval is off — only the user turns it on or off (init.json autoApprove: true or the key absent, committed; false or a non-boolean value turns it off, and an uncommitted change does not count). Ask the user to confirm instead, and record it without --by auto-approver.'
    );
  }
}

// 이번 작업에서 쓰거나 고친 개념인가 — 개념 문서가 마지막 커밋과 다르거나(색인·작업 트리) 아직 커밋된 적 없는 새 문서다.
// git 저장소가 아니면 작업의 경계를 알 수 없으므로 막지 않는다. 저장소인데 상태를 읽지 못하면 손대지 않은 것으로 본다(안전한 쪽).
export async function conceptTouchedInWork(root: string, slug: string): Promise<boolean> {
  if (!(await isGitRepo(root))) return true;
  const entry = (await listConceptEntries(root)).find((e) => e.concept.slug === slug);
  if (!entry) return false;
  const rel = normalizeRel(entry.rel);
  const status = await tryGit(root, ['status', '--porcelain', '-z', '--', rel]);
  return status !== null && status.trim() !== '';
}

/** 승인 에이전트는 이번 작업에서 손대지 않은 개념을 올리거나 그 개념의 판단 기록을 남기지 않는다. */
export async function assertTouchedForApprover(
  root: string,
  slug: string,
  by: Approver
): Promise<string | null> {
  if (by !== 'auto-approver') return null;
  return (await conceptTouchedInWork(root, slug))
    ? null
    : `the auto-approver acts only on concepts written or changed in this work — ${slug} has no uncommitted change; ask the user to confirm it instead`;
}
