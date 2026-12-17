// @concept:human-owns-contract @concept:settled-status @concept:drift-reconcile @concept:concept-driven-tests
// src/hooks/stop/autoApprovedRecords.ts
// 한 기간 동안 새로 남은 판단 기록을 모은다 — 정착(검토 중·빨강 → 초록), 코드무관 기록, 테스트 검토 기록.
// 기본은 승인 에이전트(`--by auto-approver`)가 남긴 기록만이고, 자동 승인이 켜져 실행 전에 묻지 않은 작업이면
// 서명 없이 사람(human)으로 남은 기록도 함께 모은다 — 기록마다 누가 남겼는지 적는다. 작업이 끝날 때 사람에게
// "묻지 않고 남은 것"을 보여 주는 재료다(human-owns-contract).
// 기록마다 같은 작업에서 바뀐 연결 코드를 함께 찾고, 연결되지 않았어도 같은 작업에서 바뀐 코드 파일을 따로 모은다.
import { CP_REL } from '../../paths.js';
import { readSettleLog } from '../../concept/settleLog.js';
import { readTestReviewLog } from '../../concept/testReview.js';
import { readNoCodeLog } from '../../drift/noCode.js';
import { readHistory } from '../../drift/history.js';
import { linkedFiles, pickReason } from '../../concept/changed.js';
import { listConceptEntries } from '../../store/conceptStore.js';
import { currentCodeTags } from '../../mapping/currentTags.js';
import { normalizeRel } from '../../drift/safe.js';
import { tryGit } from '../../util/git.js';
import type { Approver } from '../../schema/alignment.js';

export type AutoRecordCommand = 'settle' | 'approve' | 'attest-no-code' | 'attest-test-review';

export interface AutoApprovedRecord {
  slug: string;
  command: AutoRecordCommand;
  /** 기록을 남긴 이 — 승인 에이전트 서명이 없으면 사람(human)으로 저장된 기록이다 */
  by: Approver;
  /** 사유 한 줄 — 정착은 바뀐 이유(변경 이력), 판단 기록은 적힌 사유. 없으면 빈 문자열 */
  reason: string;
  /** 테스트 검토의 결과(updated·no-impact·no-tests) */
  result?: string;
  at: string;
  /** 이 개념에 연결된 코드 가운데 같은 작업에서 바뀐 파일 */
  code: string[];
}

export interface AutoApprovedReport {
  records: AutoApprovedRecord[];
  /** 같은 작업에서 바뀌었지만 위 개념들에 연결되지 않은 코드 파일 */
  otherCode: string[];
}

export interface Period {
  /** 이 시각 뒤(포함하지 않음)에 남은 기록 */
  since: Date;
  /** 이 시각까지(포함) 남은 기록 */
  until: Date;
}

export interface ReportOptions {
  /** 서명 없이 사람(human)으로 남은 기록도 싣는가 — 자동 승인이 켜져 실행 전에 묻지 않은 작업이면 켠다 */
  includeUnsigned?: boolean;
}

type Draft = Omit<AutoApprovedRecord, 'code'>;

const within = (at: string, p: Period): boolean => {
  const t = Date.parse(at);
  return Number.isFinite(t) && t > p.since.getTime() && t <= p.until.getTime();
};

// 판단 기록의 `by`가 없으면 사람이 남긴 것이다(CLI 기본값과 같다).
const approverOf = (e: { by?: Approver }): Approver => e.by ?? 'human';

async function draftRecords(root: string, period: Period, opts: ReportOptions): Promise<Draft[]> {
  const [settled, reviews, noCode, history] = await Promise.all([
    readSettleLog(root),
    readTestReviewLog(root),
    readNoCodeLog(root),
    readHistory(root).catch(() => []),
  ]);
  const shown = (e: { by?: Approver; at: string }): boolean =>
    within(e.at, period) && (opts.includeUnsigned === true || approverOf(e) === 'auto-approver');
  const drafts: Draft[] = [];
  for (const [slug, e] of Object.entries(settled)) {
    if (!shown(e)) continue;
    const command = e.from === 'red' ? 'approve' : 'settle';
    const reason = pickReason(history, slug, e.hash, false);
    drafts.push({ slug, command, by: approverOf(e), reason, at: e.at });
  }
  for (const [slug, e] of Object.entries(noCode)) {
    if (shown(e)) {
      drafts.push({ slug, command: 'attest-no-code', by: approverOf(e), reason: e.note, at: e.at });
    }
  }
  for (const [slug, e] of Object.entries(reviews)) {
    if (shown(e)) {
      const base = { slug, command: 'attest-test-review' as const, by: approverOf(e) };
      drafts.push({ ...base, reason: e.note ?? '', result: e.result, at: e.at });
    }
  }
  return drafts.sort((a, b) => a.at.localeCompare(b.at) || a.slug.localeCompare(b.slug));
}

const splitPaths = (out: string | null): string[] =>
  (out ?? '')
    .split(/[\0\n]/)
    .map((p) => p.trim())
    .filter(Boolean);

/**
 * 같은 작업에서 바뀐 파일 — 아직 커밋하지 않은 변경·새 파일과, 기간 안에 만든 커밋이 바꾼 파일.
 * 개념 문서와 기록(거버넌스 폴더)은 코드가 아니므로 뺀다.
 */
export async function workChangedCode(root: string, since: Date): Promise<string[]> {
  const [diff, untracked, committed] = await Promise.all([
    tryGit(root, ['diff', '--name-only', '-z', '--relative', 'HEAD']),
    tryGit(root, ['ls-files', '-z', '--others', '--exclude-standard']),
    tryGit(root, [
      'log',
      `--since=${since.toISOString()}`,
      '--name-only',
      '-z',
      '--format=',
      '--relative',
      'HEAD',
    ]),
  ]);
  const files = [diff, untracked, committed].flatMap(splitPaths).map(normalizeRel);
  return [...new Set(files)].filter((f) => f && !f.startsWith(`${CP_REL}/`)).sort();
}

/**
 * 기간 안에 승인 에이전트가 남긴 기록(includeUnsigned면 서명 없이 사람으로 남은 기록까지)과, 같은 작업에서 바뀐 코드.
 * 기록이 없으면 코드는 찾지 않는다.
 */
export async function autoApprovedReport(
  root: string,
  period: Period,
  opts: ReportOptions = {}
): Promise<AutoApprovedReport> {
  const drafts = await draftRecords(root, period, opts);
  if (drafts.length === 0) return { records: [], otherCode: [] };
  const [work, entries, tags] = await Promise.all([
    workChangedCode(root, period.since),
    listConceptEntries(root).catch(() => []),
    currentCodeTags(root).catch(() => ({})),
  ]);
  const changed = new Set(work);
  const concepts = new Map(entries.map((e) => [e.concept.slug, e.concept]));
  const linked = new Set<string>();
  const records = drafts.map((d) => {
    const concept = concepts.get(d.slug);
    const code = linkedFiles(d.slug, concept ? [concept] : [], tags).filter((f) => changed.has(f));
    code.forEach((f) => linked.add(f));
    return { ...d, code };
  });
  return { records, otherCode: work.filter((f) => !linked.has(f)) };
}
