// @concept:feature-spec-bridge
// tests/viewer/featureRoute.test.ts
// 기능 상세 진입과 색인 줄 복귀, 사라진 기능의 대체 경로를 검증한다.
import { makeDocument, everyNode, type StubNode } from './domStub.js';
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const here = dirname(fileURLToPath(import.meta.url));
const src = readFileSync(join(here, '../../assets/viewer.js'), 'utf8').replace(
  /\nboot\(\);?\s*$/,
  '\n'
);

interface Ctx {
  route(): void;
  featureRowHref(slug: string): string;
  indexScrollTarget(scrollTo: string | null, focusFeature: string | null): unknown;
  viewIndex(scrollTo?: string, focusFeature?: string): void;
}

// hash만 갈아 끼우는 최소 window 스텁. replace 호출값을 그대로 받아 둔다.
// elements를 주면 document.getElementById가 그 맵에서 찾는다.
function load(hash: string, elements: Record<string, unknown> = {}) {
  const replaced: string[] = [];
  const assigned: string[] = [];
  const ctx: Record<string, unknown> = {
    window: {
      location: {
        hash,
        replace(url: string) {
          replaced.push(url);
        },
        assign(url: string) {
          assigned.push(url);
        },
      },
    },
    document: {
      getElementById(id: string) {
        return Object.prototype.hasOwnProperty.call(elements, id) ? elements[id] : null;
      },
    },
  };
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  return { ctx: ctx as unknown as Ctx, raw: ctx, replaced, assigned };
}

describe('기능 색인 줄 주소', () => {
  it('색인 줄 주소는 기능 묶음 아래 그 이름표를 가리킨다 [기준 문서: 기능이 나타나는 자리 — 줄로 돌아오기]', () => {
    const { ctx } = load('#/');
    expect(ctx.featureRowHref('viewer-search')).toBe('#/group/__features/viewer-search');
  });

  it('이름표를 인코딩해 넣는다 — 라우트가 되읽을 수 있는 형태를 지킨다 [기준 문서: 기능이 나타나는 자리 — 기능 주소]', () => {
    const { ctx } = load('#/');
    expect(ctx.featureRowHref('a b')).toBe('#/group/__features/a%20b');
    expect(ctx.featureRowHref('a#b')).toBe('#/group/__features/a%23b');
  });
});

describe('기능 상세 (#/feature/:slug)', () => {
  function show(
    feature: Record<string, unknown>,
    fetchApproved?: (url: string) => Promise<Response>
  ) {
    const { ctx, raw, replaced } = load('#/feature/a%23b');
    if (fetchApproved) {
      vm.runInContext(readFileSync(join(here, '../../assets/conceptDiff.js'), 'utf8'), raw);
      raw.fetch = fetchApproved;
    }
    const doc = makeDocument();
    raw.document = doc;
    raw.setApp = (node: StubNode) => doc.app.appendChild(node);
    Object.assign(raw.state as object, {
      manifest: {
        features: [
          {
            slug: 'a#b',
            title: '삭제',
            concepts: ['post', 'comment'],
            codePaths: ['src/post.ts'],
            ...feature,
          },
        ],
      },
      editable: true,
    });
    ctx.route();
    expect(replaced).toEqual([]);
    return {
      raw,
      app: doc.app,
      links: everyNode(doc.app)
        .map((n) => n.attrs.href)
        .filter(Boolean),
    };
  }
  it('보류 기능은 기능 승인본과 비교하고 없는 저장 시각은 생략한다', async () => {
    const feature = {
      notationVersion: 2,
      notationLanguage: 'ko',
      status: 'pending',
      purpose: '현재 목적',
    };
    const urls: string[] = [];
    const { app } = show(feature, async (url) => {
      urls.push(url);
      return Response.json({
        approved: { feature: { ...feature, status: 'green', purpose: '이전 목적' } },
      });
    });
    await new Promise((resolve) => setImmediate(resolve));
    expect(urls).toEqual(['/api/feature/a%23b/approved']);
    const diff = everyNode(app).find((n) => n.classList?.contains('diff-box'));
    expect(diff?.textContent).toContain('이전 목적');
    expect(diff?.textContent).toContain('현재 목적');
    expect(diff?.textContent).not.toMatch(/undefined|Invalid Date/);
  });
  it('기존 기능에서 개념·그래프·색인 줄로 이동한다', () => {
    const { app, links } = show({ description: '글 삭제' });
    expect(app.textContent).toContain('글 삭제');
    expect(app.textContent).toContain('src/post.ts');
    expect(links).toEqual(
      expect.arrayContaining([
        '#/group/__features/a%23b',
        '#/graph/a%23b',
        '#/concept/post',
        '#/concept/comment',
      ])
    );
    expect(everyNode(app).some((n) => n.tagName === 'button')).toBe(false);
  });
  it('2판 기능의 예약어는 문서 언어를 따르고 각 결과와 장면을 따로 표시한다', () => {
    const { app } = show({
      notationVersion: 2,
      notationLanguage: 'en',
      purpose: 'Delete replies',
      conceptNames: { Post: 'post', Reply: 'comment' },
      syncs: [
        {
          name: 'cascade',
          when: 'Post.delete(p)',
          where: 'Reply.parent(r) = p',
          then: ['Reply.delete(r)', 'Reply.notify(r)'],
        },
      ],
      operationalPrinciple: ['one', 'two'],
    });
    for (const part of [
      'feature 삭제',
      'purpose:',
      'Delete replies',
      'uses:',
      'Post = post',
      'Reply = comment',
      'sync cascade',
      'when:',
      'where:',
      'then:',
      'principle:',
    ])
      expect(app.textContent).toContain(part);
    expect(
      everyNode(app)
        .filter((n) => n.tagName === 'code')
        .map((n) => n.textContent)
    ).toEqual([
      'Post.delete(p)',
      'Reply.parent(r) = p',
      'Reply.delete(r)',
      'Reply.notify(r)',
      'one',
      'two',
      'src/post.ts',
    ]);
  });
  it('개념에 참여한 맞물림만 표시하고 인용문과 긴 이름은 건너뛴다', () => {
    const { raw } = load('#/');
    raw.document = makeDocument();
    const names = raw.relatedSyncNames as (f: object, slug: string) => StubNode;
    const result = names(
      {
        conceptNames: { 글: 'post' },
        syncs: [
          { name: '삭제', when: '댓글.읽기(x)', then: ['글.삭제(x)'] },
          { name: '다른 작업', when: '댓글.쓰기("글.삭제(x)")', then: ['답글.삭제(x)'] },
        ],
      },
      'post'
    );
    expect(result.textContent).toBe('맞물림 · 삭제');
  });
  it('사라진 기능은 인코딩한 색인 주소로 보낸다', () => {
    const { ctx, raw, replaced } = load('#/feature/a%23b');
    Object.assign(raw.state as object, { manifest: { features: [] } });
    ctx.route();
    expect(replaced).toEqual(['#/group/__features/a%23b']);
    const calls: unknown[] = [];
    raw.viewIndex = (g: unknown, f: unknown) => calls.push([g, f]);
    (raw.window as { location: { hash: string } }).location.hash = replaced[0];
    ctx.route();
    expect(calls).toEqual([['__features', 'a#b']]);
  });
});

describe('묶음 주소 (#/group/:g/:slug)', () => {
  it('초점 조각은 기능 묶음(__features)에서만 존중한다 [기준 문서: 기능이 나타나는 자리 — 초점 조각]', () => {
    const { ctx, raw } = load('#/group/core/viewer-search');
    const calls: Array<[unknown, unknown]> = [];
    raw.viewIndex = (g: unknown, f: unknown) => calls.push([g, f]);
    ctx.route();
    expect(calls).toEqual([['core', null]]);
  });
});

describe('색인 스크롤 대상 (indexScrollTarget)', () => {
  it('초점 줄이 있으면 그 줄로 간다 [기준 문서: 기능이 나타나는 자리 — 줄로 돌아오기]', () => {
    const row = { id: 'row' };
    const { ctx } = load('#/', { 'frow-viewer-search': row, 'g-__features': { id: 'sec' } });
    expect(ctx.indexScrollTarget(null, 'viewer-search')).toBe(row);
  });

  it('기능이 삭제돼 줄이 없으면 기능 구역으로 데려간다 — 꼭대기에 떨구지 않는다 [기준 문서: 기능이 나타나는 자리 — 기능 주소]', () => {
    const section = { id: 'sec' };
    const { ctx } = load('#/', { 'g-__features': section });
    expect(ctx.indexScrollTarget(null, 'gone-feature')).toBe(section);
  });

  it('초점이 없으면 묶음 제목으로 간다 [기준 문서: 기능이 나타나는 자리 — 줄로 돌아오기]', () => {
    const section = { id: 'core' };
    const { ctx } = load('#/', { 'g-core': section });
    expect(ctx.indexScrollTarget('core', null)).toBe(section);
  });
});
