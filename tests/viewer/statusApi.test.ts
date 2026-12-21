// @concept:settled-status
// tests/viewer/statusApi.test.ts
// 뷰어의 상태 변경 통로(POST /api/concept/:slug/status → src/viewer/statusApi.ts)를 검증한다.
// 출처 확인(내 컴퓨터·같은 화면)은 앞단 serve.ts가 맡고, 여기서는 상태 전이 규칙만 본다.
// 검증 대상 규칙 ↔ 시나리오:
//  - settled-status 불변[1] "빨강을 초록으로 올리는 것은 사람이 명시적으로 요청했을 때만 한다 — 자동 승인이
//    켜져 있으면 그 승인으로 갈음한다" + 불변[0] "초록이 되려면 두 가지가 갖춰져야 한다 — … 지킬 수 있는 규칙이
//    실제로 적혀 있을 것(품질 최소치), … 검사한 기록이 있을 것(검사 증빙)"
//    → 증빙을 갖춘 red→green 요청은 반영되고 manifest도 새 상태로 갱신된다 / 증빙이 없으면 400
//  - settled-status 불변[2] "상태만 바꿀 때 초록은 내릴 수 없고 빨강은 승인으로만 초록이 된다"
//    → green→red, red→pending 요청은 400이고 디스크는 그대로다
//  - 메서드·이름표·본문 오류(405/400)와 없는 개념(404)은 개념 규칙이 아니라 HTTP 계약이다.
import { describe, it, expect, beforeEach } from 'vitest';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { handleStatusApi } from '../../src/viewer/statusApi.js';
import { handleSettleCheckApi } from '../../src/viewer/settleCheckApi.js';
import { writeConcept, readConcept } from '../../src/store/conceptStore.js';
import { recordAttest } from '../../src/concept/attest.js';
import { setPendingConflict } from '../../src/concept/pendingConflicts.js';
import { readSettleLog } from '../../src/concept/settleLog.js';
import { parseConcept } from '../../src/schema/concept.js';

const base = {
  slug: 'admin-role',
  group: 'auth',
  category: ['role'],
  title: 'Admin Role',
  description: { definition: 'd' },
  purpose: { reason: 'r' },
  actions: {},
  principle: {},
};
const qualified = {
  ...base,
  state: { managed: ['이 개념이 관리하는 대상'] },
  principle: {
    immutableRules: ['이 개념의 규칙은 열 글자 이상이다'],
    operationalPrinciple: '조건이 갖춰지면 그대로 판정된다',
  },
  sources: [{ kind: 'decision', locator: '2026-09-12', supports: '검사용 결정' }],
};
const body = (status: unknown) => JSON.stringify({ status });

let root: string;
beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'cp-status-'));
});

describe('handleStatusApi — 상태 전이 규칙', () => {
  it('증빙을 갖춘 red→green은 반영되고 manifest도 갱신된다', async () => {
    await writeConcept(root, qualified);
    await recordAttest(root, parseConcept(qualified), 'pass');
    const r = await handleStatusApi(root, 'POST', 'admin-role', body('green'));
    expect(r.status).toBe(200);
    expect((await readConcept(root, 'admin-role'))?.status).toBe('green');
    const manifest = JSON.parse(
      readFileSync(join(root, 'docs/conceptpowers/concepts/viewer/manifest.json'), 'utf8')
    );
    expect(manifest.concepts[0].status).toBe('green');
  });

  it('검사 증빙이 없으면 초록으로 올리지 않는다(400)', async () => {
    await writeConcept(root, qualified);
    const r = await handleStatusApi(root, 'POST', 'admin-role', body('green'));
    expect(r.status).toBe(400);
    expect((await readConcept(root, 'admin-role'))?.status).toBe('red');
  });

  it('green→red와 red→pending 전이는 허용되지 않는다(400, 디스크 그대로)', async () => {
    await writeConcept(root, { ...base, status: 'green' });
    expect((await handleStatusApi(root, 'POST', 'admin-role', body('red'))).status).toBe(400);
    expect((await readConcept(root, 'admin-role'))?.status).toBe('green');
    await writeConcept(root, { ...base, status: 'red' });
    expect((await handleStatusApi(root, 'POST', 'admin-role', body('pending'))).status).toBe(400);
    expect((await readConcept(root, 'admin-role'))?.status).toBe('red');
  });
});

describe('handleStatusApi — HTTP 계약', () => {
  it('POST가 아니면 405', async () => {
    expect((await handleStatusApi(root, 'GET', 'admin-role', '')).status).toBe(405);
  });
  it('이름표 모양이 틀리면 400', async () => {
    expect((await handleStatusApi(root, 'POST', 'Bad_Slug', body('red'))).status).toBe(400);
  });
  it('본문이 JSON이 아니거나 상태 값이 틀리면 400', async () => {
    await writeConcept(root, base);
    expect((await handleStatusApi(root, 'POST', 'admin-role', '{')).status).toBe(400);
    expect((await handleStatusApi(root, 'POST', 'admin-role', body('blue'))).status).toBe(400);
  });
  it('없는 개념은 404', async () => {
    expect((await handleStatusApi(root, 'POST', 'ghost', body('green'))).status).toBe(404);
  });
});

// 확정이 안 될 때 "왜"가 응답에 실려야 화면이 이유를 보여 줄 수 있다 — 조용한 실패 금지(settled-status).
describe('handleStatusApi — 확정이 거절될 때 이유를 싣는다', () => {
  const blockerCodes = (json: unknown) =>
    ((json as { blockers?: { code: string }[] }).blockers ?? []).map((b) => b.code);

  it('증빙이 없어 거절하면 응답에 no-attest 이유가 담긴다', async () => {
    await writeConcept(root, { ...qualified, status: 'pending' });
    const r = await handleStatusApi(root, 'POST', 'admin-role', body('green'));
    expect(r.status).toBe(400);
    expect(blockerCodes(r.json)).toEqual(['no-attest']);
  });

  it('증빙 뒤에 내용이 바뀌었으면 attest-stale 이유가 담긴다', async () => {
    await writeConcept(root, { ...qualified, status: 'pending' });
    await recordAttest(root, parseConcept({ ...qualified, status: 'pending' }), 'pass');
    const changed = {
      ...qualified,
      status: 'pending',
      purpose: { reason: '증빙을 남긴 뒤에 바뀐 목적' },
    };
    await writeConcept(root, changed);
    const r = await handleStatusApi(root, 'POST', 'admin-role', body('green'));
    expect(r.status).toBe(400);
    expect(blockerCodes(r.json)).toEqual(['attest-stale']);
    expect((await readConcept(root, 'admin-role'))?.status).toBe('pending');
  });
});

describe('엔진 정착 판정과 하나 — 남은 충돌 사유(pending-conflict)', () => {
  const pendingPassed = async () => {
    await writeConcept(root, { ...qualified, status: 'pending' });
    await recordAttest(root, parseConcept({ ...qualified, status: 'pending' }), 'pass');
  };

  it('충돌 사유가 남은 pending은 미리 보기가 pending-conflict를 돌려주고 canSettle=false', async () => {
    await pendingPassed();
    await setPendingConflict(root, 'admin-role', '다른 개념과 충돌');
    const r = await handleSettleCheckApi(root, 'GET', 'admin-role');
    expect(r.json).toMatchObject({ canSettle: false, blockers: [{ code: 'pending-conflict' }] });
  });

  it('충돌 사유가 남은 pending은 POST green이 400이고 이유를 싣고 상태·정착 기록은 그대로다', async () => {
    await pendingPassed();
    await setPendingConflict(root, 'admin-role', '다른 개념과 충돌');
    const r = await handleStatusApi(root, 'POST', 'admin-role', body('green'));
    expect(r.status).toBe(400);
    expect(
      ((r.json as { blockers: { code: string }[] }).blockers ?? []).map((b) => b.code)
    ).toEqual(['pending-conflict']);
    expect((await readConcept(root, 'admin-role'))?.status).toBe('pending');
    expect(await readSettleLog(root)).toEqual({});
  });

  it('정상 pending은 POST green이 200이고 정착 기록에 by human이 남는다', async () => {
    await pendingPassed();
    const r = await handleStatusApi(root, 'POST', 'admin-role', body('green'));
    expect(r.status).toBe(200);
    expect((await readConcept(root, 'admin-role'))?.status).toBe('green');
    expect((await readSettleLog(root))['admin-role']).toMatchObject({
      by: 'human',
      from: 'pending',
    });
    const manifest = JSON.parse(
      readFileSync(join(root, 'docs/conceptpowers/concepts/viewer/manifest.json'), 'utf8')
    );
    expect(manifest.concepts[0].status).toBe('green');
  });

  it('red→green은 정착(settle)이 아니라 승인 길이라 충돌 사유 이유를 붙이지 않는다', async () => {
    await writeConcept(root, qualified);
    await recordAttest(root, parseConcept(qualified), 'pass');
    const r = await handleSettleCheckApi(root, 'GET', 'admin-role');
    expect(r.json).toMatchObject({ status: 'red', canSettle: true, blockers: [] });
  });
});

describe('handleSettleCheckApi — 확정 가능 여부 미리 보기', () => {
  it('pending이고 최신 pass 증빙이 있으면 canSettle=true', async () => {
    await writeConcept(root, { ...qualified, status: 'pending' });
    await recordAttest(root, parseConcept({ ...qualified, status: 'pending' }), 'pass');
    const r = await handleSettleCheckApi(root, 'GET', 'admin-role');
    expect(r.status).toBe(200);
    expect(r.json).toMatchObject({ slug: 'admin-role', status: 'pending', canSettle: true });
    expect((r.json as { blockers: unknown[] }).blockers).toEqual([]);
  });

  it('증빙이 없으면 canSettle=false와 이유(no-attest)', async () => {
    await writeConcept(root, { ...qualified, status: 'pending' });
    const r = await handleSettleCheckApi(root, 'GET', 'admin-role');
    expect(r.json).toMatchObject({ canSettle: false, blockers: [{ code: 'no-attest' }] });
  });

  it('충돌로 기록된 증빙이면 attest-conflict 이유', async () => {
    await writeConcept(root, { ...qualified, status: 'pending' });
    await recordAttest(root, parseConcept({ ...qualified, status: 'pending' }), 'conflict');
    const r = await handleSettleCheckApi(root, 'GET', 'admin-role');
    expect(r.json).toMatchObject({ canSettle: false, blockers: [{ code: 'attest-conflict' }] });
  });

  it('품질 최소치를 못 채우면 quality 이유와 결격 목록', async () => {
    await writeConcept(root, { ...base, status: 'pending' });
    const r = await handleSettleCheckApi(root, 'GET', 'admin-role');
    const blockers = (r.json as { blockers: { code: string; message?: string }[] }).blockers;
    expect(blockers.map((b) => b.code)).toContain('quality');
    expect(blockers.find((b) => b.code === 'quality')?.message?.length).toBeGreaterThan(0);
  });

  it('이미 green이면 canSettle=false이고 이유는 비어 있다', async () => {
    await writeConcept(root, { ...base, status: 'green' });
    const r = await handleSettleCheckApi(root, 'GET', 'admin-role');
    expect(r.json).toMatchObject({ status: 'green', canSettle: false, blockers: [] });
  });

  it('GET이 아니면 405, 모양이 틀린 이름표는 400, 없는 개념은 404', async () => {
    expect((await handleSettleCheckApi(root, 'POST', 'admin-role')).status).toBe(405);
    expect((await handleSettleCheckApi(root, 'GET', 'Bad_Slug')).status).toBe(400);
    expect((await handleSettleCheckApi(root, 'GET', 'ghost')).status).toBe(404);
  });
});
