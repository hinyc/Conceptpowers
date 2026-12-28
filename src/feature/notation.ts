// @concept:feature-spec-bridge @concept:settled-status
import { NotationError, parseNotation, type ParsedNotation } from '../concept/notationParser.js';
import type { Feature, FeatureSync } from '../schema/feature.js';

export type FeatureKind = 'when' | 'where' | 'then' | 'operationalPrinciple';

export function parseLine(feature: Feature, kind: FeatureKind, text: string): ParsedNotation {
  if (text.startsWith('formal: ')) throw new NotationError(0, 'formal: ', 'E_LEGACY_PREFIX');
  return parseNotation(kind, text, {
    version: 2,
    mode: 'feature',
    language: feature.notationLanguage,
  });
}

function irOf(feature: Feature, kind: FeatureKind, text: string): string {
  try {
    return parseLine(feature, kind, text).ir;
  } catch (e) {
    if (!(e instanceof NotationError)) throw e;
    // 손으로 고친 문법 오류도 원문이 다르면 같은 계약으로 보지 않는다.
    return '#invalid: ' + text;
  }
}

function syncIr(feature: Feature, sync: FeatureSync) {
  return [
    irOf(feature, 'when', sync.when),
    sync.where === undefined ? null : irOf(feature, 'where', sync.where),
    sync.then.map((line) => irOf(feature, 'then', line)),
  ];
}

// 중복 검사는 기능마다 다른 부르는 이름을 실제 이름표로 바꾼다. 따옴표 안의 글은 그대로 둔다.
export function syncKey(feature: Feature, sync: FeatureSync): string {
  const aliases = new Map(
    Object.entries(feature.conceptNames ?? {}).map(([name, slug]) => [name.normalize('NFC'), slug])
  );
  const replace = (line: string) =>
    line.replace(/"(?:[^"\\]|\\.)*"|([\p{L}_][\p{L}\p{M}\p{N}_]*) (?=\. )/gu, (match, name) =>
      name && aliases.has(name) ? '@' + aliases.get(name) + ' ' : match
    );
  return JSON.stringify(syncIr(feature, sync), (_, value) =>
    typeof value === 'string' ? replace(value) : value
  );
}

export function featureContract(feature: Feature): string {
  return JSON.stringify({
    purpose: feature.purpose ?? '',
    concepts: [...feature.concepts].sort(),
    conceptNames: Object.entries(feature.conceptNames ?? {})
      .map(([name, slug]) => [name.normalize('NFC'), slug])
      .sort(),
    syncs: (feature.syncs ?? []).map((sync) => syncIr(feature, sync)),
    operationalPrinciple: (feature.operationalPrinciple ?? []).map((line) =>
      irOf(feature, 'operationalPrinciple', line)
    ),
  });
}
