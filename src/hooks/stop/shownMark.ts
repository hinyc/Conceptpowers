// @concept:human-owns-contract
// src/hooks/stop/shownMark.ts
// 자동 승인 목록을 세션마다 어디까지 보여 줬는지 적어 둔다 — 같은 기록을 응답이 끝날 때마다 되풀이해 보이지 않게 한다.
// 기록은 저장소 작업 트리가 아니라 git 폴더 안에 두므로 커밋 대상이 되지 않는다(headWatch와 같은 자리).
// 처음 보는 세션은 대화 기록 파일이 생긴 시각부터 센다 — 알 수 없으면 지금부터다.
import { readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { z } from 'zod';
import { writeFileAtomic } from '../../util/atomicWrite.js';
import { tryGit } from '../../util/git.js';

const MARK_FILE = join('conceptpowers', 'auto-approved-shown.json');
/** 이보다 오래 손대지 않은 세션 표시는 지운다 */
const KEEP_MS = 30 * 24 * 60 * 60 * 1000;
/** 세션 표시를 이 개수까지만 둔다(최근 것부터) */
const KEEP_SESSIONS = 100;

const Marks = z.record(z.string(), z.string());
type Marks = z.infer<typeof Marks>;

async function markPath(root: string): Promise<string | null> {
  const gitDir = await tryGit(root, ['rev-parse', '--absolute-git-dir']);
  return gitDir ? join(gitDir.trim(), MARK_FILE) : null;
}

async function readMarks(path: string): Promise<Marks> {
  try {
    const parsed = Marks.safeParse(JSON.parse(await readFile(path, 'utf8')));
    return parsed.success ? parsed.data : {};
  } catch {
    return {};
  }
}

// 대화 기록 파일이 생긴 시각 — 세션이 시작된 때로 본다. 파일 시스템이 생성 시각을 주지 않으면 null.
async function transcriptBirth(transcriptPath: string | undefined): Promise<Date | null> {
  if (!transcriptPath) return null;
  const s = await stat(transcriptPath).catch(() => null);
  return s && s.birthtimeMs > 0 ? new Date(s.birthtimeMs) : null;
}

export interface SessionRef {
  sessionId: string;
  transcriptPath?: string;
}

/** 이 세션에서 마지막으로 보여 준 시각. git 저장소가 아니면 null(자동 승인은 커밋된 설정이 있어야 켜진다). */
export async function lastShown(
  root: string,
  session: SessionRef,
  now: Date
): Promise<Date | null> {
  const path = await markPath(root);
  if (!path) return null;
  const mark = (await readMarks(path))[session.sessionId];
  const at = mark ? Date.parse(mark) : NaN;
  if (Number.isFinite(at)) return new Date(at);
  return (await transcriptBirth(session.transcriptPath)) ?? now;
}

/** 이 세션을 `at`까지 보여 준 것으로 적는다. 오래된 세션 표시는 함께 치운다. 실패는 삼킨다(안내일 뿐이다). */
export async function markShown(root: string, sessionId: string, at: Date): Promise<void> {
  const path = await markPath(root);
  if (!path) return;
  const marks = { ...(await readMarks(path)), [sessionId]: at.toISOString() };
  const kept = Object.entries(marks)
    .filter(([, iso]) => at.getTime() - Date.parse(iso) < KEEP_MS)
    .sort(([, a], [, b]) => b.localeCompare(a))
    .slice(0, KEEP_SESSIONS);
  await writeFileAtomic(path, JSON.stringify(Object.fromEntries(kept), null, 2) + '\n').catch(
    () => undefined
  );
}
