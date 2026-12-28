// @concept:settled-status @concept:feature-spec-bridge @concept:concept-provenance @concept:human-owns-contract @concept:pending-diff
// 기능 승격은 현재 비교 대상 전체에 대한 증빙·근거·초록 개념을 요구한다. 같은 이름표의 개념은 별도 기록이다.
import { describe, it, expect, beforeEach } from 'vitest';
import { mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { runCli } from '../../src/cli.js';
import { scaffoldInit } from '../../src/init/scaffold.js';
import { readAttestLog } from '../../src/concept/attest.js';
import { readSettleLog } from '../../src/concept/settleLog.js';
import { setPendingConflict, clearPendingConflict } from '../../src/concept/pendingConflicts.js';
import { writeConcept } from '../../src/store/conceptStore.js';
import {
  writeFeature,
  readFeature,
  readApprovedFeature,
  setFeatureStatus,
} from '../../src/store/featureStore.js';
import { postKo, commentKo } from '../concept/v2Samples.js';
import { cpPaths } from '../../src/paths.js';
import { git } from '../../src/util/git.js';

const feature = {
  slug: 'post',
  group: 'board',
  title: '글 지우기',
  notationVersion: 2,
  notationLanguage: 'ko',
  purpose: '글을 지우면 그 글의 댓글도 사라진다',
  concepts: ['post', 'comment'],
  conceptNames: { 글: 'post', 댓글: 'comment' },
  syncs: [
    {
      name: '글 지우면 댓글도 지움',
      when: '글.삭제(g)',
      where: '댓글.대상(c) = g',
      then: ['댓글.삭제(c)'],
    },
  ],
  operationalPrinciple: ['댓글.달기(c, g) 뒤 글.삭제(g) 뒤 댓글.보기(c) → 실패 "없는 댓글"'],
  sources: [{ kind: 'decision', supports: '글과 댓글을 함께 지우기로 정했다' }],
};
let root: string;
beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'cp-approval-'));
  await scaffoldInit(root, { locale: 'en' });
  await writeConcept(root, { ...postKo, status: 'green' });
  await writeConcept(root, { ...commentKo, status: 'green' });
  await writeFeature(root, feature);
});

async function cli(...args: string[]) {
  let output = '';
  const code = await runCli([...args, '--root', root], (s) => {
    output += s;
  });
  return { code, ...JSON.parse(output) };
}
const call = (cmd: string, ...args: string[]) => cli(cmd, '--feature', 'post', ...args);
const attest = (compared = 'all', result = 'pass') =>
  call('attest-consistency', '--result', result, '--compared', compared);

describe('2판 기능 정합성·승인', () => {
  it('쓰는 개념과 개념을 공유하는 다른 기능을 모두 견주고 같은 이름표의 개념 증빙을 보존한다', async () => {
    await writeFeature(root, { slug: 'reply', title: '답글', concepts: ['comment'] });
    await writeFeature(root, { slug: 'unused', title: '별도 기능', concepts: [] });
    const scope = await call('compare-scope');
    expect(scope.related).toEqual(['comment', 'feature:reply', 'post']);
    expect((await attest('comment,post')).error).toContain('feature:reply');
    expect((await attest('feature:post,all')).code).toBe(1);
    expect(
      (await cli('attest-consistency', 'post', '--compared', 'all', '--result', 'pass')).compared
    ).toContain('feature:post');
    expect((await attest(scope.compared)).compared).toEqual(scope.related);
    const log = await readAttestLog(root);
    expect(log.post.hash).not.toBe(log['feature:post'].hash);
    expect((await call('approve')).code).toBe(0);
    expect((await readSettleLog(root))['feature:post']).toMatchObject({
      from: 'red',
      by: 'human',
      hash: log['feature:post'].hash,
    });
  });

  it('빨강 승인과 노랑 정착을 구분하고 계약이 바뀌면 새 증빙과 승인을 요구한다', async () => {
    expect((await call('settle')).reasons).toContainEqual(
      expect.objectContaining({ code: 'not-pending' })
    );
    expect((await call('approve')).code).toBe(1);
    await attest();
    expect((await call('approve')).code).toBe(0);
    await writeFeature(root, { ...feature, purpose: '목적 수정' });
    expect((await readFeature(root, 'post'))?.status).toBe('pending');
    expect((await readApprovedFeature(root, 'post'))?.purpose).toBe(feature.purpose);
    expect((await call('approve')).code).toBe(1);
    expect((await call('settle')).reasons[0].code).toBe('attest-stale');
    await attest('all', 'conflict');
    expect((await call('settle')).reasons[0].code).toBe('attest-conflict');
    await attest();
    await setPendingConflict(root, 'feature:post', '충돌');
    expect((await call('settle')).reasons[0].code).toBe('pending-conflict');
    await clearPendingConflict(root, 'feature:post');
    expect(await call('settle')).toMatchObject({ code: 0, from: 'pending', status: 'green' });
    expect(await readApprovedFeature(root, 'post')).toBeNull();
  });

  it('증빙을 남긴 뒤 다른 기능이 같은 개념을 쓰게 되면 다시 견준다', async () => {
    await attest();
    await writeFeature(root, { slug: 'reply', title: '답글', concepts: ['comment'] });
    expect((await call('approve')).error).toContain('feature:reply');
    await attest();
    expect((await call('approve')).code).toBe(0);
  });

  it('쓰는 개념의 색과 맞물림 근거 및 현재 선언을 승격 직전에 다시 확인한다', async () => {
    await writeFeature(root, { ...feature, sources: [] });
    await attest();
    expect((await call('approve')).error).toContain('source');
    await writeFeature(root, feature);
    await writeConcept(root, { ...postKo, status: 'pending' });
    await expect(setFeatureStatus(root, 'post', 'green')).rejects.toThrow(/green/);
    await writeConcept(root, {
      ...postKo,
      status: 'green',
      actions: { signatures: ['쓰기(글, 문자열) → 완료'] },
      principle: { operationalPrinciple: ['쓰기(g, s) → 완료'] },
    });
    expect((await call('approve')).error).toContain('syncs[0].when');
    expect((await readFeature(root, 'post'))?.status).toBe('red');
  });

  it('정착 기록이 깨졌으면 승격하거나 기록을 덮어쓰지 않는다', async () => {
    await attest();
    await writeFile(cpPaths(root).settledFile, '{');
    expect((await call('approve')).code).toBe(1);
    expect((await readFeature(root, 'post'))?.status).toBe('red');
  });

  it('자동 승인은 설정이 켜지고 이번 작업에서 바뀐 기능에만 허용한다', async () => {
    await attest();
    const auto = () => call('approve', '--by', 'auto-approver');
    expect((await auto()).code).toBe(1);
    await git(root, ['init', '-q']);
    await git(root, ['add', '.']);
    await git(root, [
      '-c',
      'user.name=Test',
      '-c',
      'user.email=test@example.com',
      'commit',
      '-qm',
      'baseline',
    ]);
    expect((await auto()).error).toContain('No uncommitted change');
    await writeFeature(root, { ...feature, purpose: '새 목적' });
    await attest();
    expect(await auto()).toMatchObject({ code: 0, by: 'auto-approver' });
  });
});
