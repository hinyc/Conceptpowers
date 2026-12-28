// @concept:feature-spec-bridge @concept:globally-unique-slug
import { notationEntries } from '../concept/notation.js';
import {
  NotationError,
  parseNotation,
  type NotationDeclaration,
  type ParsedNotation,
} from '../concept/notationParser.js';
import { notationMessage } from '../concept/notationMessages.js';
import type { Concept } from '../schema/concept.js';
import type { Feature } from '../schema/feature.js';
import type { Locale } from '../schema/initConfig.js';
import { parseLine, syncKey, type FeatureKind } from './notation.js';

export { featureContract } from './notation.js';

export interface FeatureIssue {
  field: string;
  position: number;
  message: string;
  code: string;
  severity: 'error' | 'warning';
}

function declarations(feature: Feature, concepts: readonly Concept[]) {
  const members = new Map<string, Map<string, NotationDeclaration>>();
  const constants = new Set<string>();
  for (const concept of concepts) {
    if (!feature.concepts.includes(concept.slug)) continue;
    const byName = new Map<string, NotationDeclaration>();
    for (const entry of notationEntries(concept)) {
      for (const declaration of entry.parsed?.declared ?? []) {
        byName.set(declaration.name, declaration);
        for (const word of declaration.constants) constants.add(word);
      }
    }
    members.set(concept.slug, byName);
  }
  return { members, constants };
}

export function checkFeature(
  feature: Feature,
  concepts: readonly Concept[],
  peers: readonly Feature[] = [],
  locale: Locale = 'ko'
): FeatureIssue[] {
  if (feature.notationVersion !== 2) return [];
  const ko = locale === 'ko';
  const syntax: FeatureIssue[] = [];
  const problems: FeatureIssue[] = [];
  const warnings: FeatureIssue[] = [];
  function issue(field: string, offset: number, code: string, message: string, list = problems) {
    list.push({
      field,
      position: offset + 1,
      code,
      message,
      severity: list === warnings ? 'warning' : 'error',
    });
  }
  if (!feature.notationLanguage) {
    issue('notationLanguage', 0, 'E_LANGUAGE', notationMessage('E_LANGUAGE', [], locale));
    return problems;
  }
  const { members, constants } = declarations(feature, concepts);
  const aliases = new Map<string, string>();
  for (const [raw, slug] of Object.entries(feature.conceptNames ?? {})) {
    const field = 'conceptNames.' + raw;
    const name = raw.normalize('NFC');
    let valid = false;
    try {
      const parsed = parseNotation('typeParameters', raw, {
        version: 2,
        language: feature.notationLanguage,
        mode: 'feature',
      });
      valid = parsed.ir === name && !aliases.has(name);
    } catch (e) {
      if (!(e instanceof NotationError)) throw e;
    }
    if (!valid)
      issue(
        field,
        0,
        'E_BAD_CONCEPT_NAME',
        ko ? `부르는 이름 ${raw}이 이름 규칙에 맞지 않습니다` : `${raw} is not a valid name`
      );
    if (!feature.concepts.includes(slug))
      issue(
        field,
        0,
        'E_NAME_NOT_IN_CONCEPTS',
        ko
          ? `${raw}의 이름표 ${slug}가 concepts에 없습니다`
          : `Slug ${slug} of ${raw} is not in concepts`
      );
    aliases.set(name, slug);
  }

  function line(
    field: string,
    kind: FeatureKind,
    text: string,
    bound: ReadonlySet<string>
  ): string[] {
    if (text.startsWith('plain: ')) {
      issue(
        field,
        0,
        'E_PLAIN_IN_FEATURE',
        ko ? '기능에는 평문 항목을 쓰지 않습니다' : 'Features have no plain entries',
        syntax
      );
      return [];
    }
    let parsed: ParsedNotation;
    try {
      parsed = parseLine(feature, kind, text);
    } catch (e) {
      if (!(e instanceof NotationError)) throw e;
      issue(field, e.offset, e.code, notationMessage(e.code, e.detail, locale), syntax);
      return [];
    }
    // 파서가 반환한 원문 순서대로 이름별 첫 지점만 알린다.
    const seen = new Set<string>();
    function report(offset: number, code: string, name: string, message: string) {
      const key = code + ':' + name;
      if (!seen.has(key)) issue(field, offset, code, message);
      seen.add(key);
    }
    for (const { target, name, arity, offset, nameOffset } of parsed.calls) {
      if (!target) {
        report(
          offset,
          'E_UNDOTTED_CALL',
          name,
          ko
            ? '기능은 쓰는 개념의 행동·상태만 부릅니다 — 이름.행동(…)'
            : 'Features only call actions or states of used concepts — name.action(…)'
        );
        continue;
      }
      const slug = aliases.get(target);
      if (!slug) {
        report(
          offset,
          'E_UNDECLARED_NAME',
          target,
          ko ? `선언되지 않은 이름 ${target}` : `Undeclared name ${target}`
        );
        continue;
      }
      const full = target + '.' + name;
      const member = members.get(slug)?.get(name);
      if (!member) {
        report(
          nameOffset,
          'E_UNKNOWN_MEMBER',
          full,
          ko
            ? `${target}(이름표 ${slug})에 ${name}라는 행동·상태가 없습니다`
            : `${target} (${slug}) has no action or state ${name}`
        );
        continue;
      }
      if (arity !== member.arity)
        report(
          offset,
          'E_ARITY',
          full,
          ko
            ? `${full}은 인자 ${member.arity}개를 받습니다 (${arity}개)`
            : `${full} takes ${member.arity} arguments (got ${arity})`
        );
      if ((kind === 'when' || kind === 'then') && member.kind !== 'action')
        report(
          nameOffset,
          'E_NOT_ACTION',
          full,
          ko ? '언제·그러면에는 행동을 부릅니다' : 'when/then must call an action'
        );
      if (kind === 'where' && member.kind !== 'state')
        report(
          nameOffset,
          'E_NOT_STATE',
          full,
          ko ? '조건에는 상태를 부릅니다' : 'where must read a state'
        );
    }
    const required = kind === 'where' ? parsed.predicates : kind === 'then' ? parsed.names : [];
    for (const { name, offset } of required) {
      if (!bound.has(name) && !(kind === 'then' && constants.has(name)))
        report(
          offset,
          'E_UNBOUND_NAME',
          name,
          ko
            ? `이름 ${name}이 언제·조건에서 묶이지 않았습니다`
            : `Name ${name} is not bound by when or where`
        );
    }
    return parsed.bound;
  }

  const others = new Map<string, string>();
  for (const peer of peers) {
    if (peer.slug === feature.slug || peer.notationVersion !== 2) continue;
    for (const sync of peer.syncs ?? []) others.set(syncKey(peer, sync), peer.slug);
  }
  const names = new Set<string>();
  for (const [i, sync] of (feature.syncs ?? []).entries()) {
    const field = `syncs[${i}]`;
    const name = sync.name.trim().normalize('NFC');
    if (!name || names.has(name) || /[\r\n]/.test(sync.name))
      issue(
        field + '.name',
        0,
        'E_SYNC_NAME',
        ko ? '비어 있거나 중복된 이름입니다' : 'Empty or duplicate name'
      );
    names.add(name);
    const bound = new Set(line(field + '.when', 'when', sync.when, new Set()));
    if (sync.where !== undefined) {
      for (const word of line(field + '.where', 'where', sync.where, bound)) bound.add(word);
    }
    if (!sync.then.length)
      issue(
        field + '.then',
        0,
        'E_EMPTY_THEN',
        ko ? '호출이 하나 이상 필요합니다' : 'Expected at least one call'
      );
    sync.then.forEach((text, j) => line(`${field}.then[${j}]`, 'then', text, bound));
    const peer = others.size ? others.get(syncKey(feature, sync)) : undefined;
    if (peer)
      issue(
        field + '.name',
        0,
        'W_SYNC_REPEATED',
        ko
          ? `같은 맞물림이 기능 ${peer}에도 있습니다`
          : `The same sync also appears in feature ${peer}`,
        warnings
      );
  }
  feature.operationalPrinciple?.forEach((text, i) =>
    line(`operationalPrinciple[${i}]`, 'operationalPrinciple', text, new Set())
  );
  return [...syntax, ...problems, ...warnings];
}
