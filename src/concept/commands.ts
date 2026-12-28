// @concept:output-locale @concept:feature-spec-bridge @concept:plugin-version-sync @concept:drift-reconcile
// @concept:settled-status @concept:human-owns-contract @concept:concept-shape
// src/concept/commands.ts
// 개념 정착·비교 범위·중복 탐지·바뀐 개념 목록 CLI 명령. cli.ts가 커지지 않게 여기서 등록한다.
import type { Command } from 'commander';
import { featureScope, settleFeature } from '../feature/approval.js';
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
import { buildNotationDraft } from './notationDraft.js';
import { readFeature } from '../store/featureStore.js';
import { buildFeatureDraft } from '../feature/draft.js';
import { notationStatus } from './notationStatus.js';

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
    .command('notation-status')
    .allowExcessArguments(false)
    .description(
      t(
        '표기·지문 판, 이전 대상, 승인 상태와 열린 어긋남을 조회한다',
        'Show notation and hash versions, outdated documents, approval states and open drift.'
      )
    )
    .option('--root <dir>', t('프로젝트 루트', 'project root'), process.cwd())
    .action(async (o: { root: string }) => io.out(JSON.stringify(await notationStatus(o.root))));
  program
    .command('settle')
    .option('--feature', t('검토 중인 2판 기능 정착', 'Settle a pending version 2 feature.'))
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
    .action(async (slug: string, o: { by?: string; root: string; feature?: boolean }) => {
      const by = parseApprover(o.by);
      const result = o.feature
        ? await settleFeature(o.root, slug, by)
        : await settleConcept(o.root, slug, by);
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
    .option(
      '--feature',
      t(
        '쓰는 개념과 개념을 공유하는 다른 기능',
        'List used concepts and other features sharing them.'
      )
    )
    .description(
      t(
        '정합성 검사가 견줄 비교 대상 — 서로 이름표로 가리키는 개념·같은 코드 파일에 연결된 개념·같은 묶음, 2판 개념끼리는 같은 기능에 함께 쓰인 개념. 없거나 --for-dedupe면 다른 모든 개념',
        'Show related concepts for consistency checks, including direct references, shared code, group links and, between version 2 concepts, shared features. Compare all other concepts if none are related or --for-dedupe is set.'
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
    .action(async (slug: string, o: { forDedupe?: boolean; root: string; feature?: boolean }) => {
      const scope = o.feature
        ? await featureScope(o.root, slug, o.forDedupe)
        : await computeCompareScope(o.root, slug, { forDedupe: o.forDedupe });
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
      const locale = await readProjectLocale(o.root);
      const report = scanDuplicates(await listConcepts(o.root), locale);
      io.out(o.json ? JSON.stringify(report) : formatDedupeReport(report, locale));
    });

  registerNotationDraft(program, io);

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

// 2판 초안은 출력만 한다 — 개념 문서는 개념 쓰기 흐름(edit-concept)으로만 바뀐다(human-owns-contract).
function registerNotationDraft(program: Command, io: CommandIo): void {
  const { t } = io;
  program
    .command('notation-draft')
    .allowExcessArguments(false)
    .description(
      t(
        '1판 개념의 2판 초안을 출력한다(파일을 쓰지 않는다) — 형식 항목은 프로젝트 언어 표로 옮기고, 평문 항목·옮기지 못한 항목·다른 개념 이름표가 나온 자리·기능으로 뺄 맞물림을 함께 알린다',
        'Print a version 2 draft of a version 1 concept without writing files. Formal entries are translated to the project language; plain entries, untranslated entries, references to other concepts and syncs to move into features are listed.'
      )
    )
    .argument('<slug>')
    .option('--root <dir>', t('프로젝트 루트', 'project root'), process.cwd())
    .option(
      '--feature',
      t('기능의 2판 초안과 맞물림 후보를 출력한다', 'Preview a v2 feature and candidate syncs')
    )
    .action(async (slug: string, o: { root: string; feature?: boolean }) => {
      const concepts = await listConcepts(o.root);
      const locale = await readProjectLocale(o.root);
      if (o.feature) {
        const feature = await readFeature(o.root, slug);
        if (!feature)
          throw new Error(t(`기능을 찾지 못했습니다: ${slug}`, `Feature not found: ${slug}`));
        io.out(JSON.stringify(buildFeatureDraft(feature, concepts, locale)));
        return;
      }
      const concept = concepts.find((c) => c.slug === slug);
      if (!concept)
        throw new Error(t(`개념을 찾지 못했습니다: ${slug}`, `Concept not found: ${slug}`));
      io.out(JSON.stringify(buildNotationDraft(concept, concepts, locale)));
    });
}
