// @concept:concept-shape @concept:concept-scope
// 1판·2판 파서가 함께 쓰는 토큰기·오류·출력 모양. 한 항목의 토큰열 하나를 문법·참조·문자열·지문·내부 표시가 함께 쓴다.
import type { NotationLanguage } from './notationKeywords.js';

export type Grammar =
  | 'managed'
  | 'allow'
  | 'restrict'
  | 'immutableRules'
  | 'operationalPrinciple'
  | 'signatures'
  | 'when'
  | 'where'
  | 'then'
  | 'typeParameters';

export type NotationVersion = 1 | 2;
export type NotationMode = 'concept' | 'feature';

export interface NotationOptions {
  version?: NotationVersion;
  language?: NotationLanguage;
  mode?: NotationMode;
}

export type NotationErrorCode =
  | 'E_TOKEN'
  | 'E_SYNTAX'
  | 'E_NESTING'
  | 'E_EMPTY_REASON'
  | 'E_RESERVED_AS_NAME'
  | 'E_KEYWORD_LANGUAGE'
  | 'E_LEGACY_WORD'
  | 'E_AT_REFERENCE'
  | 'E_LEGACY_PREFIX'
  | 'E_DOTTED_NAME'
  | 'E_SPACE_IN_NAME'
  | 'E_NO_SUCCESS_BRANCH'
  | 'E_DUPLICATE_BRANCH'
  | 'E_PLAIN_NOT_CRITERION';

const LEGACY_CODES: Readonly<Record<string, NotationErrorCode>> = {
  token: 'E_TOKEN',
  nesting: 'E_NESTING',
  reason: 'E_EMPTY_REASON',
};

// expected는 1판 메시지용이다. code·detail은 판과 무관하게 같은 오류 종류와 메시지 낱말을 알린다.
export class NotationError extends Error {
  readonly code: NotationErrorCode;
  readonly detail: readonly string[];
  constructor(
    readonly offset: number,
    readonly expected: string,
    code?: NotationErrorCode,
    detail?: readonly string[]
  ) {
    super(expected);
    this.code = code ?? LEGACY_CODES[expected] ?? 'E_SYNTAX';
    this.detail = detail ?? (this.code === 'E_SYNTAX' ? [expected] : []);
  }
}

/** 식 자리 이름의 쓰임. argument 호출 인자, operand 비교·속함·계산식, predicate 혼자 선 조건, result 결과 값, forall 모든이 묶은 이름 */
export type NameSlot = 'argument' | 'operand' | 'predicate' | 'result' | 'forall';

export interface NotationName {
  name: string;
  offset: number;
  slot: NameSlot;
}

/** action = 사건·허용·제한·그러면의 호출, read = 식·조건 안의 호출 */
export type CallRole = 'action' | 'read';

export interface NotationCall {
  /** 호출 머리 — 점 붙은 호출이면 점 뒤 이름 */
  name: string;
  /** 점 앞 이름 — 기능 모드의 부르는 이름, 1판은 `@이름표` 원문 */
  target?: string;
  arity: number;
  /** 호출 첫 글자 (점 붙은 호출이면 점 앞 이름) */
  offset: number;
  /** 호출 머리 이름의 첫 글자 */
  nameOffset: number;
  role: CallRole;
}

export interface NotationDeclaration {
  name: string;
  kind: 'state' | 'action';
  state?: 'owned' | 'computed' | 'external';
  /** 행동은 매개변수 수, 상태는 타입 맨 바깥 화살표 수 */
  arity: number;
  offset: number;
  /** 선언의 타입에 나온 값 모음 `{…}`의 낱말 */
  constants: string[];
}

export interface ParsedNotation {
  normalized: string;
  references: { slug: string; offset: number }[];
  literals: string[];
  owned: boolean;
  /** 언어와 무관한 내부 표시 */
  ir: string;
  calls: NotationCall[];
  /** 조건 자리에 비교 없이 혼자 선 이름 (names의 predicate 갈래) */
  predicates: NotationName[];
  /** 식 자리의 이름 — 호출 머리·점 앞 이름은 들지 않는다 */
  names: NotationName[];
  declared: NotationDeclaration[];
  /** 기능 모드에서 이 항목이 묶는 이름 (언제: 인자·결과 값, 조건: 인자·비교·모든) */
  bound: string[];
}

export interface Token {
  value: string;
  offset: number;
}

// 1판 항목은 지금 정규식 그대로 나눈다 — 2판 기호 다섯 개(→ ≠ ≤ ≥ ∈)는 2판에서만 받는다.
const PATTERNS: Readonly<Record<NotationVersion, RegExp>> = {
  1: /\s+|"[^"\\\u0000-\u001f]*(?:\\(?:["\\/bfnrt]|u[0-9a-fA-F]{4})[^"\\\u0000-\u001f]*)*"|@[a-z0-9]+(?:-[a-z0-9]+)*|[\p{L}_][\p{L}\p{M}\p{N}_]*|-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[Ee][+-]?\d+)?|->|!=|<=|>=|[.:(),=<>?{}[\]|]/uy,
  2: /\s+|"[^"\\\u0000-\u001f]*(?:\\(?:["\\/bfnrt]|u[0-9a-fA-F]{4})[^"\\\u0000-\u001f]*)*"|@[a-z0-9]+(?:-[a-z0-9]+)*|[\p{L}_][\p{L}\p{M}\p{N}_]*|-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[Ee][+-]?\d+)?|->|!=|<=|>=|[.:(),=<>?{}[\]|→≠≤≥∈]/uy,
};

export const NAME = /^[\p{L}_][\p{L}\p{M}\p{N}_]*$/u;
export const MAX_DEPTH = 128;

export function tokenize(text: string, version: NotationVersion): Token[] {
  // 호출마다 새 정규식 — sticky 위치를 호출 사이에 나누지 않는다.
  const pattern = new RegExp(PATTERNS[version]);
  const tokens: Token[] = [];
  while (pattern.lastIndex < text.length) {
    const offset = pattern.lastIndex;
    const match = pattern.exec(text);
    if (!match) throw new NotationError(offset, 'token');
    const value = match[0];
    if (value.trim())
      tokens.push({ value: value.startsWith('"') ? value : value.normalize('NFC'), offset });
  }
  return tokens;
}

/** 문자열 토큰의 내부 표시 — NFC 값을 JSON 문자열로 다시 적는다. */
export const stringIr = (raw: string): string => JSON.stringify(JSON.parse(raw).normalize('NFC'));

/** 빈 조각을 빼고 공백 한 칸으로 잇는다. */
export const joinIr = (...parts: string[]): string => parts.filter((p) => p !== '').join(' ');

export const callIr = (head: string, args: readonly string[]): string =>
  joinIr(head, '(', args.join(' , '), ')');

const COMPARISON_IR: Readonly<Record<string, string>> = {
  '=': '=',
  '<': '<',
  '>': '>',
  '!=': '≠',
  '≠': '≠',
  '<=': '≤',
  '≤': '≤',
  '>=': '≥',
  '≥': '≥',
  '∈': '#KW_IN',
};

export const comparisonIr = (op: string): string | undefined =>
  Object.prototype.hasOwnProperty.call(COMPARISON_IR, op) ? COMPARISON_IR[op] : undefined;

export function uniqueNames(names: readonly NotationName[], slots: readonly NameSlot[]): string[] {
  return [...new Set(names.filter((n) => slots.includes(n.slot)).map((n) => n.name))];
}

/** 파서가 모으는 출력. 각 파서는 자기 토큰열을 읽으며 여기에 더하고, 끝에 한 번 출력으로 묶는다. */
export class NotationCollector {
  readonly calls: NotationCall[] = [];
  readonly names: NotationName[] = [];
  readonly declared: NotationDeclaration[] = [];
  readonly constants: string[] = [];
  owned = false;

  name(name: string | undefined, offset: number, slot: NameSlot): void {
    if (name !== undefined) this.names.push({ name, offset, slot });
  }

  result(tokens: readonly Token[], ir: string, bound: string[]): ParsedNotation {
    const names = [...this.names].sort((a, b) => a.offset - b.offset);
    return {
      owned: this.owned,
      normalized: tokens.map((t) => t.value).join(' '),
      references: tokens
        .filter((t) => t.value.startsWith('@'))
        .map((t) => ({ slug: t.value.slice(1), offset: t.offset })),
      literals: tokens.filter((t) => t.value.startsWith('"')).map((t) => JSON.parse(t.value)),
      ir,
      calls: [...this.calls].sort((a, b) => a.offset - b.offset),
      predicates: names.filter((n) => n.slot === 'predicate'),
      names,
      declared: [...this.declared],
      bound,
    };
  }
}

/** 토큰열을 왼쪽부터 읽는 공용 커서. 판마다 문법과 오류 내는 법만 다르다. */
export abstract class TokenParser {
  protected index = 0;
  private depth = 0;
  readonly out = new NotationCollector();

  constructor(
    protected readonly tokens: readonly Token[],
    protected readonly text: string
  ) {}

  protected abstract fail(expected: string): never;

  protected peek(ahead = 0): string {
    return this.tokens[this.index + ahead]?.value ?? '';
  }

  protected token(): Token | undefined {
    return this.tokens[this.index];
  }

  protected offset(): number {
    return this.tokens[this.index]?.offset ?? this.text.length;
  }

  protected next(): Token {
    return this.tokens[this.index++];
  }

  protected accept(value: string): boolean {
    if (this.peek() !== value) return false;
    this.index++;
    return true;
  }

  protected expect(value: string): void {
    if (!this.accept(value)) this.fail(value);
  }

  // 입력의 중첩으로 호출 스택이 소진되기 전에 다른 문법 오류와 같은 방식으로 위치를 돌려준다.
  protected nested<T>(parse: () => T): T {
    if (++this.depth > MAX_DEPTH) throw new NotationError(this.offset(), 'nesting');
    const result = parse();
    this.depth--;
    return result;
  }

  protected list<T>(end: string, item: () => T): T[] {
    if (this.accept(end)) return [];
    const items = [item()];
    while (this.accept(',')) items.push(item());
    this.expect(end);
    return items;
  }

  protected finish(): void {
    if (this.index < this.tokens.length) this.fail('end');
  }
}
