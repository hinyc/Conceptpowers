// @concept:plugin-version-sync @concept:drift-reconcile @concept:settled-status @concept:feature-spec-bridge
import { beforeEach, describe, it, expect } from 'vitest';
import { mkdtemp, readFile, readdir, writeFile, rename } from 'node:fs/promises';
import { git } from '../../src/util/git.js';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { runCli } from '../../src/cli.js';
import { scaffoldInit } from '../../src/init/scaffold.js';
import { cpPaths } from '../../src/paths.js';
import { writeConcept } from '../../src/store/conceptStore.js';
import { writeFeature } from '../../src/store/featureStore.js';
import { contractHash, contractHashV4, featureHash } from '../../src/drift/hash.js';
import { writeLock } from '../../src/drift/lock.js';
import { readNoCodeLog } from '../../src/drift/noCode.js';
import { readHistory } from '../../src/drift/history.js';
import { postKo } from '../concept/v2Samples.js';

describe('notation-status', () => {
  let root: string;
  beforeEach(async () => {
    root = await mkdtemp(join(tmpdir(), 'cp-status-'));
    await scaffoldInit(root, { locale: 'ko' });
  });
  async function status() {
    let text = '';
    expect(
      await runCli(['notation-status', '--root', root], (s) => {
        text += s;
      })
    ).toBe(0);
    return JSON.parse(text);
  }
  const feature = {
    slug: 'post',
    title: '글 쓰기',
    notationVersion: 2,
    notationLanguage: 'ko',
    concepts: ['post'],
  };
  const at = '2026-01-01T00:00:00.000Z';
  it('옛 표기와 지문을 구분하고 낡은 뷰어·기준선·문서를 그대로 둔다', async () => {
    const old = {
      category: ['behavior'],
      title: '글',
      description: { definition: '내용' },
      purpose: { reason: '목적' },
      actions: {},
      principle: {},
      status: 'green',
    };
    const plain = await writeConcept(root, { ...old, slug: 'plain' });
    await writeConcept(root, { ...old, slug: 'legacy', notationVersion: 1 });
    await writeConcept(root, { ...postKo, status: 'pending' });
    await writeFeature(root, feature);
    await writeFeature(root, { slug: 'old', title: '옛 기능' });
    await writeLock(root, {
      plain: { hash: '3:' + contractHashV4(plain).slice(2), at },
      legacy: { hash: '4:changed', at },
    });
    await writeFile(
      join(cpPaths(root).conceptsViewer, 'manifest.json'),
      '{"generatorVersion":"0.0.1"}'
    );
    const snapshot = async () =>
      Promise.all(
        (await readdir(root, { recursive: true, withFileTypes: true }))
          .filter((f) => f.isFile())
          .map(async (f) => [
            f.parentPath,
            f.name,
            await readFile(join(f.parentPath, f.name), 'utf8'),
          ])
      );
    const before = await snapshot();
    const report = await status();
    expect(report).toMatchObject({
      engine: { version: expect.stringMatching(/^\d+\./), notation: 2, contractHash: 5 },
      concepts: {
        total: 3,
        outdated: [
          { slug: 'legacy', notationVersion: 1 },
          { slug: 'plain', notationVersion: null },
        ],
      },
      features: { total: 2, outdated: [{ slug: 'old', notationVersion: null }] },
      baselines: { byVersion: { 3: 1, 4: 1 } },
      openDrift: ['legacy'],
      pending: ['post'],
      red: ['feature:post'],
      upToDate: false,
    });
    expect(await snapshot()).toEqual(before);
  });

  it('같은 이름의 기능과 개념에 각각 최신 기준선이 있어야 판이 맞는다', async () => {
    const c = await writeConcept(root, { ...postKo, status: 'green' });
    const f = await writeFeature(root, feature);
    const post = { hash: contractHash(c), at };
    await writeLock(root, { post });
    expect((await status()).upToDate).toBe(false);
    await writeLock(root, { post, 'feature:post': { hash: featureHash(f), at } });
    expect(await status()).toMatchObject({
      upToDate: true,
      openDrift: [],
      baselines: { byVersion: { 5: 2 } },
    });
    await writeFeature(root, { ...feature, purpose: '글을 고친다' });
    expect((await status()).openDrift).toEqual(['feature:post']);
  });

  it('자동 승인 증빙은 실제 기능 파일이 바뀐 경우에만 기록한다', async () => {
    await writeFeature(root, feature);
    const dir = cpPaths(root).features;
    const moved = join(dir, 'moved.json');
    await rename(join(dir, 'post.json'), moved);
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
    const record = () =>
      runCli(
        [
          'attest-no-code',
          '--feature',
          'post',
          '--root',
          root,
          '--by',
          'auto-approver',
          '--note',
          '설명 정리',
        ],
        () => {}
      );
    expect(await record()).toBe(1);
    await writeFile(moved, JSON.stringify({ ...feature, description: '설명 정리' }));
    expect(await record()).toBe(0);
    expect((await readNoCodeLog(root))['feature:post'].by).toBe('auto-approver');
  });

  it('기능의 변경 사유와 코드무관 증빙은 같은 이름의 개념 기록과 구분한다', async () => {
    const c = await writeConcept(root, postKo);
    const f = await writeFeature(root, feature);
    const call = (...args: string[]) => runCli([...args, '--root', root], () => {});
    expect(await call('note-change', '--feature', 'post', '--reason', '목적 보완')).toBe(0);
    expect((await readHistory(root)).at(-1)).toMatchObject({
      slug: 'feature:post',
      hash: featureHash(f),
      reason: '목적 보완',
    });
    expect(await call('attest-no-code', 'post', '--note', '개념 설명')).toBe(0);
    expect(await call('attest-no-code', '--feature', 'post', '--note', '기능 설명')).toBe(0);
    expect(await readNoCodeLog(root)).toMatchObject({
      post: { hash: contractHash(c) },
      'feature:post': { hash: featureHash(f) },
    });
    expect(
      await call('attest-no-code', '--feature', 'post', '--note', '미확인', '--by', 'auto-approver')
    ).toBe(1);
    expect(await call('attest-no-code', '--feature', 'unknown', '--note', '미등록')).toBe(1);
  });
});
