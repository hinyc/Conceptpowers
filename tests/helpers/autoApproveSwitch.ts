// @concept:human-owns-contract
// tests/helpers/autoApproveSwitch.ts
// 검사용: 사람이 자동 승인 스위치를 init.json에 적고 그 설정 파일만 커밋한 상태를 만든다. 스위치는 마지막 커밋과
// 작업 트리 둘 다 켜져 있어야 켜짐이므로(readAutoApprove), 켜짐을 다루는 검사는 이 도우미로 설정을 커밋한다.
// 키가 없으면 켜짐이다 — value에 undefined를 주면 키를 지운 상태를 적는다.
// 설정 파일만 커밋한다 — 개념 문서는 커밋하지 않아 "이번 작업에서 쓰거나 고친 개념"으로 남는다.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const INIT = 'docs/conceptpowers/init.json';

const git = (root: string, ...args: string[]) =>
  execFileSync('git', ['-c', 'user.email=t@t', '-c', 'user.name=T', ...args], {
    cwd: root,
    stdio: 'pipe',
  });

/** 작업 트리의 init.json autoApprove를 value로 적는다(커밋하지 않는다). undefined면 키를 지운다. */
export function writeAutoApprove(root: string, value: unknown): void {
  const file = join(root, INIT);
  const cfg = JSON.parse(readFileSync(file, 'utf8')) as Record<string, unknown>;
  const rest = Object.fromEntries(Object.entries(cfg).filter(([key]) => key !== 'autoApprove'));
  const next = value === undefined ? rest : { ...rest, autoApprove: value };
  writeFileSync(file, JSON.stringify(next, null, 2) + '\n');
}

/** init.json의 autoApprove를 value로 적고(undefined면 키를 지운다), 그 파일만 커밋한다(저장소가 없으면 만든다). */
export function commitAutoApprove(root: string, value: unknown): void {
  writeAutoApprove(root, value);
  git(root, 'init', '-q');
  git(root, 'add', '--', INIT);
  git(root, 'commit', '-q', '--allow-empty', '-m', `autoApprove ${String(value)}`, '--', INIT);
}
