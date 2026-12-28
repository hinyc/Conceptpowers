// @concept:viewer-readability @concept:feature-spec-bridge @concept:settled-status @concept:concept-inline-edit @concept:output-locale
// tests/viewer/conceptDetail.test.ts
// 개념 상세 화면의 곁 목록 범례·관련 기능 줄·상태 전이 단추(assets/viewer.js, assets/sidebar.js)를
// node:vm + 최소 DOM 스텁으로 검증한다.
// 검증 대상 규칙 ↔ 시나리오:
//  - viewer-readability 불변[1] "상태를 색으로 알리면 그 색이 무슨 뜻인지 다른 곳을 찾아가지 않고 알 수 있다"
//    + 상위 기준 문서(훑는 자리) "상태 색의 뜻을 알리는 범례는 같은 화면 안에 둔다 — 목록 화면 머리, 곁 목록, 펼침 목록
//    안에 각각 세 상태의 색과 뜻을 함께 적는다" → 상세 화면 곁 목록(상태 동그라미가 있는 자리) 안에 색 범례를 둔다
//  - feature-spec-bridge 불변[3] "기능을 보여주는 자리에는 그 기능이 따르는 개념이 하나도 빠짐없이 함께 드러나고 그
//    개념으로 바로 건너갈 수 있다" → 개념 상세의 "관련 기능" 줄마다 그 기능의 개념 딱지가 전부 붙는다
//    (딱지를 어느 자리에 붙이는지는 상위 기준 문서(기능이 나타나는 자리) "같은 딱지를 쓰는 자리: 검색 결과의 기능 표,
//    개념 화면의 '관련 기능' 목록도 색인 줄과 같은 개념 딱지를 붙인다"가 정한다)
//  - settled-status 불변[2] "상태만 바꿀 때 초록은 내릴 수 없고 빨강은 승인으로만 초록이 된다"
//    → 상태 단추는 서버가 보낸 전이표(state.transitions)로만 켜고 끈다 — 뷰어에 손 복사한 표가 없다
//  - settled-status 정의 "확정을 막는 이유를 알리고, 충돌로 미룬 경우에는 그 사유를 기록한다"
//    → 확정이 막히면 이유가 화면에 남는다(미리 확인·충돌 사유·비교 범위·저장 거절)
// ※ 테스트 이름의 [기준 문서: …] 표시는 개념이 말하지 않고 상위 기준 문서가 정한 세부를 지키는 회귀 검사라는
//   뜻이다 — 개념의 규칙으로 못박은 것이 아니다.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const here = dirname(fileURLToPath(import.meta.url));
const viewerSrc = readFileSync(join(here, '../../assets/viewer.js'), 'utf8').replace(
  /\nboot\(\);?\s*$/,
  '\n'
);
const topnavSrc = readFileSync(join(here, '../../assets/topnav.js'), 'utf8');
const sidebarSrc = readFileSync(join(here, '../../assets/sidebar.js'), 'utf8');

interface StubNode {
  value: string;
  tagName: string;
  attrs: Record<string, string>;
  children: StubNode[];
  textContent: string;
  setAttribute(k: string, v: string): void;
  getAttribute(k: string): string | null;
  appendChild(c: StubNode): StubNode;
  addEventListener(ev: string, fn: () => void): void;
  handlers?: Record<string, () => void>;
}

function makeDocument() {
  const element = (tag: string): StubNode => ({
    value: '',
    tagName: tag,
    attrs: {},
    children: [],
    get textContent(): string {
      return this.children.map((c) => c.textContent).join('');
    },
    // 실제 DOM처럼 비어 있는 문자열을 넣으면 자식을 모두 비운다.
    set textContent(value: string) {
      this.children = value ? [text(value)] : [];
    },
    setAttribute(k, v) {
      this.attrs[k] = String(v);
    },
    getAttribute(k) {
      return Object.prototype.hasOwnProperty.call(this.attrs, k) ? this.attrs[k] : null;
    },
    appendChild(c) {
      this.children.push(c);
      return c;
    },
    addEventListener(ev, fn) {
      this.handlers = { ...(this.handlers ?? {}), [ev]: fn };
    },
  });
  const text = (s: string): StubNode =>
    ({ tagName: '#text', attrs: {}, children: [], textContent: s }) as unknown as StubNode;
  return {
    createElementNS: (_ns: string, tag: string) => element(tag),
    createTextNode: (s: string) => text(s),
    getElementById: () => null,
    body: element('body'),
    addEventListener: () => {},
  };
}

function everyNode(node: StubNode): StubNode[] {
  const out: StubNode[] = [];
  const walk = (n: StubNode) => {
    out.push(n);
    (n.children || []).forEach(walk);
  };
  walk(node);
  return out;
}

function byClass(node: StubNode, cls: string): StubNode[] {
  return everyNode(node).filter(
    (n) => n.getAttribute && (n.getAttribute('class') || '').split(/\s+/).indexOf(cls) !== -1
  );
}

const MANIFEST = {
  concepts: [
    { slug: 'a-one', title: '첫째', group: 'alpha', category: [], status: 'green' },
    { slug: 'a-two', title: '둘째', group: 'alpha', category: [], status: 'pending' },
    { slug: 'loose', title: '묶음 없음', group: '', category: [], status: 'red' },
  ],
  features: [{ slug: 'feat-x', title: '기능 엑스', description: '', concepts: ['a-one', 'a-two'] }],
  graph: { edges: [] },
};

type Ctx = Record<string, unknown> & {
  state: { manifest: unknown; t: Record<string, string>; transitions: unknown };
  CPSidebar: { shell(slug: string, wrap: StubNode): StubNode };
  relatedFeaturesSection(features: unknown[]): StubNode | null;
  relatedFeatures(slug: string): unknown[];
  statusControl(slug: string, c: { status: string }): StubNode;
  statusLabel(status: string): string;
  h(tag: string, attrs: unknown, children?: unknown): StubNode;
};

function load(extra: Record<string, unknown> = {}): Ctx {
  const ctx: Record<string, unknown> = {
    ...extra,
    window: { localStorage: { getItem: () => null, setItem: () => {} } },
    document: makeDocument(),
  };
  vm.createContext(ctx);
  vm.runInContext(viewerSrc, ctx);
  vm.runInContext(topnavSrc, ctx);
  vm.runInContext(sidebarSrc, ctx);
  const c = ctx as Ctx;
  c.state.manifest = MANIFEST;
  c.state.t = (ctx.I18N as Record<string, Record<string, string>>).ko;
  return c;
}

describe('개념 문서 판별 읽기·편집 (concept-inline-edit, output-locale)', () => {
  function screen(overrides: Record<string, unknown> = {}, locale = 'ko') {
    const ctx = load() as Ctx & {
      I18N: Record<string, Record<string, string>>;
      renderConceptRead(slug: string): void;
      renderConceptEdit(slug: string): void;
    };
    const concept = {
      title: 'Password',
      status: 'green',
      category: ['behavior'],
      notationVersion: 2,
      notationLanguage: 'en',
      description: { definition: 'Proof' },
      purpose: { reason: 'Verify' },
      typeParameters: ['User', 'Key'],
      state: { managed: ['key: User → Key'] },
      actions: {
        signatures: ['check(User, Key) → ok'],
        allow: ['plain: access: Open'],
        restrict: ['check(u, k) when: key(u) ≠ k → fail'],
        interaction: 'No registration',
      },
      principle: { immutableRules: ['key(u) = k'], operationalPrinciple: ['first', 'second'] },
      ...overrides,
    };
    ctx.state.t = ctx.I18N[locale];
    Object.assign(ctx.state, { current: concept });
    let root: StubNode;
    let patch: unknown;
    const notices: string[] = [];
    ctx.toast = (message: string) => notices.push(message);
    ctx.setApp = (node: StubNode) => (root = node);
    ctx.sendJson = (_method: string, _url: string, data: { patch: unknown }) => {
      patch = data.patch;
      return new Promise(() => {});
    };
    return {
      notices,
      read() {
        ctx.renderConceptRead('loose');
        return root;
      },
      edit() {
        ctx.renderConceptEdit('loose');
        return root;
      },
      field(label: string) {
        return byClass(root, 'fld').find((n) => n.children[0].textContent.startsWith(label))!
          .children[1];
      },
      save() {
        byClass(root, 'edit-btn--save')[0].handlers!.click();
        return patch;
      },
    };
  }

  const oldFields = {
    atomic: true,
    sync: [{ name: 'legacy', when: 'a()', then: ['b()'] }],
  };

  // viewer-readability 내용보존 — 라벨은 원문에 있을 때만 강조하고 글자를 그대로 둔다.
  it.each([
    ['en', '목록을 빨리 찾는다.', ['문제', '위험', '기대 효과']],
    ['ko', 'Find the list quickly.', ['Problem', 'Risk', 'Expected benefit']],
    ['en', 'Only one point.', ['위험']],
    ['ko', 'Separate lines.', ['Problem', 'Expected benefit']],
  ] as const)(
    '표기 언어와 무관하게 목적의 첫 줄과 적어 둔 항목을 구분한다 (%s, %s)',
    (lang, lead, labels) => {
      const points = labels.map((label) => `- ${label} — <img> [원문](url). v1.2. 다음 문장.`);
      const purpose = { reason: [lead, ...points].join('\r\n'), benefits: ['기존 이점'] };
      const root = screen({ notationLanguage: lang, purpose }, lang).read();
      const section = byClass(root, 'purpose')[0];
      expect(section.children[0].textContent).toBe(lang === 'en' ? 'purpose:' : '목적:');
      expect(byClass(section, 'purpose__lead')[0].textContent).toBe(lead);
      const list = byClass(section, 'purpose__points')[0];
      expect(list.tagName).toBe('ul');
      expect(list.children.map((row) => row.tagName)).toEqual(points.map(() => 'li'));
      expect(list.children.map((row) => row.textContent)).toEqual(points);
      expect(
        everyNode(list)
          .filter((n) => n.tagName === 'strong')
          .map((n) => n.textContent)
      ).toEqual(labels);
      expect(everyNode(list).some((n) => ['img', 'a'].includes(n.tagName))).toBe(false);
      expect(section.textContent).toContain('기존 이점');
    }
  );

  it.each([
    '한 줄만 있다.',
    '첫 문장이다. 둘째 문장이다. v1.5.1. 끝.',
    '  첫 줄.\n\n  원문 <b>그대로</b>  \n',
    '첫 줄.\n- Risk — first.\n- 기타 — 라벨이 아닌 글.',
    'First.\n- Risk — ',
    'First.\n- Problem: no dash.',
  ])('형식이 없는 목적은 문장부호나 임의의 줄에서 나누지 않는다 (%s)', (reason) => {
    const root = screen({ notationVersion: undefined, purpose: { reason } }).read();
    const section = byClass(root, 'purpose')[0];
    expect(section.children.map((n) => n.tagName)).toEqual(['h2', 'p']);
    expect(section.children[0].textContent).toBe('목적');
    expect(section.children[1].textContent).toBe(reason);
    expect(everyNode(section).some((n) => n.tagName === 'b')).toBe(false);
  });

  // concept-inline-edit 편집반영·나머지유지·필수값있음, output-locale 프로젝트 언어로 안내.
  it.each([
    ['en', 'ko', '목적:', '- Expected benefit —'],
    ['ko', 'en', 'purpose:', '- 기대 효과 —'],
  ])('목적의 원문과 줄바꿈을 한 칸에 유지하고 %s로 안내한다', (locale, language, label, hint) => {
    const purpose = {
      reason: '기존 내용.\n- 위험 — 이전 값.',
      benefits: ['그대로'],
      painPoints: ['이전 문제'],
      vision: '  이전 비전  ',
    };
    const view = screen({ notationLanguage: language, purpose }, locale);
    const form = view.edit();
    expect(form.textContent).toContain(hint);
    const legacy = byClass(form, 'legacy-purpose')[0];
    expect(legacy.getAttribute('open')).not.toBeNull();
    expect(byClass(legacy, 'fld__ta').map((f) => f.value)).toEqual([
      '그대로',
      '  이전 비전  ',
      '이전 문제',
    ]);
    const field = view.field(label);
    expect(field.tagName).toBe('textarea');
    expect(Number(field.getAttribute('rows'))).toBeGreaterThanOrEqual(4);
    expect(field.value).toBe(purpose.reason);
    field.value = '  고친 내용.\n- Risk — <i>그대로</i>.\n- 기대 효과 — 얻을 것.  \n';
    expect(view.save()).toEqual({ purpose: { ...purpose, reason: field.value } });
  });

  it('비어 있는 기존 목적 칸은 접고, 이유만 고치면 다른 칸을 새로 만들지 않는다', () => {
    const view = screen();
    const legacy = byClass(view.edit(), 'legacy-purpose')[0];
    expect(legacy.tagName).toBe('details');
    expect(legacy.getAttribute('open')).toBeNull();
    expect(legacy.children[0].textContent).toBe('기존 목적 항목');
    view.field('purpose:').value = 'Only one sentence.';
    expect(view.save()).toEqual({ purpose: { reason: 'Only one sentence.' } });
  });

  it('빈 줄과 공백만 적은 목적은 누락된 칸을 알리고 저장하지 않는다', () => {
    const view = screen();
    view.edit();
    view.field('purpose:').value = ' \n  ';
    expect(view.save()).toBeUndefined();
    expect(view.notices).toEqual([expect.stringContaining('이유')]);
  });

  it('2판 예약어는 프로젝트 언어와 독립이며 장면·기준 줄과 형식 줄을 구별한다', () => {
    const root = screen(oldFields).read();
    const code = byClass(root, 'notation-code').map((n) => n.textContent);
    expect(code).toEqual([
      'concept Password [User, Key]',
      'purpose:',
      'state:',
      'key: User → Key',
      'actions:',
      'check(User, Key) → ok',
      'allow:',
      'restrict:',
      'check(u, k) when: key(u) ≠ k → fail',
      'immutable:',
      'key(u) = k',
      'principle:',
      'first',
      'second',
    ]);
    expect(root.textContent).toContain('plain: access: Open');
    expect(byClass(root, 'op-principle').map((n) => n.textContent)).toEqual(['first', 'second']);
    expect(byClass(root, 'badge--atomic')).toHaveLength(0);
    expect(byClass(root, 'sync-section')).toHaveLength(0);
    const ko = screen({ notationLanguage: 'ko' }, 'en').read();
    expect(byClass(ko, 'notation-code').map((n) => n.textContent)).toEqual(
      expect.arrayContaining([
        '개념 Password [User, Key]',
        '목적:',
        '상태:',
        '행동:',
        '허용:',
        '제한:',
        '불변:',
        '작동 원리:',
      ])
    );
  });

  it('2판 편집은 바꾼 언어·타입·행동·장면만 보내고 같은 섹션의 원문을 보존한다', () => {
    const view = screen();
    const form = view.edit();
    expect(form.textContent).not.toMatch(/원자 개념|sync 추가|형식 표기 1판 사용/);
    expect(byClass(form, 'cat-pick').map((n) => n.textContent.trim())).not.toContain('feature');
    expect(view.field('principle:').value).toBe('first\nsecond');
    const language = view.field('표기 언어');
    language.value = 'ko';
    language.handlers!.change();
    view.field('타입 매개변수').value = '사용자\n열쇠';
    view.field('행동:').value = '확인(사용자, 열쇠) → 완료';
    view.field('작동 원리:').value = '장면1\n장면2';
    expect(view.save()).toEqual({
      notationLanguage: 'ko',
      typeParameters: ['사용자', '열쇠'],
      actions: {
        signatures: ['확인(사용자, 열쇠) → 완료'],
        allow: ['plain: access: Open'],
        restrict: ['check(u, k) when: key(u) ≠ k → fail'],
        interaction: 'No registration',
      },
      principle: { immutableRules: ['key(u) = k'], operationalPrinciple: ['장면1', '장면2'] },
    });
  });

  it('문자열로 저장한 작동 원리는 옆 칸을 고쳐도 문자열로 남는다', () => {
    const view = screen({ principle: { operationalPrinciple: 'one' } });
    expect(byClass(view.read(), 'op-principle')).toHaveLength(1);
    view.edit();
    view.field('immutable:').value = 'new';
    expect(view.save()).toEqual({
      principle: { operationalPrinciple: 'one', immutableRules: ['new'] },
    });
  });

  it('지원하지 않는 판은 문제를 알리고 편집을 열지 않는다', () => {
    const view = screen({ notationVersion: 3 });
    const root = view.read();
    expect(root.textContent).toContain('지원되지 않는 형식 표기 버전 (3)');
    expect(byClass(root, 'edit-bar')).toHaveLength(0);
  });

  it('1판의 접두어·원자 딱지·사건 연결과 편집 도구를 유지한다', () => {
    const view = screen({
      ...oldFields,
      notationVersion: 1,
      notationLanguage: undefined,
      principle: { operationalPrinciple: 'formal: example' },
    });
    const root = view.read();
    expect(byClass(root, 'badge--atomic')).toHaveLength(1);
    expect(byClass(root, 'sync-section')[0].textContent).toContain('sync legacy');
    expect(byClass(root, 'op-principle')[0].textContent).toBe('operationalPrinciple: example');
    expect(root.textContent).not.toContain('plain: ');
    const form = view.edit();
    expect(form.textContent).toContain('형식 표기 1판 사용');
    expect(form.textContent).toContain('sync 추가');
  });
});

describe('상세 화면 곁 목록의 상태 색 범례 (viewer-readability)', () => {
  it('상태 동그라미가 있는 곁 목록 안에 색 범례가 함께 있다 [규칙: 상태 색이 무슨 뜻인지 다른 곳을 찾아가지 않고 알 수 있다] [기준 문서: 훑는 자리 — 범례는 같은 화면 안에]', () => {
    const ctx = load();
    const shell = ctx.CPSidebar.shell('a-one', ctx.h('div', null));
    const side = everyNode(shell).find((n) => n.tagName === 'aside') as StubNode;
    expect(byClass(side, 'status-dot').length).toBeGreaterThan(0);
    const legends = byClass(side, 'status-legend');
    expect(legends).toHaveLength(1);
    for (const status of ['green', 'pending', 'red']) {
      expect(legends[0].textContent).toContain(ctx.statusLabel(status));
    }
  });
});

describe('관련 기능 줄의 개념 딱지 (feature-spec-bridge)', () => {
  it('관련 기능 줄마다 그 기능이 따르는 개념 딱지가 빠짐없이 붙는다 [규칙: 기능을 보여주는 자리에는 따르는 개념이 빠짐없이 드러난다] [기준 문서: 기능이 나타나는 자리 — 같은 딱지를 쓰는 자리]', () => {
    const ctx = load();
    const section = ctx.relatedFeaturesSection(ctx.relatedFeatures('a-one')) as StubNode;
    const rows = everyNode(section).filter((n) => n.tagName === 'li');
    expect(rows).toHaveLength(1);
    const chips = byClass(rows[0], 'chip').map((n) => n.getAttribute('href'));
    expect(chips).toEqual(['#/concept/a-one', '#/concept/a-two']);
  });

  it('관련 기능이 없으면 구역을 만들지 않는다 [기준 문서: 기능이 나타나는 자리 — 같은 딱지를 쓰는 자리]', () => {
    expect(load().relatedFeaturesSection([])).toBeNull();
  });
});

describe('상태 단추는 서버가 보낸 전이표를 따른다 (settled-status)', () => {
  const enabled = (ctrl: StubNode) =>
    everyNode(ctrl)
      .filter((n) => n.tagName === 'button' && n.getAttribute('disabled') === null)
      .map((n) => n.textContent);

  it('뷰어에는 손으로 베낀 전이표가 없다', () => {
    expect(viewerSrc).not.toMatch(/ALLOWED_TRANSITIONS\s*=/);
  });

  it('전이표에 있는 상태(자기 자신 제외)만 단추가 켜진다', () => {
    const ctx = load();
    ctx.state.transitions = {
      red: ['red', 'green'],
      pending: ['pending', 'green', 'red'],
      green: ['green'],
    };
    const t = ctx.state.t;
    expect(enabled(ctx.statusControl('x', { status: 'pending' }))).toEqual([
      t.statusGreen,
      t.statusRed,
    ]);
    expect(enabled(ctx.statusControl('x', { status: 'red' }))).toEqual([t.statusGreen]);
    expect(enabled(ctx.statusControl('x', { status: 'green' }))).toEqual([]);
  });

  it('전이표를 받지 못했으면 어떤 단추도 켜지 않는다(안전한 쪽)', () => {
    const ctx = load();
    ctx.state.transitions = null;
    expect(enabled(ctx.statusControl('x', { status: 'pending' }))).toEqual([]);
  });
});

// 확정이 안 될 때는 화면이 이유를 계속 보여 준다 — 잠깐 뜨는 알림(toast)만으로는 놓친다(settled-status).
describe('상태 단추: 확정이 막히면 이유가 화면에 남는다 (settled-status)', () => {
  const TABLE = { red: ['red', 'green'], pending: ['pending', 'green', 'red'], green: ['green'] };
  const flush = () => new Promise((resolve) => setTimeout(resolve, 0));
  const reply = (ok: boolean, status: number, json: unknown) =>
    Promise.resolve({ ok, status, json: () => Promise.resolve(json) });
  const button = (ctrl: StubNode, label: string) =>
    everyNode(ctrl).find((n) => n.tagName === 'button' && n.textContent === label) as StubNode;
  const message = (ctrl: StubNode) => byClass(ctrl, 'st-msg')[0];

  function setup(fetchImpl: (url: string, init?: { method?: string }) => Promise<unknown>) {
    const ctx = load({ fetch: fetchImpl, setTimeout });
    ctx.state.transitions = TABLE;
    return ctx;
  }

  it('미리 확인해 막혀 있으면 green 단추를 끄고 이유를 보여 준다', async () => {
    const ctx = setup((url) =>
      url.endsWith('/settle-check')
        ? reply(true, 200, { canSettle: false, blockers: [{ code: 'no-attest' }] })
        : reply(false, 500, {})
    );
    const ctrl = ctx.statusControl('x', { status: 'pending' });
    await flush();
    const t = ctx.state.t;
    expect(button(ctrl, t.statusGreen).getAttribute('disabled')).not.toBeNull();
    expect(message(ctrl).textContent).toContain(t.blockerNoAttest);
  });

  it('남은 충돌 사유(pending-conflict)로 막히면 그 문구를 보여 준다', async () => {
    const ctx = setup((url) =>
      url.endsWith('/settle-check')
        ? reply(true, 200, {
            canSettle: false,
            blockers: [{ code: 'pending-conflict', message: 'an unresolved conflict' }],
          })
        : reply(false, 500, {})
    );
    const ctrl = ctx.statusControl('x', { status: 'pending' });
    await flush();
    expect(message(ctrl).textContent).toContain(ctx.state.t.blockerPendingConflict);
  });

  it('남은 충돌 사유 문구는 사유를 지우는 명령을 ko·en 모두 알린다', () => {
    const i18n = load().I18N as Record<string, Record<string, string>>;
    expect(i18n.ko.blockerPendingConflict).toContain('resolve-conflict');
    expect(i18n.en.blockerPendingConflict).toContain('resolve-conflict');
  });

  it('비교 범위가 모자라면(attest-scope) 빠진 개념 이름과 함께 알린다', async () => {
    const ctx = setup((url) =>
      url.endsWith('/settle-check')
        ? reply(true, 200, {
            canSettle: false,
            blockers: [{ code: 'attest-scope', message: 'm', missing: ['gamma', 'delta'] }],
          })
        : reply(false, 500, {})
    );
    const ctrl = ctx.statusControl('x', { status: 'pending' });
    await flush();
    expect(message(ctrl).textContent).toContain(ctx.state.t.blockerAttestScope);
    expect(message(ctrl).textContent).toContain('gamma, delta');
  });

  it('확정할 수 있으면 green 단추가 켜져 있고 이유 칸은 비어 있다', async () => {
    const ctx = setup(() => reply(true, 200, { canSettle: true, blockers: [] }));
    const ctrl = ctx.statusControl('x', { status: 'pending' });
    await flush();
    expect(button(ctrl, ctx.state.t.statusGreen).getAttribute('disabled')).toBeNull();
    expect(message(ctrl).textContent).toBe('');
  });

  it('미리 확인이 실패해도 단추는 그대로 켜 둔다(서버가 최종 판정)', async () => {
    const ctx = setup(() => reply(false, 500, {}));
    const ctrl = ctx.statusControl('x', { status: 'pending' });
    await flush();
    expect(button(ctrl, ctx.state.t.statusGreen).getAttribute('disabled')).toBeNull();
  });

  it('저장이 거절되면 이유를 화면에 남기고(알림만 아님) 단추를 다시 쓸 수 있다', async () => {
    const ctx = setup((url, init) =>
      init?.method === 'POST'
        ? reply(false, 400, {
            error: 'Cannot promote to green — no fresh passing consistency attestation',
            blockers: [{ code: 'attest-stale' }],
          })
        : reply(true, 200, { canSettle: true, blockers: [] })
    );
    const ctrl = ctx.statusControl('x', { status: 'pending' });
    await flush();
    button(ctrl, ctx.state.t.statusGreen).handlers?.click();
    await flush();
    const msg = message(ctrl);
    expect(msg.getAttribute('role')).toBe('alert');
    expect(msg.textContent).toContain(ctx.state.t.saveFailed);
    expect(msg.textContent).toContain(ctx.state.t.blockerStaleAttest);
  });

  it('이유 목록이 없는 거절도 서버가 준 메시지를 화면에 남긴다', async () => {
    const ctx = setup((url, init) =>
      init?.method === 'POST'
        ? reply(false, 403, { error: 'forbidden: non-local request' })
        : reply(true, 200, { canSettle: true, blockers: [] })
    );
    const ctrl = ctx.statusControl('x', { status: 'pending' });
    await flush();
    button(ctrl, ctx.state.t.statusGreen).handlers?.click();
    await flush();
    expect(message(ctrl).textContent).toContain('forbidden: non-local request');
  });

  it('서버가 성공이라 했어도 돌려준 상태가 요청과 다르면 반영 안 됨을 알린다', async () => {
    const ctx = setup((url, init) =>
      init?.method === 'POST'
        ? reply(true, 200, { ok: true, concept: { status: 'pending' } })
        : reply(true, 200, { canSettle: true, blockers: [] })
    );
    const ctrl = ctx.statusControl('x', { status: 'pending' });
    await flush();
    button(ctrl, ctx.state.t.statusGreen).handlers?.click();
    await flush();
    expect(message(ctrl).textContent).toContain(ctx.state.t.statusNotApplied);
  });

  it('ko·en 문구표에 같은 이유 문구가 모두 있다', () => {
    const i18n = load().I18N as Record<string, Record<string, string>>;
    for (const key of [
      'blockerNoAttest',
      'blockerStaleAttest',
      'blockerConflict',
      'blockerPendingConflict',
      'blockerAttestScope',
      'blockerQuality',
      'statusNotApplied',
      'settleBlockedTitle',
    ]) {
      expect(i18n.ko[key], key).toBeTruthy();
      expect(i18n.en[key], key).toBeTruthy();
    }
  });
});
