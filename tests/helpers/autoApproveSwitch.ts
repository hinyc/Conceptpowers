// @concept:human-owns-contract
// tests/helpers/autoApproveSwitch.ts
// 검사용: 사람이 자동 승인 스위치를 init.json에 적고 그 설정 파일만 커밋한 상태를 만든다. 스위치는 마지막 커밋과
// 작업 트리 둘 다 켜져 있어야 켜짐이므로(readAutoApprove), 켜짐을 다루는 검사는 이 도우미로 설정을 커밋한다.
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

/** init.json의 autoApprove를 value로 적고, 그 파일만 커밋한다(저장소가 없으면 만든다). */
export function commitAutoApprove(root: string, value: unknown): void {
  const file = join(root, INIT);
  const cfg = JSON.parse(readFileSync(file, 'utf8'));
  writeFileSync(file, JSON.stringify({ ...cfg, autoApprove: value }, null, 2) + '\n');
  git(root, 'init', '-q');
  git(root, 'add', '--', INIT);
  git(root, 'commit', '-q', '--allow-empty', '-m', `autoApprove ${String(value)}`, '--', INIT);
}
