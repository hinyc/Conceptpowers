// @concept:drift-reconcile @concept:settled-status @concept:feature-spec-bridge
// 개념이 바뀌었는지(어긋남) 판정하는 computeDrift를 검증한다.
// 검증 대상 규칙 ↔ 시나리오:
//  - drift-reconcile 불변 "약속에 해당하는 항목 중 하나라도 값이 바뀌면 반드시 다른 지문이 나온다"
//    → 개념이 바뀌면 drift로 보고한다 / lock 해시와 현재 해시가 같으면 drift가 아니다
//  - drift-reconcile 허용 "지문을 마지막으로 맞춰둔 지문과 견주어 어긋남을 판정하는 것"
//    → lock에 없는 개념은 drift가 아니다 (견줄 기준선이 아직 없다)
//  - drift-reconcile 불변 "판이 다른 지문끼리는 견주지 않는다 — 계산 규칙이 바뀌어 판이 달라진
//    기준선은 어긋남이 아니라 재기준 대상이다" → 옛 판 기준선은 drift로 보고하지 않는다
//  - feature-spec-bridge 불변[0] "기능이 따르는 개념과 그것을 구현한 코드 경로는 기능 기록 한 곳에만 적고,
//    개념에서 기능으로 가는 반대 방향은 그것에서 파생시킨다" → feature codePaths를 relatedPaths로 모은다
//  - drift-reconcile 허용 "이제 존재하지 않는 파일 경로는 연결된 코드에서 빼고 판정하는 것"
//    → 디스크에 없는 연결 경로는 relatedPaths에서 뺀다
//  - drift-reconcile 구성요소[6] "기준선: 결산 시점의 지문을 적어 두는 자리" + 목적 "어긋남을 발견만 하고
//    결산하지 않으면 같은 경고가 반복돼 역시 무시하게 되고" → 사유 선택 4개(aligned 기록 제외 / 기준선 지문과
//    같은 사유 제외 / 두 세대 전 사유 제외 / 되돌리기로 옛 지문이 재등장해도 옛 사유 제외): 기준선 이후의 실제
//    변경 사유만 붙는다
import { describe, it, expect, beforeEach } from 'vitest';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { computeDrift } from '../../src/drift/detect.js';
import { writeConcept, readConcept } from '../../src/store/conceptStore.js';
import { writeFeature } from '../../src/store/featureStore.js';
import { writeLock } from '../../src/drift/lock.js';
import { contractHash, contractHashV4 } from '../../src/drift/hash.js';
import { appendHistory } from '../../src/drift/history.js';

let root: string;
beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'cp-'));
});

const concept = (over: Record<string, unknown> = {}) => ({
  slug: 'auth-token',
  category: ['behavior'],
  title: 'A',
  description: { definition: 'v1' },
  purpose: { reason: 'r' },
  actions: {},
  principle: {},
  ...over,
});

function touch(rel: string) {
  const p = join(root, rel);
  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(p, '');
}

describe('computeDrift', () => {
  it.each([3, 4])(
    '%i판 기준선은 옛 방식으로 대조하고 변경 사유도 옛 지문에서 찾는다',
    async (version) => {
      const before = await writeConcept(root, concept());
      const hash = contractHashV4(before).replace(/^4:/, version + ':');
      await writeLock(root, { [before.slug]: { hash, at: 'a' } });
      expect(await computeDrift(root)).toEqual([]);
      const after = await writeConcept(root, concept({ description: { definition: 'v2' } }));
      await appendHistory(root, {
        slug: after.slug,
        hash: contractHashV4(after),
        reason: 'v2',
        at: 'b',
      });
      await appendHistory(root, { slug: after.slug, hash: '4:different', reason: 'v3', at: 'c' });
      expect(await computeDrift(root)).toMatchObject([
        { slug: after.slug, lockedHash: hash, reason: 'v2' },
      ]);
    }
  );
  it('lock에 없는 개념은 drift가 아니다', async () => {
    await writeConcept(root, concept());
    expect(await computeDrift(root)).toEqual([]);
  });
  it('lock 해시와 현재 해시가 같으면 drift가 아니다', async () => {
    await writeConcept(root, concept());
    const c = await readConcept(root, 'auth-token');
    await writeLock(root, { 'auth-token': { hash: contractHash(c!), at: 't' } });
    expect(await computeDrift(root)).toEqual([]);
  });
  it('개념이 바뀌면 drift로 보고하고 feature codePaths를 relatedPaths로 모은다', async () => {
    touch('src/login.ts');
    await writeConcept(root, concept());
    const c1 = await readConcept(root, 'auth-token');
    await writeLock(root, { 'auth-token': { hash: contractHash(c1!), at: 't' } });
    await writeFeature(root, {
      slug: 'login',
      title: 'Login',
      concepts: ['auth-token'],
      codePaths: ['src/login.ts'],
    });
    await appendHistory(root, { slug: 'auth-token', hash: 'new', reason: '만료 단축', at: 't2' });
    await writeConcept(root, concept({ description: { definition: 'v2-변경됨' } }));
    const drift = await computeDrift(root);
    expect(drift).toHaveLength(1);
    expect(drift[0].slug).toBe('auth-token');
    expect(drift[0].reason).toBe('만료 단축');
    expect(drift[0].relatedPaths).toContain('src/login.ts');
    // 맞물림 판정(문지기·결산)이 쓸 개념 문서 경로 — 루트 기준 상대 경로로 보고한다.
    expect(drift[0].docPath).toBe('docs/conceptpowers/concepts/data/auth-token.json');
  });
  it('group이 있는 개념의 docPath는 하위 폴더의 실제 위치를 가리킨다', async () => {
    await writeConcept(root, concept({ group: 'behavior' }));
    const c1 = await readConcept(root, 'auth-token');
    await writeLock(root, { 'auth-token': { hash: contractHash(c1!), at: 't' } });
    await writeConcept(root, concept({ group: 'behavior', description: { definition: 'v2' } }));
    const drift = await computeDrift(root);
    expect(drift[0].docPath).toBe('docs/conceptpowers/concepts/data/behavior/auth-token.json');
  });
  it('문서가 손으로 옮겨져 group 필드와 어긋나도 docPath는 탐색이 찾은 실제 위치다', async () => {
    // group 없는 개념 파일을 data/moved/ 하위에 직접 둔다 — 재구성 경로(data/auth-token.json)와 다르다.
    const moved = 'docs/conceptpowers/concepts/data/moved/auth-token.json';
    const p = join(root, moved);
    mkdirSync(dirname(p), { recursive: true });
    writeFileSync(p, JSON.stringify(concept(), null, 2));
    const c1 = await readConcept(root, 'auth-token');
    await writeLock(root, { 'auth-token': { hash: contractHash(c1!), at: 't' } });
    writeFileSync(p, JSON.stringify(concept({ description: { definition: 'v2' } }), null, 2));
    const drift = await computeDrift(root);
    expect(drift[0].docPath).toBe(moved);
  });
  it('aligned 기록은 drift 사유로 쓰이지 않는다(가장 최근 실제 변경 사유를 쓴다)', async () => {
    await writeConcept(root, concept());
    const c1 = await readConcept(root, 'auth-token');
    await writeLock(root, { 'auth-token': { hash: contractHash(c1!), at: 't' } });
    // 실제 변경 사유 → 그 뒤 정렬 기록(aligned). 정렬 기록이 더 최신이지만 사유로 쓰이면 안 된다.
    await appendHistory(root, {
      slug: 'auth-token',
      hash: 'h-change',
      reason: '진짜 변경 사유',
      at: 't2',
    });
    await appendHistory(root, {
      slug: 'auth-token',
      hash: 'h-aligned',
      reason: '정렬 기록',
      aligned: true,
      at: 't3',
    });
    await writeConcept(root, concept({ description: { definition: 'v2-변경됨' } }));
    const drift = await computeDrift(root);
    expect(drift[0].reason).toBe('진짜 변경 사유');
  });
  it('기준선(lock) 지문과 같은 지문으로 남긴 변경 사유는 이번 어긋남의 사유로 쓰지 않는다 — 낡은 사유 재사용 방지', async () => {
    await writeConcept(root, concept());
    const c1 = await readConcept(root, 'auth-token');
    const locked = contractHash(c1!);
    await writeLock(root, { 'auth-token': { hash: locked, at: 't' } });
    // 지난번 변경 사유(그 지문이 지금 기준선으로 이미 맞춰짐) — 이번 어긋남과 무관하다.
    await appendHistory(root, {
      slug: 'auth-token',
      hash: locked,
      reason: '지난번 사유',
      at: 't2',
    });
    await writeConcept(root, concept({ description: { definition: 'v2-변경됨' } }));
    const drift = await computeDrift(root);
    expect(drift).toHaveLength(1);
    expect(drift[0].reason).toBe('');
  });
  it('디스크에 없는 연결 경로는 relatedPaths에서 뺀다 (규칙: 사라진 경로는 연결된 코드에서 제외)', async () => {
    touch('src/login.ts');
    await writeConcept(root, concept());
    const c1 = await readConcept(root, 'auth-token');
    await writeLock(root, { 'auth-token': { hash: contractHash(c1!), at: 't' } });
    await writeFeature(root, {
      slug: 'login',
      title: 'Login',
      concepts: ['auth-token'],
      codePaths: ['src/login.ts', 'src/deleted.ts'],
    });
    await writeConcept(root, concept({ description: { definition: 'v2-변경됨' } }));
    const drift = await computeDrift(root);
    expect(drift[0].relatedPaths).toEqual(['src/login.ts']);
  });
  it('두 세대 전 사유도 이번 어긋남에 붙지 않는다 — 지금 지문의 사유가 1순위, 없으면 기준선 이후 기록만', async () => {
    await writeConcept(root, concept());
    const h1 = contractHash((await readConcept(root, 'auth-token'))!);
    await appendHistory(root, {
      slug: 'auth-token',
      hash: h1,
      reason: '아주 오래된 사유',
      at: '2026-01-01T00:00:00.000Z',
    });
    await writeConcept(root, concept({ description: { definition: 'v2' } }));
    const h2 = contractHash((await readConcept(root, 'auth-token'))!);
    await writeLock(root, { 'auth-token': { hash: h2, at: '2026-02-01T00:00:00.000Z' } });
    // 기준선(h2) 이후 손으로 v3로 고침 — 사유 기록 없음
    await writeConcept(root, concept({ description: { definition: 'v3' } }));
    const drift = await computeDrift(root);
    expect(drift).toHaveLength(1);
    expect(drift[0].reason).toBe('');
    // note-change로 지금 지문의 사유를 남기면 그것이 붙는다
    const h3 = contractHash((await readConcept(root, 'auth-token'))!);
    await appendHistory(root, {
      slug: 'auth-token',
      hash: h3,
      reason: '이번 사유',
      at: '2026-03-01T00:00:00.000Z',
    });
    expect((await computeDrift(root))[0].reason).toBe('이번 사유');
  });
  it('판이 다른 기준선과는 견주지 않는다 — 계산 규칙이 바뀌어도 가짜 어긋남을 만들지 않는다', async () => {
    await writeConcept(root, concept());
    // 접두 없는 옛 판(1판) 지문이 기준선에 남아 있는 상황 — 판이 달라 비교 불가.
    await writeLock(root, { 'auth-token': { hash: 'a1b2c3d4e5f6', at: 't' } });
    expect(await computeDrift(root)).toEqual([]);
  });
  it('되돌리기(v1→v2→v1)로 옛 지문이 재등장해도 기준선 이전의 옛 사유는 붙지 않는다', async () => {
    await writeConcept(root, concept());
    const h1 = contractHash((await readConcept(root, 'auth-token'))!);
    await appendHistory(root, {
      slug: 'auth-token',
      hash: h1,
      reason: '옛날 v1 사유',
      at: '2026-01-01T00:00:00.000Z',
    });
    await writeConcept(root, concept({ description: { definition: 'v2' } }));
    const h2 = contractHash((await readConcept(root, 'auth-token'))!);
    await writeLock(root, { 'auth-token': { hash: h2, at: '2026-02-01T00:00:00.000Z' } });
    await writeConcept(root, concept()); // v1으로 되돌림 → 지문 h1, 기준선 h2와 다름
    const drift = await computeDrift(root);
    expect(drift[0].currentHash).toBe(h1);
    expect(drift[0].reason).toBe('');
  });
});
