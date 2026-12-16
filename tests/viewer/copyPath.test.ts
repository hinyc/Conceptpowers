// @concept:knowledge-graph-view
// tests/viewer/copyPath.test.ts
// 그래프 말풍선의 경로 복사 버튼(assets/viewer.js buildFileTip)을 node:vm + 최소 DOM 스텁으로 검증한다.
// 검증 대상 규칙 ↔ 시나리오 (개념 문장):
//  - knowledge-graph-view 허용 "파일 점에서 그 파일의 경로를 한 번에 복사하는 것"
//    → 클립보드에 담기는 값은 말풍선에 보이는 그 경로다
//  - knowledge-graph-view 불변 "경로 복사의 성공과 실패를 모두 사용자에게 즉시 보여준다 — 조용히 실패하지 않는다"
//    → 성공하면 버튼 글자로 바로 알린다 / 복사가 안 되면 실패를 알린다
//    → 클립보드 기능이 없는 대체 경로(execCommand)도 브라우저가 복사를 거절하면(false)·도중에 오류가 나면
//      성공으로 꾸미지 않고 실패로 알린다
// 상위 기준 문서 세부 (개념이 말하지 않는 생김새·배치 — 개념의 규칙이 아니라 기준 문서가 정한 방법):
//  - 상위 기준 문서(지식 그래프의 생김새) "경로 복사: 파일 점에 마우스를 올리면 말풍선에 전체 경로가 뜨고, 그
//    말풍선 안 경로 앞에 복사 단추를 둔다. 복사되는 값은 말풍선에 보이는 그 경로다"
//    → 말풍선 안에 복사 버튼과 경로가 함께 들어가고, 버튼이 경로보다 앞에 놓인다
//  - 상위 기준 문서(지식 그래프의 생김새) "복사 결과 알림: 단추 글자를 잠시 "복사됨" / "복사 실패"로 바꿨다가 원래
//    글자로 되돌린다 — 클립보드 기능이 없으면 대체 복사를 쓰고, 브라우저가 그 복사를 거절하거나 도중에 오류가
//    나도 실패로 알린다" → 알린 뒤에는 원래 글자로 돌아와 다음 복사를 받을 수 있다 / 대체 복사 경로
// ※ 테스트 이름의 [기준 문서: …] 표시는 개념이 말하지 않고 상위 기준 문서가 정한 세부를 지키는 회귀 검사라는
//   뜻이다 — 개념의 규칙으로 못박은 것이 아니다.
import { describe, it, expect, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const here = dirname(fileURLToPath(import.meta.url));
const src = readFileSync(join(here, '../../assets/viewer.js'), 'utf8').replace(
  /\nboot\(\);?\s*$/,
  '\n'
);

interface Stub {
  tagName: string;
  className: string;
  type: string;
  textContent: string;
  style: Record<string, string>;
  children: Stub[];
  parentNode: Stub | null;
  listeners: Record<string, Array<() => void>>;
  appendChild(c: Stub): Stub;
  addEventListener(k: string, fn: () => void): void;
  getBoundingClientRect(): { left: number; top: number; width: number; height: number };
}

function el(tag = 'div'): Stub {
  return {
    tagName: tag,
    className: '',
    type: '',
    textContent: '',
    style: {},
    children: [],
    parentNode: null,
    listeners: {},
    appendChild(c) {
      c.parentNode = this;
      this.children.push(c);
      return c;
    },
    addEventListener(k, fn) {
      (this.listeners[k] = this.listeners[k] || []).push(fn);
    },
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 100, height: 100 }),
  };
}

function load(clipboard: { writeText: (s: string) => Promise<void> }) {
  const body = el('body');
  const ctx: Record<string, unknown> = {
    window: {},
    navigator: { clipboard },
    document: {
      createElement: (t: string) => el(t),
      createElementNS: (_ns: string, t: string) => el(t),
      createTextNode: (s: string) => Object.assign(el('#text'), { textContent: s }),
      body,
    },
    setTimeout,
    clearTimeout,
  };
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  const state = ctx.state as { t: unknown };
  state.t = (ctx.I18N as Record<string, unknown>).ko;
  return ctx as unknown as {
    buildFileTip: (
      svg: Stub,
      getView: () => { x: number; y: number; w: number; h: number }
    ) => { show: (d: { title: string; x: number; y: number }) => void };
    I18N: { ko: { copyPath: string; copied: string; copyFailed: string } };
  };
}

function makeTip(clipboard: { writeText: (s: string) => Promise<void> }) {
  const ctx = load(clipboard);
  const svg = el('svg');
  const host = el('div');
  host.appendChild(svg);
  const tip = ctx.buildFileTip(svg, () => ({ x: 0, y: 0, w: 100, h: 100 }));
  // buildFileTip이 svg.parentNode에 붙인 말풍선
  const bubble = host.children[host.children.length - 1];
  const btn = bubble.children.find((c) => c.tagName === 'button') as Stub;
  const path = bubble.children.find((c) => c.className === 'gtip__path') as Stub;
  return { ctx, tip, bubble, btn, path };
}

describe('buildFileTip — 경로 복사 버튼', () => {
  it('말풍선 안에 복사 버튼과 경로를 함께 두고, 버튼이 경로보다 앞에 온다 [기준 문서: 지식 그래프의 생김새 — 경로 복사]', () => {
    const { bubble, btn, path } = makeTip({ writeText: () => Promise.resolve() });
    expect(bubble.className).toBe('gtip');
    expect(btn).toBeDefined();
    expect(path).toBeDefined();
    expect(bubble.children.indexOf(btn)).toBeLessThan(bubble.children.indexOf(path));
  });

  it('말풍선에 보이는 그 경로를 클립보드에 담는다 [규칙: 파일 점에서 그 파일의 경로를 한 번에 복사한다]', async () => {
    const writeText = vi.fn(() => Promise.resolve());
    const { tip, btn } = makeTip({ writeText });
    tip.show({ title: 'src/audit/gaps.ts', x: 10, y: 10 });
    btn.listeners.click[0]();
    await Promise.resolve();
    expect(writeText).toHaveBeenCalledWith('src/audit/gaps.ts');
  });

  it('복사가 되면 버튼 글자로 성공을 바로 알린다 [규칙: 경로 복사의 성공과 실패를 모두 즉시 보여준다] [기준 문서: 지식 그래프의 생김새 — 복사 결과 알림]', async () => {
    const { ctx, tip, btn } = makeTip({ writeText: () => Promise.resolve() });
    tip.show({ title: 'a/b.ts', x: 0, y: 0 });
    expect(btn.textContent).toBe(ctx.I18N.ko.copyPath);
    btn.listeners.click[0]();
    await new Promise((r) => setTimeout(r, 0));
    expect(btn.textContent).toBe(ctx.I18N.ko.copied);
  });

  it('복사가 안 되면 조용히 넘어가지 않고 실패를 알린다 [규칙: 경로 복사의 성공과 실패를 모두 즉시 보여준다 — 조용히 실패하지 않는다] [기준 문서: 지식 그래프의 생김새 — 복사 결과 알림]', async () => {
    const { ctx, tip, btn } = makeTip({ writeText: () => Promise.reject(new Error('denied')) });
    tip.show({ title: 'a/b.ts', x: 0, y: 0 });
    btn.listeners.click[0]();
    await new Promise((r) => setTimeout(r, 0));
    expect(btn.textContent).toBe(ctx.I18N.ko.copyFailed);
  });

  it('알린 뒤에는 원래 글자로 돌아와 다음 복사를 받을 수 있다 [기준 문서: 지식 그래프의 생김새 — 복사 결과 알림]', async () => {
    vi.useFakeTimers();
    try {
      const { ctx, tip, btn } = makeTip({ writeText: () => Promise.resolve() });
      tip.show({ title: 'a/b.ts', x: 0, y: 0 });
      btn.listeners.click[0]();
      await vi.advanceTimersByTimeAsync(0);
      expect(btn.textContent).toBe(ctx.I18N.ko.copied);
      await vi.advanceTimersByTimeAsync(1300);
      expect(btn.textContent).toBe(ctx.I18N.ko.copyPath);
    } finally {
      vi.useRealTimers();
    }
  });
});

// 대체 경로: navigator.clipboard가 없을 때 copyText는 textarea + execCommand('copy')로 복사한다.
function loadFallback(execResult: boolean | (() => boolean)) {
  const body = Object.assign(el('body'), {
    removeChild(c: Stub) {
      c.parentNode = null;
      return c;
    },
  });
  const textarea = () => Object.assign(el('textarea'), { value: '', focus() {}, select() {} });
  const ctx: Record<string, unknown> = {
    window: {},
    navigator: {},
    document: {
      createElement: (t: string) => (t === 'textarea' ? textarea() : el(t)),
      createElementNS: (_ns: string, t: string) => el(t),
      createTextNode: (s: string) => Object.assign(el('#text'), { textContent: s }),
      execCommand: typeof execResult === 'function' ? execResult : () => execResult,
      body,
    },
    setTimeout,
    clearTimeout,
  };
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  return ctx as unknown as { copyText: (s: string) => Promise<void> };
}

describe('copyText — 클립보드 기능이 없을 때의 대체 경로', () => {
  it('브라우저가 복사를 해 주면(true) 성공으로 끝난다 [기준 문서: 지식 그래프의 생김새 — 복사 결과 알림(대체 복사)]', async () => {
    await expect(loadFallback(true).copyText('a/b.ts')).resolves.toBeUndefined();
  });

  it('브라우저가 복사를 거절하면(false) 성공으로 꾸미지 않고 실패로 알린다 [규칙: 조용히 실패하지 않는다] [기준 문서: 지식 그래프의 생김새 — 복사 결과 알림(대체 복사)]', async () => {
    await expect(loadFallback(false).copyText('a/b.ts')).rejects.toThrow();
  });

  it('복사 도중 예외가 나도 실패로 알린다 [규칙: 조용히 실패하지 않는다] [기준 문서: 지식 그래프의 생김새 — 복사 결과 알림(대체 복사)]', async () => {
    const boom = () => {
      throw new Error('unsupported');
    };
    await expect(loadFallback(boom).copyText('a/b.ts')).rejects.toThrow('unsupported');
  });
});
