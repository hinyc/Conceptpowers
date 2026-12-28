// @concept:concept-shape
// src/concept/dedupe.ts
// 개념 문서끼리의 중복 후보를 결정적으로 찾는다(LLM 없이). 정리 기능이 쓰는 재료다 — 찾아 알릴 뿐 고치지 않는다.
//  (a) 서로 다른 개념의 규칙 문장끼리 비슷한 쌍 — 정규화 뒤 글자 2-gram 유사도(Dice)
//  (b) 여러 개념의 규칙에 반복 등장하는 이름·용어 — 개념이 정의한 용어(제목·별칭·구성 항목 머리말)와
//      정의되지 않은 채 여러 개념에 되풀이되는 두 낱말 묶음
import type { Concept } from '../schema/concept.js';
import type { Locale } from '../schema/initConfig.js';
import { notationEntries, ruleValue } from './notation.js';
import { ruleSentences } from './shape.js';
import {
  DEDUPE_MAX_PHRASES,
  DEDUPE_MIN_RULE_CHARS,
  DEDUPE_OWNER_MARGIN,
  DEDUPE_PHRASE_MIN_CONCEPTS,
  DEDUPE_SIMILARITY_MIN,
  DEDUPE_TERM_MIN_CONCEPTS,
} from './shapeLimits.js';

export interface RuleRef {
  slug: string;
  field: string;
  text: string;
}

export interface SimilarRulePair {
  a: RuleRef;
  b: RuleRef;
  /** 0~1, 소수 셋째 자리까지 */
  similarity: number;
  /** 추정 주인 개념 — 판단할 근거가 없으면 null */
  owner: string | null;
}

export interface RepeatedTerm {
  term: string;
  /** 이 용어를 제목·별칭·구성 항목으로 정의한 개념 — 정의되지 않은 낱말 묶음이면 null */
  definedBy: string | null;
  /** 규칙에 이 용어가 나오는 개념(정의한 개념 제외)과 나온 규칙 문장 수 */
  concepts: { slug: string; rules: number }[];
}

export interface DedupeReport {
  concepts: number;
  rules: number;
  pairs: SimilarRulePair[];
  terms: RepeatedTerm[];
}

/** 비교용 정규화 — 유니코드 호환 정규화, 소문자, 글자·숫자 밖(공백·문장부호)은 지운다. */
export function normalizeForCompare(text: string): string {
  return text
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '');
}

function bigrams(normalized: string): Set<string> {
  const grams = new Set<string>();
  for (let i = 0; i + 1 < normalized.length; i++) grams.add(normalized.slice(i, i + 2));
  return grams;
}

/** 글자 2-gram 집합의 Dice 유사도. */
export function diceSimilarity(a: ReadonlySet<string>, b: ReadonlySet<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  const [small, large] = a.size <= b.size ? [a, b] : [b, a];
  let shared = 0;
  for (const g of small) if (large.has(g)) shared++;
  return (2 * shared) / (a.size + b.size);
}

const round3 = (n: number): number => Math.round(n * 1000) / 1000;

function identityGrams(c: Concept): Set<string> {
  return bigrams(
    normalizeForCompare(
      [
        c.title,
        c.description.definition,
        ...c.state.managed.map((raw) => ruleValue(c, raw).text),
        ...c.description.components,
      ].join(' ')
    )
  );
}

// 글자 조각마다의 무게 — 여러 개념의 정체에 흔한 조각(예: "개념")일수록 가볍다(역문서빈도).
function gramWeights(identity: ReadonlyMap<string, Set<string>>): Map<string, number> {
  const df = new Map<string, number>();
  for (const grams of identity.values()) for (const g of grams) df.set(g, (df.get(g) ?? 0) + 1);
  const n = identity.size;
  return new Map([...df.entries()].map(([g, d]) => [g, Math.log((n + 1) / d)]));
}

// 주인 추정: 두 문장이 함께 가진 글자 조각(겹친 부분)이 어느 개념의 정체(제목·정의·관리 대상·구성)에 가장 많이
// 들어 있는지 본다 — 흔한 조각은 가볍게 센다. 쌍의 두 개념뿐 아니라 모든 개념이 후보다(되풀이된 규칙의 주인은
// 제3의 개념일 수 있다). 1등과 2등의 차이가 작으면 판단하지 않는다.
function estimateOwner(
  a: ReadonlySet<string>,
  b: ReadonlySet<string>,
  identity: ReadonlyMap<string, Set<string>>,
  weights: ReadonlyMap<string, number>
): string | null {
  const shared = [...a].filter((g) => b.has(g) && (weights.get(g) ?? 0) > 0);
  const total = shared.reduce((sum, g) => sum + (weights.get(g) ?? 0), 0);
  if (total === 0) return null;
  const scores = [...identity.entries()]
    .map(([slug, grams]) => ({
      slug,
      score:
        shared.filter((g) => grams.has(g)).reduce((sum, g) => sum + (weights.get(g) ?? 0), 0) /
        total,
    }))
    .sort((x, y) => y.score - x.score);
  const [first, second] = scores;
  if (!first || first.score === 0) return null;
  if (second && first.score - second.score < DEDUPE_OWNER_MARGIN) return null;
  return first.slug;
}

interface PreparedRule extends RuleRef {
  signatureName?: string;
  grams: Set<string>;
}

// 2판 행동 이름은 파서의 선언에서 읽는다 — 결과 이름을 자유롭게 적어도 행동 머리는 같다.
function declaredActions(c: Concept, locale: Locale): ReadonlyMap<string, string> {
  if (c.notationVersion !== 2) return new Map();
  return new Map(
    notationEntries(c, locale).flatMap((e): [string, string][] => {
      const declared = e.kind === 'signatures' ? (e.parsed?.declared ?? []) : [];
      const action = declared.find((d) => d.kind === 'action');
      return action ? [[e.field, action.name]] : [];
    })
  );
}

const signatureHead = (text: string): string => text.split('(', 1)[0].trim().normalize('NFC');

function prepareRules(concepts: readonly Concept[], locale: Locale): PreparedRule[] {
  return concepts.flatMap((c) => {
    const actions = declaredActions(c, locale);
    return ruleSentences(c, locale)
      .map((r) => ({ slug: c.slug, field: r.field, text: r.text }))
      .filter((r) => normalizeForCompare(r.text).length >= DEDUPE_MIN_RULE_CHARS)
      .map((r) => ({
        ...r,
        grams: bigrams(normalizeForCompare(r.text)),
        signatureName: r.field.startsWith('actions.signatures[')
          ? (actions.get(r.field) ?? signatureHead(r.text))
          : undefined,
      }));
  });
}

function findSimilarPairs(
  concepts: readonly Concept[],
  rules: readonly PreparedRule[]
): SimilarRulePair[] {
  const identity = new Map(concepts.map((c) => [c.slug, identityGrams(c)]));
  const weights = gramWeights(identity);
  const pairs: SimilarRulePair[] = [];
  for (let i = 0; i < rules.length; i++) {
    for (let j = i + 1; j < rules.length; j++) {
      const [x, y] = [rules[i], rules[j]];
      if (x.slug === y.slug) continue;
      // 같은 매개변수·성공 표기만으로 서로 다른 행동이 반복으로 잡히지 않게 한다.
      if (x.signatureName && y.signatureName && x.signatureName !== y.signatureName) continue;
      const similarity = diceSimilarity(x.grams, y.grams);
      if (similarity < DEDUPE_SIMILARITY_MIN) continue;
      const a = { slug: x.slug, field: x.field, text: x.text };
      const b = { slug: y.slug, field: y.field, text: y.text };
      pairs.push({
        a,
        b,
        similarity: round3(similarity),
        owner: estimateOwner(x.grams, y.grams, identity, weights),
      });
    }
  }
  return pairs.sort((p, q) => q.similarity - p.similarity);
}

// 개념이 정의한 용어: 제목, 별칭, "머리말: 설명" 꼴 구성 항목의 머리말.
function definedTerms(concepts: readonly Concept[]): Map<string, { term: string; slug: string }> {
  const terms = new Map<string, { term: string; slug: string }>();
  for (const c of concepts) {
    const heads = c.description.components
      .map((item) => /^([^:：—]{2,30})[:：]/.exec(item)?.[1]?.trim())
      .filter((h): h is string => !!h);
    for (const term of [c.title, ...c.aliases, ...heads]) {
      const key = normalizeForCompare(term);
      if (key.length >= 3 && !terms.has(key)) terms.set(key, { term: term.trim(), slug: c.slug });
    }
  }
  return terms;
}

function countByConcept(
  hits: readonly { slug: string }[],
  exclude: string | null
): { slug: string; rules: number }[] {
  const counts = new Map<string, number>();
  for (const h of hits) if (h.slug !== exclude) counts.set(h.slug, (counts.get(h.slug) ?? 0) + 1);
  return [...counts.entries()]
    .map(([slug, rules]) => ({ slug, rules }))
    .sort((a, b) => b.rules - a.rules || a.slug.localeCompare(b.slug));
}

function findDefinedTermRepeats(
  concepts: readonly Concept[],
  rules: readonly RuleRef[]
): RepeatedTerm[] {
  const normalized = rules.map((r) => ({ slug: r.slug, text: normalizeForCompare(r.text) }));
  return [...definedTerms(concepts).entries()]
    .map(([key, { term, slug }]) => ({
      term,
      definedBy: slug,
      concepts: countByConcept(
        normalized.filter((r) => r.text.includes(key)),
        slug
      ),
    }))
    .filter((t) => t.concepts.length >= DEDUPE_TERM_MIN_CONCEPTS);
}

// 우리말 낱말 끝의 흔한 조사·어미 — 같은 낱말이 조사만 달라 다른 묶음으로 세지 않게 뗀다.
const PARTICLES =
  /(?:에서는|에서|으로는|으로|에게|까지|부터|처럼|보다|이나|에는|과는|와는|은|는|이|가|을|를|의|에|로|와|과|도|만)$/;
const STOP = new Set([
  '것',
  '수',
  '있다',
  '없다',
  '한다',
  '하는',
  '하지',
  '않는다',
  '않고',
  '때',
  '등',
  '및',
  '또는',
  '그',
  '이',
  '더',
  '안',
  '뒤',
  '전',
  '후',
  '모두',
  '각',
  '한',
]);

function words(text: string): string[] {
  return text
    .normalize('NFKC')
    .toLowerCase()
    .split(/[^\p{L}\p{N}-]+/u)
    .map((w) => (w.length > 2 ? w.replace(PARTICLES, '') : w))
    .filter((w) => w.length >= 2 && !STOP.has(w));
}

function findPhraseRepeats(rules: readonly RuleRef[], known: ReadonlySet<string>): RepeatedTerm[] {
  const hits = new Map<string, { slug: string }[]>();
  for (const r of rules) {
    const ws = words(r.text);
    const seen = new Set<string>();
    for (let i = 0; i + 1 < ws.length; i++) {
      const phrase = `${ws[i]} ${ws[i + 1]}`;
      if (seen.has(phrase) || known.has(normalizeForCompare(phrase))) continue;
      seen.add(phrase);
      hits.set(phrase, [...(hits.get(phrase) ?? []), { slug: r.slug }]);
    }
  }
  return [...hits.entries()]
    .map(([term, list]) => ({ term, definedBy: null, concepts: countByConcept(list, null) }))
    .filter((t) => t.concepts.length >= DEDUPE_PHRASE_MIN_CONCEPTS)
    .sort((a, b) => b.concepts.length - a.concepts.length || a.term.localeCompare(b.term))
    .slice(0, DEDUPE_MAX_PHRASES);
}

export function scanDuplicates(concepts: readonly Concept[], locale: Locale = 'ko'): DedupeReport {
  const prepared = prepareRules(concepts, locale);
  const allRules: RuleRef[] = concepts.flatMap((c) =>
    ruleSentences(c, locale).map((r) => ({ slug: c.slug, field: r.field, text: r.text }))
  );
  const defined = findDefinedTermRepeats(concepts, allRules);
  const known = new Set(definedTerms(concepts).keys());
  return {
    concepts: concepts.length,
    rules: allRules.length,
    pairs: findSimilarPairs(concepts, prepared),
    terms: [...defined, ...findPhraseRepeats(allRules, known)],
  };
}
