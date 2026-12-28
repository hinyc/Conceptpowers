// @concept:concept-shape
// tests/concept/dedupe.test.ts
// 개념 문서 중복 탐지(dedupe-scan)를 검증한다 — 찾아 알릴 뿐 고치지 않는다.
// 검증 대상 규칙 ↔ 시나리오:
//  - 허용 "정리 기능이 개념 문서를 훑어 여러 개념에 반복된 규칙 … 을 찾아 알리는 것"
//    → 서로 다른 개념의 비슷한 규칙 문장을 쌍으로 찾는다(문장부호·띄어쓰기만 달라도) / 같은 개념 안의 쌍은 세지 않는다
//    → 뜻이 다른 규칙은 쌍으로 잡지 않는다 / 결과는 결정적이다(같은 입력 → 같은 출력)
//    → 쌍마다 추정 주인 개념을 붙인다(근거가 약하면 null)
//    → 여러 개념의 규칙에 반복 등장하는 용어를 정의한 개념과 함께 알린다
//  - 제한 "정리하면서 규칙을 지우거나 뜻을 바꾸는 것" → 탐지는 개념 문서를 바꾸지 않는다
//  - 결과를 사람이 읽는 표와 --json 두 가지로 낸다
//  - 2판 행동 선언은 결과 이름이 자유롭다 → 행동 이름을 파서의 선언에서 읽어, 결과 이름이 달라도 같은 행동끼리
//    견주고 이름이 다른 행동끼리는 쌍으로 잡지 않는다
import { describe, it, expect } from 'vitest';
import { mkdtemp, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { scanDuplicates, diceSimilarity, normalizeForCompare } from '../../src/concept/dedupe.js';
import { parseConcept, type Concept } from '../../src/schema/concept.js';
import { runCli } from '../../src/cli.js';
import { scaffoldInit } from '../../src/init/scaffold.js';
import { writeConcept } from '../../src/store/conceptStore.js';
import { passwordKo, readDoc } from './v2Samples.js';

const raw = (slug: string, rules: string[], extra: Record<string, unknown> = {}) => ({
  slug,
  category: ['behavior'],
  title: slug,
  description: { definition: `${slug}의 정의` },
  purpose: { reason: '이유' },
  actions: { restrict: rules },
  principle: {},
  ...extra,
});
const c = (slug: string, rules: string[], extra: Record<string, unknown> = {}): Concept =>
  parseConcept(raw(slug, rules, extra));

const SWITCH =
  '스위치는 사람이 설정에서 켰을 때만 켜진다 — 기본은 꺼짐이고 설정이 깨졌으면 꺼진 것으로 본다';

describe('scanDuplicates', () => {
  const concepts = [
    c('owner-switch', [SWITCH], {
      title: '자동 승인 스위치',
      description: {
        definition: '사람이 켜는 자동 승인 스위치',
        components: ['승인 에이전트: 확인을 대신한다'],
      },
      state: { managed: ['자동 승인 스위치의 켜짐·꺼짐'] },
    }),
    c('copy-switch', [SWITCH.replace(' — ', ', ').replace('꺼짐이고', '꺼짐이며')]),
    c('other-rule', [
      '결제가 끝난 주문의 가격을 바꾸는 것',
      '승인 에이전트가 대신 확인하는 것을 허용한다',
    ]),
    c('another-rule', ['승인 에이전트의 확인 기록을 남기는 것']),
    c('self-dup', ['같은 문장이 한 개념 안에 두 번 있다', '같은 문장이 한 개념 안에 두 번 있다']),
  ];

  it('서로 다른 개념의 비슷한 규칙을 쌍으로 찾는다 — 문장부호·띄어쓰기만 달라도 [허용: 반복된 규칙을 찾아 알린다]', () => {
    const report = scanDuplicates(concepts);
    expect(report.pairs).toHaveLength(1);
    const [pair] = report.pairs;
    expect([pair.a.slug, pair.b.slug].sort()).toEqual(['copy-switch', 'owner-switch']);
    expect(pair.a.field).toBe('actions.restrict[0]');
    expect(pair.similarity).toBeGreaterThanOrEqual(0.6);
  });

  it('같은 개념 안의 쌍과 뜻이 다른 규칙은 잡지 않는다', () => {
    const report = scanDuplicates(concepts);
    expect(report.pairs.some((p) => p.a.slug === p.b.slug)).toBe(false);
    expect(report.pairs.some((p) => [p.a.slug, p.b.slug].includes('other-rule'))).toBe(false);
  });

  it('추정 주인은 겹친 문구가 정체(제목·정의·관리 대상)에 더 많이 든 개념이다', () => {
    expect(scanDuplicates(concepts).pairs[0].owner).toBe('owner-switch');
  });

  it('여러 개념의 규칙에 반복 등장하는 용어를 정의한 개념과 함께 알린다', () => {
    const term = scanDuplicates(concepts).terms.find((t) => t.term === '승인 에이전트');
    expect(term?.definedBy).toBe('owner-switch');
    expect(term?.concepts.map((x) => x.slug).sort()).toEqual(['another-rule', 'other-rule']);
  });

  it('시그니처의 공통 문법만 같은 행동은 반복으로 잡지 않는다 [규칙: 반복된 규칙을 찾아 알린다]', () => {
    const action = (slug: string, name: string) =>
      c(slug, [], {
        notationVersion: 1,
        actions: { signatures: [`${name}(대상: 개념) -> success`] },
      });
    const report = scanDuplicates([
      action('a', '내용수정'),
      action('b', '검토중알림'),
      action('c', '내용수정'.normalize('NFD')),
    ]);
    expect(report.pairs.map((pair) => [pair.a.slug, pair.b.slug])).toEqual([['a', 'c']]);
  });
  it('결과는 결정적이다', () => {
    expect(scanDuplicates(concepts)).toEqual(scanDuplicates(concepts));
  });

  it('비교 정규화와 유사도', () => {
    expect(normalizeForCompare('가 — 나, 다!')).toBe('가나다');
    const set = (s: string) =>
      new Set([...s].map((_, i) => s.slice(i, i + 2)).filter((g) => g.length === 2));
    expect(diceSimilarity(set('가나다라'), set('가나다라'))).toBe(1);
    expect(diceSimilarity(set('가나'), set('다라'))).toBe(0);
  });
});

describe('cli: dedupe-scan', () => {
  it('표와 --json으로 알리고 개념 문서는 바꾸지 않는다 [제한: 규칙을 지우거나 뜻을 바꾸지 않는다]', async () => {
    const root = await mkdtemp(join(tmpdir(), 'cp-dedupe-'));
    await scaffoldInit(root, { locale: 'ko' });
    await writeConcept(root, raw('owner-switch', [SWITCH]));
    await writeConcept(root, raw('copy-switch', [SWITCH.replace(' — ', ', ')]));
    const file = join(root, 'docs/conceptpowers/concepts/data/owner-switch.json');
    const before = await readFile(file, 'utf8');
    let output = '';
    const out = (s: string) => {
      output += s;
    };
    expect(await runCli(['dedupe-scan', '--root', root], out)).toBe(0);
    expect(output).toContain('비슷한 규칙 쌍 1건');
    expect(output).toContain('owner-switch');
    output = '';
    expect(await runCli(['dedupe-scan', '--json', '--root', root], out)).toBe(0);
    const json = JSON.parse(output);
    expect(json.pairs).toHaveLength(1);
    expect(json.concepts).toBe(2);
    expect(await readFile(file, 'utf8')).toBe(before);
  });
});

describe('2판 행동 선언의 중복 후보', () => {
  const signed = (slug: string, signatures: string[]) =>
    readDoc({ ...passwordKo, slug, actions: { signatures } });

  it('행동 이름은 선언에서 읽어 결과 이름이 달라도 같은 행동끼리 견주고, 다른 행동끼리는 견주지 않는다', () => {
    const report = scanDuplicates([
      signed('login-a', ['설정(사용자, 비밀번호) → 완료 | 실패 "이미 있음"']),
      signed('login-b', ['설정 (사용자, 비밀번호) → 맞음 | 실패 "이미 있음"']),
      signed('login-c', ['확인(사용자, 비밀번호) → 완료 | 실패 "이미 있음"']),
    ]);
    const pairs = report.pairs
      .filter((p) => p.a.field.startsWith('actions.signatures'))
      .map((p) => `${p.a.slug}-${p.b.slug}`);
    expect(pairs).toEqual(['login-a-login-b']);
  });
});
