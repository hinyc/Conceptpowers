// @concept:init-gate @concept:governance-mode @concept:human-owns-contract
// src/init/scaffold.ts
import { mkdir, writeFile, access, stat as statDocument } from 'node:fs/promises';
import { join } from 'node:path';
import { cpPaths } from '../paths.js';
import {
  parseInitConfig,
  NEW_PROJECT_LOCALE,
  type Locale,
  type Enforcement,
} from '../schema/initConfig.js';
import { seedTemplates } from '../i18n/messages.js';
import { syncGenerated, type SyncResult } from './syncGenerated.js';
import { writeFileAtomic } from '../util/atomicWrite.js';

export interface ScaffoldOptions {
  locale?: Locale;
  enforcement?: Enforcement;
}
export interface ScaffoldResult {
  viewerScriptAdded: boolean;
  synced: SyncResult;
}

export async function isInitialized(root: string): Promise<boolean> {
  try {
    await access(cpPaths(root).initFile);
    return true;
  } catch {
    return false;
  }
}

// 첫 시작을 재시도할 때 이미 작성한 문서는 보존한다. 같은 이름의 디렉터리는 문서로 인정하지 않는다.
async function ensureSeedDocument(path: string, content: string): Promise<void> {
  try {
    await writeFile(path, content, { flag: 'wx' });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'EEXIST' || !(await statDocument(path)).isFile())
      throw error;
  }
}

export async function scaffoldInit(root: string, opts: ScaffoldOptions): Promise<ScaffoldResult> {
  const p = cpPaths(root);
  for (const d of [
    p.features,
    p.reference,
    p.conceptsData,
    p.conceptsViewer,
    p.architecture,
    p.infra,
  ])
    await mkdir(d, { recursive: true });

  // 이미 초기화된 경우: baseline(개념·명세·init.json 설정)은 보존하고
  // 플러그인이 생성하는 산출물(뷰어 에셋·스크립트)만 최신으로 패치한다.
  if (await isInitialized(root)) {
    // 생성물 패치는 init을 막지 않는다 — syncGenerated는 단계별 실패를 failedSteps로 돌려준다.
    const synced = await syncGenerated(root);
    return { viewerScriptAdded: synced.scriptStatus !== 'no-package', synced };
  }

  const locale: Locale = opts.locale ?? NEW_PROJECT_LOCALE;
  const config = parseInitConfig({
    version: '0.1.0',
    enabled: true,
    locale,
    enforcement: opts.enforcement ?? 'standard',
    // 자동 승인 기본은 켜짐(human-owns-contract) — 사람이 파일만 보고 false로 끌 수 있게 새 init.json에 명시한다.
    autoApprove: true,
  });
  const seed = seedTemplates[locale];
  await ensureSeedDocument(join(p.architecture, 'architecture.md'), seed.architecture);
  await ensureSeedDocument(join(p.infra, 'infra.md'), seed.infra);
  // init.json은 일반 명령을 허용하는 표시다. 필수 문서 준비가 끝난 뒤 완성된 설정만 공개한다.
  await writeFileAtomic(p.initFile, JSON.stringify(config, null, 2) + '\n');
  // 빈 상태 뷰어 + concepts:view 스크립트를 생성한다(공유 루틴 재사용).
  const synced = await syncGenerated(root);
  return { viewerScriptAdded: synced.scriptStatus !== 'no-package', synced };
}
