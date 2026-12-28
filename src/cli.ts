// @concept:init-gate @concept:plugin-version-sync @concept:governance-mode @concept:human-owns-contract @concept:settled-status
// @concept:output-locale @concept:feature-spec-bridge
import {
  attestFeature,
  approveFeature,
  requireFeature,
  featureTouchError,
} from './feature/approval.js';
import type { FeatureIssue } from './feature/check.js';
import { Command, CommanderError } from 'commander';
import { readFile, stat } from 'node:fs/promises';
import { dirname, isAbsolute, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { scaffoldInit, isInitialized } from './init/scaffold.js';
import { syncIfStale, checkStale, findPluginRoot } from './version/autoSync.js';
import { writeFeature, listFeatures } from './store/featureStore.js';
import { syncGenerated, formatFailedSteps, type SyncStepFailure } from './init/syncGenerated.js';
import { VIEWER_SCRIPT_NAME, VIEWER_INDEX } from './init/packageScript.js';
import { buildInitHint } from './i18n/messages.js';
import type { Locale } from './schema/initConfig.js';
import { renderViewerToDisk } from './viewer/render.js';
import { viewerLink, viewerStop } from './concept/viewerLink.js';
import { buildMapping, writeMappingCache, updateMappingCache } from './mapping/scan.js';
import { auditIntegrity } from './audit/audit.js';
import { effectiveTestGlobs, findConceptlessFiles, isCodeFile } from './audit/gaps.js';
import { findBrokenCodeCoordinates } from './audit/codeCoordinates.js';
import { findUnlinkedConcepts } from './audit/unlinked.js';
import { listTrackedFiles } from './audit/tracked.js';
import { readInitConfig, readProjectLocale } from './init/readConfig.js';
import { defaultIgnoreGlobs, NEW_PROJECT_LOCALE } from './schema/initConfig.js';
import { matchesAny } from './util/glob.js';
import { isMainModule } from './util/isMain.js';
import { approveWithRecord } from './concept/settle.js';
import {
  assertApproverAllowed,
  assertTouchedForApprover,
  collectApprover,
  parseApprover,
} from './concept/approver.js';
import { registerConceptCommands } from './concept/commands.js';
import { computeCompareScope } from './concept/compareScope.js';
import { computeDrift } from './drift/detect.js';
import { noteChange } from './drift/note.js';
import { setPendingConflict, clearPendingConflict } from './concept/pendingConflicts.js';
import { readConcept, listConcepts } from './store/conceptStore.js';
import { editConceptWithNote } from './store/conceptEdit.js';
import { checkConceptQuality } from './concept/quality.js';
import { recordAttest } from './concept/attest.js';
import { resolveComparedScope } from './concept/attestScope.js';
import { recordTestReview } from './concept/testReview.js';
import { recordNoCode, recordFeatureNoCode } from './drift/noCode.js';
import { listReferenceFiles } from './init/reference.js';
import { checkReferencePaths } from './init/referencePaths.js';
import { addReferencePath } from './init/addReferencePath.js';
import { snapshotReference } from './reference/lock.js';
import { diffReference } from './reference/diff.js';
import { CP_REL } from './paths.js';
import { normalizeRel } from './drift/safe.js';

const isFile = async (p: string): Promise<boolean> => {
  try {
    return (await stat(p)).isFile();
  } catch {
    return false;
  }
};

type Out = (s: string) => void;

// render/approve/edit-concept가 공통으로 안내하는 뷰어 경로·서빙 명령.
// 하드코딩 대신 packageScript.ts의 상수를 그대로 재사용한다.
function viewerHint(): { viewer: string; serve: string } {
  return { viewer: VIEWER_INDEX, serve: `npm run ${VIEWER_SCRIPT_NAME}` };
}

// init·자동 version-sync는 생성물 패치 실패로 멈추지 않지만, 실패한 단계는 숨기지 않고 stderr 한 줄로 알린다.
// hint: 경로별로 덧붙일 다음 할 일(있을 때만).
function reportFailedSteps(
  err: Out,
  failed: readonly SyncStepFailure[],
  locale: Locale,
  retry = false
): void {
  if (failed.length === 0) return;
  const title =
    locale === 'ko'
      ? '생성물을 갱신하는 중 일부 단계가 실패했습니다'
      : 'some generated-artifact steps failed';
  const hint =
    locale === 'ko'
      ? '버전 도장을 보류했습니다. 원인을 고친 뒤 version-sync를 실행하세요. 다음 명령도 다시 시도합니다.'
      : 'Auto version-sync held the version stamp. Fix the cause, then run version-sync. The next command also retries.';
  err(`[conceptpowers] ${title} — ${formatFailedSteps(failed)}${retry ? ' — ' + hint : ''}\n`);
}

// 도움말은 preAction을 거치지 않는다. 이 경로는 표시 언어에만 쓰고 실제 명령은 파싱된 root를 쓴다.
function helpRoot(argv: string[]): string {
  for (let i = argv.length - 1; i >= 0; i--) {
    if (argv[i] === '--root') return argv[i + 1] ?? process.cwd();
    if (argv[i].startsWith('--root=')) return argv[i].slice('--root='.length);
  }
  return process.cwd();
}

export async function runCli(
  argv: string[],
  out: Out = (s) => process.stdout.write(s),
  err: Out = (s) => process.stderr.write(s)
): Promise<number> {
  const program = new Command();
  let locale: Locale = argv.some((a) => ['--help', '-h', 'help'].includes(a))
    ? await readProjectLocale(helpRoot(argv))
    : NEW_PROJECT_LOCALE;
  const t = (ko: string, en: string) => (locale === 'ko' ? ko : en);
  program
    .name('conceptpowers')
    .exitOverride()
    .configureOutput({ writeOut: out, writeErr: err })
    .helpOption('-h, --help', t('도움말 표시', 'display help for command'))
    .helpCommand('help [command]', t('지정한 명령의 도움말 표시', 'display help for command'));
  let code = 0;

  // init 강제: 초기화 마커(init.json) 없이는 어떤 명령도 실행하지 않는다.
  // init(최초 진입)과 status(진단)만 예외. throw는 아래 catch가 {error} + exit 1로 변환한다.
  const NO_INIT_REQUIRED = new Set(['init', 'status']);
  program.hook('preAction', async (_thisCommand, actionCommand) => {
    if (NO_INIT_REQUIRED.has(actionCommand.name())) return;
    const root = (actionCommand.opts() as { root?: string }).root ?? process.cwd();
    locale = await readProjectLocale(root);
    if (!(await isInitialized(root))) {
      throw new Error(
        'not initialized — run /conceptpowers:init first (docs/conceptpowers/init.json missing)'
      );
    }
    // 플러그인 업데이트 후 version sync가 아직 안 됐으면 여기서 자동으로 맞추고 계속 진행한다.
    // version-sync 명령 자신은 제외(같은 패치 루틴을 스스로 실행) — alias `sync`도 name()은 정식 이름.
    // stdout은 각 명령의 JSON 전용이므로 안내는 stderr 한 줄. 어떤 실패도 명령을 막지 않는다.
    // 초안과 판 조회는 버전 도장이 낡았어도 프로젝트 파일을 쓰지 않는다.
    if (['version-sync', 'notation-draft', 'notation-status'].includes(actionCommand.name()))
      return;
    try {
      const pluginRoot =
        process.env.CLAUDE_PLUGIN_ROOT ?? findPluginRoot(dirname(fileURLToPath(import.meta.url)));
      if (!pluginRoot) return;
      const syncResult = await syncIfStale(root, pluginRoot);
      if (syncResult.synced) {
        const previous = syncResult.generator
          ? `v${syncResult.generator}`
          : t('버전 도장 없음', 'previously unstamped');
        err(
          `[conceptpowers] auto version-sync: ${t(
            `생성물을 갱신했습니다 (${previous} → v${syncResult.installed}). 기준 문서는 그대로입니다.`,
            `generated artifacts patched to v${syncResult.installed} (${previous}) — baseline untouched`
          )}\n`
        );
      } else if (syncResult.failedSteps?.length) {
        reportFailedSteps(err, syncResult.failedSteps, locale, true);
      }
    } catch {
      // best-effort: 자동 sync 경로의 어떤 실패도 본 명령 실행을 막지 않는다
    }
  });

  program
    .command('init')
    .option('--root <dir>', t('프로젝트 루트', 'project root'), process.cwd())
    .option('--lang <lang>', t('ko|en (기본 en)', 'ko|en (default: en)'), NEW_PROJECT_LOCALE)
    .option(
      '--enforcement <level>',
      t('strict|standard|light (커밋 게이트 강도)', 'strict|standard|light (commit gate strength)'),
      'standard'
    )
    .action(async (o) => {
      const result = await scaffoldInit(o.root, {
        locale: o.lang,
        enforcement: o.enforcement,
      });
      // 이미 초기화된 프로젝트는 init.json의 locale이 우선한다(다시 init해도 설정은 보존) — 안내도 그 언어로.
      const hintLocale = await readProjectLocale(o.root);
      reportFailedSteps(err, result.synced.failedSteps, hintLocale);
      out(
        buildInitHint(hintLocale, {
          viewerScriptAdded: result.viewerScriptAdded,
          viewerCommand: `npm run ${VIEWER_SCRIPT_NAME}`,
          viewerPath: VIEWER_INDEX,
        })
      );
    });

  program
    .command('version-sync')
    .alias('sync') // 구명령 호환 — 개념 동기화(map)와 혼동을 줄이기 위해 version-sync가 정식 이름
    .description(
      t(
        '플러그인 버전 동기화 — 생성물(뷰어 에셋·스크립트)을 설치 버전으로 패치 (baseline 불변)',
        'Sync generated viewer assets and scripts with the installed plugin version. Leave baseline documents unchanged.'
      )
    )
    .option('--root <dir>', t('프로젝트 루트', 'project root'), process.cwd())
    .option(
      '--force',
      t('버전이 같아도 생성물을 다시 만든다', 'Regenerate artifacts even if the version matches.')
    )
    .action(async (o) => {
      // 개념 plugin-version-sync: "버전이 같으면 아무것도 하지 않는다".
      // 명시 실행도 예외가 아니다 — 같은 버전에서 재생성하면 산출물의 원본(assets/)이
      // 설치본보다 앞선 환경에서 앞선 내용을 통째로 되돌려 버린다.
      const pluginRoot =
        process.env.CLAUDE_PLUGIN_ROOT ?? findPluginRoot(dirname(fileURLToPath(import.meta.url)));
      const state = pluginRoot
        ? await checkStale(o.root, pluginRoot)
        : { installed: null, generator: null, stale: true };
      if (!o.force && !state.stale) {
        out(
          JSON.stringify({
            ok: true,
            skipped: true,
            reason: 'up-to-date',
            installed: state.installed,
            generator: state.generator,
          })
        );
        return;
      }
      const result = await syncGenerated(o.root, { stampVersion: state.installed ?? undefined });
      const ok = result.failedSteps.length === 0;
      out(JSON.stringify({ ok, installed: state.installed, ...result }));
      if (!ok) code = 1;
    });

  program
    .command('status')
    .option('--root <dir>', t('프로젝트 루트', 'project root'), process.cwd())
    .action(async (o) => {
      out(
        JSON.stringify({
          initialized: await isInitialized(o.root),
          drift: (await computeDrift(o.root)).length,
          enforcement: (await readInitConfig(o.root))?.enforcement ?? 'standard',
        })
      );
    });

  program
    .command('render')
    .option('--root <dir>', t('프로젝트 루트', 'project root'), process.cwd())
    .action(async (o) => {
      await renderViewerToDisk(o.root);
      out(JSON.stringify({ ok: true, ...viewerHint() }));
    });

  // 개념 확정을 물을 때 스킬이 호출한다. 뷰어를 열 수 없어도 exit 0 — 스킬이 이유를 알리고 글로 이어 간다.
  program
    .command('viewer-link')
    .description(
      t(
        '이 프로젝트의 뷰어(없으면 브라우저 없이 실행)와 개념 링크를 JSON으로 돌려준다',
        'Return viewer and concept links as JSON. Start a local viewer without opening a browser if needed.'
      )
    )
    .argument('[slug]')
    .option('--root <dir>', t('프로젝트 루트', 'project root'), process.cwd())
    .action(async (slug, o) => {
      out(JSON.stringify(await viewerLink(o.root, slug)));
    });

  program
    .command('viewer-stop')
    .description(
      t(
        '이 프로젝트의 뷰어 서버를 모두 끈다(다른 프로젝트 뷰어는 건드리지 않는다)',
        'Stop all viewer servers for this project only.'
      )
    )
    .option('--root <dir>', t('프로젝트 루트', 'project root'), process.cwd())
    .action(async (o) => {
      out(JSON.stringify(await viewerStop(o.root)));
    });

  program
    .command('approve')
    .option('--feature', t('2판 기능 승인', 'Approve a version 2 feature.'))
    .allowExcessArguments(false)
    .option('--root <dir>', t('프로젝트 루트', 'project root'), process.cwd())
    .option(
      '--by <who>',
      t(
        'human|auto-approver — 누가 확인했는가 (기본 human, 정착 기록에 남는다, 한 번만 적는다)',
        'human|auto-approver — who confirmed the decision (default human, specify once)'
      ),
      collectApprover
    )
    .argument('<slug>')
    .action(async (slug, o) => {
      const by = parseApprover(o.by);
      const { record } = o.feature
        ? await approveFeature(o.root, slug, by)
        : await approveWithRecord(o.root, slug, by);
      await renderViewerToDisk(o.root);
      out(JSON.stringify({ ok: true, slug, by: record.by, ...viewerHint() }));
    });

  program
    .command('edit-concept')
    .description(
      t(
        '승인 후 개념 본문을 수정한다. green 개념은 pending으로 바뀌며, 다시 정합성 검사를 통과하고 정착해야 한다. approve는 red 전용이다.',
        'Edit a concept after approval. Green concepts return to pending and must pass consistency checks and settle again. Use approve only for red concepts.'
      )
    )
    .argument('<slug>')
    .requiredOption(
      '--file <path>',
      t(
        '수정할 필드만 담은 패치 JSON 경로',
        'Path to a JSON patch containing only the fields to edit.'
      )
    )
    .option(
      '--reason <reason>',
      t(
        '변경 사유 (필수, drift 이력에 기록)',
        'Reason for the change (required, recorded in drift history).'
      )
    )
    .option('--root <dir>', t('프로젝트 루트', 'project root'), process.cwd())
    .action(async (slug, o) => {
      // 명령으로 고칠 때는 사유가 있어야 한다(human-owns-contract) — 비었으면 아무것도 바꾸지 않는다.
      if (typeof o.reason !== 'string' || o.reason.trim() === '') {
        out(
          JSON.stringify({
            error: t(
              '--reason이 필요합니다 — 왜 고치는지 한 문장으로 적어 주세요(어긋남 안내와 이력에 남습니다).',
              '--reason is required. Describe the change in one sentence for the drift notice and history.'
            ),
          })
        );
        code = 1;
        return;
      }
      // 명령 전용 흐름: 사유 검사 → 편집 → 이력 기록(editConceptWithNote). 뷰어 편집은 사유를 요구하지 않는다.
      // 없는 개념이면 던지고, 바깥 catch가 {error} + exit 1로 바꾼다.
      const patch = JSON.parse(await readFile(o.file, 'utf8'));
      const { concept, downgradedToPending } = await editConceptWithNote(
        o.root,
        slug,
        patch,
        o.reason
      );
      await renderViewerToDisk(o.root);
      out(
        JSON.stringify({
          ok: true,
          slug,
          status: concept.status,
          downgradedToPending,
          ...viewerHint(),
        })
      );
    });

  program
    .command('feature')
    .description(
      t(
        'feature 명세를 검증해 features/에 기록 (기능↔개념·기능↔코드 배선)',
        'Validate a feature specification and save its links to concepts and code under features/.'
      )
    )
    .requiredOption('--file <path>', t('feature JSON 파일 경로', 'Path to the feature JSON file.'))
    .option('--root <dir>', t('프로젝트 루트', 'project root'), process.cwd())
    .action(async (o) => {
      const warnings: FeatureIssue[] = [];
      const feature = await writeFeature(
        o.root,
        JSON.parse(await readFile(o.file, 'utf8')),
        (issue) => warnings.push(issue)
      );
      out(
        JSON.stringify({
          ok: true,
          slug: feature.slug,
          group: feature.group,
          ...(warnings.length ? { warnings } : {}),
        })
      );
    });

  program
    .command('map')
    .option('--root <dir>', t('프로젝트 루트', 'project root'), process.cwd())
    .option(
      '--full',
      t(
        '지정한 파일만으로 캐시를 다시 만든다',
        'rebuild the cache from only the given files (discard existing entries)'
      )
    )
    .argument('<files...>')
    .action(async (files, o) => {
      // ignoreGlobs 폴백은 다른 전체 스캔 명령과 동일 규칙(스키마 기본값) —
      // 플러그인 생성물(docs/conceptpowers/** 등)이 개념→코드 매핑에 섞이지 않게 한다.
      const cfg = await readInitConfig(o.root);
      const ignoreGlobs = cfg?.ignoreGlobs ?? defaultIgnoreGlobs();
      if (o.full) await writeMappingCache(o.root, await buildMapping(o.root, files, ignoreGlobs));
      else await updateMappingCache(o.root, files, ignoreGlobs);
    });

  program
    .command('audit')
    .description(
      t(
        '파일 지정: 태그 정합성 검사 / 인자 없음: 전체 스캔 + 개념 없는 코드(gap)·깨진 코드 자리(근거·코드 연결)·연결 코드 없는 green 개념 탐지',
        'Check tags in the specified files, or scan the whole project for unmapped code, broken code links and unlinked green concepts.'
      )
    )
    .option('--root <dir>', t('프로젝트 루트', 'project root'), process.cwd())
    .argument('[files...]')
    .action(async (files, o) => {
      if (files.length > 0) {
        const r = await auditIntegrity(o.root, files);
        out(JSON.stringify(r));
        if (!r.ok) code = 1;
        return;
      }
      // 전체 스캔: git 추적 파일 전체 + conceptless gap. ignoreGlobs 폴백은
      // preToolUse 게이트와 동일 규칙(스키마 기본값)을 쓴다.
      // 중요: 태그 정합성 검사(auditIntegrity)에도 ignoreGlobs를 적용한다 —
      // 플러그인 생성물(viewer/serve.mjs 등)에는 번들된 @concept 주석이 남아 있어,
      // 필터 없이 스캔하면 사용자 프로젝트에서 미존재 slug 오탐이 난다.
      const all = await listTrackedFiles(o.root);
      const cfg = await readInitConfig(o.root);
      const ignoreGlobs = cfg?.ignoreGlobs ?? defaultIgnoreGlobs();
      const scanned = all.filter((rel) => !matchesAny(rel, ignoreGlobs));
      // 태그 정합성(unknownTags) 스캔은 코드 파일로 한정한다 — .md 문서의 예시
      // 텍스트나 비코드 파일에 우연히 등장하는 @concept: 리터럴은 태그가 아니다.
      const codeScanned = scanned.filter(isCodeFile);
      const r = await auditIntegrity(o.root, codeScanned);
      const conceptless = await findConceptlessFiles(
        o.root,
        scanned,
        ignoreGlobs,
        cfg?.noConceptGlobs ?? [],
        undefined,
        cfg?.allowUntagged ?? false,
        effectiveTestGlobs(cfg)
      );
      const concepts = await listConcepts(o.root);
      // 개념의 근거·코드 연결 목록이 가리키는 코드 자리가 지금도 실재하는지(파일·짚은 심볼·줄 범위).
      const brokenCodeLinks = await findBrokenCodeCoordinates(o.root, concepts);
      // 연결 코드가 하나도 없는 green 개념 — 알리기만 하고 실패 코드에는 반영하지 않는다.
      const unlinkedConcepts = await findUnlinkedConcepts(
        o.root,
        concepts,
        await listFeatures(o.root),
        codeScanned,
        ignoreGlobs
      );
      const ok = r.ok && conceptless.length === 0 && brokenCodeLinks.length === 0;
      out(JSON.stringify({ ...r, ok, conceptless, brokenCodeLinks, unlinkedConcepts }));
      if (!ok) code = 1;
    });

  program
    .command('drift')
    .option('--root <dir>', t('프로젝트 루트', 'project root'), process.cwd())
    .action(async (o) => {
      out(JSON.stringify(await computeDrift(o.root)));
    });

  program
    .command('note-change')
    .option('--feature', t('2판 기능 변경 사유', 'Record the reason for a v2 feature change.'))
    .option('--root <dir>', t('프로젝트 루트', 'project root'), process.cwd())
    .requiredOption('--reason <reason>', t('변경 사유', 'why the concept changed'))
    .argument('<slug>')
    .action(async (slug, o) => {
      await noteChange(o.root, o.feature ? 'feature:' + slug : slug, o.reason);
    });

  program
    .command('note-conflict')
    .argument('<slug>')
    .requiredOption('--reason <reason>', t('충돌 사유', 'Reason for the conflict.'))
    .option('--root <root>', t('프로젝트 루트', 'project root'), process.cwd())
    .action(async (slug, o) => {
      await setPendingConflict(o.root, slug, o.reason);
    });

  program
    .command('resolve-conflict')
    .argument('<slug>')
    .option('--root <root>', t('프로젝트 루트', 'project root'), process.cwd())
    .action(async (slug, o) => {
      await clearPendingConflict(o.root, slug);
    });

  program
    .command('quality')
    .description(
      t(
        '개념의 결정론적 품질 최소치 검사 (green 승격 전제조건). slug를 빼면 전 개념 검사',
        'Check the minimum quality requirements for green status. Omit the slug to check all concepts.'
      )
    )
    .argument('[slug]')
    .option('--root <dir>', t('프로젝트 루트', 'project root'), process.cwd())
    .action(async (slug, o) => {
      // slug 없이 부르면 전수 검사 — 경고(코드 표기)는 종료 코드를 바꾸지 않는다.
      if (!slug) {
        const concepts = await listConcepts(o.root);
        const locale = await readProjectLocale(o.root);
        const reports = concepts.map((c) => ({
          slug: c.slug,
          ...checkConceptQuality(c, concepts, locale),
        }));
        const failed = reports.filter((r) => !r.ok).length;
        const warned = reports.filter((r) => r.warnings.length > 0).length;
        out(JSON.stringify({ total: reports.length, failed, warned, reports }));
        if (failed > 0) code = 1;
        return;
      }
      const concept = await readConcept(o.root, slug);
      if (!concept) {
        out(JSON.stringify({ error: `Concept not found: ${slug}` }));
        code = 1;
        return;
      }
      const r = checkConceptQuality(
        concept,
        await listConcepts(o.root),
        await readProjectLocale(o.root)
      );
      out(JSON.stringify(r));
      if (!r.ok) code = 1;
    });

  // 등록 결과와 전체 현황을 함께 돌려준다 — 스킬이 한 번의 호출로 "추가됨 + 자료 없는 경로 경고"를
  // 모두 보고할 수 있게 하기 위해서다. missing/empty는 실패가 아니라 경고이므로 exit 0을 유지한다.
  program
    .command('reference-add')
    .description(
      t(
        '참고자료 경로 등록 — paths.md에 폴더/파일 경로를 추가하고 전체 현황을 반환',
        'Add paths to paths.md and return the reference inventory.'
      )
    )
    .argument(
      '<paths...>',
      t('등록할 폴더 또는 파일 경로 (여러 개 가능)', 'One or more file or directory paths.')
    )
    .option('--root <dir>', t('프로젝트 루트', 'project root'), process.cwd())
    .action(async (paths: string[], o) => {
      const { added, skipped } = await addReferencePath(o.root, paths);
      out(
        JSON.stringify({
          ok: true,
          added,
          skipped,
          files: await listReferenceFiles(o.root),
          external: await checkReferencePaths(o.root),
        })
      );
    });

  // 기준점은 "이 자료 상태가 개념에 반영됐다"는 사람의 확인이다 — 이 명령으로만 찍는다.
  // 영향 개념이 남아 있으면 --reviewed(사람과 함께 다시 봤다는 뜻) 없이는 찍지 않는다.
  program
    .command('reference-snapshot')
    .description(
      t(
        '참고자료 기준점 찍기 — 현재 자료 전체의 지문을 .alignment/reference.lock.json에 기록',
        'Save fingerprints for all current reference files in .alignment/reference.lock.json.'
      )
    )
    .option(
      '--reviewed',
      t(
        '영향 개념을 사람과 함께 다시 본 뒤임을 밝히고 찍는다',
        'Confirm that you reviewed the affected concepts with the user.'
      )
    )
    .option('--root <dir>', t('프로젝트 루트', 'project root'), process.cwd())
    .action(async (o) => {
      const before = await diffReference(o.root, 'full');
      const pending = before.affected.map((a) => a.slug);
      if (pending.length > 0 && !o.reviewed) {
        out(
          JSON.stringify({
            ok: false,
            error: t(
              '영향 개념을 사용자와 함께 검토한 뒤 --reviewed를 지정하세요.',
              'Review the affected concepts with the user, then pass --reviewed.'
            ),
            affected: pending,
          })
        );
        code = 1;
        return;
      }
      const r = await snapshotReference(o.root);
      out(
        JSON.stringify({
          ok: true,
          files: Object.keys(r.lock.files).length,
          repo: r.repo,
          external: r.external,
          skipped: r.skipped,
          truncated: r.truncated,
          unreachable: r.unreachable,
          reviewed: pending,
          mode: r.mode,
          lock: `${CP_REL}/concepts/.alignment/reference.lock.json`,
        })
      );
    });

  // 정보성 명령(drift와 같다): 변경이 있어도 exit 0 — 스킬이 JSON을 보고 분기한다.
  program
    .command('reference-diff')
    .description(
      t(
        '참고자료 변경 확인 — 기준점과 견줘 추가·변경·삭제와 영향 개념을 반환',
        'Show added, changed and deleted references and the affected concepts since the last snapshot.'
      )
    )
    .option(
      '--quick',
      t(
        '크기·수정시각이 같은 파일은 해시하지 않음',
        'Skip hashing files with unchanged size and modification time.'
      )
    )
    .option('--root <dir>', t('프로젝트 루트', 'project root'), process.cwd())
    .action(async (o) => {
      out(JSON.stringify(await diffReference(o.root, o.quick ? 'quick' : 'full')));
    });

  program
    .command('attest-consistency')
    .option(
      '--feature',
      t('2판 기능의 정합성 검사 증빙', 'Record consistency evidence for a version 2 feature.')
    )
    .allowExcessArguments(false)
    .description(
      t(
        'check-consistency 실행 결과를 계약 해시에 묶어 기록 (증빙)',
        'Record consistency check results against the current contract hash.'
      )
    )
    .argument('<slug>')
    .requiredOption('--result <result>', 'pass|conflict')
    .requiredOption(
      '--compared <slugs>',
      t(
        '비교한 대상 개념 slug 목록 (쉼표 구분) — compare-scope의 비교 대상을 모두 담아야 하며(없으면 다른 개념 전부) all 로 전부를 지정할 수 있다',
        'Comma-separated concept slugs covering compare-scope. Use all for every other concept. If the scope is empty, compare all other concepts.'
      )
    )
    .option(
      '--for-dedupe',
      t(
        '개념 문서 중복 정리 실행 중의 검사 — 다른 모든 개념과 견줘야 한다',
        'Require comparison with every other concept for a deduplication run.'
      )
    )
    .option('--note <text>', t('판단 요약', 'Decision summary.'))
    .option('--root <dir>', t('프로젝트 루트', 'project root'), process.cwd())
    .action(async (slug, o) => {
      if (o.result !== 'pass' && o.result !== 'conflict') {
        throw new Error(`--result must be pass|conflict, got: ${o.result}`);
      }
      const requested = (o.compared as string)
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      if (requested.length === 0) {
        throw new Error('--compared must list at least one concept slug (or "all")');
      }
      if (o.feature) {
        const entry = await attestFeature(
          o.root,
          slug,
          o.result,
          requested,
          o.note,
          locale,
          o.forDedupe
        );
        out(JSON.stringify({ ok: true, slug, ...entry }));
        return;
      }
      const concept = await readConcept(o.root, slug);
      if (!concept) throw new Error(`Concept not found: ${slug}`);
      // 증빙은 비교 대상(서로 가리킴·같은 코드·같은 묶음) 전부와 견준 기록이어야 한다 — 비교 대상이 없거나
      // 중복 정리 실행이면 다른 모든 개념(settled-status).
      const scope =
        requested.includes('all') && concept.notationVersion !== 2
          ? undefined
          : await computeCompareScope(o.root, slug, { forDedupe: o.forDedupe === true });
      const knownSlugs = scope ? scope.all : (await listConcepts(o.root)).map((c) => c.slug);
      const compared = resolveComparedScope(slug, requested, knownSlugs, scope, locale);
      const entry = await recordAttest(o.root, concept, o.result, {
        compared,
        note: o.note,
      });
      out(JSON.stringify({ ok: true, slug, ...entry }));
    });

  program
    .command('attest-test-review')
    .allowExcessArguments(false)
    .description(
      t(
        '개념 변경에 딸린 검사를 어떻게 처리했는지 계약 해시에 묶어 기록 (검토 기록)',
        'Record the test review for a concept change against its contract hash.'
      )
    )
    .argument('<slug>')
    .requiredOption('--result <result>', 'updated|no-impact|no-tests')
    .option(
      '--tests <paths>',
      t(
        '검토·수정한 검사 파일 경로 목록 (쉼표 구분)',
        'Comma-separated paths to reviewed or updated test files.'
      )
    )
    .option(
      '--note <text>',
      t(
        '판단 요약 (no-impact·no-tests는 사유를 반드시 적는다)',
        'Decision summary (required for no-impact and no-tests).'
      )
    )
    .option(
      '--by <who>',
      t(
        'human|auto-approver — 누가 확인했는가 (기본 human, 한 번만 적는다)',
        'human|auto-approver — who confirmed the decision (default human, specify once)'
      ),
      collectApprover
    )
    .option('--root <dir>', t('프로젝트 루트', 'project root'), process.cwd())
    .action(async (slug, o) => {
      const by = parseApprover(o.by);
      await assertApproverAllowed(o.root, by);
      const results = ['updated', 'no-impact', 'no-tests'];
      if (!results.includes(o.result)) {
        throw new Error(`--result must be ${results.join('|')}, got: ${o.result}`);
      }
      const concept = await readConcept(o.root, slug);
      if (!concept) throw new Error(`Concept not found: ${slug}`);
      const untouched = await assertTouchedForApprover(o.root, slug, by);
      if (untouched) throw new Error(untouched);
      const tests = ((o.tests as string) ?? '')
        .split(',')
        .map((s: string) => s.trim())
        .filter(Boolean);
      if (o.result === 'updated' && tests.length === 0) {
        throw new Error('--tests must list at least one test file when --result updated');
      }
      // 고쳤다는 검사는 실제로 있어야 한다 — 없는 파일을 고쳤다고 적은 기록은 증빙이 아니다.
      // 프로젝트 안에 있고 검사 파일 규칙(testGlobs)에 맞는 실제 파일이어야 한다.
      const testGlobs = (await readInitConfig(o.root))?.testGlobs ?? [];
      const invalid: string[] = [];
      for (const t of tests) {
        const rel = normalizeRel(relative(resolve(o.root), resolve(o.root, t)));
        const inside = rel !== '' && rel !== '..' && !rel.startsWith('../') && !isAbsolute(rel);
        const ok = inside && matchesAny(rel, testGlobs) && (await isFile(join(o.root, rel)));
        if (!ok) invalid.push(t);
      }
      if (invalid.length > 0) {
        throw new Error(
          t(
            `--tests에 프로젝트 안의 실제 검사 파일이 아닌 경로가 있습니다: ${invalid.join(', ')}`,
            `--tests must point to real test files in the project. Invalid paths: ${invalid.join(', ')}`
          )
        );
      }
      // 검사를 고치지 않기로 한 판단은 근거 없이 남길 수 없다 — 기록의 목적이 사유 보존이다.
      if (o.result !== 'updated' && !o.note) {
        throw new Error(`--note is required when --result ${o.result}`);
      }
      const entry = await recordTestReview(o.root, concept, o.result, { tests, note: o.note, by });
      out(JSON.stringify({ ok: true, slug, ...entry }));
    });

  program
    .command('attest-no-code')
    .option(
      '--feature',
      t('2판 기능의 코드무관 기록', 'Record a no-code decision for a v2 feature.')
    )
    .allowExcessArguments(false)
    .description(
      t(
        '개념 수정이 코드 변경을 필요로 하지 않는다는 판단을 계약 해시에 묶어 기록 (코드무관 기록)',
        'Record why this concept change needs no code change against the current contract hash.'
      )
    )
    .argument('<slug>')
    .requiredOption(
      '--note <text>',
      t('사유 (필수 — 기록의 목적이 사유 보존이다)', 'Reason (required for this record).')
    )
    .option(
      '--by <who>',
      t(
        'human|auto-approver — 누가 확인했는가 (기본 human, 한 번만 적는다)',
        'human|auto-approver — who confirmed the decision (default human, specify once)'
      ),
      collectApprover
    )
    .option('--root <dir>', t('프로젝트 루트', 'project root'), process.cwd())
    .action(async (slug, o) => {
      const by = parseApprover(o.by);
      await assertApproverAllowed(o.root, by);
      if (o.feature) {
        const feature = await requireFeature(o.root, slug, await listFeatures(o.root));
        const untouched = await featureTouchError(o.root, feature, by, locale);
        if (untouched) throw new Error(untouched);
        const entry = await recordFeatureNoCode(o.root, feature, o.note, by);
        out(JSON.stringify({ ok: true, slug: 'feature:' + slug, ...entry }));
        return;
      }
      const concept = await readConcept(o.root, slug);
      if (!concept) throw new Error(`Concept not found: ${slug}`);
      const untouched = await assertTouchedForApprover(o.root, slug, by);
      if (untouched) throw new Error(untouched);
      const entry = await recordNoCode(o.root, concept, o.note, by);
      out(JSON.stringify({ ok: true, slug, ...entry }));
    });

  // 정착·비교 범위·중복 탐지·바뀐 개념 목록(human-owns-contract·settled-status·concept-shape)
  registerConceptCommands(program, {
    out,
    t,
    fail: () => {
      code = 1;
    },
  });

  try {
    await program.parseAsync(argv, { from: 'user' });
  } catch (error) {
    if (error instanceof CommanderError && error.code === 'commander.helpDisplayed') return 0;
    out(JSON.stringify({ error: (error as Error).message }));
    return 1;
  }
  return code;
}

const isMain = isMainModule(import.meta.url, process.argv[1]);
if (isMain) {
  // stdout JSON이 파이프에서 잘리지 않게 쓰기가 끝난 뒤 종료한다(exitAfterWrite와 같은 방식 — 앞선 write가 모두 비워진 뒤 콜백).
  runCli(process.argv.slice(2)).then((c) => process.stdout.write('', () => process.exit(c)));
}
