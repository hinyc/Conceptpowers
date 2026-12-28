// @concept:home-search @concept:viewer-navigation @concept:viewer-readability
// tests/viewer/sidebarSearch.test.ts
// 첫 화면(viewIndex)과 곁 목록(CPSidebar.shell)의 검색을 node:vm + DOM 스텁으로 검증한다.
// 검증 대상 규칙 ↔ 시나리오:
//  - home-search 전체자료표시·별칭일치·전체목록복원 → 개념·기능·파일 경로를 찾고 별칭을 지워 전체 목록으로 돌아간다
//  - home-search 범위독립 → 한쪽 검색어를 입력하거나 지워도 다른 쪽의 검색어와 결과는 바뀌지 않는다
//  - home-search 모든묶음의개념만·부분일치 → 다른 묶음의 개념도 찾고 기능과 파일 경로는 제외한다
//  - home-search 곁목록복원 → 지우기·Esc로 지금 묶음 목록에 복귀하고 다시 찾아도 이전 결과가 남지 않는다
//  - home-search 본문유지 → 곁 목록을 검색하거나 검색어를 지워도 읽던 본문은 그대로다
//  - home-search 다음방문까지검색어저장하기 금지 → 입력한 말을 다음 방문에 남기지 않는다
//  - viewer-navigation 선택복원·viewer-readability 목록보기 → 검색 중 곁 목록을 닫아도 상단 메뉴로 개념에 닿는다
// 상위 기준 문서(architecture.md 「곁 목록 좁히기」)의 회귀 검사:
//  - 글자를 입력할 때만 범위를 넓힌다 / 전부 안 맞는 묶음은 제목도 감춘다 / 다른 항목으로 옮기면 입력을 비운다
//  - 결과 없음 안내와 곁 목록에서 별칭만 일치하는 항목을 제외하는 동작도 화면 회귀 검사로 둔다.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { makeDocument, everyNode, byClass, fire, visible, type StubNode } from './domStub.js';

const here = dirname(fileURLToPath(import.meta.url));
const read = (n: string) => readFileSync(join(here, '../../assets', n), 'utf8');
const viewerSrc = read('viewer.js').replace(/\nboot\(\);?\s*$/, '\n');

const MANIFEST = {
  concepts: [
    { slug: 'a-one', title: '첫째 Alpha', group: 'alpha', category: ['feature'], status: 'green' },
    {
      slug: 'a-two',
      title: '둘째',
      group: 'alpha',
      category: [],
      status: 'pending',
      aliases: ['별명씀'],
    },
    { slug: 'b-one', title: 'Beta Thing', group: 'beta', category: [], status: 'red' },
    { slug: 'c-one', title: '셋째', group: 'gamma', category: [], status: 'green' },
  ],
  features: [
    {
      slug: 'feat-x',
      title: '기능 엑스 Beta',
      description: '',
      concepts: ['a-one'],
      files: ['src/Beta/zzfile.ts'],
    },
  ],
  graph: {
    nodes: [{ id: 'file-1', type: 'file', title: 'src/Beta/zzfile.ts' }],
    edges: [],
  },
};

function typeIn(input: StubNode, value: string) {
  input.value = value;
  fire(input, 'input');
}

function visit(stored: Record<string, string> = {}) {
  const win = {
    innerWidth: 1440,
    localStorage: {
      getItem: (k: string) => stored[k] ?? null,
      setItem: (k: string, v: string) => {
        stored[k] = v;
      },
    },
  };
  const doc = makeDocument();
  const ctx: Record<string, unknown> = { window: win, document: doc };
  vm.createContext(ctx);
  vm.runInContext(viewerSrc, ctx);
  vm.runInContext(read('topnav.js'), ctx);
  vm.runInContext(read('sidebar.js'), ctx);
  const c = ctx as unknown as {
    state: { manifest: unknown; t: unknown };
    CPSidebar: { shell(slug: string, wrap: StubNode): StubNode };
    viewIndex(): void;
    setApp(node: StubNode): void;
    h(tag: string, attrs: unknown, ch?: unknown): StubNode;
  };
  c.state.manifest = MANIFEST;
  c.state.t = (ctx.I18N as Record<string, unknown>).ko;
  function openIndex() {
    c.viewIndex();
    const search = byClass(doc.app, 'search-in')[0];
    const results = byClass(doc.app, 'search-results')[0];
    const list = byClass(doc.app, 'group')[0].parentElement!;
    return { search, results, list, type: (value: string) => typeIn(search, value) };
  }
  function openConcept(slug: string) {
    const shell = c.CPSidebar.shell(slug, c.h('div', { class: 'wrap' }, 'body'));
    c.setApp(shell);
    return shell;
  }
  return { openIndex, openConcept, stored, win };
}

function setup(viewer = visit()) {
  const shell = viewer.openConcept('a-one');
  const wrap = byClass(shell, 'wrap')[0];
  const search = byClass(shell, 'side-search')[0];
  const current = byClass(shell, 'side__current')[0];
  const all = byClass(shell, 'side__all')[0];
  const noResults = byClass(shell, 'side-noresults')[0];
  const shownSlugs = (root: StubNode) =>
    root
      .querySelectorAll('li')
      .filter(visible)
      .map((li) => byClass(li, 'side-item__code')[0].textContent);
  const shownGroups = (root: StubNode) =>
    root
      .querySelectorAll('.group')
      .filter(visible)
      .map((g) => g.querySelectorAll('h2')[0].textContent);
  return {
    reopen: viewer.openConcept,
    stored: viewer.stored,
    shell,
    wrap,
    search,
    current,
    all,
    noResults,
    type: (value: string) => typeIn(search, value),
    shownSlugs,
    shownGroups,
  };
}

const tableCodes = (node: StubNode) =>
  byClass(node, 'ctable__code')
    .filter((cell) => cell.tagName === 'td')
    .map((cell) => cell.textContent)
    .sort();

describe('전체 자료와 곁 목록의 범위별 검색 (home-search)', () => {
  it('전체 자료는 개념·기능·코드 경로를 모두 찾고 별칭을 지우면 전체 목록으로 돌아간다', () => {
    const home = visit().openIndex();
    const original = tableCodes(home.list);
    expect(original).toEqual(['a-one', 'a-two', 'b-one', 'c-one', 'feat-x']);
    home.type('bET');
    expect(visible(home.list)).toBe(false);
    expect(visible(home.results)).toBe(true);
    expect(tableCodes(home.results)).toEqual(['b-one', 'feat-x']);
    expect(home.results.querySelectorAll('code').map((n) => n.textContent)).toEqual([
      'src/Beta/zzfile.ts',
    ]);
    home.type('별명씀');
    expect(tableCodes(home.results)).toEqual(['a-two']);
    expect(home.results.textContent).toContain('둘째');
    home.type('');
    expect(visible(home.results)).toBe(false);
    expect(visible(home.list)).toBe(true);
    expect(tableCodes(home.list)).toEqual(original);
  });

  it('한쪽에 입력하거나 지워도 다른 쪽 검색어와 결과는 그대로다', () => {
    const viewer = visit();
    // 두 화면을 따로 만든 뒤 각 입력기에 이벤트를 보낸다. 화면 이동 때의 검색어 보존은 요구하지 않는다.
    const home = viewer.openIndex();
    const side = setup(viewer);
    home.type('별명씀');
    side.type('bET');
    expect(home.search.value).toBe('별명씀');
    expect(tableCodes(home.results)).toEqual(['a-two']);
    home.type('');
    expect(side.search.value).toBe('bET');
    expect(side.shownSlugs(side.all)).toEqual(['b-one']);
    home.type('zzfile');
    side.type('');
    expect(home.search.value).toBe('zzfile');
    expect(visible(home.results)).toBe(true);
    expect(home.results.textContent).toContain('src/Beta/zzfile.ts');
    expect(visible(side.current)).toBe(true);
    expect(side.shownGroups(side.current)).toEqual(['alpha']);
  });

  it('다시 방문하면 두 검색어 모두 비고 사람이 직접 닫은 선택만 남는다', () => {
    const first = visit();
    first.openIndex().type('별명씀');
    const side = setup(first);
    side.type('Beta');
    fire(byClass(side.shell, 'side-close')[0], 'click');

    const next = visit(first.stored);
    const home = next.openIndex();
    expect(home.search.value).toBe('');
    expect(visible(home.results)).toBe(false);
    expect(visible(home.list)).toBe(true);
    const reopened = setup(next);
    expect(reopened.shell.classList.contains('shell--open')).toBe(false);
    expect(reopened.search.value).toBe('');
    expect(visible(reopened.current)).toBe(true);
    expect(visible(reopened.all)).toBe(false);
  });
});

describe('곁 목록 검색 (home-search)', () => {
  it('입력이 비면 지금 묶음만 보이고 모든 묶음 목록은 가려져 있다', () => {
    const s = setup();
    expect(visible(s.current)).toBe(true);
    expect(visible(s.all)).toBe(false);
    expect(s.shownGroups(s.current)).toEqual(['alpha']);
    expect(s.shownSlugs(s.current)).toEqual(['a-one', 'a-two']);
  });

  it('글자를 넣으면 다른 묶음의 개념도 묶음별로 나온다', () => {
    const s = setup();
    s.type('one');
    expect(visible(s.current)).toBe(false);
    expect(visible(s.all)).toBe(true);
    expect(s.shownGroups(s.all)).toEqual(['alpha', 'beta', 'gamma']);
    expect(s.shownSlugs(s.all)).toEqual(['a-one', 'b-one', 'c-one']);
  });

  it('대소문자를 가리지 않고 일부만 맞아도 남는다', () => {
    const s = setup();
    s.type('BETA');
    expect(s.shownSlugs(s.all)).toEqual(['b-one']);
    s.type('hin');
    expect(s.shownSlugs(s.all)).toEqual(['b-one']);
  });

  it('안 맞는 묶음은 제목까지 숨긴다', () => {
    const s = setup();
    s.type('beta');
    expect(s.shownGroups(s.all)).toEqual(['beta']);
  });

  it('기능 이름·파일 경로·별칭만 맞는 말은 아무것도 나오지 않고 결과 없음 안내가 뜬다', () => {
    const s = setup();
    for (const q of ['기능 엑스', 'zzfile', 'feat-x', '별명씀']) {
      s.type(q);
      expect(s.shownSlugs(s.all)).toEqual([]);
      expect(s.shownGroups(s.all)).toEqual([]);
      expect(visible(s.noResults)).toBe(true);
    }
  });

  it('지우면 지금 묶음 목록으로 돌아오고 결과 없음 안내가 사라진다', () => {
    const s = setup();
    s.type('zzzz');
    s.type('');
    expect(visible(s.current)).toBe(true);
    expect(visible(s.all)).toBe(false);
    expect(visible(s.noResults)).toBe(false);
    expect(s.shownSlugs(s.current)).toEqual(['a-one', 'a-two']);
  });

  it('Esc로 지우면 같은 방식으로 돌아온다', () => {
    const s = setup();
    s.type('beta');
    fire(s.search, 'keydown', { key: 'Escape' });
    expect(s.search.value).toBe('');
    expect(visible(s.current)).toBe(true);
    expect(visible(s.all)).toBe(false);
  });

  it('지운 뒤 다시 넣어도 이전 결과가 남지 않는다', () => {
    const s = setup();
    s.type('beta');
    s.type('');
    s.type('셋째');
    expect(s.shownSlugs(s.all)).toEqual(['c-one']);
  });

  it('다른 개념으로 이동하면(shell 새로 만들기) 입력은 빈 상태다', () => {
    const s = setup();
    s.type('beta');
    const next = s.reopen('b-one');
    const search = byClass(next, 'side-search')[0];
    expect(search.value).toBe('');
    expect(visible(byClass(next, 'side__current')[0])).toBe(true);
    expect(visible(byClass(next, 'side__all')[0])).toBe(false);
  });

  it('현재 개념 강조가 두 목록 모두에 남는다', () => {
    const s = setup();
    const activeIn = (root: StubNode) =>
      root
        .querySelectorAll('li')
        .filter((li) => (li.attrs.class || '').includes('active'))
        .map((li) => byClass(li, 'side-item__code')[0].textContent);
    expect(activeIn(s.current)).toEqual(['a-one']);
    expect(activeIn(s.all)).toEqual(['a-one']);
  });

  it('입력을 저장하지 않고 검색과 지우기 모두 읽던 본문을 유지한다', () => {
    const s = setup();
    s.type('beta');
    expect(Object.keys(s.stored).some((k) => k.includes('search') || k.includes('filter'))).toBe(
      false
    );
    expect(s.wrap.textContent).toBe('body');
    expect(everyNode(s.shell).includes(s.wrap)).toBe(true);
    s.type('');
    expect(s.wrap.textContent).toBe('body');
    expect(everyNode(s.shell).includes(s.wrap)).toBe(true);
  });

  it('검색어가 남은 채 곁 목록을 닫아도 상단 메뉴로 숨겼던 개념을 찾고 곁 목록을 다시 열 수 있다', () => {
    const viewer = visit();
    const s = setup(viewer);
    s.type('beta');
    expect(s.shownSlugs(s.all)).toEqual(['b-one']);
    fire(byClass(s.shell, 'side-close')[0], 'click');
    expect(s.shell.classList.contains('shell--open')).toBe(false);

    viewer.win.innerWidth = 320;
    const button = byClass(s.shell, 'topnav__btn').find((n) => n.textContent === 'alpha')!;
    fire(button, 'click');
    const menu = byClass(s.shell, 'topnav__item--open')[0];
    expect(menu.querySelectorAll('a').map((a) => a.getAttribute('href'))).toContain(
      '#/concept/a-two'
    );
    expect(s.shell.classList.contains('shell--open')).toBe(false);

    viewer.win.innerWidth = 1440;
    fire(byClass(s.shell, 'side-toggle')[0], 'click');
    expect(s.shell.classList.contains('shell--open')).toBe(true);
  });

  it('항목 링크는 기존 이동 방식(해시 링크) 그대로다', () => {
    const s = setup();
    const hrefs = s.all
      .querySelectorAll('a')
      .map((a) => a.getAttribute('href'))
      .sort();
    expect(hrefs).toEqual([
      '#/concept/a-one',
      '#/concept/a-two',
      '#/concept/b-one',
      '#/concept/c-one',
    ]);
  });
});
