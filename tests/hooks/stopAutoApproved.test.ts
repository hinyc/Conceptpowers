// @concept:human-owns-contract
// tests/hooks/stopAutoApproved.test.ts
// 응답이 끝날 때(Stop) 승인 에이전트가 사람 대신 남긴 기록을 사람에게 목록으로 보여 주는지 검증한다.
// 검증 대상 규칙 ↔ 시나리오:
//  - human-owns-contract 불변 "자동 승인으로 정착한 개념이 있거나 … 작업이 끝날 때 바뀐 개념 목록과 표시 목록을 사람에게
//    보여 준다 — 바뀐 개념마다 바뀐 이유 한 줄과 …" + 허용 "승인 에이전트가 코드 변경이 필요 없다는 기록과 테스트 검토
//    기록을 사람 대신 남기는 것"
//    → 지난번 이후 승인 에이전트가 남긴 정착·승인·코드무관·테스트 검토 기록을 개념·명령·사유 한 줄씩 보여 준다
//    → 같은 작업에서 바뀐 연결 코드는 개념 아래에, 연결되지 않은 바뀐 코드는 따로 보여 주고, 코드 변경이 없으면 개념만 보여 준다
//    → 켜짐이면 서명 없이 사람으로 남은 기록(by 없음·human)도 묻지 않고 남았으므로 함께 싣고 "확인 필요"로 구분한다
//      (사용자 지시 2026-12-16: 최종 목록을 사람이 본다). 꺼짐이면 사람 기록은 실행 전에 물었으므로 싣지 않는다
//    → 기간 밖의 기록은 싣지 않고, 한 번 보여 준 기록은 같은 세션에서 되풀이하지 않는다
//  - human-owns-contract 불변 "그 목록에서 … 같은 작업에서 연결된 코드도 바뀐 개념에는 따로 표시를 붙인다"
//    → 연결 코드가 바뀐 개념에는 바뀐 코드 줄이 붙는다
//  - 배포 형태: 번들로 구운 Stop 훅을 stdin 페이로드로 직접 실행하면 사람에게 보이는 알림(systemMessage)을 낸다
import { describe, it, expect, beforeEach, afterAll } from 'vitest';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { build } from 'esbuild';
import { buildStopOutput, formatAutoApproved } from '../../src/hooks/stop.js';
import { autoApprovedReport } from '../../src/hooks/stop/autoApprovedRecords.js';
import { autoApprovedText } from '../../src/i18n/autoApprovedList.js';
import { scaffoldInit } from '../../src/init/scaffold.js';
import { writeConcept } from '../../src/store/conceptStore.js';
import { appendHistory } from '../../src/drift/history.js';

const ALIGN = 'docs/conceptpowers/concepts/.alignment';
const T0 = Date.parse('2026-12-16T00:00:00.000Z');
const at = (minutes: number) => new Date(T0 + minutes * 60_000).toISOString();
const period = { since: new Date(T0), until: new Date(T0 + 60 * 60_000) };

let root: string;
const dirs: string[] = [];
// 기준 커밋은 기간보다 앞선 시각으로 만든다 — 기간 안에 만든 커밋만 같은 작업으로 센다.
const PAST = {
  GIT_AUTHOR_DATE: '2026-01-01T00:00:00Z',
  GIT_COMMITTER_DATE: '2026-01-01T00:00:00Z',
};
const gitAt = (env: NodeJS.ProcessEnv, ...args: string[]) =>
  execFileSync('git', ['-c', 'user.email=t@t', '-c', 'user.name=T', ...args], {
    cwd: root,
    stdio: 'pipe',
    env: { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1', ...env },
  });
const git = (...args: string[]) => gitAt({}, ...args);
const writeJson = (rel: string, value: unknown) =>
  writeFileSync(join(root, rel), JSON.stringify(value, null, 2) + '\n');

async function concept(slug: string, codeLinks: string[] = []): Promise<void> {
  await writeConcept(root, {
    slug,
    group: 'billing',
    category: ['behavior'],
    title: slug,
    description: { definition: '정의' },
    purpose: { reason: '이유' },
    actions: {},
    principle: {},
    codeLinks,
    status: 'green',
  });
}

beforeEach(async () => {
  root = mkdtempSync(join(tmpdir(), 'cp-stop-'));
  dirs.push(root);
  mkdirSync(join(root, 'src'), { recursive: true });
  await scaffoldInit(root, { locale: 'ko' });
  await concept('pay-rule', ['src/pay.ts']);
  await concept('refund-rule');
  writeFileSync(join(root, 'src/pay.ts'), 'export const p = 1;\n');
  writeFileSync(join(root, 'src/other.ts'), 'export const o = 1;\n');
  git('init', '-q');
  git('add', '-A');
  gitAt(PAST, 'commit', '-qm', 'base');
});

afterAll(() => {
  for (const d of dirs) rmSync(d, { recursive: true, force: true });
});

function writeRecords(): void {
  writeJson(`${ALIGN}/settled.json`, {
    'pay-rule': { hash: '3:pay', by: 'auto-approver', from: 'pending', at: at(5) },
    'refund-rule': { hash: '3:ref', by: 'auto-approver', from: 'red', at: at(6) },
    // 사람이 확인한 정착 — 싣지 않는다
    'human-rule': { hash: '3:h', by: 'human', from: 'pending', at: at(7) },
    // 기간 앞의 정착 — 싣지 않는다
    'old-rule': { hash: '3:o', by: 'auto-approver', from: 'pending', at: at(-5) },
  });
  writeJson(`${ALIGN}/no-code.json`, {
    'pay-rule': { hash: '3:pay', note: '문구만 고침', at: at(8), by: 'auto-approver' },
    'human-rule': { hash: '3:h', note: '사람', at: at(8) },
  });
  writeJson(`${ALIGN}/test-review.json`, {
    'pay-rule': {
      hash: '3:pay',
      result: 'no-impact',
      at: at(9),
      note: '검사 영향 없음',
      by: 'auto-approver',
    },
  });
}

describe('자동 승인 기록 모으기', () => {
  it('켜짐: 기간 안에 새로 남은 판단 기록을 남긴 이와 상관없이 시간 순으로 모으고, 누가 남겼는지 적는다', async () => {
    await appendHistory(root, { slug: 'pay-rule', hash: '3:pay', reason: '결제 한도 규칙 추가' });
    writeRecords();
    const report = await autoApprovedReport(root, period, { includeUnsigned: true });
    expect(report.records.map((r) => [r.slug, r.command, r.by, r.reason])).toEqual([
      ['pay-rule', 'settle', 'auto-approver', '결제 한도 규칙 추가'],
      ['refund-rule', 'approve', 'auto-approver', ''],
      ['human-rule', 'settle', 'human', ''],
      ['human-rule', 'attest-no-code', 'human', '사람'],
      ['pay-rule', 'attest-no-code', 'auto-approver', '문구만 고침'],
      ['pay-rule', 'attest-test-review', 'auto-approver', '검사 영향 없음'],
    ]);
    expect(report.records[5].result).toBe('no-impact');
  });

  it('꺼짐(기본): 승인 에이전트가 남긴 기록만 모은다', async () => {
    writeRecords();
    const report = await autoApprovedReport(root, period);
    expect(report.records.map((r) => [r.slug, r.command])).toEqual([
      ['pay-rule', 'settle'],
      ['refund-rule', 'approve'],
      ['pay-rule', 'attest-no-code'],
      ['pay-rule', 'attest-test-review'],
    ]);
  });

  it('서명 없이 사람으로 남은 기록에는 구분 표시를 붙이고, 제목에 남긴 이별 건수를 싣는다', async () => {
    writeRecords();
    const report = await autoApprovedReport(root, period, { includeUnsigned: true });
    const ko = formatAutoApproved(report, autoApprovedText.ko)!;
    expect(ko.split('\n')[0]).toContain('6건');
    expect(ko.split('\n')[0]).toContain('승인 에이전트 서명 4건');
    expect(ko.split('\n')[0]).toContain('확인 필요 2건');
    expect(ko).toContain('    settle · 정착(검토 중 → 초록) [확인 필요] — 사유 없음');
    expect(ko).toContain('    attest-no-code · 코드무관 기록 [확인 필요] — 사람');
    expect(ko).toContain('    attest-no-code · 코드무관 기록 [승인 에이전트] — 문구만 고침');
    const en = formatAutoApproved(report, autoApprovedText.en)!;
    expect(en.split('\n')[0]).toMatch(
      /6 record\(s\).*4 signed by the auto-approver.*2 needs review/
    );
    expect(en).toContain('[needs review]');
    expect(en).toContain('[auto-approver]');
  });

  it('코드 변경이 없으면 개념만 싣는다', async () => {
    writeRecords();
    const report = await autoApprovedReport(root, period);
    expect(report.records.every((r) => r.code.length === 0)).toBe(true);
    expect(report.otherCode).toEqual([]);
    const text = formatAutoApproved(report, autoApprovedText.ko)!;
    expect(text).not.toContain('바뀐 코드');
  });

  it('연결 코드는 개념 아래에, 연결되지 않은 바뀐 코드는 따로 싣는다 — 기록 폴더는 코드가 아니다', async () => {
    writeRecords();
    writeFileSync(join(root, 'src/pay.ts'), 'export const p = 2;\n');
    writeFileSync(join(root, 'src/new.ts'), 'export const n = 1;\n');
    const report = await autoApprovedReport(root, period);
    const pay = report.records.find((r) => r.command === 'settle')!;
    expect(pay.code).toEqual(['src/pay.ts']);
    expect(report.records.find((r) => r.slug === 'refund-rule')!.code).toEqual([]);
    expect(report.otherCode).toEqual(['src/new.ts']);
    const text = formatAutoApproved(report, autoApprovedText.ko)!;
    expect(text).toContain('- pay-rule (바뀐 코드: src/pay.ts)');
    // 한 개념의 기록 셋(정착·코드무관·테스트 검토)은 개념 줄 하나 아래에 모인다
    expect(text.match(/^- pay-rule/gm)).toHaveLength(1);
    expect(text).toContain('    attest-no-code · 코드무관 기록 [승인 에이전트] — 문구만 고침');
    expect(text).toContain('이번 작업에서 바뀐 그 밖의 코드: src/new.ts');
  });

  it('기간 안에 커밋한 코드도 같은 작업에서 바뀐 코드로 본다', async () => {
    writeRecords();
    writeFileSync(join(root, 'src/pay.ts'), 'export const p = 3;\n');
    git('add', 'src/pay.ts');
    git('commit', '-qm', 'pay');
    const report = await autoApprovedReport(root, {
      since: new Date(Date.now() - 60_000),
      until: period.until,
    });
    expect(report.records.length).toBe(0); // 기록 시각(T0 기준)이 이 기간 밖이다
    const wide = await autoApprovedReport(root, period);
    // 커밋 시각(지금)은 T0 뒤이므로 --since=T0 범위에 든다
    expect(wide.records.find((r) => r.command === 'settle')!.code).toEqual(['src/pay.ts']);
  });

  it('기록이 없으면 아무것도 싣지 않는다', async () => {
    const report = await autoApprovedReport(root, period);
    expect(report).toEqual({ records: [], otherCode: [] });
    expect(formatAutoApproved(report, autoApprovedText.ko)).toBeNull();
  });
});

describe('Stop 훅 알림', () => {
  // 대화 기록 파일이 생긴 시각(세션 시작) 뒤에 남은 기록만 보인다.
  function sessionAfterTranscript(): { transcriptPath: string; records: Date } {
    const dir = mkdtempSync(join(tmpdir(), 'cp-stop-transcript-'));
    dirs.push(dir);
    const transcriptPath = join(dir, 'transcript.jsonl');
    writeFileSync(transcriptPath, '');
    return { transcriptPath, records: new Date(Date.now() + 1000) };
  }

  function recordAt(when: Date): void {
    writeJson(`${ALIGN}/settled.json`, {
      'pay-rule': { hash: '3:pay', by: 'auto-approver', from: 'pending', at: when.toISOString() },
    });
  }

  it('세션에서 새로 남은 기록을 한 번 보여 주고, 다음 응답 끝에서는 되풀이하지 않는다', async () => {
    const { transcriptPath, records } = sessionAfterTranscript();
    recordAt(records);
    const now = new Date(records.getTime() + 1000);
    const session = { sessionId: 's1', transcriptPath };
    const first = await buildStopOutput(root, session, now);
    expect(first?.systemMessage).toContain('[Conceptpowers]');
    expect(first?.systemMessage).toMatch(/- pay-rule\n    settle · /);
    expect(await buildStopOutput(root, session, new Date(now.getTime() + 1000))).toBeNull();
    // 다른 세션은 따로 센다
    const other = await buildStopOutput(root, { sessionId: 's2', transcriptPath }, now);
    expect(other?.systemMessage).toContain('pay-rule');
  });

  it('켜짐: 서명 없이 사람으로 남은 기록도 구분해 보여 준다', async () => {
    const { transcriptPath, records } = sessionAfterTranscript();
    writeJson(`${ALIGN}/settled.json`, {
      'pay-rule': { hash: '3:pay', by: 'human', from: 'pending', at: records.toISOString() },
    });
    const out = await buildStopOutput(
      root,
      { sessionId: 's1', transcriptPath },
      new Date(records.getTime() + 1000)
    );
    expect(out?.systemMessage).toMatch(/- pay-rule\n    settle · .*\[확인 필요\]/);
  });

  it('꺼짐: 사람으로 남은 기록은 싣지 않는다(실행 전에 이미 물었다)', async () => {
    const p = join(root, 'docs/conceptpowers/init.json');
    writeFileSync(
      p,
      JSON.stringify({ ...JSON.parse(readFileSync(p, 'utf8')), autoApprove: false })
    );
    git('add', '-A');
    git('commit', '-qm', 'off');
    const { transcriptPath, records } = sessionAfterTranscript();
    writeJson(`${ALIGN}/settled.json`, {
      'pay-rule': { hash: '3:pay', by: 'human', from: 'pending', at: records.toISOString() },
    });
    const session = { sessionId: 's1', transcriptPath };
    expect(await buildStopOutput(root, session, new Date(records.getTime() + 1000))).toBeNull();
  });

  it('세션 시작 전의 기록은 보이지 않는다', async () => {
    recordAt(new Date(Date.now() - 60 * 60_000));
    const { transcriptPath } = sessionAfterTranscript();
    expect(await buildStopOutput(root, { sessionId: 's1', transcriptPath })).toBeNull();
  });

  it('프로젝트 언어(en)를 따른다', async () => {
    const p = join(root, 'docs/conceptpowers/init.json');
    writeFileSync(p, JSON.stringify({ ...JSON.parse(readFileSync(p, 'utf8')), locale: 'en' }));
    const { transcriptPath, records } = sessionAfterTranscript();
    recordAt(records);
    const out = await buildStopOutput(
      root,
      { sessionId: 's1', transcriptPath },
      new Date(records.getTime() + 1000)
    );
    expect(out?.systemMessage).toContain('Auto-approval on');
  });

  it('초기화되지 않은 프로젝트에서는 아무것도 하지 않는다', async () => {
    const bare = mkdtempSync(join(tmpdir(), 'cp-stop-bare-'));
    dirs.push(bare);
    expect(await buildStopOutput(bare, { sessionId: 's1' })).toBeNull();
  });

  it('번들로 구운 훅을 직접 실행하면 systemMessage를 낸다', async () => {
    const out = mkdtempSync(join(tmpdir(), 'cp-stop-bundle-'));
    dirs.push(out);
    await build({
      entryPoints: { 'dist/hooks/stop': resolve(__dirname, '../../src/hooks/stop.ts') },
      outdir: out,
      bundle: true,
      platform: 'node',
      format: 'esm',
      target: 'node20',
      banner: {
        js: "import { createRequire as __cpCreateRequire } from 'node:module';\nconst require = __cpCreateRequire(import.meta.url);",
      },
    });
    const { transcriptPath } = sessionAfterTranscript();
    // 번들은 지금 시각까지를 보므로 기록은 지금보다 조금 앞, 대화 기록 파일보다 뒤에 둔다.
    await new Promise((r) => setTimeout(r, 20));
    recordAt(new Date(Date.now() - 5));
    const run = spawnSync('node', [join(out, 'dist/hooks/stop.js')], {
      input: JSON.stringify({ session_id: 'e2e', transcript_path: transcriptPath, cwd: root }),
      encoding: 'utf8',
    });
    expect(run.status).toBe(0);
    expect(JSON.parse(run.stdout).systemMessage).toMatch(/- pay-rule\n    settle · /);
  });
});
