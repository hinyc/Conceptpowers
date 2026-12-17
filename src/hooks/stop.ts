// @concept:human-owns-contract
// src/hooks/stop.ts
// 응답이 끝날 때(Stop) 지난번 이후 새로 남은 판단 기록(정착·코드무관·테스트 검토)을 사람에게 보여 준다.
// 자동 승인이 켜져 있으면 기록 명령은 서명이 없어도 실행 전에 묻지 않으므로, 남긴 이(승인 에이전트 / 확인 필요)를 구분해
// 작업 끝에 목록으로 돌려준다 — 사람은 이 목록으로 보고 책임진다(human-owns-contract: 자동 승인으로 정착한 개념과
// 사람 대신 남긴 기록은 작업이 끝날 때 사람에게 보여 준다). 개념마다 명령·사유 한 줄과
// 같은 작업에서 바뀐 연결 코드를 싣고, 연결되지 않은 바뀐 코드는 따로 싣는다. 새 기록이 없으면 아무것도 내지 않는다.
// 목록은 사람에게 보이는 알림(systemMessage)일 뿐 판정이 아니다 — 응답을 막거나 이어 가게 하지 않는다.
import { isInitialized } from '../init/scaffold.js';
import { readAutoApprove, readProjectLocale } from '../init/readConfig.js';
import { autoApprovedText, type AutoApprovedText } from '../i18n/autoApprovedList.js';
import { isMainModule } from '../util/isMain.js';
import { exitAfterWrite } from '../util/exitAfterWrite.js';
import { hookRootOf } from './hookRoot.js';
import {
  autoApprovedReport,
  type AutoApprovedRecord,
  type AutoApprovedReport,
} from './stop/autoApprovedRecords.js';
import { lastShown, markShown, type SessionRef } from './stop/shownMark.js';

export interface StopOutput {
  systemMessage: string;
}

const MAX_REASON = 120;
const MAX_FILES = 10;

const clip = (text: string): string => {
  const flat = text.replace(/\s+/g, ' ').trim();
  return flat.length > MAX_REASON ? `${flat.slice(0, MAX_REASON - 1)}…` : flat;
};

const fileList = (files: readonly string[], t: AutoApprovedText): string => {
  const shown = files.slice(0, MAX_FILES).join(', ');
  return files.length > MAX_FILES ? `${shown} (${t.more(files.length - MAX_FILES)})` : shown;
};

const commandLabel = (r: AutoApprovedRecord, t: AutoApprovedText): string =>
  ({
    settle: t.settle,
    approve: t.approve,
    'attest-no-code': t.noCode,
    'attest-test-review': t.testReview(r.result ?? '-'),
  })[r.command];

// 개념마다 기록을 모은다(처음 나온 순서). 연결 코드는 개념이 같으면 같으므로 개념 줄에 한 번만 싣는다.
const byConcept = (records: readonly AutoApprovedRecord[]): AutoApprovedRecord[][] => {
  const groups = new Map<string, AutoApprovedRecord[]>();
  for (const r of records) groups.set(r.slug, [...(groups.get(r.slug) ?? []), r]);
  return [...groups.values()];
};

/**
 * 판단 기록 목록을 사람이 읽는 글로 옮긴다 — 제목에 남긴 이별 건수, 개념 한 줄(바뀐 연결 코드 포함) 아래 기록마다
 * 명령·남긴 이(승인 에이전트 / 확인 필요)·사유 한 줄. 없으면 null.
 */
export function formatAutoApproved(report: AutoApprovedReport, t: AutoApprovedText): string | null {
  const { records } = report;
  if (records.length === 0) return null;
  const signed = records.filter((r) => r.by === 'auto-approver').length;
  const lines = [t.title(records.length, signed, records.length - signed)];
  for (const group of byConcept(records)) {
    const { slug, code } = group[0];
    lines.push(code.length > 0 ? `- ${slug} (${t.code}: ${fileList(code, t)})` : `- ${slug}`);
    for (const r of group) {
      const who = r.by === 'auto-approver' ? t.signed : t.unsigned;
      lines.push(
        `    ${r.command} · ${commandLabel(r, t)} ${who} — ${clip(r.reason) || t.noReason}`
      );
    }
  }
  if (report.otherCode.length > 0) lines.push(`${t.otherCode}: ${fileList(report.otherCode, t)}`);
  lines.push(t.footer);
  return lines.join('\n');
}

/**
 * 이 세션에서 지난번에 보여 준 뒤 새로 남은 판단 기록을 알림으로 만든다. 보여 줄 것이 없어도 본 시점은 앞으로 옮긴다.
 * 자동 승인이 켜져 있으면 기록 명령을 실행 전에 묻지 않으므로, 서명 없이 사람으로 남은 기록도 구분해 싣는다.
 * 꺼져 있으면 사람 기록은 실행 전에 이미 물었으므로 승인 에이전트 기록만 싣는다.
 * 초기화되지 않은 프로젝트·git 저장소가 아닌 곳은 아무것도 하지 않는다.
 */
export async function buildStopOutput(
  root: string,
  session: SessionRef,
  now: Date = new Date()
): Promise<StopOutput | null> {
  if (!(await isInitialized(root))) return null;
  const since = await lastShown(root, session, now);
  if (!since) return null;
  const includeUnsigned = await readAutoApprove(root).catch(() => false);
  const report = await autoApprovedReport(root, { since, until: now }, { includeUnsigned });
  const text = formatAutoApproved(report, autoApprovedText[await readProjectLocale(root)]);
  await markShown(root, session.sessionId, now);
  return text ? { systemMessage: text } : null;
}

const isMain = isMainModule(import.meta.url, process.argv[1]);
if (isMain) {
  let raw = '';
  process.stdin.on('data', (c) => (raw += c));
  process.stdin.on('end', async () => {
    // 목록은 안내일 뿐이다 — 계산 실패가 응답 끝을 막거나 오류로 보이지 않게 조용히 끝낸다.
    try {
      const payload = JSON.parse(raw || '{}');
      const root = await hookRootOf(payload.cwd);
      const out = await buildStopOutput(root, {
        sessionId: typeof payload.session_id === 'string' ? payload.session_id : 'default',
        transcriptPath:
          typeof payload.transcript_path === 'string' ? payload.transcript_path : undefined,
      });
      exitAfterWrite(out ? JSON.stringify(out) : null);
    } catch {
      exitAfterWrite(null);
    }
  });
}
