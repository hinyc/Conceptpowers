// @concept:output-locale
// @concept:settled-status @concept:human-owns-contract @concept:concept-shape
// src/concept/commands.ts
// 개념 정착·비교 범위·중복 탐지·바뀐 개념 목록 CLI 명령. cli.ts가 커지지 않게 여기서 등록한다.
import type { Command } from 'commander';
import { readProjectLocale } from '../init/readConfig.js';
import { listConcepts } from '../store/conceptStore.js';
import { renderViewerToDisk } from '../viewer/render.js';
import { VIEWER_INDEX, VIEWER_SCRIPT_NAME } from '../init/packageScript.js';
import { collectApprover, parseApprover } from './approver.js';
import { settleConcept } from './settle.js';
import { computeCompareScope } from './compareScope.js';
import { scanDuplicates } from './dedupe.js';
import { listChangedConcepts } from './changed.js';
import { formatChangedReport, formatDedupeReport } from './toolReports.js';
import { refExists } from '../store/conceptAtRef.js';

export interface CommandIo {
  t: (ko: string, en: string) => string;
  out: (s: string) => void;
  /** 종료 코드를 1로 정한다 */
  fail: () => void;
}

const viewerHint = () => ({ viewer: VIEWER_INDEX, serve: `npm run ${VIEWER_SCRIPT_NAME}` });

export function registerConceptCommands(program: Command, io: CommandIo): void {
  const { t } = io;
  program
    .command('settle')
    .allowExcessArguments(false)
    .description(
      t(
        '검토 중(pending) 개념을 초록으로 정착 — 통과 증빙(지금 내용)·품질 최소치·남은 충돌 없음이 모두 갖춰져야 한다. 하나라도 빠지면 이유를 알리고 바꾸지 않는다',
        'Settle a pending concept as green. Requires current passing evidence, minimum quality and no outstanding conflicts. Reports unmet requirements without making changes.'
      )
    )
    .argument('<slug>')
    .option(
      '--by <who>',
      t(
        'human|auto-approver — 누가 확인했는가 (기본 human, 한 번만 적는다)',
        'human|auto-approver — who confirmed the decision (default human, specify once)'
      ),
      collectApprover
    )
    .option('--root <dir>', t('프로젝트 루트', 'project root'), process.cwd())
    .action(async (slug: string, o: { by?: string; root: string }) => {
      const by = parseApprover(o.by);
      const result = await settleConcept(o.root, slug, by);
      if (!result.ok) {
        io.out(JSON.stringify({ ok: false, slug, reasons: result.reasons }));
        io.fail();
        return;
      }
      await renderViewerToDisk(o.root);
      io.out(
        JSON.stringify({ ok: true, slug, status: 'green', ...result.record, ...viewerHint() })
      );
    });

  program
    .command('compare-scope')
    .description(
      t(
        '정합성 검사가 견줄 비교 대상 — 서로 이름표로 가리키는 개념·같은 코드 파일에 연결된 개념·같은 묶음. 없거나 --for-dedupe면 다른 모든 개념',
        'Show related concepts for consistency checks, including direct references, shared code and group links. Compare all other concepts if none are related or --for-dedupe is set.'
      )
    )
    .argument('<slug>')
    .option(
      '--for-dedupe',
      t(
        '개념 문서 중복 정리 실행 — 다른 모든 개념과 견준다',
        'Compare with all other concepts during deduplication.'
      )
    )
    .option('--root <dir>', t('프로젝트 루트', 'project root'), process.cwd())
    .action(async (slug: string, o: { forDedupe?: boolean; root: string }) => {
      const scope = await computeCompareScope(o.root, slug, { forDedupe: o.forDedupe });
      const compared = scope.requiresAll ? 'all' : scope.related.join(',');
      io.out(JSON.stringify({ ...scope, compared }));
    });

  program
    .command('dedupe-scan')
    .description(
      t(
        '개념 문서끼리의 중복 후보(비슷한 규칙 쌍·여러 개념에 반복된 이름·용어)를 결정적으로 찾는다 — 고치지 않는다',
        'Report potential duplicate rules and repeated terms across concepts without editing them.'
      )
    )
    .option('--json', t('JSON으로 출력', 'Print JSON.'))
    .option('--root <dir>', t('프로젝트 루트', 'project root'), process.cwd())
    .action(async (o: { json?: boolean; root: string }) => {
      const report = scanDuplicates(await listConcepts(o.root));
      io.out(
        o.json
          ? JSON.stringify(report)
          : formatDedupeReport(report, await readProjectLocale(o.root))
      );
    });

  program
    .command('changed')
    .description(
      t(
        '작업 전 기준과 견줘 계약이 바뀐 개념 목록 — 기준은 승인본(.approved), 없으면 마지막 커밋. 내용은 그대로이고 상태·정착 기록만 달라진 개념도 싣는다. ⚠R 규칙이 줄거나 빠짐, ⚠C 연결 코드도 바뀜',
        'List contracts changed since approval or, if unavailable, the last commit. Includes status and settlement record changes. ⚠R flags reduced rules and ⚠C flags changed linked code.'
      )
    )
    .option(
      '--since <ref>',
      t('기준으로 삼을 git 시점(커밋·브랜치·태그)', 'Git commit, branch or tag to compare against.')
    )
    .option('--json', t('JSON으로 출력', 'Print JSON.'))
    .option('--root <dir>', t('프로젝트 루트', 'project root'), process.cwd())
    .action(async (o: { since?: string; json?: boolean; root: string }) => {
      if (
        o.since !== undefined &&
        (o.since.startsWith('-') || !(await refExists(o.root, o.since)))
      ) {
        throw new Error(
          t(
            `--since에 지정한 커밋을 찾지 못했습니다: ${o.since}`,
            `--since does not name a commit: ${o.since}`
          )
        );
      }
      const report = await listChangedConcepts(o.root, { since: o.since });
      io.out(
        o.json
          ? JSON.stringify(report)
          : formatChangedReport(report, await readProjectLocale(o.root))
      );
    });
}
