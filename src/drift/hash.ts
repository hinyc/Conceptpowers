// @concept:drift-reconcile
import { createHash } from 'node:crypto';
import type { Concept } from '../schema/concept.js';
import { notationEntries, type NotationEntry } from '../concept/notation.js';

// 2판부터 역할 경계(interaction)를 제외하고, 3판부터 관리 대상과 작동 원리를 포함한다.
// 4판은 원자 여부·형식 규칙·타입 매개변수·시그니처·sync의 계약을 구별한다.
export const CONTRACT_HASH_VERSION = 4;

function value(entry: NotationEntry): string | { formal: string } | { invalid: string } {
  if (!entry.formal) return entry.text;
  return entry.parsed ? { formal: entry.parsed.normalized } : { invalid: entry.text };
}

export function contractHash(c: Concept): string {
  const entries = notationEntries(c);
  const list = (kind: NotationEntry['kind']) => entries.filter((e) => e.kind === kind).map(value);
  const sync = new Map(
    entries.filter((e) => e.field.startsWith('sync[')).map((e) => [e.field, value(e)])
  );
  // 평문 계약은 3판과 JSON 키 순서·타입·값까지 동일하게 직렬화한다.
  // 따라서 3판 기록은 접두만 옮겨 대조할 수 있고, 형식으로 전환한 항목은 객체라 평문과 구별된다.
  const contract = {
    definition: c.description.definition,
    components: c.description.components,
    managed: list('managed'),
    allow: list('allow'),
    restrict: list('restrict'),
    immutableRules: list('immutableRules'),
    // 1판·판 표시 없는 문서는 4판 값 그대로 한 줄, 2판은 여러 줄 전체(호환 약속 없음).
    operationalPrinciple:
      c.notationVersion === 2 ? list('operationalPrinciple') : list('operationalPrinciple')[0],
    lifecycle: c.principle.lifecycle,
    reason: c.purpose.reason,
    atomic: c.atomic || undefined,
    typeParameters: c.typeParameters?.length
      ? c.typeParameters.map((t) => t.normalize('NFC'))
      : undefined,
    signatures: c.actions.signatures?.length ? list('signatures') : undefined,
    sync: c.sync?.length
      ? c.sync.map(({ then }, i) => ({
          when: sync.get(`sync[${i}].when`),
          where: sync.get(`sync[${i}].where`),
          then: then.map((_, j) => sync.get(`sync[${i}].then[${j}]`)),
        }))
      : undefined,
  };
  const digest = createHash('sha256').update(JSON.stringify(contract)).digest('hex').slice(0, 12);
  return `${CONTRACT_HASH_VERSION}:${digest}`;
}

// 3→4만 평문 계약을 그대로 인식한다. 이전 판끼리 혹은 알 수 없는 판은 호환시키지 않는다.
export function sameContractHash(recorded: string, current: string): boolean {
  return (
    recorded === current || (recorded.startsWith('3:') && current === '4:' + recorded.slice(2))
  );
}

// 지문 문자열에서 판을 읽는다. 접두가 없는 옛 지문은 1판이다.
export function hashVersion(hash: string): number {
  const m = /^(\d+):/.exec(hash);
  return m ? Number(m[1]) : 1;
}
