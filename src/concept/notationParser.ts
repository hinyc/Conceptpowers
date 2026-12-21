// @concept:concept-shape @concept:concept-scope
// 형식 표기 1판. 식이나 sync를 실행하지 않는다. 문법·참조·문자열·지문이 같은 토큰 경계를 쓴다.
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

// 입력의 중첩으로 호출 스택이 소진되기 전에 다른 문법 오류와 같은 방식으로 위치를 돌려준다.
const MAX_DEPTH = 128;
const NAME = /^[\p{L}_][\p{L}\p{M}\p{N}_]*$/u;
const KEYWORDS = new Set(
  'concept atomic state actions purpose boundary allow restrict immutable operationalPrinciple sync when where then computed external if forbid always after success failure not and or in forall true false null'.split(
    ' '
  )
);
const COMPARISONS = new Set(['=', '!=', '<', '<=', '>', '>=', 'in']);

export class NotationError extends Error {
  constructor(
    readonly offset: number,
    readonly expected: string
  ) {
    super(expected);
  }
}

interface Token {
  value: string;
  offset: number;
}

function tokenize(text: string): Token[] {
  const pattern =
    /\s+|"[^"\\\u0000-\u001f]*(?:\\(?:["\\/bfnrt]|u[0-9a-fA-F]{4})[^"\\\u0000-\u001f]*)*"|@[a-z0-9]+(?:-[a-z0-9]+)*|[\p{L}_][\p{L}\p{M}\p{N}_]*|-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[Ee][+-]?\d+)?|->|!=|<=|>=|[.:(),=<>?{}[\]|]/uy;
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

export interface ParsedNotation {
  normalized: string;
  references: { slug: string; offset: number }[];
  literals: string[];
  owned: boolean;
}

export function parseNotation(kind: Grammar, text: string): ParsedNotation {
  const tokens = tokenize(text);
  let cursor = 0;
  const peek = () => tokens[cursor]?.value ?? '';
  function fail(expected: string): never {
    throw new NotationError(tokens[cursor]?.offset ?? text.length, expected);
  }
  let depth = 0;
  function nested(parse: () => void): void {
    if (++depth > MAX_DEPTH) fail('nesting');
    parse();
    depth--;
  }
  function accept(value: string): boolean {
    if (peek() !== value) return false;
    cursor++;
    return true;
  }
  function expect(value: string): void {
    if (!accept(value)) fail(value);
  }
  function identifier(): void {
    if (!NAME.test(peek()) || KEYWORDS.has(peek())) fail('identifier');
    cursor++;
  }
  function qualified(call = false): void {
    if (peek().startsWith('@')) {
      cursor++;
      if (!call && peek() !== '.') return;
      expect('.');
    }
    identifier();
  }
  function list(end: string, item: () => void): void {
    if (accept(end)) return;
    item();
    while (accept(',')) item();
    expect(end);
  }
  function type(): void {
    do {
      if (accept('(')) {
        nested(type);
        expect(')');
      } else if (accept('{')) {
        identifier();
        while (accept(',')) identifier();
        expect('}');
      } else qualified();
      while (peek() === '[' || peek() === '?') {
        if (accept('[')) expect(']');
        else expect('?');
      }
    } while (accept('->'));
  }
  function declaration(): void {
    identifier();
    expect(':');
    type();
  }
  function call(): void {
    qualified(true);
    expect('(');
    nested(() => list(')', expression));
  }
  function expression(): void {
    if (/^(?:"|-?\d)/.test(peek()) || ['true', 'false', 'null'].includes(peek())) {
      cursor++;
      return;
    }
    const start = cursor;
    qualified();
    if (peek() === '(') {
      cursor = start;
      call();
    }
  }
  function failure(): void {
    expect('failure');
    if (!peek().startsWith('"') || !JSON.parse(peek()).trim()) fail('reason');
    cursor++;
  }
  function event(): void {
    call();
    if (!accept('->')) return;
    if (!accept('success')) return failure();
    if (accept('(')) {
      expression();
      expect(')');
    }
  }
  function predicate(): void {
    while (accept('not')) {
      /* 비교보다 낮은 우선순위 */
    }
    if (accept('forall')) {
      identifier();
      expect('in');
      expression();
      expect(':');
      nested(condition);
    } else if (accept('(')) {
      nested(condition);
      expect(')');
    } else {
      const first = peek();
      expression();
      if (COMPARISONS.has(peek())) {
        cursor++;
        expression();
      } else if (/^["0-9-]/.test(first) || first === 'null') fail('comparison');
    }
  }
  function conjunction(): void {
    predicate();
    while (accept('and')) predicate();
  }
  function condition(): void {
    conjunction();
    while (accept('or')) conjunction();
  }
  let owned = false;
  switch (kind) {
    case 'managed': {
      const computed = accept('computed');
      owned = !computed && !accept('external');
      declaration();
      if (computed) {
        expect('=');
        expression();
      }
      break;
    }
    case 'typeParameters':
      identifier();
      break;
    case 'signatures':
      identifier();
      expect('(');
      list(')', declaration);
      expect('->');
      expect('success');
      if (accept('(')) {
        type();
        expect(')');
      }
      while (accept('|')) failure();
      break;
    case 'allow':
      call();
      if (accept('if')) condition();
      break;
    case 'restrict':
      if (accept('forbid')) {
        call();
        if (accept('if')) condition();
      } else {
        call();
        expect('if');
        condition();
        expect('->');
        failure();
      }
      break;
    case 'immutableRules':
      if (!accept('always')) {
        expect('after');
        event();
      }
      expect(':');
      condition();
      break;
    case 'operationalPrinciple':
      expect('after');
      event();
      expect(':');
      event();
      break;
    case 'when':
      event();
      break;
    case 'where':
      condition();
      break;
    case 'then':
      call();
      break;
  }
  if (cursor < tokens.length) fail('end');
  return {
    owned,
    normalized: tokens.map((t) => t.value).join(' '),
    references: tokens
      .filter((t) => t.value.startsWith('@'))
      .map((t) => ({ slug: t.value.slice(1), offset: t.offset })),
    literals: tokens.filter((t) => t.value.startsWith('"')).map((t) => JSON.parse(t.value)),
  };
}
