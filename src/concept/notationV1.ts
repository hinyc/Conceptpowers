// @concept:concept-shape @concept:concept-scope
// 형식 표기 1판 문법. 토큰·오류 위치·정규화는 그대로 두고(4판 지문이 쓴다) 언어 무관 내부 표시만 더한다.
// 식이나 sync를 실행하지 않는다.
import {
  callIr,
  comparisonIr,
  joinIr,
  NAME,
  NotationError,
  stringIr,
  tokenize,
  TokenParser,
  type CallRole,
  type Grammar,
  type ParsedNotation,
} from './notationCore.js';

const KEYWORDS = new Set(
  'concept atomic state actions purpose boundary allow restrict immutable operationalPrinciple sync when where then computed external if forbid always after success failure not and or in forall true false null'.split(
    ' '
  )
);
const COMPARISONS = new Set(['=', '!=', '<', '<=', '>', '>=', 'in']);
const VALUES = new Map([
  ['true', '#KW_TRUE'],
  ['false', '#KW_FALSE'],
  ['null', '#KW_NONE'],
]);

interface Qualified {
  ir: string;
  /** `@이름표`만 쓴 자리에는 이름이 없다 */
  name?: string;
  target?: string;
  offset: number;
  nameOffset: number;
}

interface Expr {
  ir: string;
  /** 점·@ 없이 혼자 쓴 이름일 때만 */
  name?: string;
  offset: number;
}

type StateKind = 'owned' | 'computed' | 'external';

class V1Parser extends TokenParser {
  parse(kind: Grammar): string {
    const ir = this.field(kind);
    this.finish();
    return ir;
  }

  protected fail(expected: string): never {
    throw new NotationError(this.offset(), expected);
  }

  private field(kind: Grammar): string {
    switch (kind) {
      case 'managed':
        return this.managed();
      case 'typeParameters':
        return this.identifier();
      case 'signatures':
        return this.signature();
      case 'allow':
        return this.allow();
      case 'restrict':
        return this.restrict();
      case 'immutableRules':
        return this.immutable();
      case 'operationalPrinciple':
        return this.principle();
      case 'when':
        return this.event();
      case 'where':
        return this.condition();
      case 'then':
        return this.call('action');
    }
  }

  private identifier(): string {
    const value = this.peek();
    if (!NAME.test(value) || KEYWORDS.has(value)) this.fail('identifier');
    return this.next().value;
  }

  private qualified(call = false): Qualified {
    const offset = this.offset();
    if (this.peek().startsWith('@')) {
      const at = this.next().value;
      if (!call && this.peek() !== '.') return { ir: at, offset, nameOffset: offset };
      this.expect('.');
      const nameOffset = this.offset();
      const name = this.identifier();
      return { ir: joinIr(at, '.', name), name, target: at, offset, nameOffset };
    }
    const name = this.identifier();
    return { ir: name, name, offset, nameOffset: offset };
  }

  private type(): { ir: string; arrows: number } {
    const parts: string[] = [];
    do {
      parts.push(this.typeAtom());
    } while (this.accept('->'));
    return { ir: parts.join(' → '), arrows: parts.length - 1 };
  }

  private typeAtom(): string {
    let atom: string;
    if (this.accept('(')) {
      const inner = this.nested(() => this.type().ir);
      this.expect(')');
      atom = `( ${inner} )`;
    } else if (this.accept('{')) {
      const names = [this.identifier()];
      while (this.accept(',')) names.push(this.identifier());
      this.expect('}');
      this.out.constants.push(...names);
      atom = `{ ${names.join(' , ')} }`;
    } else atom = this.qualified().ir;
    while (this.peek() === '[' || this.peek() === '?') {
      if (this.accept('[')) {
        this.expect(']');
        atom += ' [ ]';
      } else {
        this.expect('?');
        atom += ' ?';
      }
    }
    return atom;
  }

  private declaration(): { name: string; offset: number; ir: string; arrows: number } {
    const offset = this.offset();
    const name = this.identifier();
    this.expect(':');
    const type = this.type();
    return { name, offset, ir: `${name} : ${type.ir}`, arrows: type.arrows };
  }

  private call(role: CallRole): string {
    const head = this.qualified(true);
    this.expect('(');
    const args = this.nested(() => this.list(')', () => this.argument()));
    this.out.calls.push({
      name: head.name ?? '',
      target: head.target,
      arity: args.length,
      offset: head.offset,
      nameOffset: head.nameOffset,
      role,
    });
    return callIr(head.ir, args);
  }

  private argument(): string {
    const value = this.expression();
    this.out.name(value.name, value.offset, 'argument');
    return value.ir;
  }

  private operand(): string {
    const value = this.expression();
    this.out.name(value.name, value.offset, 'operand');
    return value.ir;
  }

  private expression(): Expr {
    const value = this.peek();
    const offset = this.offset();
    if (/^(?:"|-?\d)/.test(value) || VALUES.has(value)) {
      this.index++;
      return { ir: value.startsWith('"') ? stringIr(value) : (VALUES.get(value) ?? value), offset };
    }
    const start = this.index;
    const head = this.qualified();
    if (this.peek() === '(') {
      this.index = start;
      return { ir: this.call('read'), offset };
    }
    return { ir: head.ir, name: head.target ? undefined : head.name, offset };
  }

  private failure(): string {
    this.expect('failure');
    const reason = this.peek();
    if (!reason.startsWith('"') || !JSON.parse(reason).trim()) this.fail('reason');
    this.index++;
    return `#KW_FAILURE ${stringIr(reason)}`;
  }

  // 1판 `-> success`와 결과 없음은 2판의 결과 생략과 같은 내부 표시다.
  private event(): string {
    const head = this.call('action');
    if (!this.accept('->')) return head;
    if (!this.accept('success')) return `${head} → ${this.failure()}`;
    if (!this.accept('(')) return head;
    const value = this.expression();
    this.out.name(value.name, value.offset, 'result');
    this.expect(')');
    return `${head} → #KW_SUCCESS ( ${value.ir} )`;
  }

  private predicate(): string {
    let not = '';
    while (this.accept('not')) not += '#KW_NOT ';
    return not + this.predicateBody();
  }

  private predicateBody(): string {
    if (this.accept('forall')) {
      const offset = this.offset();
      const name = this.identifier();
      this.out.name(name, offset, 'forall');
      this.expect('in');
      const domain = this.operand();
      this.expect(':');
      return `#KW_FORALL ${name} #KW_IN ${domain} : ${this.nested(() => this.condition())}`;
    }
    if (this.accept('(')) {
      const inner = this.nested(() => this.condition());
      this.expect(')');
      return `( ${inner} )`;
    }
    const first = this.peek();
    const left = this.expression();
    if (COMPARISONS.has(this.peek())) {
      const op = this.next().value;
      const right = this.expression();
      this.out.name(left.name, left.offset, 'operand');
      this.out.name(right.name, right.offset, 'operand');
      return `${left.ir} ${op === 'in' ? '#KW_IN' : comparisonIr(op)} ${right.ir}`;
    }
    if (/^["0-9-]/.test(first) || first === 'null') this.fail('comparison');
    this.out.name(left.name, left.offset, 'predicate');
    return left.ir;
  }

  private conjunction(): string {
    const parts = [this.predicate()];
    while (this.accept('and')) parts.push(this.predicate());
    return parts.join(' #KW_AND ');
  }

  private condition(): string {
    const parts = [this.conjunction()];
    while (this.accept('or')) parts.push(this.conjunction());
    return parts.join(' #KW_OR ');
  }

  private stateKind(): StateKind {
    if (this.accept('computed')) return 'computed';
    return this.accept('external') ? 'external' : 'owned';
  }

  private managed(): string {
    const state = this.stateKind();
    this.out.owned = state === 'owned';
    const declaration = this.declaration();
    let ir = declaration.ir;
    if (state === 'computed') {
      this.expect('=');
      ir = `#KW_COMPUTED ${declaration.ir} = ${this.operand()}`;
    } else if (state === 'external') ir = `#KW_EXTERNAL ${declaration.ir}`;
    this.out.declared.push({
      name: declaration.name,
      kind: 'state',
      state,
      arity: declaration.arrows,
      offset: declaration.offset,
      constants: [...this.out.constants],
    });
    return ir;
  }

  private signature(): string {
    const offset = this.offset();
    const name = this.identifier();
    this.expect('(');
    const params = this.list(')', () => this.declaration().ir);
    this.expect('->');
    this.expect('success');
    let success = '#KW_SUCCESS';
    if (this.accept('(')) {
      success = `#KW_SUCCESS ( ${this.type().ir} )`;
      this.expect(')');
    }
    const branches = [success];
    while (this.accept('|')) branches.push(this.failure());
    this.out.declared.push({
      name,
      kind: 'action',
      arity: params.length,
      offset,
      constants: [...this.out.constants],
    });
    return `${callIr(name, params)} → ${branches.join(' | ')}`;
  }

  private allow(): string {
    const head = this.call('action');
    return this.accept('if') ? `${head} #KW_WHERE : ${this.condition()}` : head;
  }

  private restrict(): string {
    if (this.accept('forbid')) {
      const head = this.call('action');
      return this.accept('if')
        ? `#KW_FORBID ${head} #KW_WHERE : ${this.condition()}`
        : `#KW_FORBID ${head}`;
    }
    const head = this.call('action');
    this.expect('if');
    const condition = this.condition();
    this.expect('->');
    return `${head} #KW_WHERE : ${condition} → ${this.failure()}`;
  }

  private immutable(): string {
    let head = '#KW_ALWAYS';
    if (!this.accept('always')) {
      this.expect('after');
      head = `#KW_AFTER ${this.event()}`;
    }
    this.expect(':');
    return `${head} : ${this.condition()}`;
  }

  // 1판 `after E1: E2`는 2판 장면 `E1 뒤 E2`와 같은 꼴의 내부 표시다.
  private principle(): string {
    this.expect('after');
    const first = this.event();
    this.expect(':');
    return `#KW_AFTER ${first} , ${this.event()}`;
  }
}

export function parseNotationV1(kind: Grammar, text: string): ParsedNotation {
  const tokens = tokenize(text, 1);
  const parser = new V1Parser(tokens, text);
  const ir = parser.parse(kind);
  return parser.out.result(tokens, ir, []);
}
