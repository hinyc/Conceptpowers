// @concept:concept-shape
// tests/concept/shape.test.ts
// 개념 문서 모양 경고(분류별 칸·길이 상한·규칙 속 이력)를 검증한다 — 모두 경고이며 품질 결격이 아니다.
// 검증 대상 규칙 ↔ 시나리오:
//  - concept-shape 제한[0] "용어·역할로만 분류된 개념에 허용·제한 칸을 쓰는 것" → 용어·역할만이면 허용·제한
//    칸에 경고
//  - 허용[3] "권한 개념에 행동·기능 개념과 같은 칸을 쓰는 것" / 허용[4] "분류가 둘 이상인 개념에 용어·역할의
//    칸과 행동·기능의 칸을 모두 쓰는 것"
//    → 권한·행동+용어 개념의 허용·제한·구성 칸은 경고하지 않는다
//  - 허용[2] "행동·기능 개념에도 불변 규칙 칸을 쓰는 것" → 행동 개념의 불변 규칙은 경고하지 않는다
//  - 제한[1] "분류에 정해진 칸 밖의 칸을 쓰는 것 — 모든 개념이 함께 쓰는 제목·분류·별칭·관련 개념 목록·코드
//    연결 목록, 존재 이유, 관리 대상, 작동 원리 한 문장, 상호작용 설명, 출처와, 뜻만 정하는 용어의 예시는
//    분류와 무관하게 둘 수 있다"
//    → 비유·기대 효과·비전·불편·절충·생애주기·앞뒤 관계는 경고 / 행동 개념의 예시·구성 목록은 경고
//    → 공통 칸(관리 대상·작동 원리·상호작용·관련 개념·코드 연결·출처·별칭)은 경고하지 않는다
//  - 제한[2] "칸마다 정해진 길이 상한을 넘겨 쓰는 것" → 규칙 한 문장·정의·개념 전체가 상한을 넘으면 경고
//  - 제한[3] "규칙 문장에 그 규칙을 정한 경위·날짜·이슈 번호 같은 이력을 넣는 것" → 근거 표기·날짜·이슈 번호에
//    경고
//  - 경고는 품질 통과(ok)를 바꾸지 않고 quality 전수 검사의 warned 수에 잡힌다
//  - 불변 "개념 사이의 사건 연결은 개념 문서가 아니라 … 기능의 맞물림에 둔다" + 제한 "분류에 없는 칸을 쓰는 것"
//    → 2판 개념의 sync 칸은 표기 결격이고 모양 검사도 분류 밖 칸으로 알린다(1판 행동 개념의 sync는 그대로)
//  - 불변 "훑을 때마다 지금 문서를 기준으로 반복된 규칙 … 길이 초과 칸 … 을 알린다" → 2판 작동 원리 여러 줄과
//    기준 줄을 모두 규칙 문장으로 읽는다
import { describe, it, expect, beforeEach } from 'vitest';
import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { findShapeWarnings, findRuleHistory, ruleSentences } from '../../src/concept/shape.js';
import { passwordKo, readDoc, withSection } from './v2Samples.js';
import { checkConceptQuality } from '../../src/concept/quality.js';
import {
  CONCEPT_MAX_CHARS,
  DEFINITION_MAX_CHARS,
  RULE_MAX_CHARS,
} from '../../src/concept/shapeLimits.js';
import { parseConcept } from '../../src/schema/concept.js';
import { runCli } from '../../src/cli.js';
import { scaffoldInit } from '../../src/init/scaffold.js';
import { writeConcept } from '../../src/store/conceptStore.js';

const base = (extra: Record<string, unknown> = {}) => ({
  slug: 'pay-rule',
  category: ['behavior'],
  title: '결제 규칙',
  description: { definition: '결제가 끝난 주문의 가격은 바뀌지 않는다' },
  purpose: { reason: '결제 금액이 나중에 달라지면 신뢰가 깨진다' },
  state: { managed: ['결제가 끝난 주문의 가격'] },
  actions: { restrict: ['결제가 끝난 주문의 가격을 바꾸는 것'], interaction: '환불은 따로 정한다' },
  principle: {
    immutableRules: ['결제가 끝나면 가격은 고정된다'],
    operationalPrinciple: '결제를 마치면 그 주문의 가격이 고정된다',
  },
  relations: { related: ['refund-rule'] },
  codeLinks: ['src/pay.ts'],
  aliases: ['결제 가격'],
  sources: [{ kind: 'decision', supports: '검사용 결정' }],
  ...extra,
});
const warn = (extra: Record<string, unknown> = {}, locale: 'ko' | 'en' = 'ko') =>
  findShapeWarnings(parseConcept(base(extra)), locale);

describe('분류별 칸', () => {
  it('공통 칸과 행동의 칸만 쓴 행동 개념은 경고가 없다 [허용: 행동 개념에도 불변 규칙]', () => {
    expect(warn()).toEqual([]);
  });

  it('용어·역할로만 분류된 개념의 허용·제한 칸에 경고한다 [제한: 용어·역할 개념의 허용·제한 칸]', () => {
    for (const category of [['term'], ['role'], ['term', 'role']]) {
      const w = warn({
        category,
        actions: { allow: ['허용하는 일 하나를 적는다'], restrict: ['막는 일 하나를 적는다'] },
        description: { definition: '정의', components: ['구성'], example: '예' },
      });
      expect(
        w.filter((x) => x.includes('허용·제한')),
        category.join('+')
      ).toHaveLength(2);
    }
  });

  it('권한 개념은 행동의 틀을 쓴다 — 허용·제한에 경고하지 않는다 [허용: 권한 개념에 행동 개념과 같은 칸]', () => {
    expect(warn({ category: ['permission'] })).toEqual([]);
  });

  it('분류가 둘이면 두 틀의 칸을 모두 쓸 수 있다 [허용: 분류가 둘 이상인 개념]', () => {
    expect(
      warn({
        category: ['behavior', 'term'],
        description: { definition: '정의', components: ['구성: 설명'], example: '예시' },
      })
    ).toEqual([]);
    expect(
      warn({
        category: ['permission', 'role'],
        description: { definition: '정의', components: ['구성'] },
      })
    ).toEqual([]);
  });

  it('분류 밖 칸(비유·기대 효과·비전·불편·절충·생애주기·앞뒤 관계)에 경고한다 [제한: 분류에 정해진 칸 밖]', () => {
    const w = warn({
      description: { definition: '정의', analogy: '비유' },
      purpose: { reason: '이유', benefits: ['효과'], vision: '비전', painPoints: ['불편'] },
      principle: {
        immutableRules: ['결제가 끝나면 가격은 고정된다'],
        operationalPrinciple: '결제를 마치면 그 주문의 가격이 고정된다',
        tradeoffs: '절충',
        lifecycle: ['단계'],
      },
      relations: { related: [], prev: 'a-rule', next: 'b-rule' },
    });
    for (const field of [
      'description.analogy',
      'purpose.benefits',
      'purpose.vision',
      'purpose.painPoints',
      'principle.tradeoffs',
      'principle.lifecycle',
      'relations.prev',
      'relations.next',
    ]) {
      expect(
        w.some((x) => x.includes(field)),
        field
      ).toBe(true);
    }
  });

  it('용어 예시·구성 목록은 용어(역할)의 칸이다 — 행동만인 개념에 쓰면 경고한다 [제한: 공통 칸 밖]', () => {
    const w = warn({ description: { definition: '정의', components: ['구성'], example: '예' } });
    expect(w.some((x) => x.includes('description.components'))).toBe(true);
    expect(w.some((x) => x.includes('description.example'))).toBe(true);
    // 역할 개념은 구성 목록을 쓰지만 예시는 용어의 칸이다
    const role = warn({
      category: ['role'],
      actions: {},
      description: { definition: '정의', components: ['구성'], example: '예' },
    });
    expect(role.some((x) => x.includes('description.components'))).toBe(false);
    expect(role.some((x) => x.includes('description.example'))).toBe(true);
  });
});

describe('길이 상한 [제한: 칸마다 정해진 길이 상한]', () => {
  it('규칙 한 문장이 상한을 넘으면 경고한다', () => {
    const long = '가'.repeat(RULE_MAX_CHARS + 1);
    const w = warn({ actions: { restrict: [long] } });
    expect(w.some((x) => x.includes('actions.restrict[0]') && x.includes('[길이]'))).toBe(true);
    expect(warn({ actions: { restrict: ['가'.repeat(RULE_MAX_CHARS)] } })).toEqual([]);
  });
  it('정의가 상한을 넘으면 경고한다', () => {
    const w = warn({ description: { definition: '가'.repeat(DEFINITION_MAX_CHARS + 1) } });
    expect(w.some((x) => x.includes('description.definition'))).toBe(true);
  });
  it('개념 전체가 상한을 넘으면 경고한다 — 출처·코드 연결은 세지 않는다', () => {
    const many = Array.from({ length: 80 }, (_, i) => `결제 규칙 ${i}번은 ${'나'.repeat(150)}`);
    expect(warn({ principle: { immutableRules: many } }).some((x) => x.includes('개념 전체'))).toBe(
      true
    );
    const sources = Array.from({ length: 100 }, (_, i) => ({
      kind: 'decision',
      supports: `${i} ${'다'.repeat(150)}`,
    }));
    expect(CONCEPT_MAX_CHARS).toBeLessThan(JSON.stringify(sources).length);
    expect(warn({ sources })).toEqual([]);
  });
});

describe('규칙 속 이력 [제한: 규칙 문장에 경위·날짜·이슈 번호]', () => {
  const cases: [string, string | null][] = [
    ['가격은 바뀌지 않는다 (근거: 9월 회의)', '근거:'],
    ['2026-10-13 결정에 따라 가격은 고정된다', '2026-10-13'],
    ['2026년 10월 결정으로 가격을 고정한다', '2026년 10월'],
    ['가격은 고정된다 — #114', '#114'],
    ['지라 12 요청으로 가격을 고정한다', '지라 12'],
    ['커밋 1aaa2c7 이후 가격은 고정된다', '커밋 1aaa2c7'],
    ['결제가 끝나면 가격은 고정된다', null],
    ['색상 코드 &#123;는 이력이 아니다', null],
  ];
  for (const [text, token] of cases) {
    it(`${text} → ${token ?? '없음'}`, () => {
      expect(findRuleHistory(text)).toBe(token);
    });
  }
  it('규칙 칸의 이력 표기는 경고로 잡힌다', () => {
    const w = warn({ actions: { restrict: ['가격을 바꾸는 것 (근거: 사용자 요청)'] } });
    expect(w.some((x) => x.startsWith('[이력]') && x.includes('actions.restrict[0]'))).toBe(true);
  });
  it('영어 문구도 있다', () => {
    const w = warn({ actions: { restrict: ['가격을 바꾸는 것 (근거: 요청)'] } }, 'en');
    expect(w[0]).toMatch(/^\[history\]/);
  });
});

describe('품질 보고와의 관계', () => {
  it('모양 경고는 품질 통과(ok)를 바꾸지 않는다 — 결격이 아니다', () => {
    const r = checkConceptQuality(
      parseConcept(base({ purpose: { reason: '이유', vision: '비전' } }))
    );
    expect(r.ok).toBe(true);
    expect(r.warnings.some((x) => x.includes('purpose.vision'))).toBe(true);
  });

  it('quality 전수 검사의 warned 수에 잡힌다', async () => {
    const root = await mkdtemp(join(tmpdir(), 'cp-shape-'));
    await scaffoldInit(root, { locale: 'ko' });
    await writeConcept(root, base());
    await writeConcept(
      root,
      base({ slug: 'noisy-rule', aliases: [], purpose: { reason: '이유', vision: '비전' } })
    );
    let output = '';
    const code = await runCli(['quality', '--root', root], (s) => {
      output += s;
    });
    const report = JSON.parse(output);
    expect(code).toBe(0);
    expect(report.failed).toBe(0);
    expect(report.warned).toBe(1);
  });
});

describe('2판 개념의 모양', () => {
  const SYNC = [{ name: 'x', when: '설정(u, p)', then: ['확인(u, p)'] }];

  it('2판 개념의 sync 칸은 결격이고 모양 검사도 분류 밖 칸으로 알린다', () => {
    const c = readDoc({ ...passwordKo, sync: SYNC });
    const r = checkConceptQuality(c);
    expect(r.ok).toBe(false);
    expect(r.deficiencies).toContain(
      'sync:1 — 2판 개념에는 맞물림(sync) 칸이 없습니다 — 기능의 맞물림에 적습니다'
    );
    expect(findShapeWarnings(c)).toContain(
      '[모양] 분류에 정해진 칸 밖의 칸을 씁니다 — sync. 공통 칸이나 분류에 맞는 칸으로 옮기거나 지우는 것을 검토하세요.'
    );
  });

  it('1판 행동 개념의 sync 칸은 그대로 분류 안의 칸이다', () => {
    const c = parseConcept(
      base({ notationVersion: 1, sync: [{ name: 'x', when: '가(a)', then: ['나(a)'] }] })
    );
    expect(findShapeWarnings(c).some((w) => w.includes('— sync.'))).toBe(false);
  });

  it('2판 작동 원리 여러 줄과 기준 줄을 모두 규칙 문장으로 읽는다', () => {
    const doc = {
      ...withSection(passwordKo, 'actions', { allow: ['설정(u, p) 조건: 충분히강함(p)'] }),
      state: { managed: ['비밀번호: 사용자 → 문자열', 'plain: 충분히강함: 여덟 글자 이상이다'] },
    };
    const fields = ruleSentences(readDoc(doc)).map((r) => r.field);
    expect(fields).toEqual(
      expect.arrayContaining([
        'principle.operationalPrinciple[0]',
        'principle.operationalPrinciple[1]',
        'state.managed[1]',
        'actions.signatures[1]',
      ])
    );
    const long = '확인(u, p) → 맞음 '.repeat(20).trim();
    const warnings = findShapeWarnings(
      readDoc(
        withSection(passwordKo, 'principle', { operationalPrinciple: ['확인(u, p) → 맞음', long] })
      )
    );
    expect(warnings.some((w) => w.includes('principle.operationalPrinciple[1]'))).toBe(true);
  });
});
