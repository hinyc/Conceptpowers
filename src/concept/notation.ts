// @concept:concept-shape @concept:concept-scope @concept:settled-status
import type { Concept } from '../schema/concept.js';
import type { Locale } from '../schema/initConfig.js';
import {
  parseNotation,
  NotationError,
  type Grammar,
  type ParsedNotation,
} from './notationParser.js';

const FORMAL = 'formal: ';
const PLAIN = 'plain: ';
export type RuleKind = 'managed' | 'allow' | 'restrict' | 'immutableRules' | 'operationalPrinciple';
export type RuleValue = { formal: boolean; text: string };

export function ruleValue(c: Concept, raw: string): RuleValue {
  if (c.notationVersion === 1) {
    if (raw.startsWith(FORMAL)) return { formal: true, text: raw.slice(FORMAL.length) };
    if (raw.startsWith(PLAIN)) return { formal: false, text: raw.slice(PLAIN.length) };
  }
  return { formal: false, text: raw };
}

// 평문 문서에 표기를 켤 때, 이전에 이미 있던 접두어는 한 번만 이스케이프한다.
export function escapeLegacyMarkers(before: Concept, next: Concept): void {
  if (before.notationVersion || !next.notationVersion) return;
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
  next.principle.operationalPrinciple = escape(
    [before.principle.operationalPrinciple],
    next.principle.operationalPrinciple
  );
}

export interface NotationEntry extends RuleValue {
  field: string;
  kind: Grammar;
  parsed?: ParsedNotation;
  error?: NotationError;
  prefixLength: number;
}

// 읽기는 원문을 보존한다. 문법이 틀린 파일도 뷰어·품질 검사가 어느 칸인지 알릴 수 있어야 한다.
function entry(field: string, kind: Grammar, raw: string, c?: Concept): NotationEntry {
  const value = c ? ruleValue(c, raw) : { formal: true, text: raw };
  const item: NotationEntry = {
    field,
    kind,
    ...value,
    prefixLength: raw.length - value.text.length,
  };
  if (value.formal) {
    try {
      item.parsed = parseNotation(kind, value.text);
    } catch (error) {
      if (!(error instanceof NotationError)) throw error;
      item.error = error;
    }
  }
  return item;
}

export function ruleEntries(c: Concept): NotationEntry[] {
  const list = (section: string, kind: RuleKind, items: string[]) =>
    items.map((s, i) => entry(`${section}.${kind}[${i}]`, kind, s, c));
  return [
    ...list('state', 'managed', c.state.managed),
    ...list('actions', 'allow', c.actions.allow),
    ...list('actions', 'restrict', c.actions.restrict),
    ...list('principle', 'immutableRules', c.principle.immutableRules),
    entry(
      'principle.operationalPrinciple',
      'operationalPrinciple',
      c.principle.operationalPrinciple,
      c
    ),
  ];
}

export function syncEntries(c: Concept): NotationEntry[] {
  return (c.sync ?? []).flatMap(({ when, where, then }, i) => [
    entry(`sync[${i}].when`, 'when', when),
    ...(where === undefined ? [] : [entry(`sync[${i}].where`, 'where', where)]),
    ...then.map((s, j) => entry(`sync[${i}].then[${j}]`, 'then', s)),
  ]);
}

export function notationEntries(c: Concept): NotationEntry[] {
  return [
    ...ruleEntries(c),
    ...(c.actions.signatures ?? []).map((s, i) =>
      entry(`actions.signatures[${i}]`, 'signatures', s)
    ),
    ...syncEntries(c),
  ];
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

export function notationIssues(
  c: Concept,
  knownSlugs?: readonly string[],
  locale: Locale = 'ko'
): NotationIssue[] {
  const issues: NotationIssue[] = [];
  const ko = locale === 'ko';
  const known = knownSlugs && new Set([c.slug, ...knownSlugs]);
  function unique(field: string, names: string[], suffix = ''): void {
    const seen = new Set<string>();
    names.forEach((name, i) => {
      const key = name.trim().normalize('NFC');
      if (!key || seen.has(key))
        issues.push({
          field: `${field}[${i}]${suffix}`,
          position: 1,
          message: ko ? '비어 있거나 중복된 이름입니다' : 'Empty or duplicate name',
        });
      seen.add(key);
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
  for (const item of [
    ...notationEntries(c),
    ...parameters.map((p, i) => entry(`typeParameters[${i}]`, 'typeParameters', p)),
  ]) {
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
