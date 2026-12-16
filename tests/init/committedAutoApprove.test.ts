// @concept:human-owns-contract
// tests/init/committedAutoApprove.test.ts
// 자동 승인 스위치는 마지막 커밋(HEAD)과 작업 트리의 init.json 둘 다에서 켜져 있을 때만 켜짐인지 검증한다.
// 검증 대상 규칙 ↔ 시나리오:
//  - human-owns-contract 불변[0] "자동 승인 스위치는 사람만 켜고 끈다" — 기본은 켜짐(키가 없으면 켜짐)이고, 값이 깨졌거나
//    설정을 읽지 못하거나 켜짐이 아직 저장소에 확정(커밋)되지 않았으면 꺼진 것으로 본다. 키 없음=켜짐은 양쪽에 똑같이 적용된다
//    → 마지막 커밋과 작업 트리 둘 다 키가 없으면 켜짐(기본값)
//    → 커밋은 false인데 작업 트리에서 키를 지우면 꺼짐 / 커밋은 키가 없는데 작업 트리에서 false·잘못된 값이면 꺼짐
//    → 작업 트리에서만 켠 것(커밋되지 않은 켜짐)은 꺼짐 — 에이전트가 셸로 써 넣어도 스위치가 켜지지 않는다
//    → 마지막 커밋에서 켜져 있어도 작업 트리에서 끄면 꺼짐 — 끄는 쪽은 바로 따른다
//    → 마지막 커밋을 읽지 못하면(git 없음·첫 커밋 전·파일이 커밋에 없음·커밋의 JSON이 깨짐) 키가 없어도 꺼짐
//    → 사람이 켜고 커밋했으면 켜짐(정상 흐름은 그대로)
import { describe, it, expect, beforeEach } from 'vitest';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { readAutoApprove, readCommittedAutoApprove } from '../../src/init/readConfig.js';
import { scaffoldInit } from '../../src/init/scaffold.js';

const INIT = 'docs/conceptpowers/init.json';
let repo: string;
let root: string;

const git = (...args: string[]) =>
  execFileSync('git', ['-c', 'user.email=t@t', '-c', 'user.name=T', ...args], {
    cwd: repo,
    stdio: 'pipe',
  });
const setSwitch = (value: unknown) => {
  const p = join(root, INIT);
  const cfg = JSON.parse(readFileSync(p, 'utf8'));
  writeFileSync(p, JSON.stringify({ ...cfg, autoApprove: value }, null, 2) + '\n');
};
const commitConfig = () => {
  git('add', '--', join(root, INIT));
  git('commit', '-qm', 'config', '--', join(root, INIT));
};

beforeEach(async () => {
  repo = mkdtempSync(join(tmpdir(), 'cp-committed-auto-'));
  root = repo;
  await scaffoldInit(root, { locale: 'ko' });
});

describe('readAutoApprove — 마지막 커밋과 작업 트리 둘 다 켜져 있어야 켜짐', () => {
  it('사람이 켜고 커밋했으면 켜짐 [정상 흐름]', async () => {
    git('init', '-q');
    setSwitch(true);
    commitConfig();
    expect(await readCommittedAutoApprove(root)).toBe(true);
    expect(await readAutoApprove(root)).toBe(true);
  });

  it('커밋은 꺼짐인데 작업 트리에서만 켜면 꺼짐 [규칙: 사람만 켠다]', async () => {
    git('init', '-q');
    setSwitch(false);
    commitConfig();
    setSwitch(true);
    expect(await readCommittedAutoApprove(root)).toBe(false);
    expect(await readAutoApprove(root)).toBe(false);
  });

  it('커밋과 작업 트리 둘 다 키가 없으면 켜짐 [규칙: 기본은 켜짐]', async () => {
    git('init', '-q');
    setSwitch(undefined);
    commitConfig();
    expect(await readCommittedAutoApprove(root)).toBe(true);
    expect(await readAutoApprove(root)).toBe(true);
  });

  it('커밋은 false인데 작업 트리에서 키를 지우면 꺼짐 [규칙: 사람만 켠다]', async () => {
    git('init', '-q');
    setSwitch(false);
    commitConfig();
    setSwitch(undefined);
    expect(await readCommittedAutoApprove(root)).toBe(false);
    expect(await readAutoApprove(root)).toBe(false);
  });

  it('커밋에 키가 없는데 작업 트리에서 false로 적으면 꺼짐(끄는 쪽은 바로 따른다)', async () => {
    git('init', '-q');
    setSwitch(undefined);
    commitConfig();
    setSwitch(false);
    expect(await readCommittedAutoApprove(root)).toBe(true);
    expect(await readAutoApprove(root)).toBe(false);
  });

  it('커밋에 키가 없는데 작업 트리 값이 불리언이 아니면 꺼짐', async () => {
    git('init', '-q');
    setSwitch(undefined);
    commitConfig();
    setSwitch('yes');
    expect(await readAutoApprove(root)).toBe(false);
  });

  it('커밋의 값이 불리언이 아니면 작업 트리에서 키를 지워도 꺼짐', async () => {
    git('init', '-q');
    setSwitch('on');
    commitConfig();
    setSwitch(undefined);
    expect(await readCommittedAutoApprove(root)).toBe(false);
    expect(await readAutoApprove(root)).toBe(false);
  });

  it('커밋은 켜짐인데 작업 트리에서 끄면 꺼짐(끄는 쪽은 바로 따른다)', async () => {
    git('init', '-q');
    setSwitch(true);
    commitConfig();
    setSwitch(false);
    expect(await readCommittedAutoApprove(root)).toBe(true);
    expect(await readAutoApprove(root)).toBe(false);
  });

  it('git 저장소가 아니면 키가 없어도 꺼짐 [fail closed]', async () => {
    for (const value of [true, undefined]) {
      setSwitch(value);
      expect(await readCommittedAutoApprove(root)).toBe(false);
      expect(await readAutoApprove(root)).toBe(false);
    }
  });

  it('첫 커밋 전이면 키가 없어도 꺼짐 [fail closed]', async () => {
    git('init', '-q');
    setSwitch(undefined);
    git('add', '-A');
    expect(await readAutoApprove(root)).toBe(false);
  });

  it('설정 파일이 마지막 커밋에 없으면 키가 없어도 꺼짐 [fail closed]', async () => {
    git('init', '-q');
    writeFileSync(join(root, 'README.md'), 'x\n');
    git('add', 'README.md');
    git('commit', '-qm', 'base');
    for (const value of [true, undefined]) {
      setSwitch(value);
      expect(await readCommittedAutoApprove(root)).toBe(false);
      expect(await readAutoApprove(root)).toBe(false);
    }
  });

  it('마지막 커밋의 설정이 깨진 JSON이면 꺼짐 [fail closed]', async () => {
    git('init', '-q');
    const valid = readFileSync(join(root, INIT), 'utf8');
    writeFileSync(join(root, INIT), '{ "autoApprove": true, ');
    commitConfig();
    writeFileSync(join(root, INIT), valid);
    setSwitch(true);
    expect(await readCommittedAutoApprove(root)).toBe(false);
    expect(await readAutoApprove(root)).toBe(false);
  });

  it('마지막 커밋의 값이 불리언 true가 아니면 꺼짐', async () => {
    git('init', '-q');
    setSwitch('true');
    commitConfig();
    setSwitch(true);
    expect(await readAutoApprove(root)).toBe(false);
  });

  it('프로젝트가 저장소의 하위 폴더여도 그 프로젝트의 커밋된 설정을 읽는다', async () => {
    repo = mkdtempSync(join(tmpdir(), 'cp-committed-auto-sub-'));
    root = join(repo, 'packages/app');
    mkdirSync(root, { recursive: true });
    await scaffoldInit(root, { locale: 'ko' });
    git('init', '-q');
    setSwitch(true);
    commitConfig();
    expect(await readAutoApprove(root)).toBe(true);
    setSwitch(true);
    git('rm', '-q', '--cached', '--', join(root, INIT));
    git('commit', '-qm', 'drop');
    expect(await readAutoApprove(root)).toBe(false);
  });
});
