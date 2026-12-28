// @concept:settled-status @concept:concept-provenance
// 품질 최소치(checkConceptQuality)를 검증한다.
// 검증 대상 규칙 ↔ 시나리오:
//  - settled-status 불변 "초록이 되려면 두 가지가 갖춰져야 한다 — 관리하는 대상·작동 원리·지킬 수
//    있는 규칙이 실제로 적혀 있을 것(품질 최소치), …"
//    → 규칙 0개면 결격 / 10자 이상 규칙이 하나라도 있으면 통과 / trim 후 10자 미만이면 결격
//    → 관리 대상이 비면 결격 / 작동 원리가 비거나 너무 짧으면 결격
//    → term 단독 카테고리는 규칙·관리 대상·작동 원리 대신 example을 요구
//    → term+behavior 복합은 규칙을 요구
//  - concept-provenance 불변 "모든 개념은 근거를 하나 이상 밝힌다"
//    → sources가 비면 결격 / 사람의 결정(decision) 하나만 있어도 근거 결격은 없다
//    → term 단독 개념도 근거를 요구한다 (용어도 어디선가 왔다)
//  - "입력 개념 객체를 변경하지 않는다"는 개념 규칙이 아니라 이 함수가 순수 함수라는 계약이다.
//  - concept-shape 불변 "규칙 칸은 모두 형식 표기로 쓴다. 형식 항목이 … 판정 이름을 부르면 … 판단 기준을 평문 한
//    줄로 적고, 규칙 칸의 평문은 이 기준 줄뿐이다" + concept-scope 불변 "개념에는 자기가 관리하는 대상과 그 대상을
//    바꾸는 행동이 각각 하나 이상 있다"
//    → 2판 기준 줄은 관리 대상·강제 규칙으로 세지 않고 짧아도 "rule too short"가 아니다
//    → 명세 11-1 비밀번호 견본은 품질 하한을 통과한다, 같은 문서에 글.삭제(글)을 넣으면 맞물림 안내와 함께 결격
//  - settled-status 불변 "… 새 판 기준에만 어긋난 것으로는 승격을 막지 않는다" + 결격과 경고를 나눔
//    → 표기 경고(인자 개수)는 quality 경고로 싣고 통과 여부를 바꾸지 않는다
import { describe, it, expect } from 'vitest';
import { checkConceptQuality } from '../../src/concept/quality.js';
import { parseConcept, parseStoredConcept } from '../../src/schema/concept.js';
import { passwordKo, readDoc, withSection } from './v2Samples.js';

// 기본 픽스처에 근거 하나를 둔다 — 근거 규칙은 아래 전용 시나리오에서만 검증하고,
// 나머지 시나리오는 각자의 규칙 하나만 결격으로 잡히게 한다.
const ONE_SOURCE = [{ kind: 'decision', locator: '2026-09-12', supports: '검사용 결정' }];

function makeConcept(over: Record<string, unknown> = {}) {
  return parseConcept({
    slug: 'test-quality',
    category: ['behavior'],
    title: 'T',
    description: { definition: '정의' },
    purpose: { reason: '이유' },
    state: { managed: ['검사 결과'] },
    actions: { allow: [], restrict: [] },
    principle: { immutableRules: [], operationalPrinciple: '개념을 넣으면 결격 목록이 나온다' },
    sources: ONE_SOURCE,
    ...over,
  });
}

describe('checkConceptQuality', () => {
  it.each([true, false])(
    '1판의 평문 규칙과 atomic=%s·기능 분류는 이전 안내만 한다 [규칙: 옛 판 기준으로 승격]',
    (atomic) => {
      const c = makeConcept({
        notationVersion: 1,
        atomic,
        category: ['behavior', 'feature'],
        actions: {
          allow: ['plain: 검사 대상이 있으면 확인할 수 있다', 'formal: 확인(대상)'],
          restrict: ['결과가 나온 뒤에는 바꾸지 못한다'],
        },
        principle: {
          immutableRules: ['검사 결과는 항상 같은 대상에 속한다'],
          operationalPrinciple: '대상을 확인하면 결과가 나온다',
        },
      });
      for (const locale of ['ko', 'en'] as const) {
        const r = checkConceptQuality(c, [], locale);
        expect(r.ok).toBe(true);
        const migration = r.warnings.filter((w) =>
          w.includes(locale === 'ko' ? '2판' : 'version 2')
        );
        expect(migration.map((w) => w.split(' — ')[0]).sort()).toEqual(
          [
            'atomic:1',
            'category[1]:1',
            'state.managed[0]:1',
            'actions.allow[0]:8',
            'actions.restrict[0]:1',
            'principle.immutableRules[0]:1',
            'principle.operationalPrinciple:1',
          ].sort()
        );
        expect(migration.join(' ')).toContain('behavior');
      }
    }
  );

  it('1판 용어의 빈 작동 원리와 설명은 이전할 평문 규칙이 아니다', () => {
    const c = makeConcept({
      notationVersion: 1,
      category: ['term'],
      state: {},
      principle: {},
      description: { definition: '뜻', example: '예시' },
    });
    expect(checkConceptQuality(c).warnings).toEqual([]);
    const stored = parseStoredConcept({ ...c, sync: [] });
    expect(checkConceptQuality(stored, [], 'en')).toMatchObject({
      ok: true,
      warnings: [expect.stringContaining('sync:1 — Remove the sync field')],
    });
  });

  it('규칙 0개(allow/restrict/immutableRules 모두 빈)면 결격', () => {
    const r = checkConceptQuality(makeConcept());
    expect(r.ok).toBe(false);
    expect(r.deficiencies).toHaveLength(1);
  });

  it('10자 이상 규칙이 1개라도 있으면 통과', () => {
    const r = checkConceptQuality(
      makeConcept({
        principle: {
          immutableRules: ['결제 완료 후 가격 칸은 바꾸지 못한다'],
          operationalPrinciple: '결제를 마치면 가격이 잠긴다',
        },
      })
    );
    expect(r).toEqual({ ok: true, deficiencies: [], warnings: [] });
  });

  it('규칙이 있어도 trim 후 10자 미만이면 결격', () => {
    const r = checkConceptQuality(
      makeConcept({
        actions: { allow: ['  짧다  '] },
      })
    );
    expect(r.ok).toBe(false);
    // 짧은 규칙 결격 + (유효 규칙이 그것뿐이라도 존재는 하므로) 규칙-부재 결격은 없음
    expect(r.deficiencies).toHaveLength(1);
  });

  it('관리 대상이 비면 결격 — 개념은 자기가 관리하는 대상을 가진다', () => {
    const r = checkConceptQuality(
      makeConcept({
        state: { managed: [] },
        principle: {
          immutableRules: ['결제 완료 후 가격 칸은 바꾸지 못한다'],
          operationalPrinciple: '결제를 마치면 가격이 잠긴다',
        },
      })
    );
    expect(r.ok).toBe(false);
    expect(r.deficiencies.join(' ')).toContain('state.managed');
  });

  it('빈 문자열만 든 관리 대상은 적힌 것으로 치지 않는다', () => {
    const r = checkConceptQuality(
      makeConcept({
        state: { managed: ['  '] },
        principle: {
          immutableRules: ['결제 완료 후 가격 칸은 바꾸지 못한다'],
          operationalPrinciple: '결제를 마치면 가격이 잠긴다',
        },
      })
    );
    expect(r.ok).toBe(false);
    expect(r.deficiencies.join(' ')).toContain('state.managed');
  });

  it('작동 원리가 비면 결격 — 전형적인 한 장면이 있어야 한다', () => {
    const r = checkConceptQuality(
      makeConcept({
        principle: { immutableRules: ['결제 완료 후 가격 칸은 바꾸지 못한다'] },
      })
    );
    expect(r.ok).toBe(false);
    expect(r.deficiencies.join(' ')).toContain('operationalPrinciple');
  });

  it('작동 원리가 10자 미만이면 결격', () => {
    const r = checkConceptQuality(
      makeConcept({
        principle: {
          immutableRules: ['결제 완료 후 가격 칸은 바꾸지 못한다'],
          operationalPrinciple: '   짧다   ',
        },
      })
    );
    expect(r.ok).toBe(false);
    expect(r.deficiencies.join(' ')).toContain('operationalPrinciple');
  });

  it('term 단독 카테고리는 규칙·관리 대상·작동 원리 대신 example을 요구', () => {
    const noExample = checkConceptQuality(
      makeConcept({ category: ['term'], state: { managed: [] }, principle: {} })
    );
    expect(noExample.ok).toBe(false);
    const withExample = checkConceptQuality(
      makeConcept({
        category: ['term'],
        state: { managed: [] },
        principle: {},
        description: { definition: '정의', example: '사용 예시 문장' },
      })
    );
    expect(withExample.ok).toBe(true);
  });

  it('term + behavior 복합 카테고리는 규칙을 요구(term 예외는 단독일 때만)', () => {
    const r = checkConceptQuality(
      makeConcept({
        category: ['term', 'behavior'],
        description: { definition: '정의', example: '예시' },
      })
    );
    expect(r.ok).toBe(false);
  });

  it('입력 개념 객체를 변경하지 않는다(불변)', () => {
    const c = makeConcept();
    const before = JSON.stringify(c);
    checkConceptQuality(c);
    expect(JSON.stringify(c)).toBe(before);
  });

  it('근거(sources)가 비면 결격 — 모든 개념은 근거를 하나 이상 밝힌다', () => {
    const r = checkConceptQuality(
      makeConcept({
        sources: [],
        principle: {
          immutableRules: ['결제 완료 후 가격 칸은 바꾸지 못한다'],
          operationalPrinciple: '결제를 마치면 가격이 잠긴다',
        },
      })
    );
    expect(r.ok).toBe(false);
    expect(r.deficiencies).toHaveLength(1);
    expect(r.deficiencies[0]).toContain('sources');
  });

  it('사람의 결정(decision) 하나만 있어도 근거 결격은 없다 — 위조 방지 출구', () => {
    const r = checkConceptQuality(
      makeConcept({
        sources: [{ kind: 'decision', locator: '2026-09-12 설계 대화', supports: '사람이 정했다' }],
        principle: {
          immutableRules: ['결제 완료 후 가격 칸은 바꾸지 못한다'],
          operationalPrinciple: '결제를 마치면 가격이 잠긴다',
        },
      })
    );
    expect(r).toEqual({ ok: true, deficiencies: [], warnings: [] });
  });

  it('term 단독 개념도 근거를 요구한다 — 용어도 어디선가 왔다', () => {
    const r = checkConceptQuality(
      makeConcept({
        category: ['term'],
        state: { managed: [] },
        principle: {},
        description: { definition: '정의', example: '사용 예시 문장' },
        sources: [],
      })
    );
    expect(r.ok).toBe(false);
    expect(r.deficiencies.join(' ')).toContain('sources');
  });
});

describe('2판 개념의 품질 하한', () => {
  const quality = (doc: Record<string, unknown>) => checkConceptQuality(readDoc(doc));
  const has = (list: readonly string[], prefix: string) => list.some((d) => d.startsWith(prefix));

  it('명세 11-1 ko 비밀번호 견본은 품질 하한을 통과한다 (결격 0, 경고 0)', () => {
    expect(quality(passwordKo)).toEqual({ ok: true, deficiencies: [], warnings: [] });
  });

  it('같은 문서에 글.삭제(글)을 넣으면 "개념 사이 연결은 기능의 맞물림에" 결격이다', () => {
    const r = quality(withSection(passwordKo, 'actions', { allow: ['글.삭제(글)'] }));
    expect(r.ok).toBe(false);
    const dotted = r.deficiencies.find((d) => d.startsWith('actions.allow[0]:1 — '));
    expect(dotted).toContain('글.삭제');
    expect(dotted).toContain('개념 사이 연결은 기능의 맞물림에');
  });

  it('기준 줄만 있는 관리 대상은 관리 대상으로 세지 않는다', () => {
    const doc = withSection(passwordKo, 'state', {
      managed: ['plain: 비밀번호: 사용자마다 정한 글자열이다'],
    });
    expect(has(quality(doc).deficiencies, 'no managed state')).toBe(true);
    expect(has(quality(passwordKo).deficiencies, 'no managed state')).toBe(false);
  });

  it('기준 줄만 있는 규칙 칸은 강제 규칙으로 세지 않는다', () => {
    const doc = {
      ...withSection(passwordKo, 'actions', {
        restrict: [],
        allow: ['plain: 충분히강함: 여덟 글자 이상이고 글자 종류가 둘 이상이다'],
      }),
      principle: { ...(passwordKo.principle as object), immutableRules: [] },
    };
    expect(has(quality(doc).deficiencies, 'no enforceable rule')).toBe(true);
  });

  it('작동 원리 결격 문구는 판의 기준을 말한다 — 2판은 형식 장면 한 줄, 1판은 글자 수', () => {
    const principle = (r: { deficiencies: readonly string[] }) =>
      r.deficiencies.filter((d) => d.startsWith('no operational principle'));
    const v2 = quality(withSection(passwordKo, 'principle', { operationalPrinciple: [] }));
    expect(principle(v2)).toEqual([
      'no operational principle: principle.operationalPrinciple must have at least one formal scene line (criterion lines do not count)',
    ]);
    const v1 = checkConceptQuality(
      makeConcept({
        principle: { immutableRules: ['결제 완료 후 가격 칸은 바꾸지 못한다'] },
      })
    );
    expect(principle(v1)).toEqual([
      'no operational principle: principle.operationalPrinciple must describe one archetypal scenario (>= 10 chars after trim)',
    ]);
  });

  it('짧은 기준 줄에 "rule too short"를 걸지 않는다', () => {
    const doc = withSection(passwordKo, 'actions', {
      allow: ['확인(u, p) 조건: 잠김(u)', 'plain: 잠김: 잠긴다'],
    });
    const r = quality(doc);
    expect(has(r.deficiencies, 'rule too short')).toBe(false);
    expect(r.ok).toBe(true);
  });

  it('표기 경고(인자 개수)는 quality 경고로 싣고 통과 여부를 바꾸지 않는다', () => {
    const doc = withSection(passwordKo, 'principle', {
      immutableRules: ['설정(u) 뒤: 비밀번호(u) = p'],
    });
    const r = quality(doc);
    expect(r.ok).toBe(true);
    expect(r.warnings).toEqual([
      'principle.immutableRules[0]:1 — 설정은 인자 2개를 받습니다 (1개)',
    ]);
    expect(checkConceptQuality(readDoc(doc), [], 'en').warnings).toEqual([
      'principle.immutableRules[0]:1 — 설정 takes 2 arguments (got 1)',
    ]);
  });
});
