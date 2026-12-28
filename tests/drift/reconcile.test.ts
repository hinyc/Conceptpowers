// @concept:drift-reconcile @concept:settled-status @concept:feature-spec-bridge @concept:pending-diff
// 커밋 뒤 결산(reconcileAfterCommit)을 검증한다.
// 검증 대상 규칙 ↔ 시나리오:
//  - drift-reconcile 불변 "결산은 이번 커밋에 맞물린 개념만 한다 — 맞물리지 않은 개념은 어긋난 채
//    남겨 둔다" → 무관한 커밋은 결산·기준선 갱신 없이 어긋남 유지
//  - drift-reconcile 구성요소[4] "따라옴" / 구성요소[5] "무시함" + 허용[1] "… 맞물림 여부와 따라옴·무시함을
//    판정하는 것" → 맞물린 개념의 aligned·ignored 분류, 하나만 들어와도 aligned / 문서만 들어오면 ignored
//  - drift-reconcile 불변 "따라옴이든 무시함이든, 결산한 개념의 기준선은 반드시 현재 지문으로 다시
//    맞춘다" → aligned·ignored 양쪽에서 lock을 현재 해시로 갱신
//  - drift-reconcile 불변 "무시하고 넘어간 개념은 예외 없이 무시했다는 기록을 남긴다"
//    → history에 ignored 기록
//  - drift-reconcile 허용 "새로 생긴 개념을 기준선에 등록하고, 사라진 개념의 낡은 기록을 지우는 것"
//    → 신규 개념을 현재 해시로 등록 / 삭제된 개념의 stale lock 정리
//    → 삭제된 개념의 검사 증빙·테스트 검토·충돌 사유 기록도 함께 정리한다
//    → 살아 있는 개념의 기록은 건드리지 않는다
//  - drift-reconcile 허용[2] "새로 생긴 개념을 기준선에 등록하고, 사라진 개념의 낡은 기록을 지우는 것"
//    → 결산 뒤 어느 기록에도 사라진 개념의 항목이 남지 않는다
//  - drift-reconcile 불변 "따라옴이든 무시함이든, 결산한 개념의 기준선은 반드시 현재 지문으로 다시 맞춘다"
//    → 낡은 기록 정리는 결산에 딸린 일이다: 기록 파일 하나가 깨져도 결산(이력·기준선)은 성공한다
//  - drift-reconcile 허용 "새로 생긴 개념을 기준선에 등록하고, 사라진 개념의 낡은 기록을 지우는 것"
//    → 허용된 것은 사라진 개념의 낡은 기록을 지우는 일뿐이다: 깨진 기록 파일을 통째로 다시 써서
//      (살아 있는 개념의 기록까지) 바꾸지 않는다
//  - drift-reconcile 허용 "이제 존재하지 않는 파일 경로는 연결된 코드에서 빼고 판정하는 것"
//    → 사라진 경로는 빼고 견준다 / 전부 사라졌으면 따라올 것이 없어 문서 커밋에서 aligned
import { describe, it, expect, beforeEach } from 'vitest';
import {
  mkdtempSync,
  mkdirSync,
  writeFileSync,
  readFileSync,
  readdirSync,
  symlinkSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { reconcileAfterCommit } from '../../src/drift/reconcile.js';
import { writeConcept, readConcept } from '../../src/store/conceptStore.js';
import { writeFeature } from '../../src/store/featureStore.js';
import { computeDrift } from '../../src/drift/detect.js';
import { checkDrift } from '../../src/hooks/gates/driftGate.js';
import { auditIntegrity } from '../../src/audit/audit.js';
import { writeLock, readLock } from '../../src/drift/lock.js';
import { readHistory } from '../../src/drift/history.js';
import { contractHash, contractHashV4 } from '../../src/drift/hash.js';
import { readAttestLog } from '../../src/concept/attest.js';
import { readTestReviewLog } from '../../src/concept/testReview.js';
import { readPendingConflictsStrict } from '../../src/concept/pendingConflicts.js';
import { recordNoCode, readNoCodeLog } from '../../src/drift/noCode.js';
import { parseConcept } from '../../src/schema/concept.js';
import { cpPaths } from '../../src/paths.js';

let root: string;
beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'cp-'));
});

it('2판 기능의 기준선·증빙·코드무관 기록은 남기고 사라진 기능의 기록은 정리한다', async () => {
  await writeFeature(root, {
    slug: 'board',
    title: '게시판',
    notationVersion: 2,
    notationLanguage: 'ko',
  });
  const entry = { hash: '5:example', at: '2026-12-28' };
  const live = 'feature:board';
  const dead = 'feature:old';
  const snapshots = join(cpPaths(root).approvedDir, 'features');
  mkdirSync(snapshots, { recursive: true });
  for (const name of ['board', 'old']) writeFileSync(join(snapshots, name + '.json'), '{}');
  await writeLock(root, { [live]: entry, [dead]: entry });
  for (const [file, values] of [
    [cpPaths(root).attestFile, { ...entry, result: 'pass' }],
    [cpPaths(root).noCodeFile, { ...entry, note: '설명' }],
  ] as const) {
    writeFileSync(file, JSON.stringify({ [live]: values, [dead]: values }));
  }
  await reconcileAfterCommit(root, []);
  expect(readdirSync(snapshots)).toEqual(['board.json']);
  for (const log of [await readLock(root), await readAttestLog(root), await readNoCodeLog(root)]) {
    expect(Object.keys(log)).toEqual([live]);
    expect(log[live].hash).toBe(entry.hash);
  }
});

it('다른 폴더의 파일은 사라진 기능의 승인본으로 보지 않는다', async () => {
  const dir = cpPaths(root).approvedDir;
  mkdirSync(dir, { recursive: true });
  const other = mkdtempSync(join(tmpdir(), 'cp-other-'));
  writeFileSync(join(other, 'kept.json'), '{}');
  symlinkSync(other, join(dir, 'features'), 'junction');
  const result = await reconcileAfterCommit(root, []);
  expect(result.pruneFailures).toHaveLength(1);
  expect(readdirSync(other)).toEqual(['kept.json']);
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

// 픽스처 개념(auth-token, group 없음)의 문서 경로 — 맞물림 판정에 쓴다.
const DOC = 'docs/conceptpowers/concepts/data/auth-token.json';

// 연결 코드 자리 파일 — 코드가 있어야 따라온 코드로 센다(표식만·빈 파일은 세지 않는다).
function touch(rel: string) {
  const p = join(root, rel);
  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(p, 'export const x = 1;\n');
}

// v1을 lock에 등록한 뒤 v2로 바꿔 drift를 만든다. 연결 코드는 디스크에 실제로 둔다.
async function makeDrift(codePaths: string[] = ['src/login.ts']) {
  codePaths.forEach(touch);
  await writeConcept(root, concept());
  const c1 = await readConcept(root, 'auth-token');
  await writeLock(root, { 'auth-token': { hash: contractHash(c1!), at: 't' } });
  await writeFeature(root, {
    slug: 'login',
    title: 'L',
    concepts: ['auth-token'],
    codePaths,
  });
  await writeConcept(root, concept({ description: { definition: 'v2' } }));
}

describe('reconcileAfterCommit', () => {
  it('관련 코드가 커밋에 포함되면 aligned로 분류하고 lock을 현재 해시로 갱신', async () => {
    await makeDrift();
    const c2 = await readConcept(root, 'auth-token');
    const r = await reconcileAfterCommit(root, ['src/login.ts'], 't2');
    expect(r.aligned).toContain('auth-token');
    expect(r.ignored).toEqual([]);
    expect((await readLock(root))['auth-token'].hash).toBe(contractHash(c2!));
  });
  it('관련 코드가 커밋에 포함되면 history에 aligned 기록(ignored=false, aligned=true)', async () => {
    await makeDrift();
    const c2 = await readConcept(root, 'auth-token');
    await reconcileAfterCommit(root, ['src/login.ts'], 't2');
    const h = await readHistory(root);
    const e = h.find((x) => x.slug === 'auth-token');
    expect(e?.aligned).toBe(true);
    expect(e?.ignored).toBe(false);
    expect(e?.hash).toBe(contractHash(c2!));
  });
  it('연결 코드가 여럿일 때 하나만 들어와도 aligned다 (규칙: 따라옴 = 하나라도 함께 들어온 경우)', async () => {
    await makeDrift(['src/login.ts', 'src/session.ts', 'tests/login.test.ts']);
    const r = await reconcileAfterCommit(root, ['src/session.ts'], 't2');
    expect(r.aligned).toContain('auth-token');
    expect(r.ignored).toEqual([]);
    const e = (await readHistory(root)).find((x) => x.slug === 'auth-token');
    expect(e?.aligned).toBe(true);
  });
  it('디스크에서 사라진 연결 경로는 판정에서 빼고, 남은 경로만 견준다 (규칙: 사라진 경로 제외)', async () => {
    await makeDrift(['src/login.ts']);
    await writeFeature(root, {
      slug: 'login',
      title: 'L',
      concepts: ['auth-token'],
      codePaths: ['src/login.ts', 'src/removed.ts'],
    });
    // 개념 문서만 커밋 — 사라진 src/removed.ts는 빼고, 남은 src/login.ts가 안 들어왔으므로 ignored.
    const r = await reconcileAfterCommit(root, [DOC], 't2');
    expect(r.ignored).toContain('auth-token');
    const r2 = await reconcileAfterCommit(root, ['src/login.ts'], 't3');
    // 이미 결산돼 drift가 아니므로 aligned/ignored 어디에도 없어야 정상(기준선 재조정 확인)
    expect(r2.aligned).toEqual([]);
    expect(r2.ignored).toEqual([]);
  });
  it('연결 경로가 전부 사라졌으면 따라올 것이 없으므로 개념 문서 커밋에서 aligned로 결산한다', async () => {
    await makeDrift([]);
    await writeFeature(root, {
      slug: 'login',
      title: 'L',
      concepts: ['auth-token'],
      codePaths: ['src/gone.ts'],
    });
    const r = await reconcileAfterCommit(root, [DOC], 't2');
    expect(r.aligned).toContain('auth-token');
  });
  it('무관한 커밋은 결산하지 않는다 — 기준선·이력을 건드리지 않고 어긋남을 유지한다 (규칙: 맞물린 개념만 결산)', async () => {
    await makeDrift();
    const c1Hash = (await readLock(root))['auth-token'].hash;
    const r = await reconcileAfterCommit(root, ['README.md'], 't2');
    expect(r.aligned).toEqual([]);
    expect(r.ignored).toEqual([]);
    expect((await readLock(root))['auth-token'].hash).toBe(c1Hash); // 기준선 유지 = 어긋남 유지
    expect((await readHistory(root)).filter((e) => e.aligned || e.ignored)).toEqual([]);
  });
  it('개념 문서만 커밋되고 관련 코드가 하나도 안 들어오면 ignored로 분류하고 history 기록 + lock 갱신', async () => {
    await makeDrift();
    const r = await reconcileAfterCommit(root, [DOC], 't2');
    expect(r.ignored).toContain('auth-token');
    const h = await readHistory(root);
    expect(h.some((e) => e.slug === 'auth-token' && e.ignored)).toBe(true);
    const c2 = await readConcept(root, 'auth-token');
    expect((await readLock(root))['auth-token'].hash).toBe(contractHash(c2!));
  });
  it('신선한 코드무관 기록이 있는 문서만 커밋은 무시함으로 결산하되 사유를 함께 남긴다 [규칙: 통과한 커밋도 무시함으로 결산하되 사유를 남긴다]', async () => {
    await makeDrift();
    const c2 = await readConcept(root, 'auth-token');
    await recordNoCode(root, c2!, '문구 정리만 — 코드 영향 없음');
    const r = await reconcileAfterCommit(root, [DOC], 't2');
    expect(r.ignored).toContain('auth-token');
    const e = (await readHistory(root)).find((x) => x.slug === 'auth-token');
    expect(e?.ignored).toBe(true);
    expect(e?.noCode).toBe(true);
    expect(e?.note).toBe('문구 정리만 — 코드 영향 없음');
    expect((await readLock(root))['auth-token'].hash).toBe(contractHash(c2!));
  });
  it('실효된(해시 불일치) 코드무관 기록은 사유 없는 무시함으로만 남는다 [규칙: 개념이 다시 바뀌면 효력을 잃는다]', async () => {
    await makeDrift();
    const stale = parseConcept(concept({ description: { definition: 'v0' } }));
    await recordNoCode(root, stale, '옛 계약에 붙은 사유');
    const r = await reconcileAfterCommit(root, [DOC], 't2');
    expect(r.ignored).toContain('auth-token');
    const e = (await readHistory(root)).find((x) => x.slug === 'auth-token');
    expect(e?.ignored).toBe(true);
    expect(e?.noCode).toBe(false);
    expect(e?.note).toBe('');
  });
  it('lock에 없던 신규 개념은 현재 해시로 등록한다', async () => {
    await writeConcept(root, concept());
    const c = await readConcept(root, 'auth-token');
    const r = await reconcileAfterCommit(root, [], 't1');
    expect(r.aligned).toEqual([]);
    expect(r.ignored).toEqual([]);
    expect((await readLock(root))['auth-token'].hash).toBe(contractHash(c!));
  });
  it('경로 표기가 달라도(./ 접두) 정규화해 aligned로 본다 (H1)', async () => {
    touch('src/login.ts'); // 실제 파일이 있어야 프루닝을 지나 정규화 비교가 이뤄진다
    await writeConcept(root, concept());
    const c1 = await readConcept(root, 'auth-token');
    await writeLock(root, { 'auth-token': { hash: contractHash(c1!), at: 't' } });
    // codePaths는 './' 접두, 커밋 파일은 git 표기(접두 없음)
    await writeFeature(root, {
      slug: 'login',
      title: 'L',
      concepts: ['auth-token'],
      codePaths: ['./src/login.ts'],
    });
    await writeConcept(root, concept({ description: { definition: 'v2' } }));
    const r = await reconcileAfterCommit(root, ['src/login.ts'], 't2');
    expect(r.aligned).toContain('auth-token');
    expect(r.ignored).toEqual([]);
  });
  it('판이 다른 기준선은 결산 때 현재 지문으로 재기준하고, 어긋남 기록은 남기지 않는다', async () => {
    await writeConcept(root, concept());
    await writeLock(root, { 'auth-token': { hash: 'a1b2c3d4e5f6', at: 't' } }); // 옛 판(접두 없음)
    const res = await reconcileAfterCommit(root, [], 't2');
    expect(res.aligned).toEqual([]);
    expect(res.ignored).toEqual([]);
    const lock = await readLock(root);
    const c = await readConcept(root, 'auth-token');
    expect(lock['auth-token'].hash).toBe(contractHash(c!)); // 현재 판으로 재기준됨
  });
  it('삭제된 개념의 stale lock 항목을 정리한다 (M1)', async () => {
    await writeConcept(root, concept());
    await writeLock(root, {
      'auth-token': { hash: 'old', at: 't' },
      'deleted-one': { hash: 'x', at: 't' },
    });
    await reconcileAfterCommit(root, [], 't2');
    const lock = await readLock(root);
    expect(lock['deleted-one']).toBeUndefined();
    expect(lock['auth-token']).toBeDefined();
  });

  describe('사라진 개념의 낡은 기록 정리', () => {
    // .alignment의 세 기록에 "살아 있는 개념 1 + 사라진 개념 2"를 심어 둔다.
    function seedLogs() {
      const dir = join(root, 'docs/conceptpowers/concepts/.alignment');
      mkdirSync(dir, { recursive: true });
      const entry = (r: string) => ({ hash: '3:deadbeef0000', result: r, at: 't' });
      writeFileSync(
        join(dir, 'attest.json'),
        JSON.stringify({
          'auth-token': entry('pass'),
          'gone-one': entry('pass'),
          'gone-two': entry('conflict'),
        })
      );
      writeFileSync(
        join(dir, 'test-review.json'),
        JSON.stringify({
          'auth-token': entry('updated'),
          'gone-one': entry('updated'),
          'gone-two': entry('no-tests'),
        })
      );
      writeFileSync(
        join(dir, 'pending-conflicts.json'),
        JSON.stringify({ 'auth-token': '살아있음', 'gone-one': '사라짐' })
      );
      writeFileSync(
        join(dir, 'no-code.json'),
        JSON.stringify({
          'auth-token': { hash: '3:deadbeef0000', note: '살아있음', at: 't' },
          'gone-one': { hash: '3:deadbeef0000', note: '사라짐', at: 't' },
        })
      );
    }

    it('삭제된 개념의 검사 증빙·테스트 검토·충돌 사유·코드무관 기록을 함께 지운다', async () => {
      await writeConcept(root, concept());
      seedLogs();
      const res = await reconcileAfterCommit(root, [DOC]);
      expect(Object.keys(await readAttestLog(root)).sort()).toEqual(['auth-token']);
      expect(Object.keys(await readTestReviewLog(root)).sort()).toEqual(['auth-token']);
      expect(Object.keys(await readPendingConflictsStrict(root)).sort()).toEqual(['auth-token']);
      expect(Object.keys(await readNoCodeLog(root)).sort()).toEqual(['auth-token']);
      expect(res.pruned.sort()).toEqual(['gone-one', 'gone-two']);
    });

    it('살아 있는 개념의 기록은 그대로 둔다', async () => {
      await writeConcept(root, concept());
      seedLogs();
      await reconcileAfterCommit(root, [DOC]);
      expect((await readAttestLog(root))['auth-token']?.result).toBe('pass');
      expect((await readTestReviewLog(root))['auth-token']?.result).toBe('updated');
      expect((await readPendingConflictsStrict(root))['auth-token']).toBe('살아있음');
    });

    it('기록 파일 하나가 깨져도 결산은 성공한다(이력·기준선 갱신) [규칙: 결산한 개념의 기준선은 반드시 현재 지문으로 다시 맞춘다]', async () => {
      await makeDrift();
      const c2 = await readConcept(root, 'auth-token');
      const attestPath = join(root, 'docs/conceptpowers/concepts/.alignment/attest.json');
      mkdirSync(dirname(attestPath), { recursive: true });
      writeFileSync(attestPath, '{ broken');
      const res = await reconcileAfterCommit(root, ['src/login.ts'], 't2');
      expect(res.aligned).toEqual(['auth-token']);
      expect((await readLock(root))['auth-token'].hash).toBe(contractHash(c2!));
      expect((await readHistory(root)).some((h) => h.slug === 'auth-token' && h.aligned)).toBe(
        true
      );
    });

    it('깨진 기록 파일은 덮어쓰지 않는다 [규칙: 허용은 사라진 개념의 낡은 기록을 지우는 것까지]', async () => {
      await makeDrift();
      const attestPath = join(root, 'docs/conceptpowers/concepts/.alignment/attest.json');
      mkdirSync(dirname(attestPath), { recursive: true });
      writeFileSync(attestPath, '{ broken');
      await reconcileAfterCommit(root, ['src/login.ts'], 't2');
      expect(readFileSync(attestPath, 'utf8')).toBe('{ broken');
    });

    it('정리 실패가 없으면 pruneFailures는 비어 있다 [규칙: 허용 — 새로 생긴 개념을 기준선에 등록하고, 사라진 개념의 낡은 기록을 지우는 것]', async () => {
      // 정리가 문제없이 끝난 결산에는 알릴 실패가 없다 — 해소할 것 없는 경고를 띄우지 않는다
      // (drift-reconcile 목적 "어긋남을 발견만 하고 결산하지 않으면 같은 경고가 반복돼 역시 무시하게 되고")
      await writeConcept(root, concept());
      seedLogs();
      const res = await reconcileAfterCommit(root, [DOC]);
      expect(res.pruneFailures).toEqual([]);
    });

    it('지울 것이 없으면 pruned는 비어 있다', async () => {
      await writeConcept(root, concept());
      const res = await reconcileAfterCommit(root, [DOC]);
      expect(res.pruned).toEqual([]);
    });
  });
});

describe('4판 기준선과 코드무관 증빙', () => {
  it('열린 4판 차이는 보존하고, 약속이 같은 기준선만 5판으로 올린다', async () => {
    const before = await writeConcept(root, concept({ atomic: true }));
    const stable = await writeConcept(root, concept({ slug: 'stable' }));
    const lock = { hash: contractHashV4(before), at: 'a' };
    await writeLock(root, {
      [before.slug]: lock,
      [stable.slug]: { hash: contractHashV4(stable), at: 'a' },
    });
    await writeConcept(root, concept({ atomic: false }));
    await reconcileAfterCommit(root, [], 'b');
    expect(await readLock(root)).toEqual({
      [before.slug]: lock,
      [stable.slug]: { hash: contractHash(stable), at: 'b' },
    });
    expect(await readHistory(root)).toEqual([]);
  });
  it.each([3, 4])(
    '%i판 코드무관 기록은 지금 계약에 해당할 때만 문지기와 결산이 인정한다',
    async (version) => {
      await makeDrift();
      const current = (await readConcept(root, 'auth-token'))!;
      const gate = () =>
        checkDrift({ root, files: [DOC], locale: 'ko', cfg: null, report: {} as never });
      const write = (hash: string) =>
        writeFileSync(
          cpPaths(root).noCodeFile,
          JSON.stringify({ [current.slug]: { hash, note: '용어 정리', at: 'a' } })
        );
      write(version + ':stale');
      expect(await gate()).not.toBeNull();
      write(contractHashV4(current).replace(/^4:/, version + ':'));
      expect(await gate()).toBeNull();
      expect((await reconcileAfterCommit(root, [DOC])).ignored).toContain(current.slug);
      expect((await readHistory(root)).at(-1)).toMatchObject({ noCode: true, note: '용어 정리' });
    }
  );
});

describe('3판 기준선 [규칙: 판 변경만 재기준, 열린 어긋남은 걸릴 때 결산]', () => {
  // 기존 평문 concept()을 3판 직렬화로 계산한 실제 지문. 새 알고리즘으로 만들지 않는다.
  const lock = { hash: '3:84e2d33fd305', at: 't' };
  it('판만 다르면 어긋남이나 무시함을 기록하지 않는다', async () => {
    const c = await writeConcept(root, concept({ notationVersion: 1 }));
    await writeLock(root, { 'auth-token': lock });
    expect(await computeDrift(root)).toEqual([]);
    await reconcileAfterCommit(root, [], 'next');
    expect((await readLock(root))[c.slug].hash).toBe(contractHash(c));
    expect(await readHistory(root)).toEqual([]);
  });
  it.each([
    { description: { definition: 'v2' } },
    { atomic: true },
    { notationVersion: 1, typeParameters: ['T'] },
    { notationVersion: 1, actions: { signatures: ['A() -> success'] } },
    { notationVersion: 1, sync: [{ name: '연결', when: 'A()', then: ['B()'] }] },
  ])('기존 내용 차이나 새 계약은 무관한 커밋에서 닫지 않는다 %o', async (over) => {
    await makeDrift();
    const c = await writeConcept(root, concept(over));
    await writeLock(root, { 'auth-token': lock });
    const input = {
      root,
      files: [DOC],
      locale: 'ko' as const,
      cfg: null,
      report: await auditIntegrity(root, []),
    };
    expect(await checkDrift(input)).not.toBeNull();
    await reconcileAfterCommit(root, ['other.ts'], 't2');
    expect((await readLock(root))[c.slug]).toEqual(lock);
    expect(await computeDrift(root)).toMatchObject([
      { slug: c.slug, lockedHash: lock.hash, currentHash: contractHash(c) },
    ]);
    expect((await reconcileAfterCommit(root, [DOC, 'src/login.ts'], 't3')).aligned).toEqual([
      c.slug,
    ]);
    expect((await readLock(root))[c.slug].hash).toBe(contractHash(c));
  });
});
