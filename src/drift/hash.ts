// @concept:drift-reconcile @concept:feature-spec-bridge
import { createHash } from 'node:crypto';
import type { Concept } from '../schema/concept.js';
import type { Feature } from '../schema/feature.js';
import { featureContract } from '../feature/notation.js';
import { notationEntries, type NotationEntry } from '../concept/notation.js';

// 2판부터 역할 경계(interaction)를 제외하고, 3판부터 관리 대상과 작동 원리를 포함한다.
// 4판은 원자 여부·형식 규칙·타입 매개변수·시그니처·sync의 계약을 구별한다.
// 5판은 형식 항목의 언어 무관 표시를 쓰고, 개념 간 연결은 기능의 계약에서만 다룬다.
export const CONTRACT_HASH_VERSION = 5;

function fingerprint(version: number, serialized: string): string {
  const digest = createHash('sha256').update(serialized).digest('hex').slice(0, 12);
  return `${version}:${digest}`;
}

export function featureHash(feature: Feature): string {
  return fingerprint(CONTRACT_HASH_VERSION, featureContract(feature));
}

function value(entry: NotationEntry, format: 'normalized' | 'ir') {
  if (!entry.formal) return entry.text;
  return entry.parsed ? { formal: entry.parsed[format] } : { invalid: entry.text };
}

function conceptHash(c: Concept, version: 4 | 5): string {
  const entries = notationEntries(c);
  const list = (kind: NotationEntry['kind']) =>
    entries
      .filter((e) => e.kind === kind)
      .map((e) => value(e, version === 4 ? 'normalized' : 'ir'));
  const sync = new Map(
    entries
      .filter((e) => version === 4 && e.field.startsWith('sync['))
      .map((e) => [e.field, value(e, 'normalized')])
  );
  // 4판 평문 계약은 3판과 JSON 키 순서·타입·값까지 동일하게 직렬화한다.
  // 따라서 3판 기록은 접두만 옮겨 대조할 수 있고, 형식으로 전환한 항목은 객체라 평문과 구별된다.
  const contract = {
    definition: c.description.definition,
    components: c.description.components,
    managed: list('managed'),
    allow: list('allow'),
    restrict: list('restrict'),
    immutableRules: list('immutableRules'),
    // 5판은 표기 판에 상관없이 장면 목록을 쓴다.
    operationalPrinciple:
      version === 5 || c.notationVersion === 2
        ? list('operationalPrinciple')
        : list('operationalPrinciple')[0],
    lifecycle: c.principle.lifecycle,
    reason: c.purpose.reason,
    atomic: (version === 4 && c.atomic) || undefined,
    typeParameters: c.typeParameters?.length
      ? c.typeParameters.map((t) => t.normalize('NFC'))
      : undefined,
    signatures: c.actions.signatures?.length ? list('signatures') : undefined,
    sync:
      version === 4 && c.sync?.length
        ? c.sync.map(({ then }, i) => ({
            when: sync.get(`sync[${i}].when`),
            where: sync.get(`sync[${i}].where`),
            then: then.map((_, j) => sync.get(`sync[${i}].then[${j}]`)),
          }))
        : undefined,
  };
  return fingerprint(version, JSON.stringify(contract));
}

export function contractHash(c: Concept): string {
  return conceptHash(c, CONTRACT_HASH_VERSION);
}

export function contractHashV4(c: Concept): string {
  return conceptHash(c, 4);
}

// 3판은 평문 계약만 있다. 4판 방식으로 다시 계산해야 새 형식 규칙이나 선언을 놓치지 않는다.
// 5판 값에서 접두만 바꾸면 열린 어긋남과 낡은 증빙을 구분할 수 없다.
export function sameContractHash(recorded: string, current: string, concept?: Concept): boolean {
  if (recorded === current) return true;
  if (!recorded.startsWith('3:') && !recorded.startsWith('4:')) return false;
  const legacy = '4:' + recorded.slice(2);
  if (current.startsWith('4:')) return current === legacy;
  return (
    !!concept &&
    current.startsWith('5:') &&
    contractHashV4(concept) === legacy &&
    contractHash(concept) === current
  );
}

// 지문 문자열에서 판을 읽는다. 접두가 없는 옛 지문은 1판이다.
export function hashVersion(hash: string): number {
  const m = /^(\d+):/.exec(hash);
  return m ? Number(m[1]) : 1;
}
