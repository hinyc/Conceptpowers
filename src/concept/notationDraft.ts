// @concept:concept-shape @concept:concept-scope @concept:human-owns-contract
// 1판(또는 판 표시 없음) 개념의 2판 초안. 출력만 하고 파일을 쓰지 않는다 — 개념은 개념 쓰기 흐름으로만 바뀐다.
// 형식 항목은 예약어를 문서 언어 표로 기계로 옮기고, 사람이 다시 써야 할 평문 항목·옮기지 못한 항목·
// 다른 개념 이름표가 나온 자리·기능으로 뺄 맞물림·초안을 그대로 쓰면 걸릴 결격은 목록으로 돌려준다.
import type { Concept, ConceptCategory } from '../schema/concept.js';
import type { Locale } from '../schema/initConfig.js';
import {
  notationEntries,
  notationIssues,
  notationLanguageOf,
  syncEntries,
  type NotationEntry,
  type NotationIssue,
} from './notation.js';
import { parseNotation, NotationError } from './notationParser.js';
import type { NotationLanguage } from './notationKeywords.js';
import { notationMessage } from './notationMessages.js';
import { DEFAULT_RESULT_NAME, renderV2 } from './notationRender.js';
import {
  conceptReferenceIssues,
  slugOf,
  v1ReferenceSpots,
  type KnownConcept,
  type ReferenceSpot,
} from './conceptReference.js';

const PLAIN = 'plain: ';

export interface DraftLine {
  field: string;
  text: string;
}

export interface DraftProblem extends DraftLine {
  /** 옮긴 글을 2판으로 읽을 때 처음 난 오류 (1판에서 이미 깨진 항목은 1판 오류) */
  code: string;
}

export interface SyncDraft {
  name: string;
  when: string;
  where?: string;
  then: string[];
}

export interface NotationDraft {
  slug: string;
  /** 원래 표기 판 — 판 표시가 없으면 null */
  from: number | null;
  language: NotationLanguage;
  /** 2판이 결과 이름을 요구하는 자리에 대신 고른 이름 */
  resultName: string;
  draft: Concept;
  /** 형식으로 다시 쓰거나 `plain: 판정이름: 문장` 기준 줄로 바꿀 평문 항목 */
  plain: DraftLine[];
  /** 기계로 옮기지 못했거나 옮긴 뒤에도 2판 결격이 남는 형식 항목 */
  untranslated: DraftProblem[];
  /** 다른 개념 이름표가 나온 자리 — 기능의 맞물림으로 빼거나 이름 없이 다시 쓴다 */
  references: ReferenceSpot[];
  /** 개념 안 맞물림 — 그 개념들을 함께 쓰는 기능의 맞물림 초안 */
  syncs: SyncDraft[];
  /**
   * 초안에서 빠지거나 원래 값과 달라진 칸 — 2판에 없는 atomic·sync는 고쳐 쓸 때 null로 지우고,
   * category(feature → behavior)·relations.related(비움)는 초안 값으로 바뀐다
   */
  removed: string[];
  /** 초안 문서 전체를 그대로 쓰면 걸릴 결격 — 판정 이름·기준 줄, 선언 이름 중복, 다른 개념 참조까지 */
  issues: NotationIssue[];
}

interface Translated {
  raw: string;
  plain?: DraftLine;
  problem?: DraftProblem;
}

// 옮긴 글은 2판 파서로 다시 읽어, 결격이 남으면 그 첫 오류를 알린다(이름이 2판 예약어와 겹치는 경우 등).
function checkV2(entry: NotationEntry, text: string, language: NotationLanguage): Translated {
  try {
    parseNotation(entry.kind, text, { version: 2, language, mode: 'concept' });
    return { raw: text };
  } catch (error) {
    if (!(error instanceof NotationError)) throw error;
    return { raw: text, problem: { field: entry.field, text, code: error.code } };
  }
}

function translate(entry: NotationEntry, language: NotationLanguage): Translated {
  if (!entry.formal) {
    const line = { field: entry.field, text: entry.text };
    return { raw: PLAIN + entry.text, plain: line };
  }
  if (!entry.parsed) {
    const code = entry.error?.code ?? 'E_SYNTAX';
    return { raw: entry.text, problem: { field: entry.field, text: entry.text, code } };
  }
  return checkV2(entry, renderV2(entry.kind, entry.parsed.ir, language), language);
}

const sectionOf = (field: string): string => field.replace(/\[\d+\]$/, '');

function draftCategory(category: readonly ConceptCategory[]): ConceptCategory[] {
  const mapped = category.map((k): ConceptCategory => (k === 'feature' ? 'behavior' : k));
  return [...new Set(mapped)];
}

// 2판 초안 본문 — 규칙 칸·행동 선언은 옮긴 글로, 원자 여부·맞물림·관련 목록은 뺀다.
function draftConcept(
  c: Concept,
  language: NotationLanguage,
  translated: ReadonlyMap<string, Translated>
): Concept {
  const lines = (field: string): string[] =>
    [...translated.entries()].filter(([f]) => sectionOf(f) === field).map(([, t]) => t.raw);
  const { atomic: _atomic, sync: _sync, ...rest } = c;
  const signatures = lines('actions.signatures');
  return {
    ...rest,
    notationVersion: 2,
    notationLanguage: language,
    category: draftCategory(c.category),
    state: { ...c.state, managed: lines('state.managed') },
    actions: {
      ...c.actions,
      allow: lines('actions.allow'),
      restrict: lines('actions.restrict'),
      ...(signatures.length ? { signatures } : {}),
    },
    principle: {
      ...c.principle,
      immutableRules: lines('principle.immutableRules'),
      operationalPrinciple: lines('principle.operationalPrinciple'),
    },
    relations: { ...c.relations, related: [] },
  };
}

function syncDrafts(c: Concept, language: NotationLanguage): SyncDraft[] {
  const texts = new Map(
    syncEntries(c).map((e) => [
      e.field,
      e.parsed ? renderV2(e.kind, e.parsed.ir, language) : e.text,
    ])
  );
  const text = (field: string, fallback: string) => texts.get(field) ?? fallback;
  return (c.sync ?? []).map((s, i) => ({
    name: s.name,
    when: text(`sync[${i}].when`, s.when),
    ...(s.where === undefined ? {} : { where: text(`sync[${i}].where`, s.where) }),
    then: s.then.map((t, j) => text(`sync[${i}].then[${j}]`, t)),
  }));
}

const sameList = (a: readonly string[], b: readonly string[]): boolean =>
  a.length === b.length && a.every((value, i) => value === b[i]);

// 빠진 칸과 값이 바뀐 칸 — 관련 목록의 모르는 이름표(지워진 개념 등)는 references에 나오지 않으므로 여기서 알린다.
const removedFields = (c: Concept, draft: Concept): string[] => [
  ...(c.atomic === undefined ? [] : ['atomic']),
  ...(c.sync === undefined ? [] : ['sync']),
  ...(sameList(c.category, draft.category) ? [] : ['category']),
  ...(sameList(c.relations.related, draft.relations.related) ? [] : ['relations.related']),
];

// 초안을 그대로 쓰면 걸릴 결격 — 항목 읽기 오류만이 아니라 문서 전체 검사(판정 이름·기준 줄, 선언 중복)와 참조 검사.
const draftIssues = (
  draft: Concept,
  known: readonly KnownConcept[],
  locale: Locale
): NotationIssue[] => [
  ...notationIssues(draft, known.map(slugOf), locale),
  ...conceptReferenceIssues(draft, known, locale),
];

// 2판 문서는 옮기지 않는다 — 예약어 표와 결과 이름은 문서 언어를 따른다.
function unchanged(c: Concept, known: readonly KnownConcept[], locale: Locale): NotationDraft {
  const language = notationLanguageOf(c, locale);
  return {
    slug: c.slug,
    from: 2,
    language,
    resultName: DEFAULT_RESULT_NAME[language],
    draft: c,
    plain: [],
    untranslated: [],
    references: [],
    syncs: [],
    removed: [],
    issues: draftIssues(c, known, locale),
  };
}

/**
 * 개념 하나의 2판 초안을 만든다 — 아무것도 쓰지 않는다. 2판 문서는 그대로 돌려주고, 모르는 판은 거부한다.
 * language는 1판을 옮길 예약어 표이자 문구의 언어(프로젝트 언어)다. 2판 문서의 표는 문서 언어다.
 */
export function buildNotationDraft(
  c: Concept,
  known: readonly KnownConcept[],
  language: Locale
): NotationDraft {
  const version = c.notationVersion;
  if (version === 2) return unchanged(c, known, language);
  if (version !== undefined && version !== 1)
    throw new Error(notationMessage('E_VERSION', [String(version)], language));
  // 빈 평문 항목(작동 원리가 비어 있던 옛 문서 등)은 옮길 글이 없다. 맞물림은 따로 기능 초안으로 낸다.
  const entries = notationEntries(c, language).filter(
    (e) => !e.field.startsWith('sync[') && (e.formal || e.text.trim() !== '')
  );
  const translated = new Map(entries.map((e) => [e.field, translate(e, language)]));
  const all = [...translated.values()];
  const draft = draftConcept(c, language, translated);
  return {
    slug: c.slug,
    from: version ?? null,
    language,
    resultName: DEFAULT_RESULT_NAME[language],
    draft,
    plain: all.flatMap((t) => (t.plain ? [t.plain] : [])),
    untranslated: all.flatMap((t) => (t.problem ? [t.problem] : [])),
    references: v1ReferenceSpots(c, known, language),
    syncs: syncDrafts(c, language),
    removed: removedFields(c, draft),
    issues: draftIssues(draft, known, language),
  };
}
