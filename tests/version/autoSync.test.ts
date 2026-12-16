// @concept:plugin-version-sync @concept:generated-not-hand-edited @concept:init-gate
// tests/version/autoSync.test.ts
// 작업 시작 시 자동 버전 동기화(syncIfStale)와 그 가드를 검증한다.
// 검증 대상 규칙 ↔ 시나리오:
//  - plugin-version-sync 정의 "도구를 새 버전으로 올리면, 작업을 시작할 때 프로젝트에 깔린 껍데기(뷰어 화면
//    파일, 실행 스크립트 같은 생성물)만 따라 올린다" → CLI 실행 시 stale이면 명령 전에 자동 sync한다
//  - plugin-version-sync 허용[0] "생성물에 찍힌 버전 도장이 깔린 도구와 다를 때만 생성물을 다시 만드는 것" →
//    도장이 옛것이면 sync하고 재도장 / 도장이 없으면 sync / 버전이 같으면 아무것도 하지 않는다
//    → 다운그레이드면 sync하지 않는다 / 한 번 sync하면 수렴한다
//    → version-sync 명령의 가드: 같으면 재생성 안 함 / 옛것이면 재생성 / 설치 버전을 모르면 건너뛰지 않는다
//  - plugin-version-sync 허용[1] "무엇을 맞췄는지 사용자에게 한 줄로 알리는 것" → stdout은 순수 JSON으로 두고
//    알림은 stderr 한 줄로 낸다
//  - plugin-version-sync 불변[0] "이 과정은 어떤 경우에도 개념 문서와 상위 기준 문서를 바꾸지 않는다"
//    → sync는 baseline(개념·기준 문서·참고자료)을 절대 건드리지 않는다
//  - generated-not-hand-edited 불변 "생성물은 직접 고치지 않고 원본을 고쳐 다시 만드는 방식으로만 바꾼다"
//    → --force면 버전이 같아도 사람이 시킨 대로 다시 만든다 (사람이 부른 재생성은 허용된 경로다)
//  - init-gate 불변 "시작 명령과 상태 확인을 뺀 모든 명령은 실행 전에 초기화 여부를 확인한다"
//    → version-sync·status 명령은 자동 sync 경로를 타지 않는다
//  - 실패해도 명령을 계속 진행하는 시나리오들(plugin.json 없음·root 엉망·알림 콜백 throw)은 자동 갱신이
//    본 작업을 막지 않는다는 best-effort 계약이다 — 개념 규칙이 아니라 이 기능의 실패 처리 방침이다.
// 개념 규칙 검증 대상: plugin-version-sync
// - 허용[0] "생성물에 찍힌 버전 도장이 깔린 도구와 다를 때만 생성물을 다시 만드는 것"
// - 허용[2] "사람이 직접 시켰을 때는 버전 도장이 같아도 생성물을 다시 만드는 것 — 작업을 시작할 때의 자동
//   맞춤에서는 하지 않는다" (자동 맞춤 쪽 가드)
// - 불변[0] "이 과정은 어떤 경우에도 개념 문서와 상위 기준 문서를 바꾸지 않는다"
// - 실패가 다음 단계를 막지 않는다 (best-effort)
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { runCli } from '../../src/cli.js';
import { syncIfStale, findPluginRoot } from '../../src/version/autoSync.js';
import { cpPaths } from '../../src/paths.js';

let root: string;
const tempDirs: string[] = [];

function makeTempDir(prefix: string): string {
  const dir = mkdtempSync(join(tmpdir(), prefix));
  tempDirs.push(dir);
  return dir;
}

function makePluginRoot(version: string): string {
  const dir = makeTempDir('cp-plugin-');
  mkdirSync(join(dir, '.claude-plugin'), { recursive: true });
  writeFileSync(join(dir, '.claude-plugin', 'plugin.json'), JSON.stringify({ version }));
  return dir;
}

function manifestPath(root: string): string {
  return join(cpPaths(root).conceptsViewer, 'manifest.json');
}

function stampGenerator(root: string, version: string): void {
  const manifest = JSON.parse(readFileSync(manifestPath(root), 'utf8'));
  writeFileSync(manifestPath(root), JSON.stringify({ ...manifest, generatorVersion: version }));
}

beforeEach(async () => {
  root = makeTempDir('cp-');
  await runCli(['init', '--root', root], () => {});
});

afterEach(() => {
  for (const dir of tempDirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

describe('syncIfStale', () => {
  it('산출물 도장이 설치 버전보다 옛것이면 sync하고 설치 버전으로 재도장한다', async () => {
    stampGenerator(root, '0.0.1');
    const r = await syncIfStale(root, makePluginRoot('9.9.9'));
    expect(r).toEqual({ synced: true, installed: '9.9.9', generator: '0.0.1' });
    // 판단에 쓴 설치 버전이 그대로 도장으로 찍힌다 — 수렴 보장의 핵심.
    const manifest = JSON.parse(readFileSync(manifestPath(root), 'utf8'));
    expect(manifest.generatorVersion).toBe('9.9.9');
  });

  it('한 번 sync하면 수렴한다 — 두 번째 호출은 아무것도 하지 않는다', async () => {
    stampGenerator(root, '0.0.1');
    const pluginRoot = makePluginRoot('9.9.9');
    expect((await syncIfStale(root, pluginRoot)).synced).toBe(true);
    const second = await syncIfStale(root, pluginRoot);
    expect(second).toEqual({ synced: false, installed: '9.9.9', generator: '9.9.9' });
  });

  it('도장이 없으면(unstamped) sync를 실행한다', async () => {
    const manifest = JSON.parse(readFileSync(manifestPath(root), 'utf8'));
    delete manifest.generatorVersion;
    writeFileSync(manifestPath(root), JSON.stringify(manifest));
    const r = await syncIfStale(root, makePluginRoot('9.9.9'));
    expect(r.synced).toBe(true);
    expect(r.generator).toBeNull();
  });

  it('버전이 같으면 아무것도 하지 않는다 (생성물 보존)', async () => {
    stampGenerator(root, '9.9.9');
    const indexHtml = join(cpPaths(root).conceptsViewer, 'index.html');
    writeFileSync(indexHtml, 'SENTINEL');
    const r = await syncIfStale(root, makePluginRoot('9.9.9'));
    expect(r.synced).toBe(false);
    expect(readFileSync(indexHtml, 'utf8')).toBe('SENTINEL'); // 재생성 안 됨
  });

  it('설치 버전이 산출물보다 낮으면(다운그레이드) sync하지 않는다', async () => {
    stampGenerator(root, '9.9.9');
    const r = await syncIfStale(root, makePluginRoot('1.0.0'));
    expect(r.synced).toBe(false);
  });

  it('sync는 baseline(개념·기준 문서·참고자료)을 절대 건드리지 않는다', async () => {
    const cp = cpPaths(root);
    // .json은 뷰어 렌더가 스키마 파싱하는 대상이라 임의 내용을 못 넣는다 — "파일을 건드리지
    // 않는다"는 불변 규칙 검증에는 확장자와 무관하게 baseline 디렉터리의 파일이면 충분하다.
    const baselineFiles = [
      join(cp.conceptsData, 'governance', 'notes.txt'),
      join(cp.architecture, 'architecture.md'),
      join(cp.infra, 'infra.md'),
      join(cp.features, 'core', 'notes.md'),
      join(cp.reference, 'notes.md'),
    ];
    for (const file of baselineFiles) {
      mkdirSync(join(file, '..'), { recursive: true });
      writeFileSync(file, 'BASELINE-SENTINEL');
    }
    stampGenerator(root, '0.0.1');
    const r = await syncIfStale(root, makePluginRoot('9.9.9'));
    expect(r.synced).toBe(true);
    for (const file of baselineFiles) {
      expect(readFileSync(file, 'utf8')).toBe('BASELINE-SENTINEL');
    }
  });

  it('plugin.json을 못 읽으면 조용히 건너뛴다 (best-effort)', async () => {
    const r = await syncIfStale(root, makeTempDir('cp-empty-'));
    expect(r).toEqual({ synced: false, installed: null, generator: null });
  });

  it('root가 엉망이어도 throw하지 않는다', async () => {
    await expect(
      syncIfStale(join(tmpdir(), 'no-such-dir-xyz'), makePluginRoot('9.9.9'))
    ).resolves.toBeDefined();
  });
});

// plugin-version-sync 허용 "생성물에 찍힌 버전 도장이 깔린 도구와 다를 때만 생성물을 다시 만드는 것" —
// 일부 단계가 실패하면 맞춘 것으로 알리지 않고, 도장을 그대로 둬 다음 시작에 다시 시도한다.
describe('syncIfStale — 단계 실패', () => {
  it('package.json이 깨져 한 단계가 실패하면 synced=false이고 도장은 옛것 그대로다', async () => {
    stampGenerator(root, '0.0.1');
    writeFileSync(join(root, 'package.json'), '{ not json');
    const r = await syncIfStale(root, makePluginRoot('9.9.9'));
    expect(r.synced).toBe(false);
    const manifest = JSON.parse(readFileSync(manifestPath(root), 'utf8'));
    expect(manifest.generatorVersion).toBe('0.0.1');
  });

  // plugin-version-sync 허용 "무엇을 맞췄는지 사용자에게 한 줄로 알리는 것" — 실패도 조용히 숨기지 않는다.
  it('실패한 단계 이름을 돌려주고, 뷰어는 새로 써 둔다', async () => {
    stampGenerator(root, '0.0.1');
    writeFileSync(join(root, 'package.json'), '{ not json');
    const index = join(cpPaths(root).conceptsViewer, 'index.html');
    writeFileSync(index, 'stale viewer');
    const r = await syncIfStale(root, makePluginRoot('9.9.9'));
    // 단계 이름만이 아니라 오류 내용도 함께 돌려준다(안내가 원인을 숨기지 않게).
    expect(r.failedSteps).toEqual([{ step: 'packageScript', error: expect.any(String) }]);
    expect(r.failedSteps?.[0]?.error).not.toBe('');
    expect(readFileSync(index, 'utf8')).not.toBe('stale viewer');
  });
});

describe('findPluginRoot', () => {
  it('상위 탐색으로 .claude-plugin/plugin.json이 있는 디렉터리를 찾는다', () => {
    const pluginRoot = makePluginRoot('1.0.0');
    const nested = join(pluginRoot, 'dist', 'deep');
    mkdirSync(nested, { recursive: true });
    expect(findPluginRoot(nested)).toBe(pluginRoot);
  });

  it('없으면 null', () => {
    expect(findPluginRoot(makeTempDir('cp-none-'))).toBeNull();
  });
});

describe('CLI 사용 시 자동 version sync', () => {
  // 결정론을 위해 플러그인 루트를 명시한다(리포지토리 루트 = 실제 .claude-plugin 보유).
  let prevEnv: string | undefined;
  beforeEach(() => {
    prevEnv = process.env.CLAUDE_PLUGIN_ROOT;
    process.env.CLAUDE_PLUGIN_ROOT = process.cwd();
  });
  afterEach(() => {
    if (prevEnv === undefined) delete process.env.CLAUDE_PLUGIN_ROOT;
    else process.env.CLAUDE_PLUGIN_ROOT = prevEnv;
  });

  it('stale이면 명령 전에 자동 sync — stdout은 순수 JSON, 알림은 stderr 한 줄', async () => {
    stampGenerator(root, '0.0.1');
    let captured = '';
    let notice = '';
    const code = await runCli(
      ['drift', '--root', root],
      (s) => (captured += s),
      (s) => (notice += s)
    );
    expect(code).toBe(0);
    expect(JSON.parse(captured)).toEqual([]); // 명령 자체는 정상 진행, stdout 오염 없음
    expect(notice).toMatch(/^\[conceptpowers\] auto version-sync: .*\n$/); // 알림 한 줄
    const manifest = JSON.parse(readFileSync(manifestPath(root), 'utf8'));
    expect(manifest.generatorVersion).not.toBe('0.0.1'); // 자동 재도장 확인
    expect(existsSync(join(cpPaths(root).conceptsViewer, 'index.html'))).toBe(true);
  });

  it('버전이 같으면 자동 sync하지 않고 알림도 없다', async () => {
    const indexHtml = join(cpPaths(root).conceptsViewer, 'index.html');
    writeFileSync(indexHtml, 'SENTINEL'); // init이 방금 현재 버전으로 도장 → same-version
    let notice = '';
    const code = await runCli(
      ['drift', '--root', root],
      () => {},
      (s) => (notice += s)
    );
    expect(code).toBe(0);
    expect(notice).toBe('');
    expect(readFileSync(indexHtml, 'utf8')).toBe('SENTINEL');
  });

  it('version-sync 명령(alias sync 포함)은 자동 sync 경로를 타지 않는다', async () => {
    stampGenerator(root, '0.0.1');
    let notice = '';
    const code = await runCli(
      ['sync', '--root', root],
      () => {},
      (s) => (notice += s)
    );
    expect(code).toBe(0);
    expect(notice).toBe(''); // 명령 자신이 패치하므로 preAction 알림은 없어야 한다
  });

  it('status 명령은 자동 sync 경로를 타지 않는다', async () => {
    stampGenerator(root, '0.0.1');
    await runCli(['status', '--root', root], () => {});
    const manifest = JSON.parse(readFileSync(manifestPath(root), 'utf8'));
    expect(manifest.generatorVersion).toBe('0.0.1'); // status는 그대로 둔다
  });

  it('자동 sync 실패(플러그인 루트에 plugin.json 없음)해도 명령은 계속 실행된다', async () => {
    stampGenerator(root, '0.0.1');
    process.env.CLAUDE_PLUGIN_ROOT = makeTempDir('cp-broken-');
    let captured = '';
    const code = await runCli(['drift', '--root', root], (s) => (captured += s));
    expect(code).toBe(0);
    expect(JSON.parse(captured)).toEqual([]);
    const manifest = JSON.parse(readFileSync(manifestPath(root), 'utf8'));
    expect(manifest.generatorVersion).toBe('0.0.1'); // sync 못 했지만 막지도 않음
  });

  // plugin-version-sync 허용 "무엇을 맞췄는지 사용자에게 한 줄로 알리는 것" — 자동 맞춤이 일부 실패하면
  // stderr 한 줄로 실패 단계와 확인 방법을 알리고, 명령은 그대로 진행한다.
  it('자동 sync 일부 단계가 실패하면 stderr 한 줄로 실패 단계를 알리고 명령은 계속된다', async () => {
    stampGenerator(root, '0.0.1');
    writeFileSync(join(root, 'package.json'), '{ not json');
    let captured = '';
    let notice = '';
    const code = await runCli(
      ['drift', '--root', root],
      (s) => (captured += s),
      (s) => (notice += s)
    );
    expect(code).toBe(0);
    expect(JSON.parse(captured)).toEqual([]);
    // 명시 경로(init)와 같은 형식 — 단계(오류) 목록 + 다시 시도 안내, 한 줄.
    expect(notice).toMatch(
      /^\[conceptpowers\] some generated-artifact steps failed — packageScript \(.+\) — .*version-sync.*\n$/
    );
  });

  // plugin-version-sync 허용 "생성물에 찍힌 버전 도장이 깔린 도구와 다를 때만 생성물을 다시 만드는 것" —
  // 동기화가 실패해 보류된 도장을 같은 명령의 render가 새 버전으로 찍어 재시도를 없애면 안 된다.
  it('자동 sync가 실패하면 render 명령이 도장을 찍지 않아, 원인을 고친 뒤 version-sync가 실제로 맞춘다', async () => {
    stampGenerator(root, '0.0.1');
    writeFileSync(join(root, 'package.json'), '{ not json');
    const code = await runCli(
      ['render', '--root', root],
      () => {},
      () => {}
    );
    expect(code).toBe(0);
    const held = JSON.parse(readFileSync(manifestPath(root), 'utf8'));
    expect(held.generatorVersion).toBe('0.0.1'); // 재시도가 살아 있다
    writeFileSync(join(root, 'package.json'), JSON.stringify({ name: 'x' }));
    let out = '';
    expect(await runCli(['version-sync', '--root', root], (s) => (out += s))).toBe(0);
    const result = JSON.parse(out);
    expect(result.skipped).toBeUndefined();
    expect(result.scriptStatus).not.toBe('no-package');
    const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
    expect(pkg.scripts?.['concepts:view']).toBeDefined();
    const after = JSON.parse(readFileSync(manifestPath(root), 'utf8'));
    expect(after.generatorVersion).toBe(result.installed);
  });

  it('stderr 알림 콜백이 throw해도 명령은 계속 실행된다', async () => {
    stampGenerator(root, '0.0.1');
    let captured = '';
    const code = await runCli(
      ['drift', '--root', root],
      (s) => (captured += s),
      () => {
        throw new Error('EPIPE');
      }
    );
    expect(code).toBe(0);
    expect(JSON.parse(captured)).toEqual([]);
  });
});

// 명시 실행(version-sync 명령)도 같은 개념의 지배를 받는다 — --force 없이는 자동 맞춤과 같이 버전이 같으면
// 건너뛰고, --force가 사람이 직접 시킨 재생성이다(허용[2]).
// - 허용[0] "생성물에 찍힌 버전 도장이 깔린 도구와 다를 때만 생성물을 다시 만드는 것"
// - 허용[2] "사람이 직접 시켰을 때는 버전 도장이 같아도 생성물을 다시 만드는 것 — 작업을 시작할 때의 자동
//   맞춤에서는 하지 않는다"
// 실제 사고: 도장·설치 버전이 모두 같은데도 재생성이 돌아, 원본 assets/가 릴리스보다
// 앞서 있던 자기호스팅 저장소에서 뷰어 수정본이 통째로 덮어써졌다.
describe('version-sync 명령의 버전 가드', () => {
  let prevEnv: string | undefined;
  beforeEach(() => {
    prevEnv = process.env.CLAUDE_PLUGIN_ROOT;
  });
  afterEach(() => {
    if (prevEnv === undefined) delete process.env.CLAUDE_PLUGIN_ROOT;
    else process.env.CLAUDE_PLUGIN_ROOT = prevEnv;
  });

  function viewerAsset(root: string): string {
    return join(cpPaths(root).conceptsViewer, 'assets', 'viewer.js');
  }

  it('도장과 설치 버전이 같으면 생성물을 다시 만들지 않는다', async () => {
    process.env.CLAUDE_PLUGIN_ROOT = makePluginRoot('9.9.9');
    stampGenerator(root, '9.9.9');
    writeFileSync(viewerAsset(root), '// SENTINEL');
    let captured = '';
    const code = await runCli(['version-sync', '--root', root], (s) => (captured += s));
    expect(code).toBe(0);
    expect(JSON.parse(captured)).toMatchObject({
      ok: true,
      skipped: true,
      installed: '9.9.9',
      generator: '9.9.9',
    });
    // 재생성이 돌았다면 이 파일은 플러그인 번들본으로 덮어써졌을 것이다.
    expect(readFileSync(viewerAsset(root), 'utf8')).toBe('// SENTINEL');
  });

  it('도장이 설치 버전보다 옛것이면 재생성하고 결과를 보고한다', async () => {
    process.env.CLAUDE_PLUGIN_ROOT = makePluginRoot('9.9.9');
    stampGenerator(root, '0.0.1');
    writeFileSync(viewerAsset(root), '// SENTINEL');
    let captured = '';
    await runCli(['version-sync', '--root', root], (s) => (captured += s));
    const result = JSON.parse(captured);
    expect(result.skipped).toBeUndefined();
    expect(result.scriptStatus).toBeDefined();
    expect(readFileSync(viewerAsset(root), 'utf8')).not.toBe('// SENTINEL');
    expect(JSON.parse(readFileSync(manifestPath(root), 'utf8')).generatorVersion).toBe('9.9.9');
  });

  it('--force면 버전이 같아도 사람이 시킨 대로 다시 만든다', async () => {
    process.env.CLAUDE_PLUGIN_ROOT = makePluginRoot('9.9.9');
    stampGenerator(root, '9.9.9');
    writeFileSync(viewerAsset(root), '// SENTINEL');
    let captured = '';
    await runCli(['version-sync', '--root', root, '--force'], (s) => (captured += s));
    expect(JSON.parse(captured).skipped).toBeUndefined();
    expect(readFileSync(viewerAsset(root), 'utf8')).not.toBe('// SENTINEL');
  });

  it('설치 버전을 알 수 없으면(플러그인 루트 없음) 건너뛰지 않는다 — 같다고 단정할 수 없다', async () => {
    process.env.CLAUDE_PLUGIN_ROOT = makeTempDir('cp-broken-');
    stampGenerator(root, '9.9.9');
    writeFileSync(viewerAsset(root), '// SENTINEL');
    let captured = '';
    await runCli(['version-sync', '--root', root], (s) => (captured += s));
    expect(JSON.parse(captured).skipped).toBeUndefined();
    expect(readFileSync(viewerAsset(root), 'utf8')).not.toBe('// SENTINEL');
  });
});
