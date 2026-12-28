// @concept:settled-status
// tests/concept/compareScope.test.ts
// 정합성 검사의 비교 대상 계산과 그 범위로 좁힌 증빙을 검증한다.
// 검증 대상 규칙 ↔ 시나리오 (settled-status 불변 "검사 증빙은 비교 대상 개념 전부와 견준 기록이어야 한다 — …"):
//  - "관련 개념 목록이나 상호작용 설명에서 어느 한쪽이 다른 쪽을 이름으로 가리키는 개념" → names / named-by
//  - "고치기 전이나 후의 어느 판에서든" → 승인본(고치기 전 판)에만 있는 가리킴도 대상이다
//  - "코드 연결 목록이나 코드 첫머리 표식으로 같은 코드 파일에 함께 연결된 개념" → shared-code
//  - "묶음이 똑같은 개념" → same-group (묶음이 없는 개념끼리는 같은 묶음이 아니다)
//  - "비교 대상이 하나도 없거나 개념 문서의 중복을 정리하는 기능을 실행할 때는 다른 모든 개념과 견준다" → requiresAll
//  - "자기 자신만 견준 기록이나 비교 대상 일부를 뺀 기록으로는 성립하지 않는다"
//    → attest-consistency가 비교 대상을 모두 담은 좁은 목록은 받고, 일부를 뺀 목록은 거부한다 / all은 언제나 받는다
//    → --for-dedupe면 다른 모든 개념을 요구한다
//  - 2판 개념은 서로를 가리키지 않는다(concept-scope) → 2판 개념끼리는 같은 기능에 함께 쓰인 개념이 비교 대상이다
//    (same-feature, 계획 Phase 1). 1판 문서와의 짝은 지금 규칙(가리킴) 그대로다
import { describe, it, expect, beforeEach } from 'vitest';
import { mkdtemp, mkdir, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { computeCompareScopeFrom, uncoveredScope } from '../../src/concept/compareScope.js';
import { parseConcept, type Concept } from '../../src/schema/concept.js';
import { runCli } from '../../src/cli.js';
import { scaffoldInit } from '../../src/init/scaffold.js';
import { writeConcept } from '../../src/store/conceptStore.js';
import { saveApprovedSnapshot } from '../../src/store/approvedSnapshot.js';
import { readAttestLog } from '../../src/concept/attest.js';
import { writeFeature } from '../../src/store/featureStore.js';
import { commentKo, passwordKo, postKo, readDoc } from './v2Samples.js';

const make = (slug: string, extra: Record<string, unknown> = {}) => ({
  slug,
  category: ['behavior'],
  title: slug,
  description: { definition: '정의' },
  purpose: { reason: '이유' },
  actions: {},
  principle: { immutableRules: ['결제 완료 후 가격은 바뀌지 않는다'] },
  ...extra,
});
const c = (slug: string, extra: Record<string, unknown> = {}): Concept =>
  parseConcept(make(slug, extra));
const versions = (...list: Concept[][]) => new Map(list.map((v) => [v[0].slug, v]));

describe('computeCompareScopeFrom', () => {
  it('관련 개념 목록·상호작용으로 서로 가리키면 대상이다 [규칙: 어느 한쪽이 다른 쪽을 이름으로 가리킨다]', () => {
    const scope = computeCompareScopeFrom(
      'a',
      versions(
        [c('a', { relations: { related: ['b'] } })],
        [c('b')],
        [c('c', { actions: { interaction: '결제 순서는 a가 정한다' } })],
        [c('d', { actions: { interaction: 'aa-other는 남이다' } })]
      ),
      {}
    );
    expect(scope.related).toEqual(['b', 'c']);
    expect(scope.reasons).toEqual({ b: ['names'], c: ['named-by'] });
    expect(scope.requiresAll).toBe(false);
  });

  it('고치기 전 판에만 있는 가리킴도 대상이다 [규칙: 고치기 전이나 후의 어느 판에서든]', () => {
    const before = c('a', { relations: { related: ['b'] } });
    const scope = computeCompareScopeFrom('a', versions([c('a'), before], [c('b')], [c('z')]), {});
    expect(scope.related).toEqual(['b']);
  });

  it('같은 코드 파일에 연결되면 대상이다 — 코드 연결 목록이든 첫머리 표식이든 [규칙: 같은 코드 파일]', () => {
    const scope = computeCompareScopeFrom(
      'a',
      versions(
        [c('a', { codeLinks: ['src/pay.ts'] })],
        [c('b', { codeLinks: ['src/pay.ts:10-20'] })],
        [c('t')],
        [c('z', { codeLinks: ['src/other.ts'] })]
      ),
      { t: ['src/pay.ts'] }
    );
    expect(scope.related).toEqual(['b', 't']);
    expect(scope.reasons.b).toEqual(['shared-code']);
  });

  it('묶음이 같으면 대상이다 — 묶음이 없는 개념끼리는 아니다 [규칙: 묶음이 똑같은 개념]', () => {
    const grouped = computeCompareScopeFrom(
      'a',
      versions(
        [c('a', { group: 'billing' })],
        [c('b', { group: 'billing' })],
        [c('z', { group: 'auth' })]
      ),
      {}
    );
    expect(grouped.related).toEqual(['b']);
    const ungrouped = computeCompareScopeFrom('a', versions([c('a')], [c('b')]), {});
    expect(ungrouped.related).toEqual([]);
    expect(ungrouped.requiresAll).toBe(true);
    expect(ungrouped.all).toEqual(['b']);
  });

  it('중복 정리 실행이면 대상이 있어도 모두와 견준다 [규칙: 중복을 정리하는 기능을 실행할 때]', () => {
    const scope = computeCompareScopeFrom(
      'a',
      versions([c('a', { relations: { related: ['b'] } })], [c('b')], [c('z')]),
      {},
      { forDedupe: true }
    );
    expect(scope.requiresAll).toBe(true);
    expect(scope.all).toEqual(['b', 'z']);
  });
});

describe('cli: compare-scope · attest-consistency 좁힌 목록', () => {
  let root: string;
  let output: string;
  const out = (s: string) => {
    output += s;
  };
  const run = async (...args: string[]) => {
    output = '';
    const code = await runCli([...args, '--root', root], out);
    return { code, json: JSON.parse(output) };
  };

  beforeEach(async () => {
    root = await mkdtemp(join(tmpdir(), 'cp-cli-cmpscope-'));
    await scaffoldInit(root, { locale: 'ko' });
    await writeConcept(root, make('target', { relations: { related: ['near-a'] } }));
    await writeConcept(root, make('near-a'));
    await writeConcept(
      root,
      make('near-b', { actions: { interaction: '주문 확정은 target이 정한다' } })
    );
    await writeConcept(root, make('far-x'));
    await writeConcept(root, make('far-y'));
  });

  it('compare-scope가 비교 대상과 --compared에 넣을 값을 알려준다', async () => {
    const { code, json } = await run('compare-scope', 'target');
    expect(code).toBe(0);
    expect(json.related).toEqual(['near-a', 'near-b']);
    expect(json.requiresAll).toBe(false);
    expect(json.compared).toBe('near-a,near-b');
  });

  it('비교 대상을 모두 담은 좁은 목록은 받는다 [규칙: 비교 대상 개념 전부와 견준 기록]', async () => {
    const { code } = await run(
      'attest-consistency',
      'target',
      '--result',
      'pass',
      '--compared',
      'near-b,near-a'
    );
    expect(code).toBe(0);
    expect([...((await readAttestLog(root)).target?.compared ?? [])].sort()).toEqual([
      'near-a',
      'near-b',
    ]);
  });

  it('비교 대상 일부를 뺀 목록은 거부하고 빠진 대상을 알려준다 [규칙: 일부를 뺀 기록으로는 성립하지 않는다]', async () => {
    const { code, json } = await run(
      'attest-consistency',
      'target',
      '--result',
      'pass',
      '--compared',
      'near-a,far-x'
    );
    expect(code).toBe(1);
    expect(json.error).toContain('near-b');
    expect(json.error).toContain('compare-scope');
    expect(await readAttestLog(root)).toEqual({});
  });

  it('all은 언제나 받고 다른 개념 전부로 풀린다', async () => {
    const { code } = await run(
      'attest-consistency',
      'target',
      '--result',
      'pass',
      '--compared',
      'all'
    );
    expect(code).toBe(0);
    expect((await readAttestLog(root)).target?.compared).toHaveLength(4);
  });

  it('--for-dedupe면 좁힌 목록을 거부한다 [규칙: 중복 정리 실행 때는 다른 모든 개념]', async () => {
    const { code, json } = await run(
      'attest-consistency',
      'target',
      '--result',
      'pass',
      '--compared',
      'near-a,near-b',
      '--for-dedupe'
    );
    expect(code).toBe(1);
    expect(json.error).toContain('far-x');
  });

  it('비교 대상이 하나도 없으면 다른 모든 개념을 요구한다 [규칙: 비교 대상이 없으면 모두와]', async () => {
    const { code, json } = await run('compare-scope', 'far-x');
    expect(json.requiresAll).toBe(true);
    expect(json.compared).toBe('all');
    expect(code).toBe(0);
    const narrow = await run(
      'attest-consistency',
      'far-x',
      '--result',
      'pass',
      '--compared',
      'far-y'
    );
    expect(narrow.code).toBe(1);
  });

  it('승인본(고치기 전 판)의 가리킴도 비교 대상에 든다', async () => {
    await saveApprovedSnapshot(
      root,
      parseConcept(make('far-y', { relations: { related: ['far-x'] } }))
    );
    const { json } = await run('compare-scope', 'far-x');
    expect(json.related).toEqual(['far-y']);
  });

  it('같은 코드 파일의 첫머리 표식으로 묶인 개념도 대상이다(git 저장소가 아니면 지도 보관본)', async () => {
    await mkdir(join(root, 'docs/conceptpowers/.cache'), { recursive: true });
    await writeFile(
      join(root, 'docs/conceptpowers/.cache/mapping.json'),
      JSON.stringify({ 'far-x': ['src/x.ts'], 'far-y': ['src/x.ts'] })
    );
    const { json } = await run('compare-scope', 'far-x');
    expect(json.related).toEqual(['far-y']);
    expect(json.reasons['far-y']).toEqual(['shared-code']);
  });
});

describe('2판 개념끼리의 비교 대상 (same-feature)', () => {
  const password = readDoc(passwordKo);
  const comment = readDoc(commentKo);
  const post = readDoc(postKo);
  const features = [
    { slug: 'login', concepts: ['password', 'comment', 'legacy'] },
    { slug: 'board', concepts: ['post'] },
  ];

  it('같은 기능에 함께 쓰인 2판 개념은 비교 대상이고, 1판 개념과는 기능으로 잇지 않는다', () => {
    const scope = computeCompareScopeFrom(
      'password',
      versions([password], [comment], [post], [c('legacy', { notationVersion: 1 })]),
      {},
      { features }
    );
    expect(scope.related).toEqual(['comment']);
    expect(scope.reasons).toEqual({ comment: ['same-feature'] });
    expect(scope.requiresAll).toBe(false);
  });

  it('2판 개념은 자신을 쓰는 2판 기능도 비교하고 옛 판의 비교 범위는 유지한다', () => {
    const docs = versions([password], [comment], [c('legacy', { notationVersion: 1 })]);
    const opts = {
      features: [
        ...features,
        { slug: 'password', notationVersion: 2, concepts: ['password', 'legacy'] },
      ],
    };
    const scope = computeCompareScopeFrom('password', docs, {}, opts);
    expect(scope.related).toEqual(['comment', 'feature:password']);
    expect(scope.all).toContain('feature:password');
    expect(computeCompareScopeFrom('legacy', docs, {}, opts).all).toEqual(['comment', 'password']);
  });

  it('고치기 전이나 후의 어느 판에서든 2판이면 2판으로 본다', () => {
    const upgrading = [password, c('password', { notationVersion: 1 })];
    const scope = computeCompareScopeFrom(
      'password',
      versions(upgrading, [comment]),
      {},
      { features }
    );
    expect(scope.reasons).toEqual({ comment: ['same-feature'] });
  });

  it('기능 기록이 없으면 2판 개념끼리도 이을 것이 없어 다른 모든 개념과 견준다', () => {
    const scope = computeCompareScopeFrom('password', versions([password], [comment]), {});
    expect(scope).toMatchObject({ related: [], requiresAll: true, all: ['comment'] });
  });

  it('대상이 1판이면 2판 개념이 있어도 기능 기록을 읽지 않는다 — 깨진 기능 파일이 1판 개념의 비교 대상을 막지 않는다', async () => {
    const root = await mkdtemp(join(tmpdir(), 'cp-scope-v1-broken-'));
    await scaffoldInit(root, { locale: 'ko' });
    await writeConcept(root, passwordKo);
    await writeConcept(root, make('near', { notationVersion: 1 }));
    await writeConcept(
      root,
      make('legacy', { notationVersion: 1, relations: { related: ['near'] } })
    );
    const dir = join(root, 'docs/conceptpowers/features');
    await mkdir(dir, { recursive: true });
    await writeFile(join(dir, 'broken.json'), '{ not json');
    const run = async (...args: string[]) => {
      let output = '';
      const code = await runCli([...args, '--root', root], (s) => {
        output += s;
      });
      return { code, json: JSON.parse(output) };
    };

    const legacy = await run('compare-scope', 'legacy');
    expect(legacy.code).toBe(0);
    expect(legacy.json).toMatchObject({ related: ['near'], compared: 'near' });
    expect(await uncoveredScope(root, 'legacy', ['near'])).toEqual([]);
    const attest = await run(
      'attest-consistency',
      'legacy',
      '--result',
      'pass',
      '--compared',
      'near'
    );
    expect(attest.code).toBe(0);
    // 2판 대상은 기능 기록을 읽어야 하므로 깨진 기능 파일을 그대로 알린다.
    const v2 = await run('compare-scope', 'password');
    expect(v2.code).toBe(1);
    expect(v2.json.error).toContain('Failed to parse feature file');
  });

  it('compare-scope 명령은 2판 개념이 있으면 기능 기록을 읽어 same-feature를 낸다', async () => {
    const root = await mkdtemp(join(tmpdir(), 'cp-scope-v2-'));
    await scaffoldInit(root, { locale: 'ko' });
    await writeConcept(root, passwordKo);
    await writeConcept(root, commentKo);
    await writeFeature(root, { slug: 'login', title: '로그인', concepts: ['password', 'comment'] });
    let output = '';
    const code = await runCli(['compare-scope', 'password', '--root', root], (s) => {
      output += s;
    });
    expect(code).toBe(0);
    expect(JSON.parse(output)).toMatchObject({
      related: ['comment'],
      reasons: { comment: ['same-feature'] },
      compared: 'comment',
    });
  });
});
