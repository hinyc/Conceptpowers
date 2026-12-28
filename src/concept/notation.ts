// @concept:concept-shape @concept:concept-scope @concept:settled-status
import type { Concept } from '../schema/concept.js';
import type { Locale } from '../schema/initConfig.js';
import {
  parseNotation,
  NotationError,
  type Grammar,
  type NotationLanguage,
  type ParsedNotation,
} from './notationParser.js';
import { notationMessage, type NotationIssueCode } from './notationMessages.js';
import {
  arityWarnings,
  criterionIssues,
  declarationIssues,
  documentIssuesV2,
  duplicateIndexes,
  parseCriterion,
  v1FieldIssues,
  type NotationCriterion,
  type RawIssue,
} from './notationV2Checks.js';

const FORMAL = 'formal: ';
const PLAIN = 'plain: ';
export type RuleKind = 'managed' | 'allow' | 'restrict' | 'immutableRules' | 'operationalPrinciple';
export type RuleValue = { formal: boolean; text: string };

export function ruleValue(c: Concept, raw: string): RuleValue {
  // 2판 규칙 칸은 `plain: ` 기준 줄 말고는 모두 형식이다 — `formal: `은 읽을 때 결격으로 알린다.
  if (c.notationVersion === 2)
    return raw.startsWith(PLAIN)
      ? { formal: false, text: raw.slice(PLAIN.length) }
      : { formal: true, text: raw };
  if (c.notationVersion === 1) {
    if (raw.startsWith(FORMAL)) return { formal: true, text: raw.slice(FORMAL.length) };
    if (raw.startsWith(PLAIN)) return { formal: false, text: raw.slice(PLAIN.length) };
  }
  return { formal: false, text: raw };
}

/** 2판 문서를 읽을 예약어 표 — 문서의 notationLanguage가 없거나 틀리면 프로젝트 언어 표로 읽는다. */
export function notationLanguageOf(c: Concept, fallback: Locale = 'ko'): NotationLanguage {
  return c.notationLanguage === 'ko' || c.notationLanguage === 'en' ? c.notationLanguage : fallback;
}

const principleList = (principle: string | readonly string[]): string[] =>
  typeof principle === 'string' ? (principle.trim() ? [principle] : []) : [...principle];

// 평문 문서에 표기를 켤 때, 이전에 이미 있던 접두어는 한 번만 이스케이프한다. 2판으로 올릴 때는 flipMarkersToV2.
export function escapeLegacyMarkers(before: Concept, next: Concept): void {
  if (before.notationVersion || next.notationVersion !== 1) return;
  const escape = (old: readonly string[], text: string) =>
    (text.startsWith(FORMAL) || text.startsWith(PLAIN)) && old.includes(text) ? PLAIN + text : text;
  const list = (old: readonly string[], items: string[]) => items.map((text) => escape(old, text));
  next.state.managed = list(before.state.managed, next.state.managed);
  next.actions.allow = list(before.actions.allow, next.actions.allow);
  next.actions.restrict = list(before.actions.restrict, next.actions.restrict);
  next.principle.immutableRules = list(
    before.principle.immutableRules,
    next.principle.immutableRules
  );
  const previous = before.principle.operationalPrinciple;
  const old = typeof previous === 'string' ? [previous] : previous;
  const principle = next.principle.operationalPrinciple;
  next.principle.operationalPrinciple =
    typeof principle === 'string' ? escape(old, principle) : list(old, principle);
}

/**
 * 1판(또는 판 표시 없음) 문서를 같은 쓰기에서 2판으로 올릴 때, 올리기 전 같은 칸에 같은 원문으로 있던
 * 규칙 항목만 접두어를 뒤집는다 — 형식 `formal: X` → `X`, 평문 → `plain: X`. 새로 쓰거나 고친 항목은
 * 쓴 그대로 2판으로 읽는다. 작동 원리 문자열 하나는 배열 한 원소로 옮긴다. 새 개념을 돌려준다.
 */
export function flipMarkersToV2(before: Concept, next: Concept): Concept {
  // 모르는 판(0·3 등)에서 쓰는 2판은 뒤집지 않는다 — 옛 판으로 읽을 근거가 없으니 쓴 그대로 2판으로 읽는다.
  const fromLegacy = before.notationVersion === undefined || before.notationVersion === 1;
  if (!fromLegacy || next.notationVersion !== 2) return next;
  const flip = (old: readonly string[], raw: string): string => {
    if (!old.includes(raw)) return raw;
    const value = ruleValue(before, raw);
    return value.formal ? value.text : PLAIN + value.text;
  };
  const list = (old: readonly string[], items: readonly string[]) =>
    items.map((raw) => flip(old, raw));
  return {
    ...next,
    state: { ...next.state, managed: list(before.state.managed, next.state.managed) },
    actions: {
      ...next.actions,
      allow: list(before.actions.allow, next.actions.allow),
      restrict: list(before.actions.restrict, next.actions.restrict),
    },
    principle: {
      ...next.principle,
      immutableRules: list(before.principle.immutableRules, next.principle.immutableRules),
      operationalPrinciple: list(
        principleList(before.principle.operationalPrinciple),
        principleList(next.principle.operationalPrinciple)
      ),
    },
  };
}

export interface NotationEntry extends RuleValue {
  field: string;
  kind: Grammar;
  parsed?: ParsedNotation;
  error?: NotationError;
  prefixLength: number;
  /** 2판 규칙 칸의 기준 줄 `plain: 이름: 문장` */
  criterion?: NotationCriterion;
}

interface EntryContext {
  version?: number;
  language: NotationLanguage;
}

const V1_CONTEXT: EntryContext = { version: 1, language: 'ko' };
const formalValue = (raw: string): RuleValue => ({ formal: true, text: raw });
const contextOf = (c: Concept, locale: Locale): EntryContext => ({
  version: c.notationVersion,
  language: notationLanguageOf(c, locale),
});

function read(item: NotationEntry, ctx: EntryContext): Partial<NotationEntry> {
  if (ctx.version !== 2) return item.formal ? { parsed: parseNotation(item.kind, item.text) } : {};
  if (!item.formal) return { criterion: parseCriterion(item.text, ctx.language) };
  if (item.text.startsWith(FORMAL)) throw new NotationError(0, FORMAL, 'E_LEGACY_PREFIX');
  return {
    parsed: parseNotation(item.kind, item.text, {
      version: 2,
      language: ctx.language,
      mode: 'concept',
    }),
  };
}

// 읽기는 원문을 보존한다. 문법이 틀린 파일도 뷰어·품질 검사가 어느 칸인지 알릴 수 있어야 한다.
function entry(
  field: string,
  kind: Grammar,
  raw: string,
  value: RuleValue,
  ctx: EntryContext
): NotationEntry {
  const item: NotationEntry = {
    field,
    kind,
    ...value,
    prefixLength: raw.length - value.text.length,
  };
  try {
    return { ...item, ...read(item, ctx) };
  } catch (error) {
    if (!(error instanceof NotationError)) throw error;
    return { ...item, error };
  }
}

export function ruleEntries(c: Concept, locale: Locale = 'ko'): NotationEntry[] {
  const ctx = contextOf(c, locale);
  const rule = (field: string, kind: RuleKind, raw: string) =>
    entry(field, kind, raw, ruleValue(c, raw), ctx);
  const list = (section: string, kind: RuleKind, items: readonly string[]) =>
    items.map((s, i) => rule(`${section}.${kind}[${i}]`, kind, s));
  return [
    ...list('state', 'managed', c.state.managed),
    ...list('actions', 'allow', c.actions.allow),
    ...list('actions', 'restrict', c.actions.restrict),
    ...list('principle', 'immutableRules', c.principle.immutableRules),
    ...principleEntries(c, (field, raw) => rule(field, 'operationalPrinciple', raw)),
  ];
}

// 2판 작동 원리는 한 줄에 장면 하나인 배열이다. 문자열 하나도 받고, 그때 칸 경로에 색인이 없다.
function principleEntries(
  c: Concept,
  rule: (field: string, raw: string) => NotationEntry
): NotationEntry[] {
  const principle = c.principle.operationalPrinciple;
  const field = 'principle.operationalPrinciple';
  if (typeof principle !== 'string') return principle.map((s, i) => rule(`${field}[${i}]`, s));
  if (c.notationVersion === 2 && !principle.trim()) return [];
  return [rule(field, principle)];
}

// 1판 전용 — 2판 개념의 맞물림은 기능에 두므로 sync 칸을 형식으로 읽지 않는다(칸 자체가 결격).
export function syncEntries(c: Concept): NotationEntry[] {
  if (c.notationVersion === 2) return [];
  const formal = (field: string, kind: Grammar, raw: string) =>
    entry(field, kind, raw, formalValue(raw), V1_CONTEXT);
  return (c.sync ?? []).flatMap(({ when, where, then }, i) => [
    formal(`sync[${i}].when`, 'when', when),
    ...(where === undefined ? [] : [formal(`sync[${i}].where`, 'where', where)]),
    ...then.map((s, j) => formal(`sync[${i}].then[${j}]`, 'then', s)),
  ]);
}

export function notationEntries(c: Concept, locale: Locale = 'ko'): NotationEntry[] {
  const ctx = contextOf(c, locale);
  return [
    ...ruleEntries(c, locale),
    ...(c.actions.signatures ?? []).map((s, i) =>
      entry(`actions.signatures[${i}]`, 'signatures', s, formalValue(s), ctx)
    ),
    ...syncEntries(c),
  ];
}

function typeParameterEntries(c: Concept, locale: Locale): NotationEntry[] {
  const ctx = contextOf(c, locale);
  return (c.typeParameters ?? []).map((p, i) =>
    entry(`typeParameters[${i}]`, 'typeParameters', p, formalValue(p), ctx)
  );
}

export function explicitReferences(c: Concept): string[] {
  return [
    ...new Set(
      notationEntries(c).flatMap((item) => item.parsed?.references.map((r) => r.slug) ?? [])
    ),
  ];
}

export interface NotationIssue {
  field: string;
  position: number;
  message: string;
  /** 2판 문서와 새 문서 칸 검사의 오류 코드 — 1판의 기존 결격은 원래 모양 그대로 둔다 */
  code?: NotationIssueCode;
}

const KO = new Map(
  Object.entries({
    token: '올바른 토큰',
    identifier: '식별자',
    reason: '사유 문자열',
    end: '입력 끝',
    comparison: '비교 연산자',
  })
);

const toIssue = (raw: RawIssue, locale: Locale): NotationIssue => ({
  field: raw.field,
  position: raw.position,
  message: notationMessage(raw.code, raw.detail, locale),
  code: raw.code,
});

const errorIssues = (entries: readonly NotationEntry[]): RawIssue[] =>
  entries.flatMap(({ field, error, prefixLength }) =>
    error
      ? [
          {
            field,
            position: 1 + prefixLength + error.offset,
            code: error.code,
            detail: error.detail,
          },
        ]
      : []
  );

// 검사 순서: 문서 칸 → 항목(칸 순서, 항목마다 첫 오류) → 선언 중복 → 판정 이름과 기준 줄.
// 규칙 칸·행동 선언에 오류가 있으면 판정 이름 검사를 건너뛴다 — 깨진 선언이 판정 이름을 잘못 늘리지 않게.
function notationIssuesV2(c: Concept, locale: Locale): RawIssue[] {
  const entries = notationEntries(c, locale);
  return [
    ...documentIssuesV2(c),
    ...errorIssues([...entries, ...typeParameterEntries(c, locale)]),
    ...declarationIssues(entries),
    ...(entries.some((e) => e.error) ? [] : criterionIssues(entries)),
  ];
}

export function notationIssues(
  c: Concept,
  knownSlugs?: readonly string[],
  locale: Locale = 'ko'
): NotationIssue[] {
  const version = c.notationVersion;
  const coded = (issues: readonly RawIssue[]) => issues.map((issue) => toIssue(issue, locale));
  // 모르는 판은 그 문서 하나의 결격으로만 알린다 — 개념 목록 읽기는 무너지지 않는다.
  if (version !== undefined && version !== 1 && version !== 2)
    return coded([
      { field: 'notationVersion', position: 1, code: 'E_VERSION', detail: [String(version)] },
    ]);
  if (version === 2) return coded(notationIssuesV2(c, locale));
  return [...coded(v1FieldIssues(c)), ...legacyIssues(c, knownSlugs, locale)];
}

/** 결격이 아닌 표기 경고 — 쓰기와 승격을 막지 않는다. */
export function notationWarnings(c: Concept, locale: Locale = 'ko'): NotationIssue[] {
  if (c.notationVersion !== 2) return [];
  return arityWarnings(notationEntries(c, locale)).map((issue) => toIssue(issue, locale));
}

function legacyIssues(
  c: Concept,
  knownSlugs: readonly string[] | undefined,
  locale: Locale
): NotationIssue[] {
  const issues: NotationIssue[] = [];
  const ko = locale === 'ko';
  const known = knownSlugs && new Set([c.slug, ...knownSlugs]);
  function unique(field: string, names: string[], suffix = ''): void {
    for (const i of duplicateIndexes(names))
      issues.push({
        field: `${field}[${i}]${suffix}`,
        position: 1,
        message: ko ? '비어 있거나 중복된 이름입니다' : 'Empty or duplicate name',
      });
  }
  const parameters = c.typeParameters ?? [];
  unique('typeParameters', parameters);
  unique(
    'sync',
    (c.sync ?? []).map((s) => s.name),
    '.name'
  );
  for (const [i, s] of (c.sync ?? []).entries()) {
    if (!s.then.length)
      issues.push({
        field: `sync[${i}].then`,
        position: 1,
        message: ko ? '호출이 하나 이상 필요합니다' : 'Expected at least one call',
      });
  }
  if (!c.notationVersion) {
    if (parameters.length || c.actions.signatures?.length || c.sync?.length)
      issues.push({
        field: 'notationVersion',
        position: 1,
        message: ko
          ? '형식 표기에는 notationVersion: 1이 필요합니다'
          : 'Formal fields require notationVersion: 1',
      });
    return issues;
  }
  for (const item of [...notationEntries(c), ...typeParameterEntries(c, locale)]) {
    const { field, error, prefixLength, parsed } = item;
    if (error) {
      const message =
        error.expected === 'nesting'
          ? ko
            ? '중첩이 너무 깊습니다'
            : 'Nesting is too deep'
          : ko
            ? `${KO.get(error.expected) ?? error.expected} 필요`
            : `Expected ${error.expected}`;
      issues.push({ field, position: 1 + prefixLength + error.offset, message });
    }
    if (known)
      for (const ref of parsed?.references ?? []) {
        if (!known.has(ref.slug))
          issues.push({
            field,
            position: 1 + prefixLength + ref.offset,
            message: ko ? `등록되지 않은 개념 @${ref.slug}` : `Unknown concept @${ref.slug}`,
          });
      }
  }
  return issues;
}

export function describeNotationIssue(issue: NotationIssue): string {
  return `${issue.field}:${issue.position} — ${issue.message}`;
}
