// @concept:globally-unique-slug @concept:concept-inline-edit @concept:settled-status @concept:pending-diff
// @concept:drift-reconcile @concept:human-owns-contract
// 별칭 편집 경로별 규칙을 검증한다.
// - globally-unique-slug의 검색전용·혼용시에만유지 → 명령으로 별칭을 추가하고 지우면 검색 색인도 바뀐다.
// - settled-status의 수정색반영·pending-diff의 승인본 보관·drift-reconcile의 기준선과비교
//   → 확정본을 보관하고 사유를 남기며, 별칭만 편집하면 계약 지문은 유지된다.
// - globally-unique-slug의 별칭중복없음·이름표충돌없음 → 충돌 시 문서와 이력을 그대로 둔다.
// - concept-inline-edit의 허용된수정·나머지유지 → 뷰어에서는 제목을 고쳐도 별칭은 바꿀 수 없다.
import { beforeEach, expect, it } from 'vitest';
import { mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { runCli } from '../../src/cli.js';
import { contractHash } from '../../src/drift/hash.js';
import { readHistory } from '../../src/drift/history.js';
import { scaffoldInit } from '../../src/init/scaffold.js';
import { cpPaths } from '../../src/paths.js';
import { readApprovedSnapshot } from '../../src/store/approvedSnapshot.js';
import { readConcept, writeConcept } from '../../src/store/conceptStore.js';
import { handleApi } from '../../src/viewer/serve.js';
import { postKo, commentKo } from '../concept/v2Samples.js';

let root: string;
beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'cp-edit-alias-'));
  await scaffoldInit(root, { locale: 'ko' });
});

async function edit(patch: object) {
  const file = join(root, 'patch.json');
  await writeFile(file, JSON.stringify(patch));
  return runCli(
    ['edit-concept', 'post', '--file', file, '--reason', '기존 명칭 정리', '--root', root],
    () => {}
  );
}

async function indexedAliases() {
  const file = join(cpPaths(root).conceptsViewer, 'manifest.json');
  return JSON.parse(await readFile(file, 'utf8')).concepts[0].aliases;
}

it('명령으로 별칭을 추가하고 지워도 정식 이름과 계약 지문은 그대로다', async () => {
  const original = await writeConcept(root, { ...postKo, status: 'green' });
  const aliases = ['게시물', '게시글'];
  expect(await edit({ aliases, slug: 'other', group: 'other', status: 'red' })).toBe(0);
  const edited = await readConcept(root, 'post');
  expect(edited).toEqual({ ...original, status: 'pending', aliases });
  expect(contractHash(edited!)).toBe(contractHash(original));
  expect(await indexedAliases()).toEqual(aliases);
  expect((await readApprovedSnapshot(root, 'post'))?.concept).toEqual(original);
  expect(await readHistory(root)).toMatchObject([
    { slug: 'post', reason: '기존 명칭 정리', hash: contractHash(original) },
  ]);

  expect(await edit({ aliases: [] })).toBe(0);
  expect(await readConcept(root, 'post')).toEqual({ ...original, status: 'pending' });
  expect(await indexedAliases()).toEqual([]);
});

it.each([
  { aliases: ['답글'] },
  { aliases: ['게시물', '게시물'] },
  { aliases: ['comment'] },
  { aliases: ['post'] },
])('별칭이 충돌하면 원본과 이력을 보존한다 ($aliases)', async ({ aliases }) => {
  const original = await writeConcept(root, { ...postKo, status: 'green', aliases: ['게시글'] });
  await writeConcept(root, { ...commentKo, aliases: ['답글'] });
  expect(await edit({ aliases, title: '바뀌면 안 되는 제목' })).toBe(1);
  expect(await readConcept(root, 'post')).toEqual(original);
  expect(await readApprovedSnapshot(root, 'post')).toBeNull();
  expect(await readHistory(root)).toEqual([]);
});

it('뷰어에서 제목을 고칠 때 별칭을 보내도 기존 별칭을 보존한다', async () => {
  const original = await writeConcept(root, { ...postKo, status: 'green', aliases: ['게시글'] });
  const result = await handleApi(root, {
    method: 'PUT',
    url: '/api/concept/post',
    headers: { host: 'localhost', origin: 'http://localhost', 'content-type': 'application/json' },
    body: JSON.stringify({ patch: { title: '새 제목', aliases: [] } }),
  });
  expect(result.status).toBe(200);
  expect(result.json).toMatchObject({ downgradedToPending: true });
  expect(await readConcept(root, 'post')).toEqual({
    ...original,
    status: 'pending',
    title: '새 제목',
  });
});
