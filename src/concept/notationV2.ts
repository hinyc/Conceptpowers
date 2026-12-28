// @concept:concept-shape @concept:concept-scope
// 형식 표기 2판 문법. ko·en 예약어 표 어느 쪽으로 써도 같은 내부 표시가 나온다.
// 개념 모드는 자기 상태·행동만 말하고(점 붙은 이름 결격), 기능 모드는 쓰는 개념을 `이름.행동(…)`으로 부른다.
import {
  callIr,
  comparisonIr,
  NAME,
  NotationError,
  stringIr,
  tokenize,
  TokenParser,
  uniqueNames,
  type CallRole,
  type Grammar,
  type NotationMode,
  type NotationName,
  type ParsedNotation,
  type Token,
} from './notationCore.js';
import {
  keywordName,
  keywordSpelling,
  keywordWord,
  legacyReplacement,
  otherLanguage,
  type KeywordName,
  type NotationLanguage,
} from './notationKeywords.js';

interface Target {
  ir: string;
  name: string;
  target?: string;
  offset: number;
  nameOffset: number;
}

interface Expr {
  ir: string;
  /** 점 없이 혼자 쓴 이름일 때만 */
  name?: string;
  offset: number;
  /** 문자열·수·없음 — 비교 없이 혼자 설 수 없다 */
  literal: boolean;
}

interface EventIr {
  ir: string;
  outcome: boolean;
}

interface Branch {
  ir: string;
  failure: boolean;
  key: string;
  offset: number;
}

type StateKind = 'owned' | 'computed' | 'external';
const STATE_HEADS = [
  ['KW_COMPUTED', 'computed'],
  ['KW_EXTERNAL', 'external'],
] as const;
const CONSTANTS = ['KW_TRUE', 'KW_FALSE', 'KW_NONE'] as const;

// 토큰을 나눈 뒤 문법보다 먼저, 판·언어에 맞지 않는 낱말 가운데 가장 앞 자리를 알린다.
function lookahead(tokens: readonly Token[], language: NotationLanguage): void {
  const other = otherLanguage(language);
  for (const { value, offset } of tokens) {
    if (value.startsWith('@')) throw new NotationError(offset, value, 'E_AT_REFERENCE');
    const replacement = legacyReplacement(value, language);
    if (replacement) throw new NotationError(offset, value, 'E_LEGACY_WORD', [value, replacement]);
    const foreign = keywordName(other, value);
    if (foreign)
      throw new NotationError(offset, value, 'E_KEYWORD_LANGUAGE', [
        value,
        keywordSpelling(language, foreign),
        other,
        language,
      ]);
  }
}

class V2Parser extends TokenParser {
  private branches?: Branch[];

  constructor(
    tokens: readonly Token[],
    text: string,
    private readonly language: NotationLanguage,
    private readonly mode: NotationMode
  ) {
    super(tokens, text);
  }

  parse(kind: Grammar): string {
    const ir = this.field(kind);
    this.finish();
    if (this.branches) checkBranches(this.branches);
    return ir;
  }

  // 띄어 쓴 이름은 일반 문법 오류 대신 뒤 이름 자리에 알린다.
  protected fail(expected: string): never {
    const token = this.token();
    const previous = this.tokens[this.index - 1];
    if (token && previous && this.isPlainName(token.value) && this.isPlainName(previous.value))
      throw new NotationError(token.offset, expected, 'E_SPACE_IN_NAME');
    throw new NotationError(this.offset(), expected);
  }

  private field(kind: Grammar): string {
    switch (kind) {
      case 'managed':
        return this.managed();
      case 'typeParameters':
        return this.name().name;
      case 'signatures':
        return this.signature();
      case 'allow':
        return this.where(this.call('action'));
      case 'restrict':
        return this.restrict();
      case 'immutableRules':
        return this.immutable();
      case 'operationalPrinciple':
        return this.scene();
      case 'when':
        return this.event().ir;
      case 'where':
        return this.condition();
      case 'then':
        return this.call('action');
    }
  }

  private isPlainName(value: string): boolean {
    return NAME.test(value) && !keywordName(this.language, value);
  }

  private isKw(name: KeywordName): boolean {
    const word = keywordWord(this.language, name);
    return word !== undefined && this.peek() === word;
  }

  private acceptKw(name: KeywordName): boolean {
    if (!this.isKw(name)) return false;
    this.index++;
    return true;
  }

  private expectKw(name: KeywordName): void {
    if (!this.acceptKw(name)) this.fail(keywordSpelling(this.language, name));
  }

  private acceptArrow(): boolean {
    return this.accept('→') || this.accept('->');
  }

  private name(): { name: string; offset: number } {
    const token = this.token();
    if (!token || !NAME.test(token.value)) this.fail('identifier');
    if (keywordName(this.language, token.value))
      throw new NotationError(token.offset, 'identifier', 'E_RESERVED_AS_NAME', [token.value]);
    this.index++;
    if (this.mode === 'concept' && this.peek() === '.') {
      const member = this.peek(1);
      throw new NotationError(token.offset, 'identifier', 'E_DOTTED_NAME', [
        token.value,
        NAME.test(member) ? member : '',
      ]);
    }
    return { name: token.value, offset: token.offset };
  }

  private target(): Target {
    const first = this.name();
    const plain = { ir: first.name, name: first.name, offset: first.offset };
    if (this.mode !== 'feature' || !this.accept('.')) return { ...plain, nameOffset: first.offset };
    const member = this.name();
    return {
      ir: `${first.name} . ${member.name}`,
      name: member.name,
      target: first.name,
      offset: first.offset,
      nameOffset: member.offset,
    };
  }

  private call(role: CallRole): string {
    return this.callFrom(this.target(), role);
  }

  private callFrom(head: Target, role: CallRole): string {
    this.expect('(');
    const args = this.nested(() => this.list(')', () => this.argument()));
    this.out.calls.push({
      name: head.name,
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
    if (value.startsWith('"') || /^-?\d/.test(value)) {
      this.index++;
      return { ir: value.startsWith('"') ? stringIr(value) : value, offset, literal: true };
    }
    const constant = CONSTANTS.find((name) => this.acceptKw(name));
    if (constant) return { ir: `#${constant}`, offset, literal: constant === 'KW_NONE' };
    const head = this.target();
    if (this.peek() === '(') return { ir: this.callFrom(head, 'read'), offset, literal: false };
    // 기능 모드의 점 붙은 이름은 호출로만 쓴다 — 인자 없는 상태도 `이름.상태()`.
    if (head.target !== undefined) this.fail('(');
    return { ir: head.name, name: head.name, offset, literal: false };
  }

  private condition(): string {
    const parts = [this.conjunction()];
    while (this.acceptKw('KW_OR')) parts.push(this.conjunction());
    return parts.join(' #KW_OR ');
  }

  private conjunction(): string {
    const parts = [this.negation()];
    while (this.acceptKw('KW_AND')) parts.push(this.negation());
    return parts.join(' #KW_AND ');
  }

  private negation(): string {
    let not = '';
    while (this.acceptKw('KW_NOT')) not += '#KW_NOT ';
    return not + this.atomCondition();
  }

  private atomCondition(): string {
    if (this.acceptKw('KW_FORALL')) return this.forall();
    if (this.accept('(')) {
      const inner = this.nested(() => this.condition());
      this.expect(')');
      return `( ${inner} )`;
    }
    const left = this.expression();
    const op = this.comparison();
    if (op) {
      const right = this.expression();
      this.out.name(left.name, left.offset, 'operand');
      this.out.name(right.name, right.offset, 'operand');
      return `${left.ir} ${op} ${right.ir}`;
    }
    if (left.literal) this.fail('comparison');
    this.out.name(left.name, left.offset, 'predicate');
    return left.ir;
  }

  private forall(): string {
    const variable = this.name();
    this.out.name(variable.name, variable.offset, 'forall');
    if (!this.accept('∈') && !this.acceptKw('KW_IN'))
      this.fail(keywordSpelling(this.language, 'KW_IN'));
    const domain = this.operand();
    this.expect(':');
    return `#KW_FORALL ${variable.name} #KW_IN ${domain} : ${this.nested(() => this.condition())}`;
  }

  private comparison(): string | undefined {
    if (this.acceptKw('KW_IN')) return '#KW_IN';
    const op = comparisonIr(this.peek());
    if (op) this.index++;
    return op;
  }

  private type(): { ir: string; arrows: number } {
    const parts = [this.typeAtom()];
    while (this.acceptArrow()) parts.push(this.typeAtom());
    return { ir: parts.join(' → '), arrows: parts.length - 1 };
  }

  private typeAtom(): string {
    let atom: string;
    if (this.accept('(')) {
      const inner = this.nested(() => this.type().ir);
      this.expect(')');
      atom = `( ${inner} )`;
    } else if (this.accept('{')) {
      const names = [this.name().name];
      while (this.accept(',')) names.push(this.name().name);
      this.expect('}');
      this.out.constants.push(...names);
      atom = `{ ${names.join(' , ')} }`;
    } else atom = this.name().name;
    while (this.peek() === '[' || this.peek() === '?') {
      if (this.accept('[')) {
        this.expect(']');
        atom += ' [ ]';
      } else {
        this.index++;
        atom += ' ?';
      }
    }
    return atom;
  }

  private failure(): string {
    this.expectKw('KW_FAILURE');
    const reason = this.peek();
    if (!reason.startsWith('"') || !JSON.parse(reason).trim()) this.fail('reason');
    this.index++;
    return `#KW_FAILURE ${stringIr(reason)}`;
  }

  // 결과를 적지 않은 사건은 실패가 아닌 결과 아무것이나다.
  private event(): EventIr {
    const head = this.call('action');
    if (!this.acceptArrow()) return { ir: head, outcome: false };
    return { ir: `${head} → ${this.outcome()}`, outcome: true };
  }

  private outcome(): string {
    if (this.isKw('KW_FAILURE')) return this.failure();
    const result = this.name();
    if (!this.accept('(')) return result.name;
    const value = this.expression();
    this.out.name(value.name, value.offset, 'result');
    this.expect(')');
    return `${result.name} ( ${value.ir} )`;
  }

  private stateKind(): StateKind {
    for (const [keyword, state] of STATE_HEADS) {
      if (!this.isKw(keyword)) continue;
      // `계산: 수`처럼 머리 예약어를 상태 이름으로 쓴 자리
      if (this.peek(1) === ':')
        throw new NotationError(this.offset(), 'identifier', 'E_RESERVED_AS_NAME', [this.peek()]);
      this.index++;
      return state;
    }
    return 'owned';
  }

  private managed(): string {
    const state = this.stateKind();
    this.out.owned = state === 'owned';
    const name = this.name();
    this.expect(':');
    const type = this.type();
    let ir = `${name.name} : ${type.ir}`;
    if (state === 'computed') {
      this.expect('=');
      ir = `#KW_COMPUTED ${ir} = ${this.operand()}`;
    } else if (state === 'external') ir = `#KW_EXTERNAL ${ir}`;
    this.out.declared.push({
      name: name.name,
      kind: 'state',
      state,
      arity: type.arrows,
      offset: name.offset,
      constants: [...this.out.constants],
    });
    return ir;
  }

  private signature(): string {
    const name = this.name();
    this.expect('(');
    const params = this.list(')', () => this.parameter());
    if (!this.acceptArrow()) this.fail('→');
    const branches = [this.branch()];
    while (this.accept('|')) branches.push(this.branch());
    this.branches = branches;
    this.out.declared.push({
      name: name.name,
      kind: 'action',
      arity: params.length,
      offset: name.offset,
      constants: [...this.out.constants],
    });
    return `${callIr(name.name, params)} → ${branches.map((b) => b.ir).join(' | ')}`;
  }

  // 이름 다음이 `:`이면 `이름: 타입`, 아니면 타입만 쓴 매개변수다.
  private parameter(): string {
    if (!NAME.test(this.peek()) || this.peek(1) !== ':') return this.type().ir;
    const name = this.name();
    this.expect(':');
    return `${name.name} : ${this.type().ir}`;
  }

  private branch(): Branch {
    const offset = this.offset();
    if (this.isKw('KW_FAILURE')) {
      const ir = this.failure();
      const reason = JSON.parse(this.tokens[this.index - 1].value) as string;
      return { ir, failure: true, key: `failure:${reason.normalize('NFC')}`, offset };
    }
    const result = this.name();
    let ir = result.name;
    if (this.accept('(')) {
      ir = `${result.name} ( ${this.type().ir} )`;
      this.expect(')');
    }
    return { ir, failure: false, key: `result:${result.name}`, offset };
  }

  private where(head: string): string {
    if (!this.acceptKw('KW_WHERE')) return head;
    this.expect(':');
    return `${head} #KW_WHERE : ${this.condition()}`;
  }

  private restrict(): string {
    if (this.acceptKw('KW_FORBID')) return this.where(`#KW_FORBID ${this.call('action')}`);
    const head = this.call('action');
    this.expectKw('KW_WHERE');
    this.expect(':');
    const condition = this.condition();
    if (!this.acceptArrow()) this.fail('→');
    return `${head} #KW_WHERE : ${condition} → ${this.failure()}`;
  }

  // ko는 사건 뒤에 `뒤`, en은 사건 앞에 `after`를 둔다. 내부 표시는 같다.
  private immutable(): string {
    if (this.acceptKw('KW_ALWAYS')) {
      this.expect(':');
      return `#KW_ALWAYS : ${this.condition()}`;
    }
    const event = this.afterEvent();
    this.expect(':');
    return `#KW_AFTER ${event} : ${this.condition()}`;
  }

  private afterEvent(): string {
    if (this.language === 'en') {
      this.expectKw('KW_AFTER');
      return this.event().ir;
    }
    const event = this.event().ir;
    this.expectKw('KW_AFTER');
    return event;
  }

  // 앞 사건들이 적힌 순서대로 먼저 일어나고 마지막 사건이 지켜보는 장면이다 — 마지막 사건은 결과를 꼭 적는다.
  private scene(): string {
    const events = this.language === 'en' ? this.sceneEn() : this.sceneKo();
    if (!events[events.length - 1].outcome) this.fail('→');
    const last = events.length - 1;
    return events.map((e, i) => (i < last ? `#KW_AFTER ${e.ir}` : e.ir)).join(' , ');
  }

  private sceneKo(): EventIr[] {
    const events = [this.event()];
    while (this.acceptKw('KW_AFTER')) events.push(this.event());
    return events;
  }

  private sceneEn(): EventIr[] {
    const events: EventIr[] = [];
    while (this.acceptKw('KW_AFTER')) {
      events.push(this.event());
      this.expect(',');
    }
    return [...events, this.event()];
  }
}

function checkBranches(branches: readonly Branch[]): void {
  if (!branches.some((b) => !b.failure))
    throw new NotationError(branches[0].offset, 'branch', 'E_NO_SUCCESS_BRANCH');
  const seen = new Set<string>();
  for (const branch of branches) {
    if (seen.has(branch.key))
      throw new NotationError(branch.offset, 'branch', 'E_DUPLICATE_BRANCH');
    seen.add(branch.key);
  }
}

// 기능 모드의 묶인 이름 — 언제: 인자·결과 값, 조건: 인자·비교·모든 자리에 처음 나온 이름.
function boundNames(kind: Grammar, mode: NotationMode, names: readonly NotationName[]): string[] {
  if (mode !== 'feature') return [];
  if (kind === 'when') return uniqueNames(names, ['argument', 'result']);
  if (kind === 'where') return uniqueNames(names, ['argument', 'operand', 'forall']);
  return [];
}

export function parseNotationV2(
  kind: Grammar,
  text: string,
  language: NotationLanguage,
  mode: NotationMode
): ParsedNotation {
  const tokens = tokenize(text, 2);
  lookahead(tokens, language);
  const parser = new V2Parser(tokens, text, language, mode);
  const parsed = parser.out.result(tokens, parser.parse(kind), []);
  return { ...parsed, bound: boundNames(kind, mode, parsed.names) };
}
