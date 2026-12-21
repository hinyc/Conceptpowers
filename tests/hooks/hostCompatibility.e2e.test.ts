// @concept:governance-mode @concept:human-owns-contract
// 배포 훅 설정에서 명령을 읽어 번들에 호스트별 stdin 페이로드를 보내고 stdout 판정을 검증한다.
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { devNull, tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import type { PreToolOutput } from '../../src/hooks/preToolUse.js';

const repoRoot = resolve(__dirname, '../..');
const configPath = 'docs/conceptpowers/init.json';
const conceptPath = 'docs/conceptpowers/concepts/data/test/new concept.json';
const recordPath = 'docs/conceptpowers/concepts/.alignment/no-code.json';
const env: NodeJS.ProcessEnv = {
  ...process.env,
  GIT_CONFIG_GLOBAL: devNull,
  GIT_CONFIG_NOSYSTEM: '1',
  GIT_DIR: undefined,
  GIT_INDEX_FILE: undefined,
  GIT_WORK_TREE: undefined,
  CLAUDE_PROJECT_DIR: undefined,
};
const tempDirs: string[] = [];

type Host = 'claude' | 'codex';
type Enforcement = 'standard' | 'strict' | 'light';
type ToolInput = { command: string } | { file_path: string };
type HookManifest = {
  hooks: { PreToolUse: { matcher: string; hooks: { command: string }[] }[] };
};

afterEach(() => {
  for (const dir of tempDirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

function makeProject(enforcement: Enforcement = 'standard'): string {
  const root = mkdtempSync(join(tmpdir(), 'cp-host-compat-'));
  tempDirs.push(root);
  mkdirSync(join(root, 'docs/conceptpowers'), { recursive: true });
  writeFileSync(
    join(root, configPath),
    JSON.stringify({
      version: '1.0.0',
      enabled: true,
      enforcement,
      autoApprove: false,
      locale: 'en',
    })
  );
  return root;
}

function stageUnknownTag(root: string): void {
  const git = (...args: string[]) => execFileSync('git', args, { cwd: root, env });
  git('init', '-q');
  git('add', configPath);
  git('-c', 'user.name=Test', '-c', 'user.email=test@example.com', 'commit', '-qm', 'Initialize');
  writeFileSync(
    join(root, 'feature.ts'),
    '// @concept:missing-concept\nexport const ready = true;\n'
  );
  git('add', 'feature.ts');
}

function runHook(host: Host, cwd: string, tool: string, input: ToolInput) {
  const codexPlugin = join(repoRoot, '.codex-plugin/plugin.json');
  const hookPath =
    host === 'codex'
      ? (JSON.parse(readFileSync(codexPlugin, 'utf8')) as { hooks: string }).hooks
      : 'hooks/hooks.json';
  const manifest = JSON.parse(readFileSync(join(repoRoot, hookPath), 'utf8')) as HookManifest;
  const hooks = manifest.hooks.PreToolUse.filter(({ matcher }) =>
    new RegExp(matcher).test(tool)
  ).flatMap((entry) => entry.hooks);
  expect(hooks).toHaveLength(1);
  const command =
    /^node "\$\{(?:CLAUDE_)?PLUGIN_ROOT\}\/(dist\/hooks\/preToolUse\.js)"( --codex)?$/.exec(
      hooks[0].command
    );
  expect(command).not.toBeNull();
  if (!command) throw new Error(`Unexpected hook command: ${hooks[0].command}`);
  expect(command[2]?.trim()).toBe(host === 'codex' ? '--codex' : undefined);
  const result = spawnSync(
    process.execPath,
    [
      join(repoRoot, command[1]),
      ...command
        .slice(2)
        .filter(Boolean)
        .map((arg) => arg.trim()),
    ],
    {
      cwd,
      input: JSON.stringify({ cwd, tool_name: tool, tool_input: input, tool_use_id: 'test-call' }),
      env,
      encoding: 'utf8',
    }
  );
  expect(result.status, result.stderr).toBe(0);
  const output = (JSON.parse(result.stdout) as PreToolOutput).hookSpecificOutput;
  expect(output.hookEventName).toBe('PreToolUse');
  return output;
}

function patch(...lines: string[]): { command: string } {
  return { command: ['*** Begin Patch', ...lines, '*** End Patch'].join('\n') };
}

describe('host-specific bundled PreToolUse', () => {
  it.each(['claude', 'codex'] as const)(
    'explains the confirmation policy only in Codex (%s)',
    (host) => {
      const root = makeProject();
      const path = host === 'codex' ? '.codex-plugin/hooks.json' : 'hooks/hooks.json';
      const manifest = JSON.parse(readFileSync(join(repoRoot, path), 'utf8'));
      const command: string = manifest.hooks.SessionStart[0].hooks[0].command;
      const args = [join(repoRoot, 'dist/hooks/sessionStart.js')];
      if (command.endsWith(' --codex')) args.push('--codex');
      const result = execFileSync(process.execPath, args, {
        cwd: root,
        env: { ...env, CONCEPTPOWERS_NO_VERSION_CHECK: '1', CLAUDE_PLUGIN_ROOT: repoRoot },
        encoding: 'utf8',
      });
      const context = JSON.parse(result).hookSpecificOutput.additionalContext;
      expect(context).toContain('<CONCEPTPOWERS-ACTIVE>');
      expect(context.includes('Codex blocks')).toBe(host === 'codex');
    }
  );

  it('gives Codex review guidance for an ordinary apply_patch edit', () => {
    const output = runHook(
      'codex',
      makeProject(),
      'apply_patch',
      patch('*** Add File: feature.ts', '+export const ready = true;')
    );
    expect(output.permissionDecision).toBeUndefined();
    expect(output.additionalContext).toContain('conceptpowers:review');
  });

  it.each([
    { kind: 'addition', path: conceptPath, lines: [`*** Add File: ${conceptPath}`, '+{}'] },
    {
      kind: 'update after an ordinary file',
      path: configPath,
      lines: [
        '*** Add File: feature.ts',
        '+// ordinary',
        `*** Update File: ${configPath}`,
        '@@',
        '-{}',
        '+{"enabled":true}',
      ],
    },
    { kind: 'deletion', path: recordPath, lines: [`*** Delete File: ${recordPath}`] },
    {
      kind: 'move source',
      path: configPath,
      lines: [
        `*** Update File: ${configPath}`,
        '*** Move to: config-copy.json',
        '@@',
        '-{}',
        '+{"enabled":true}',
      ],
    },
    {
      kind: 'move destination',
      path: recordPath,
      lines: [
        '*** Update File: record.json',
        `*** Move to: ${recordPath}`,
        '@@',
        '-{}',
        '+{"updated":true}',
      ],
    },
  ])('denies a Codex apply_patch $kind that requires confirmation', ({ path, lines }) => {
    const output = runHook('codex', makeProject(), 'apply_patch', patch(...lines));
    expect(output.permissionDecision).toBe('deny');
    expect(output.permissionDecisionReason).toContain(path);
    expect(output.additionalContext).toBeTruthy();
  });

  it('preserves Claude edit guidance and its governance confirmation', () => {
    const root = makeProject();
    const ordinary = runHook('claude', root, 'Edit', { file_path: 'feature.ts' });
    expect(ordinary.permissionDecision).toBeUndefined();
    expect(ordinary.additionalContext).toContain('conceptpowers:review');
    const governed = runHook('claude', root, 'Edit', { file_path: configPath });
    expect(governed.permissionDecision).toBe('ask');
    expect(governed.permissionDecisionReason).toContain(configPath);
  });

  it.each([
    { host: 'claude', enforcement: 'standard', decision: 'ask' },
    { host: 'claude', enforcement: 'strict', decision: 'deny' },
    { host: 'codex', enforcement: 'standard', decision: 'deny' },
    { host: 'codex', enforcement: 'strict', decision: 'deny' },
  ] as const)('returns $decision for a $host $enforcement commit finding', (entry) => {
    const root = makeProject(entry.enforcement);
    stageUnknownTag(root);
    const output = runHook(entry.host, root, 'Bash', { command: 'git commit -m Feature' });
    expect(output.permissionDecision).toBe(entry.decision);
    expect(output.permissionDecisionReason).toContain('@concept:missing-concept');
  });

  it('preserves a warning-only Codex commit in light mode', () => {
    const root = makeProject('light');
    stageUnknownTag(root);
    const output = runHook('codex', root, 'Bash', { command: 'git commit -m Feature' });
    expect(output.permissionDecision).toBeUndefined();
    expect(output.additionalContext).toContain('@concept:missing-concept');
  });
});
