// @concept:drift-reconcile @concept:feature-spec-bridge @concept:concept-code-mapping @concept:output-locale
import { expect, it, beforeEach } from 'vitest';
import { mkdtemp, writeFile, readdir, rename } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { writeFeature } from '../../src/store/featureStore.js';
import { writeConcept } from '../../src/store/conceptStore.js';
import { checkDrift } from '../../src/hooks/gates/driftGate.js';
import { computeDrift } from '../../src/drift/detect.js';
import { reconcileAfterCommit } from '../../src/drift/reconcile.js';
import { readHistory } from '../../src/drift/history.js';
import { readLock } from '../../src/drift/lock.js';
import { recordFeatureNoCode } from '../../src/drift/noCode.js';
import { noteChange } from '../../src/drift/note.js';
import { featureHash } from '../../src/drift/hash.js';
import { git } from '../../src/util/git.js';
import { cpPaths } from '../../src/paths.js';

let root: string;
const doc = 'docs/conceptpowers/features/group/board.json';
const key = 'feature:board';
const feature = {
  slug: 'board',
  title: '게시판',
  group: 'group',
  notationVersion: 2,
  purpose: '기존',
  codePaths: ['./code.ts', 'missing.ts'],
};
const gate = (files: string[], locale: 'ko' | 'en' = 'ko') =>
  checkDrift({ root, files, locale, cfg: null, report: {} as never });
beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'cp-ft-drift-'));
  await writeFile(join(root, 'code.ts'), 'export const a=1;');
  await writeFile(join(root, 'other.ts'), '// @concept:board\nexport const b=1;');
  await writeConcept(root, {
    slug: 'board',
    title: '게시판',
    category: ['behavior'],
    description: { definition: '게시판' },
    purpose: { reason: '보기' },
    actions: {},
    principle: {},
  });
  await writeFeature(root, feature);
  await reconcileAfterCommit(root, [doc], 'a');
});

it('기능은 실제 문서 경로와 codePaths만 사용한다. 같은 이름표의 개념과 별도로 결산한다', async () => {
  const before = await readLock(root);
  expect(Object.keys(before).sort()).toEqual(['board', key]);
  await writeFeature(root, { ...feature, title: '다른 제목' });
  expect(await computeDrift(root)).toEqual([]);
  const current = await writeFeature(root, { ...feature, purpose: '수정' });
  await noteChange(root, key, '목적 조정', 'b');
  const moved = 'docs/conceptpowers/features/board.json';
  await rename(join(root, doc), join(root, moved));
  expect(await computeDrift(root)).toMatchObject([
    { slug: key, docPath: moved, relatedPaths: ['code.ts'], reason: '목적 조정' },
  ]);
  await reconcileAfterCommit(root, ['other.ts'], 'c');
  expect(await readLock(root)).toEqual(before);
  expect(await gate([moved, 'other.ts'])).not.toBeNull();
  expect(await gate([moved, 'code.ts'])).toBeNull();
  expect((await reconcileAfterCommit(root, [moved, 'code.ts'], 'd')).aligned).toEqual([key]);
  expect(await readLock(root)).toEqual({
    board: before.board,
    [key]: { hash: featureHash(current), at: 'd' },
  });
  expect(await computeDrift(root)).toEqual([]);
  expect(
    (await readdir(cpPaths(root).alignmentHistoryDir)).every((name) => !name.includes(':'))
  ).toBe(true);
});

it.each(['ko', 'en'] as const)(
  '기능 문서만 고칠 때 기능 지문과 맞는 코드무관 기록을 인정한다 (%s)',
  async (locale) => {
    const current = await writeFeature(root, { ...feature, purpose: '수정' });
    const result = await gate([doc], locale);
    expect(result?.reason).toContain('attest-no-code --feature');
    expect(result?.context).toContain('codePaths');
    expect(result?.context).not.toContain('@concept');
    await recordFeatureNoCode(root, current, '새 표기만 반영');
    expect(await gate([doc])).toBeNull();
    await writeFeature(root, { ...feature, purpose: '다른 변경' });
    expect(await gate([doc])).not.toBeNull();
    await writeFeature(root, current);
    expect((await reconcileAfterCommit(root, [doc], 'd')).ignored).toEqual([key]);
    expect((await readHistory(root)).at(-1)).toMatchObject({
      slug: key,
      noCode: true,
      note: '새 표기만 반영',
    });
  }
);

it('연결 코드만 커밋된 동안에는 미커밋 기능 문서의 기준선을 올리지 않는다', async () => {
  await git(root, ['init', '-q']);
  await git(root, ['add', '.']);
  await git(root, [
    '-c',
    'user.name=Test',
    '-c',
    'user.email=t@example.com',
    'commit',
    '-qm',
    'base',
  ]);
  const lock = await readLock(root);
  await writeFeature(root, { ...feature, purpose: '수정' });
  const reason = (await gate(['code.ts']))?.reason;
  expect(reason).toContain(doc);
  expect(reason).toContain('기능 문서');
  expect(reason).not.toContain('개념 문서');
  await reconcileAfterCommit(root, ['code.ts']);
  expect(await readLock(root)).toEqual(lock);
  expect(await readHistory(root)).toEqual([]);
});
