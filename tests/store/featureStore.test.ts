// @concept:feature-spec-bridge @concept:globally-unique-slug @concept:pending-diff @concept:settled-status
// @concept:concept-provenance
// tests/store/featureStore.test.ts
// 기능 기록의 저장·읽기를 검증한다.
// 검증 대상 규칙 ↔ 시나리오:
//  - feature-spec-bridge 불변[0] "기능이 따르는 개념과 그것을 구현한 코드 경로는 기능 기록 한 곳에만 적고,
//    개념에서 기능으로 가는 반대 방향은 그것에서 파생시킨다" → 기능을 그룹 폴더에 쓰고 다시 읽는다 / 그룹
//    하위까지 재귀로 나열한다 / 없으면 빈 배열
//  - globally-unique-slug 불변[0] "개념 이름표는 개념들 사이에서, 기능 이름표는 기능들 사이에서 유일하다 —
//    묶음이 달라도 같은 벌 안에서는 두 번 쓸 수 없다" → 다른 그룹에 동일 slug 쓰기를 거부한다 / 동일 경로
//    덮어쓰기는 허용한다
//  - 상위 기준 문서(갈아 끼우기 방식) "방식: 옆에 임시 파일을 만들어 다 채운 뒤 이름 바꾸기 한 번으로 교체한다"
//    + "임시 파일 이름이 이미 있으면 그것을 따라가지 않고 실패시킨다"
//    → 덮어쓸 때 원자적 저장을 쓰고, 심볼릭 링크를 따라가 다른 파일을 오염시키지 않는다
import { describe, it, expect, beforeEach } from 'vitest';
import {
  lstatSync,
  mkdtempSync,
  readFileSync,
  renameSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { writeConcept } from '../../src/store/conceptStore.js';
import {
  writeFeature,
  listFeatures,
  readFeature,
  readApprovedFeature,
  setFeatureStatus,
  fileFor,
} from '../../src/store/featureStore.js';

const base = {
  slug: 'user-login',
  group: 'auth',
  title: 'User Login',
  concepts: ['auth'],
  codePaths: ['src/a.ts'],
};
let root: string;
beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'cp-'));
});

describe('featureStore', () => {
  const v2 = {
    ...base,
    notationVersion: 2,
    purpose: '로그인',
    conceptNames: { 인증: 'auth' },
    syncs: [],
    sources: [],
  };

  it('파일로 초록을 지정해도 빨강으로 시작하고, 틀린 호출의 위치를 알리고 원본을 보존한다', async () => {
    const first = await writeFeature(root, { ...v2, status: 'green' });
    expect(first).toMatchObject({ status: 'red', notationLanguage: 'ko' });
    const sync = { name: '인증', when: '계정.로그인(사용자)', then: ['계정.로그인(사용자)'] };
    await expect(writeFeature(root, { ...v2, syncs: [sync] })).rejects.toThrow(
      'syncs[0].when:1 — 선언되지 않은 이름 계정'
    );
    await expect(setFeatureStatus(root, first.slug, 'green')).rejects.toThrow();
    expect(await readFeature(root, first.slug)).toEqual(first);
  });
  it('맞물림 중복은 경고만 한다. 초록 맞물림의 유일한 근거는 지우지 않는다', async () => {
    await writeConcept(root, {
      slug: 'auth',
      category: ['behavior'],
      title: '인증',
      notationVersion: 1,
      description: { definition: '사용자를 확인한다' },
      purpose: { reason: '로그인을 허용한다' },
      actions: { signatures: ['인증(u: 사용자) -> success', '로그인(u: 사용자) -> success'] },
      principle: {},
    });
    const first = await writeFeature(root, {
      ...v2,
      syncs: [{ name: '인증 후 로그인', when: '인증.인증(u)', then: ['인증.로그인(u)'] }],
      sources: [{ kind: 'decision', supports: '사용자 인증 필요' }],
    });
    const warnings: string[] = [];
    await writeFeature(root, { ...first, slug: 'other' }, (issue) => warnings.push(issue.code));
    expect(warnings).toEqual(['W_SYNC_REPEATED']);
    writeFileSync(fileFor(root, first), JSON.stringify({ ...first, status: 'green' }));
    await expect(writeFeature(root, { ...first, sources: [] })).rejects.toThrow(/근거/);
    expect((await readFeature(root, first.slug))?.sources).toEqual(first.sources);
  });

  it('초록 계약이 바뀔 때만 노랑으로 내리고 첫 승인본은 추가 편집·거부 후에도 보존한다', async () => {
    const first = await writeFeature(root, v2);
    const green = { ...first, status: 'green' as const };
    writeFileSync(fileFor(root, first), JSON.stringify(green));
    await expect(setFeatureStatus(root, first.slug, 'pending')).rejects.toThrow(/Illegal status/);
    await expect(writeFeature(root, base)).rejects.toThrow(/version 2/);
    const renamed = await writeFeature(root, { ...v2, title: '계정 로그인' });
    expect(renamed.status).toBe('green');
    expect(await readApprovedFeature(root, first.slug)).toBeNull();
    expect((await writeFeature(root, { ...renamed, purpose: '로그인 후 시작' })).status).toBe(
      'pending'
    );
    expect((await writeFeature(root, { ...renamed, purpose: '더 고침' })).status).toBe('pending');
    expect(await readApprovedFeature(root, first.slug)).toEqual(renamed);
    await setFeatureStatus(root, first.slug, 'red');
    expect(await readApprovedFeature(root, first.slug)).toEqual(renamed);
  });
  it('옮긴 기능을 거부하면 실제 파일만 갱신하고 원래 자리에 같은 이름표를 만들지 않는다', async () => {
    const feature = await writeFeature(root, v2);
    const path = fileFor(root, feature);
    const moved = join(path, '..', '..', 'moved.json');
    writeFileSync(path, JSON.stringify({ ...feature, status: 'pending' }));
    renameSync(path, moved);
    await setFeatureStatus(root, feature.slug, 'red');
    expect(await listFeatures(root)).toHaveLength(1);
    expect(JSON.parse(readFileSync(moved, 'utf8'))).toEqual(feature);
  });
  it('기능을 그룹 폴더에 쓰고 다시 읽는다', async () => {
    await writeFeature(root, base as any);
    const read = await readFeature(root, 'user-login');
    expect(read?.title).toBe('User Login');
    expect(read?.codePaths).toEqual(['src/a.ts']);
  });
  it('모든 기능을 그룹 하위까지 재귀로 나열한다', async () => {
    await writeFeature(root, base as any);
    await writeFeature(root, { ...base, slug: 'logout', group: 'auth' } as any);
    await writeFeature(root, { ...base, slug: 'billing-meter', group: 'billing' } as any);
    const all = await listFeatures(root);
    expect(all.map((f) => f.slug).sort()).toEqual(['billing-meter', 'logout', 'user-login']);
  });
  it('다른 그룹에 동일 slug 쓰기를 거부한다 (전역 고유)', async () => {
    await writeFeature(root, { ...base, group: 'auth' } as any);
    await expect(writeFeature(root, { ...base, group: 'billing' } as any)).rejects.toThrow(
      'Duplicate feature slug'
    );
  });
  it('동일 경로 덮어쓰기는 허용한다', async () => {
    await writeFeature(root, { ...base, title: 'v1' } as any);
    await writeFeature(root, { ...base, title: 'v2' } as any);
    expect((await readFeature(root, 'user-login'))?.title).toBe('v2');
  });
  it('기능이 없으면 빈 배열을 반환한다', async () => {
    expect(await listFeatures(root)).toEqual([]);
  });
  it('덮어쓸 때 원자적 저장을 쓴다 — 심볼릭 링크를 따라가 다른 파일을 오염시키지 않는다', async () => {
    await writeFeature(root, { ...base, title: 'v1' } as any);
    const target = join(root, 'docs', 'conceptpowers', 'features', 'auth', 'user-login.json');
    // 미끼는 유효한 v1 내용 — 덮어쓰기 전 중복 검사가 읽어도 죽지 않아야 한다.
    const v1 = readFileSync(target, 'utf8');
    const decoy = join(root, 'decoy.json');
    writeFileSync(decoy, v1);
    rmSync(target);
    symlinkSync(decoy, target);

    await writeFeature(root, { ...base, title: 'v2' } as any);

    expect(lstatSync(target).isSymbolicLink()).toBe(false);
    expect(readFileSync(decoy, 'utf8')).toBe(v1);
    expect((await readFeature(root, 'user-login'))?.title).toBe('v2');
  });
});
