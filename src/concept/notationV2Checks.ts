// @concept:concept-shape @concept:concept-scope
// 2판 개념 문서 검사 — 문서 칸, 기준 줄 모양, 선언 중복, 판정 이름과 기준 줄, 인자 개수 경고.
import type { Concept } from '../schema/concept.js';
import { NotationError } from './notationCore.js';
import {
  keywordName,
  keywordSpelling,
  legacyReplacement,
  otherLanguage,
  type NotationLanguage,
} from './notationKeywords.js';
import type { NotationIssueCode } from './notationMessages.js';
import type { NotationEntry } from './notation.js';

export interface RawIssue {
  field: string;
  position: number;
  code: NotationIssueCode;
  detail: readonly string[];
}

export interface NotationCriterion {
  /** 판정 이름 (NFC) */
  name: string;
  /** 접두어 뒤 글에서 이름의 첫 글자 */
  offset: number;
  /** 앞뒤 공백을 뺀 기준 문장 */
  text: string;
  ir: string;
}

const RULE_KINDS: ReadonlySet<string> = new Set([
  'managed',
  'allow',
  'restrict',
  'immutableRules',
  'operationalPrinciple',
]);
const CRITERION = /^(\s*)([\p{L}_][\p{L}\p{M}\p{N}_]*)\s*:([\s\S]*)$/u;

const at = (field: string, code: NotationIssueCode, detail: readonly string[] = []): RawIssue => ({
  field,
  position: 1,
  code,
  detail,
});

// 기준 줄 `plain: 이름: 문장` — 글은 평문이라 토큰으로 나누지 않고 이름만 이름 규칙으로 본다.
export function parseCriterion(text: string, language: NotationLanguage): NotationCriterion {
  const match = CRITERION.exec(text);
  const sentence = match?.[3].trim() ?? '';
  if (!match || !sentence || /[\r\n]/.test(sentence))
    throw new NotationError(0, 'criterion', 'E_PLAIN_NOT_CRITERION');
  const offset = match[1].length;
  const name = match[2].normalize('NFC');
  checkCriterionName(name, offset, language);
  return {
    name,
    offset,
    text: sentence,
    ir: `#KW_CRITERION ${name} : ${JSON.stringify(sentence.normalize('NFC'))}`,
  };
}

function checkCriterionName(name: string, offset: number, language: NotationLanguage): void {
  const replacement = legacyReplacement(name, language);
  if (replacement) throw new NotationError(offset, name, 'E_LEGACY_WORD', [name, replacement]);
  const other = otherLanguage(language);
  const foreign = keywordName(other, name);
  if (foreign)
    throw new NotationError(offset, name, 'E_KEYWORD_LANGUAGE', [
      name,
      keywordSpelling(language, foreign),
      other,
      language,
    ]);
  if (keywordName(language, name))
    throw new NotationError(offset, name, 'E_RESERVED_AS_NAME', [name]);
}

/** 앞뒤 공백을 뺀 NFC 값이 비었거나 앞에 나온 이름과 같은 자리 */
export function duplicateIndexes(names: readonly string[]): number[] {
  const seen = new Set<string>();
  return names.flatMap((name, i) => {
    const key = name.trim().normalize('NFC');
    const duplicate = !key || seen.has(key);
    seen.add(key);
    return duplicate ? [i] : [];
  });
}

export function documentIssuesV2(c: Concept): RawIssue[] {
  const language = c.notationLanguage;
  return [
    ...(language === 'ko' || language === 'en' ? [] : [at('notationLanguage', 'E_LANGUAGE')]),
    ...(c.atomic === undefined ? [] : [at('atomic', 'E_ATOMIC_V2')]),
    ...(c.sync === undefined ? [] : [at('sync', 'E_SYNC_IN_CONCEPT')]),
    ...c.category.flatMap((category, i) =>
      category === 'feature' ? [at(`category[${i}]`, 'E_CATEGORY_FEATURE')] : []
    ),
    ...duplicateIndexes(c.typeParameters ?? []).map((i) =>
      at(`typeParameters[${i}]`, 'E_DUPLICATE_NAME')
    ),
  ];
}

// 1.27.x가 읽지 못하는 모양이라 1판·판 표시 없는 문서에는 쓰지 않는다(읽기는 막지 않는다).
export function v1FieldIssues(c: Concept): RawIssue[] {
  return [
    ...(c.notationLanguage === undefined ? [] : [at('notationLanguage', 'E_V1_FIELD')]),
    ...(Array.isArray(c.principle.operationalPrinciple)
      ? [at('principle.operationalPrinciple', 'E_V1_FIELD')]
      : []),
  ];
}

const position = (entry: NotationEntry, offset: number): number => 1 + entry.prefixLength + offset;

// 상태와 행동 이름은 합쳐서 유일하다 — 맞물림 대조가 이름 하나로 선언 하나를 찾게.
export function declarationIssues(entries: readonly NotationEntry[]): RawIssue[] {
  const seen = new Set<string>();
  return entries.flatMap((entry) =>
    (entry.parsed?.declared ?? []).flatMap((declaration) => {
      const duplicate = seen.has(declaration.name);
      seen.add(declaration.name);
      return duplicate
        ? [
            {
              field: entry.field,
              position: position(entry, declaration.offset),
              code: 'E_DUPLICATE_DECLARATION' as const,
              detail: [declaration.name],
            },
          ]
        : [];
    })
  );
}

const declarations = (entries: readonly NotationEntry[]) =>
  entries.flatMap((e) => e.parsed?.declared ?? []);

interface Declared {
  names: ReadonlySet<string>;
  states: ReadonlySet<string>;
}

const declaredOf = (entries: readonly NotationEntry[]): Declared => ({
  names: new Set(declarations(entries).map((d) => d.name)),
  states: new Set(
    declarations(entries)
      .filter((d) => d.kind === 'state')
      .map((d) => d.name)
  ),
});

interface Judgment {
  name: string;
  field: string;
  position: number;
}

// 판정 이름: 선언되지 않은 호출 머리, 조건에 혼자 선 이름 중 선언된 상태도 같은 항목의 자리 표시도 아닌 것.
function judgmentsOf(entry: NotationEntry, declared: Declared): Judgment[] {
  const parsed = entry.parsed;
  if (!parsed) return [];
  const placeholders = new Set(
    parsed.names.filter((n) => n.slot !== 'operand' && n.slot !== 'predicate').map((n) => n.name)
  );
  return [
    ...parsed.calls.filter((call) => call.target === undefined && !declared.names.has(call.name)),
    ...parsed.predicates.filter((p) => !declared.states.has(p.name) && !placeholders.has(p.name)),
  ]
    .sort((a, b) => a.offset - b.offset)
    .map(({ name, offset }) => ({ name, field: entry.field, position: position(entry, offset) }));
}

/** 이름마다 처음 부른 자리 — 칸 순서, 칸 안 색인, 항목 안 글자 순 */
function firstJudgments(
  entries: readonly NotationEntry[],
  declared: Declared
): Map<string, Judgment> {
  const first = new Map<string, Judgment>();
  for (const entry of entries.filter((e) => RULE_KINDS.has(e.kind)))
    for (const judgment of judgmentsOf(entry, declared))
      if (!first.has(judgment.name)) first.set(judgment.name, judgment);
  return first;
}

export function criterionIssues(entries: readonly NotationEntry[]): RawIssue[] {
  const declared = declaredOf(entries);
  const judgments = firstJudgments(entries, declared);
  const criteria = entries.filter((e) => RULE_KINDS.has(e.kind) && e.criterion);
  const named = new Set(criteria.map((e) => e.criterion?.name));
  const missing = [...judgments.values()]
    .filter((j) => !named.has(j.name))
    .map((j) => ({
      field: j.field,
      position: j.position,
      code: 'E_CRITERION_MISSING' as const,
      detail: [j.name],
    }));
  const seen = new Set<string>();
  const lines = criteria.flatMap((entry): RawIssue[] => {
    const { name, offset } = entry.criterion as NotationCriterion;
    const duplicate = seen.has(name);
    seen.add(name);
    // 선언된 이름의 기준 줄은 판정 이름을 부르지 않으므로 쓰이지 않는 줄이다.
    if (!duplicate && judgments.has(name) && !declared.names.has(name)) return [];
    const code = duplicate ? 'E_CRITERION_DUPLICATE' : 'E_CRITERION_UNUSED';
    return [{ field: entry.field, position: position(entry, offset), code, detail: [name] }];
  });
  return [...missing, ...lines];
}

// 개념 안에서는 인자 개수가 달라도 경고만 한다 — 기능의 맞물림 대조에서는 결격이다.
export function arityWarnings(entries: readonly NotationEntry[]): RawIssue[] {
  const declared = new Map<string, number>();
  for (const d of entries.flatMap((e) => e.parsed?.declared ?? []))
    if (!declared.has(d.name)) declared.set(d.name, d.arity);
  return entries
    .filter((e) => RULE_KINDS.has(e.kind))
    .flatMap((entry) =>
      (entry.parsed?.calls ?? []).flatMap((call) => {
        const arity = call.target === undefined ? declared.get(call.name) : undefined;
        return arity === undefined || arity === call.arity
          ? []
          : [
              {
                field: entry.field,
                position: position(entry, call.offset),
                code: 'W_ARITY' as const,
                detail: [call.name, String(arity), String(call.arity)],
              },
            ];
      })
    );
}
