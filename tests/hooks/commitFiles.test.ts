// @concept:governance-mode @concept:drift-reconcile
// tests/hooks/commitFiles.test.ts
// 커밋 계획(범위)에 따라 실제로 커밋될 파일 목록을 계산하는 resolveCommitFiles를 실제 git 저장소로 검증한다.
// 검증 대상 규칙 ↔ 시나리오:
//  - governance-mode 불변 "문지기는 커밋에 실제로 들어갈 파일을 기준으로 검사한다"
//    → index: 스테이징된 파일만 / all(-a): 스테이징 + 추적 중인 파일의 미스테이징 변경(새 파일 제외)
//    → only(경로 지정): 지정 경로의 변경만(다른 스테이징 파일 제외) / include(-i): 스테이징 + 지정 경로의 변경
//  - drift-reconcile 불변 "커밋 전 문지기의 판정과 커밋 뒤 결산은 같은 잣대로 맞물림과 따라옴을 판정한다"
//    → 계산한 목록이 실제 커밋 결과(git diff-tree)와 일치한다(-a 커밋으로 대조)
//  - governance-mode 불변[9] "거버넌스 설정 파일의 변경·삭제, 개념 문서나 증빙 기록 파일의 삭제가 커밋에
//    들어오면 강도와 무관하게 사람에게 묻는다 — 이름을 바꿔 옮기는 것도 옛 자리의 삭제로 센다"
//    → 이름 바꾸기(git mv)도 옛 경로의 삭제로 센다 — 이름 바꾸기로 삭제 확인을 피할 수 없다
//  - governance-mode 불변 "문지기는 커밋에 실제로 들어갈 파일을 기준으로 검사한다"
//    → 하위 폴더 기준 상대 경로 설정(diff.relative)과 -C 하위 폴더 커밋에서도 저장소 전체 목록을 받는다
//    → include(-i) 범위에서 경로 밖 파일은 스테이징 내용이 커밋된다 — 디스크를 지워도 커밋될 내용을 읽는다
//    → 경로 지정 커밋은 스테이징해 둔 새 파일도 담는다(git이 담는 것과 같게)
//  - governance-mode 불변[8] "문지기는 커밋에 실제로 들어갈 파일을 기준으로 검사한다 — 명령을 실행하기 전에 그
//    파일들을 확정할 수 없으면 검사를 마친 것처럼 통과시키지 않고 강도에 맞춰 대응한다"
//    → git이 목록을 못 읽으면 빈 목록이 아니라 예외
import { describe, it, expect, beforeEach } from 'vitest';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { resolveCommitFiles, resolveDeletedFiles } from '../../src/hooks/command/commitFiles.js';
import { snapshotCommit } from '../../src/hooks/command/commitTree.js';

let root: string;
const git = (...args: string[]) =>
  execFileSync('git', ['-c', 'user.email=t@t.t', '-c', 'user.name=t', ...args], {
    cwd: root,
    encoding: 'utf8',
  });
const write = (rel: string, body: string) => {
  mkdirSync(join(root, rel, '..'), { recursive: true });
  writeFileSync(join(root, rel), body);
};

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'cp-files-'));
  git('init', '-q');
  write('src/a.ts', 'a1\n');
  write('src/b.ts', 'b1\n');
  write('src/c.ts', 'c1\n');
  git('add', '-A');
  git('commit', '-q', '-m', 'base');
  // 상태: a는 스테이징, b는 미스테이징 수정, c는 그대로, new는 추적 안 됨
  write('src/a.ts', 'a2\n');
  git('add', 'src/a.ts');
  write('src/b.ts', 'b2\n');
  write('src/new.ts', 'n\n');
});

const plan = (scope: 'index' | 'all' | 'only' | 'include', pathspecs: string[] = []) => ({
  kind: 'commit' as const,
  scope,
  pathspecs,
});

describe('resolveCommitFiles', () => {
  it('index: 스테이징된 파일만 [규칙: 실제로 들어갈 파일 기준]', async () => {
    expect(await resolveCommitFiles(root, plan('index'))).toEqual(['src/a.ts']);
  });

  it('all(-a): 스테이징 + 추적 파일의 미스테이징 변경, 새 파일은 제외 [규칙: 실제로 들어갈 파일 기준]', async () => {
    expect((await resolveCommitFiles(root, plan('all'))).sort()).toEqual(['src/a.ts', 'src/b.ts']);
  });

  it('only(경로 지정): 지정한 경로의 변경만 — 다른 스테이징 파일은 빠진다 [규칙: 실제로 들어갈 파일 기준]', async () => {
    expect(await resolveCommitFiles(root, plan('only', ['src/b.ts']))).toEqual(['src/b.ts']);
  });

  it('only(경로 없음, --amend -o): 새 변경을 넣지 않으므로 빈 목록 [규칙: 실제로 들어갈 파일 기준]', async () => {
    expect(await resolveCommitFiles(root, plan('only', []))).toEqual([]);
  });

  it('include(-i): 스테이징 + 지정한 경로의 변경 [규칙: 실제로 들어갈 파일 기준]', async () => {
    expect((await resolveCommitFiles(root, plan('include', ['src/b.ts']))).sort()).toEqual([
      'src/a.ts',
      'src/b.ts',
    ]);
  });

  it('-a로 계산한 목록은 실제 커밋 결과와 같다 [규칙: 커밋 전 판정과 커밋 뒤 결산은 같은 잣대]', async () => {
    const predicted = (await resolveCommitFiles(root, plan('all'))).sort();
    git('commit', '-q', '-a', '-m', 'all');
    const actual = git('diff-tree', '--no-commit-id', '--name-only', '-r', 'HEAD')
      .split('\n')
      .filter(Boolean)
      .sort();
    expect(predicted).toEqual(actual);
  });

  it('git이 목록을 읽지 못하면 빈 목록 대신 예외를 던진다 [규칙: 확정할 수 없으면 통과시키지 않는다]', async () => {
    const bare = mkdtempSync(join(tmpdir(), 'cp-nogit-'));
    await expect(resolveCommitFiles(bare, plan('index'))).rejects.toThrow();
  });

  it('이름 바꾸기(git mv)는 옛 경로의 삭제와 새 경로의 추가로 센다 [규칙: 이름 바꾸기로 삭제 확인을 피할 수 없다]', async () => {
    git('mv', 'src/c.ts', 'src/d.ts');
    expect(
      await resolveDeletedFiles(root, { kind: 'commit', scope: 'index', pathspecs: [] })
    ).toEqual(['src/c.ts']);
    expect(
      await resolveCommitFiles(root, { kind: 'commit', scope: 'index', pathspecs: [] })
    ).toContain('src/d.ts');
  });

  it('diff.relative 설정과 -C 하위 폴더 커밋에서도 저장소 전체 기준 목록을 받는다 [규칙: 실제로 들어갈 파일 기준]', async () => {
    write('root.md', 'r\n');
    git('add', 'root.md');
    git('config', 'diff.relative', 'true');
    const files = await resolveCommitFiles(root, {
      kind: 'commit',
      scope: 'index',
      pathspecs: [],
      cwd: 'src',
    });
    expect(files).toContain('src/a.ts');
    expect(files).toContain('root.md');
  });

  it('include(-i)에서 경로 밖 파일은 스테이징 내용이 커밋된다 — 디스크를 지워도 커밋될 내용을 읽는다 [규칙: 실제로 들어갈 파일 기준]', async () => {
    write('rec.json', '{"a":1}\n');
    git('add', 'rec.json');
    rmSync(join(root, 'rec.json'));
    const snap = await snapshotCommit(root, {
      kind: 'commit',
      scope: 'include',
      pathspecs: ['src/b.ts'],
    });
    expect(snap.files).toEqual(expect.arrayContaining(['rec.json', 'src/a.ts', 'src/b.ts']));
    expect(await snap.content.read('rec.json')).toBe('{"a":1}\n');
  });

  it('경로 지정 커밋은 스테이징해 둔 새 파일도 담는다 [규칙: 실제로 들어갈 파일 기준]', async () => {
    write('src/new.ts', 'n\n');
    git('add', 'src/new.ts');
    const files = await resolveCommitFiles(root, {
      kind: 'commit',
      scope: 'only',
      pathspecs: ['src/new.ts'],
    });
    expect(files).toEqual(['src/new.ts']);
  });

  it('경로가 아주 많은 경로 지정 커밋도 인자 길이 한도에 걸리지 않고 계산한다 [규칙: 실제로 들어갈 파일 기준]', async () => {
    const count = 5000;
    const long = 'x'.repeat(220);
    mkdirSync(join(root, 'big'), { recursive: true });
    for (let i = 0; i < count; i++) writeFileSync(join(root, 'big', `${long}-${i}.txt`), `${i}\n`);
    git('add', 'big');
    const files = await resolveCommitFiles(root, {
      kind: 'commit',
      scope: 'only',
      pathspecs: ['big'],
    });
    expect(files).toHaveLength(count);
  }, 120_000);
});
