// @concept:init-gate @concept:human-owns-contract @concept:output-locale @concept:concept-driven-tests @concept:generated-not-hand-edited @concept:reference-privacy
// tests/init/scaffold.test.ts
// 초기화 스캐폴드(scaffoldInit)를 검증한다.
// 검증 대상 규칙 ↔ 시나리오:
//  - init-gate 관리 대상[0] "프로젝트에 개념 관리를 시작했다는 표시가 있는지 여부"
//    → 5요소 폴더와 init.json을 만든다 / isInitialized가 마커 존재를 감지한다
//    → init.json에 읽히지 않는 옛 설정 키(backfillMode·enforceScope·project)를 쓰지 않는다
//  - human-owns-contract 불변 "개념 문서의 내용 변경은 반드시 사람의 확인을 거친다"
//    → 이미 초기화된 경우 init.json을 덮어쓰지 않는다 / 재실행 시 baseline을 보존한다
//  - output-locale 불변 "사람이 읽을 산출물은 프로젝트에 설정된 언어로 쓴다"
//    → init.json에 locale을 기록한다(새 프로젝트 기본 en) / ko seed는 한글로, en seed는 영어로 작성된다
//    → 두 언어 seed 모두 "직접 작성/Fill in" 같은 사람에게 쓰라는 표시 줄 없이 제목만 둔다
//  - concept-driven-tests 관리 대상[0] "시나리오 도출을 강제할지 정하는 스위치 값" + 불변[7] "스위치 값이
//    없으면 켜진 것으로 보고, 거짓으로 적었을 때만 꺼진다" → 새 init.json에 conceptDrivenTests: true를 기록한다
//  - human-owns-contract 불변[0] "자동 승인 스위치는 사람만 켜고 끈다" — 기본은 켜짐
//    → 새 init.json에 autoApprove: true를 기록한다(사람이 파일만 보고 false로 끌 수 있다)
//    → 이미 초기화된 프로젝트를 다시 init해도 autoApprove 키를 써 넣지 않는다(도구가 스위치를 건드리지 않는다)
//  - generated-not-hand-edited 정의 "원본(사람이 고치는 곳)에서 자동으로 만들어지는 생성물 — 뷰어 화면 파일,
//    배포용 실행 파일 같은 것 — 은 손으로 고치지 않는다"
//    → init 시 빈 상태 뷰어(index.html + viewer.js + serve.mjs + css + manifest)를 미리 생성한다
//    → 재실행 시 옛 포맷 고아 *.html을 정리한다
//  - reference-privacy 불변[2] "도구가 폴더에 쓸 수 있는 것은 안내용 파일(폴더 사용법 안내문, 경로 목록, 비공개
//    설정 파일)뿐이며, 그것도 아직 없을 때만 만든다"
//    → reference 폴더와 안내 README를 생성한다
import { describe, it, expect, beforeEach } from 'vitest';
import { mkdtempSync, mkdirSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { scaffoldInit, isInitialized } from '../../src/init/scaffold.js';
import { readInitConfig } from '../../src/init/readConfig.js';

let root: string;
beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'cp-'));
});

describe('scaffoldInit', () => {
  it('5요소 폴더와 init.json을 만든다', async () => {
    await scaffoldInit(root, {});
    const b = join(root, 'docs/conceptpowers');
    for (const d of ['features', 'concepts/data', 'concepts/viewer', 'architecture', 'infra'])
      expect(existsSync(join(b, d))).toBe(true);
    expect(existsSync(join(b, 'init.json'))).toBe(true);
  });
  it('reference 폴더와 안내 README를 생성한다', async () => {
    await scaffoldInit(root, { locale: 'ko' });
    const ref = join(root, 'docs/conceptpowers/reference');
    expect(existsSync(ref)).toBe(true);
    expect(existsSync(join(ref, 'README.md'))).toBe(true);
    expect(readFileSync(join(ref, 'README.md'), 'utf8')).toContain('참고자료');
  });
  it('init.json에 읽히지 않는 옛 설정 키를 쓰지 않는다', async () => {
    await scaffoldInit(root, {});
    const cfg = JSON.parse(readFileSync(join(root, 'docs/conceptpowers/init.json'), 'utf8'));
    expect(cfg.enabled).toBe(true);
    expect(cfg).not.toHaveProperty('backfillMode');
    expect(cfg).not.toHaveProperty('enforceScope');
    expect(cfg).not.toHaveProperty('project');
  });
  // 규칙 검증: 새 init.json에 스위치가 명시돼 사용자가 파일만 봐도 끌 수 있다 (concept-driven-tests)
  it('새 init.json에 conceptDrivenTests: true를 기록한다', async () => {
    await scaffoldInit(root, {});
    const cfg = JSON.parse(readFileSync(join(root, 'docs/conceptpowers/init.json'), 'utf8'));
    expect(cfg.conceptDrivenTests).toBe(true);
  });
  it('새 init.json에 autoApprove: true를 기록한다 [규칙: 자동 승인 기본은 켜짐]', async () => {
    await scaffoldInit(root, {});
    const cfg = JSON.parse(readFileSync(join(root, 'docs/conceptpowers/init.json'), 'utf8'));
    expect(cfg.autoApprove).toBe(true);
  });
  it('이미 초기화된 프로젝트를 다시 init해도 autoApprove 키를 써 넣지 않는다', async () => {
    const dir = join(root, 'docs/conceptpowers');
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, 'init.json'), JSON.stringify({ version: '0.1.0', enabled: true }));
    await scaffoldInit(root, {});
    const cfg = JSON.parse(readFileSync(join(dir, 'init.json'), 'utf8'));
    expect(cfg).not.toHaveProperty('autoApprove');
  });
  it('isInitialized가 마커 존재를 감지한다', async () => {
    expect(await isInitialized(root)).toBe(false);
    await scaffoldInit(root, {});
    expect(await isInitialized(root)).toBe(true);
  });
  it('이미 초기화된 경우 init.json을 덮어쓰지 않는다', async () => {
    await scaffoldInit(root, { locale: 'en' });
    await scaffoldInit(root, { locale: 'ko' });
    const cfg = JSON.parse(readFileSync(join(root, 'docs/conceptpowers/init.json'), 'utf8'));
    expect(cfg.locale).toBe('en'); // 보존
  });
  it('재실행 시 옛 포맷 고아 *.html을 정리한다 (baseline 보존)', async () => {
    await scaffoldInit(root, {});
    const v = join(root, 'docs/conceptpowers/concepts/viewer');
    writeFileSync(join(v, 'graph.html'), '<old/>'); // 옛 잔재
    await scaffoldInit(root, {}); // 재실행 = 생성물 패치
    expect(existsSync(join(v, 'graph.html'))).toBe(false);
    expect(existsSync(join(v, 'index.html'))).toBe(true);
  });
  it('새 init은 locale en을 init.json에 써 넣고 영어 seed를 만든다 (기본 en)', async () => {
    await scaffoldInit(root, {});
    const cfg = JSON.parse(readFileSync(join(root, 'docs/conceptpowers/init.json'), 'utf8'));
    expect(cfg.locale).toBe('en');
    const arch = readFileSync(
      join(root, 'docs/conceptpowers/architecture/architecture.md'),
      'utf8'
    );
    expect(arch).not.toMatch(/[가-힣]/);
  });
  it('locale 키가 없는 기존 init.json은 다시 init해도 en으로 바뀌지 않고 ko로 읽힌다', async () => {
    const dir = join(root, 'docs/conceptpowers');
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, 'init.json'), JSON.stringify({ version: '0.1.0', enabled: true }));
    await scaffoldInit(root, {});
    const raw = JSON.parse(readFileSync(join(dir, 'init.json'), 'utf8'));
    expect(raw.locale).toBe('ko'); // 빈칸 채우기도 기존 프로젝트 기본(ko)을 채운다 — en으로 바꾸지 않는다
    expect((await readInitConfig(root))?.locale).toBe('ko');
  });
  it('ko seed 템플릿은 한글로 작성된다', async () => {
    await scaffoldInit(root, { locale: 'ko' });
    const b = join(root, 'docs/conceptpowers');
    expect(readFileSync(join(b, 'architecture/architecture.md'), 'utf8')).toContain('# 아키텍처');
    expect(readFileSync(join(b, 'infra/infra.md'), 'utf8')).toContain('# 인프라');
  });
  it('en seed 템플릿은 영어로 작성되고 locale을 기록한다', async () => {
    await scaffoldInit(root, { locale: 'en' });
    const b = join(root, 'docs/conceptpowers');
    expect(JSON.parse(readFileSync(join(b, 'init.json'), 'utf8')).locale).toBe('en');
    expect(readFileSync(join(b, 'architecture/architecture.md'), 'utf8')).toContain(
      '# Architecture'
    );
    expect(readFileSync(join(b, 'infra/infra.md'), 'utf8')).toContain('# Infrastructure');
  });
  it.each(['ko', 'en'] as const)(
    '%s seed 템플릿에 사람이 직접 채우라는 표시 줄을 남기지 않는다',
    async (locale) => {
      await scaffoldInit(root, { locale });
      const b = join(root, 'docs/conceptpowers');
      for (const file of ['architecture/architecture.md', 'infra/infra.md']) {
        const seed = readFileSync(join(b, file), 'utf8');
        expect(seed).not.toContain('<!--');
        expect(seed).not.toMatch(/사용자가 직접 작성|Fill in/);
        expect(seed.startsWith('# ')).toBe(true);
      }
    }
  );
  it('init 시 빈 상태 뷰어(index.html + viewer.js + serve.mjs + css + manifest)를 미리 생성한다', async () => {
    await scaffoldInit(root, { locale: 'en' });
    const v = join(root, 'docs/conceptpowers/concepts/viewer');
    expect(existsSync(join(v, 'index.html'))).toBe(true);
    expect(existsSync(join(v, 'assets/viewer.js'))).toBe(true);
    expect(existsSync(join(v, 'serve.mjs'))).toBe(true);
    expect(existsSync(join(v, 'assets/concept.css'))).toBe(true);
    // locale은 정적 셸이 아니라 manifest.json에 기록되어 런타임에 반영된다.
    const manifest = JSON.parse(readFileSync(join(v, 'manifest.json'), 'utf8'));
    expect(manifest.locale).toBe('en');
  });
});

// reference-privacy "참고자료 폴더의 파일은 기본적으로 저장소 추적에서 제외" —
// 생성물 패치 한 단계(package.json)가 실패해도 init은 멈추지 않되, 결과는 실제 상태를 말한다.
describe('scaffoldInit — 생성물 패치 실패', () => {
  it('package.json이 깨져도 참고자료 .gitignore를 만들고 실패 단계를 결과에 드러낸다', async () => {
    writeFileSync(join(root, 'package.json'), '{ not json');
    const r = await scaffoldInit(root, {});
    expect(await isInitialized(root)).toBe(true);
    expect(existsSync(join(root, 'docs/conceptpowers/reference/.gitignore'))).toBe(true);
    expect(r.synced.referenceGitignoreCreated).toBe(true);
    expect(r.synced.failedSteps.map((f) => f.step)).toContain('packageScript');
  });
});
