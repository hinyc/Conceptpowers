// @concept:generated-not-hand-edited @concept:settled-status @concept:feature-spec-bridge @concept:concept-code-mapping
// tests/viewer/renderDisk.test.ts
// 뷰어 생성물을 디스크에 쓰는 render를 검증한다.
// 검증 대상 규칙 ↔ 시나리오:
//  - generated-not-hand-edited 정의 "원본(사람이 고치는 곳)에서 자동으로 만들어지는 생성물 — 뷰어 화면 파일, 배포용 실행
//    파일 같은 것 — 은 손으로 고치지 않는다" → 단일 SPA 에셋(index.html, viewer.js, serve.mjs, css)을 쓴다
//    → 개념마다 HTML 파일을 만들지 않는다 (본문은 원본 JSON에 두고 화면만 생성물이다)
//    → viewer.js와 index.html이 서로를 참조한다 / 렌더링된 CSS에 badge--pending 규칙이 들어간다
//  - concept-code-mapping 정의 "그 표식을 거꾸로 모으면 개념 하나가 어느 파일들에 구현돼 있는지가 드러나고"
//    → mapping.json이 개념→파일 엣지와 codeLinks로 반영된다
//  - feature-spec-bridge 불변[0] "기능이 따르는 개념과 그것을 구현한 코드 경로는 기능 기록 한 곳에만 적고, 개념에서
//    기능으로 가는 반대 방향은 그것에서 파생시킨다" → manifest.json에 개념·기능의 원본 JSON에서 파생한 URL·따르는 개념과
//    그래프가 담긴다
//  - settled-status 구성요소 "노랑: 검토 중인 초안 — 검토가 끝나면 초록이 된다" → 상태별(pending) 표시가 생성물 CSS에 함께 나간다
// 상위 기준 문서 세부: 상위 기준 문서(기능이 나타나는 자리) "기능 전용 화면 없음: … 기능 색인의 한 줄과 지식 그래프의
//    점으로만 나타나고, 읽을 내용은 개념 화면이 맡는다" → manifest의 기능 항목은 본문 URL 없이 따르는 개념만 담는다
import { describe, it, expect, beforeEach } from 'vitest';
import { mkdtempSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { renderViewerToDisk } from '../../src/viewer/render.js';
import { writeConcept } from '../../src/store/conceptStore.js';
import { writeFeature } from '../../src/store/featureStore.js';
import { writeMappingCache } from '../../src/mapping/scan.js';

let root: string;
beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'cp-'));
});

const viewer = (rel: string) => join(root, 'docs/conceptpowers/concepts/viewer', rel);

it('단일 SPA 에셋(index.html, viewer.js, serve.mjs, css)을 디스크에 쓴다', async () => {
  await renderViewerToDisk(root);
  expect(existsSync(viewer('index.html'))).toBe(true);
  expect(existsSync(viewer('assets/viewer.js'))).toBe(true);
  expect(existsSync(viewer('assets/sidebar.js'))).toBe(true);
  expect(existsSync(viewer('assets/topnav.js'))).toBe(true);
  expect(existsSync(viewer('assets/conceptDiff.js'))).toBe(true);
  expect(existsSync(viewer('serve.mjs'))).toBe(true);
  expect(existsSync(viewer('assets/concept.css'))).toBe(true);
});

it('개념마다 HTML 파일을 만들지 않는다', async () => {
  await writeConcept(root, {
    slug: 'admin-role',
    group: 'auth',
    category: ['role'],
    title: 'Admin Role',
    description: { definition: 'd' },
    purpose: { reason: 'r' },
    actions: {},
    principle: {},
  });
  await renderViewerToDisk(root);
  expect(existsSync(viewer('auth/admin-role.html'))).toBe(false);
});

it('manifest.json에 개념의 원본 JSON URL과 기능 색인 줄, 그래프가 담긴다', async () => {
  await writeConcept(root, {
    slug: 'admin-role',
    group: 'auth',
    category: ['role'],
    title: 'Admin Role',
    description: { definition: 'd' },
    purpose: { reason: 'r' },
    actions: {},
    principle: {},
  });
  await writeFeature(root, {
    slug: 'login',
    title: 'Login',
    concepts: ['admin-role'],
    codePaths: ['src/a.ts'],
  });
  await renderViewerToDisk(root);
  const m = JSON.parse(readFileSync(viewer('manifest.json'), 'utf8'));
  expect(m.concepts[0].url).toBe('../data/auth/admin-role.json');
  // 기능은 색인 줄로만 나타나므로(상위 기준 문서: 기능이 나타나는 자리) 본문 URL 없이 따르는 개념만 담는다.
  expect(m.features[0]).toMatchObject({ slug: 'login', concepts: ['admin-role'] });
  expect(m.features[0].url).toBeUndefined();
  expect(m.graph.nodes.some((n: { id: string }) => n.id === 'c:admin-role')).toBe(true);
});

it('mapping.json(@concept→코드)이 개념→파일 그래프 엣지와 codeLinks로 반영된다', async () => {
  await writeConcept(root, {
    slug: 'admin-role',
    group: 'auth',
    category: ['role'],
    title: 'Admin Role',
    description: { definition: 'd' },
    purpose: { reason: 'r' },
    actions: {},
    principle: {},
  });
  await writeMappingCache(root, { 'admin-role': ['src/admin.ts'] });
  await renderViewerToDisk(root);
  const m = JSON.parse(readFileSync(viewer('manifest.json'), 'utf8'));
  expect(m.concepts[0].codeLinks).toContain('src/admin.ts');
  expect(
    m.graph.edges.some(
      (e: { source: string; target: string; kind: string }) =>
        e.source === 'c:admin-role' && e.target === 'p:src/admin.ts' && e.kind === 'concept-file'
    )
  ).toBe(true);
});

it('렌더링된 CSS에 badge--pending 규칙이 포함된다', async () => {
  await renderViewerToDisk(root);
  const css = readFileSync(viewer('assets/concept.css'), 'utf8');
  expect(css).toContain('badge--pending');
});

it('viewer.js와 index.html이 서로를 참조한다', async () => {
  await renderViewerToDisk(root);
  expect(readFileSync(viewer('index.html'), 'utf8')).toContain('assets/viewer.js');
  expect(readFileSync(viewer('index.html'), 'utf8')).toContain('assets/sidebar.js');
  expect(readFileSync(viewer('index.html'), 'utf8')).toContain('assets/topnav.js');
  // 비교 함수는 화면(viewer.js)보다 먼저 올라와야 한다(@concept:pending-diff).
  const html = readFileSync(viewer('index.html'), 'utf8');
  expect(html).toContain('assets/conceptDiff.js');
  expect(html.indexOf('assets/conceptDiff.js')).toBeLessThan(html.indexOf('assets/viewer.js'));
});

it('렌더링된 CSS에 badge--pending 규칙이 포함된다', async () => {
  await renderViewerToDisk(root);
  const css = readFileSync(
    join(root, 'docs/conceptpowers/concepts/viewer/assets/concept.css'),
    'utf8'
  );
  expect(css).toContain('badge--pending');
});
