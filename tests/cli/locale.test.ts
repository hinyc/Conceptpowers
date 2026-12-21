// @concept:output-locale @concept:human-owns-contract @concept:settled-status
// 사람이 읽는 안내는 프로젝트 언어를 따르며, 잘못된 기록이나 입력은 고치지 않는다.
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { it, expect } from 'vitest';
import { runCli } from '../../src/cli.js';
import { resolveComparedScope } from '../../src/concept/attestScope.js';
import { readSettleLogStrict } from '../../src/concept/settleLog.js';
import { upsertViewerScript } from '../../src/init/packageScript.js';
import { scaffoldInit } from '../../src/init/scaffold.js';
import { cpPaths } from '../../src/paths.js';

async function run(...args: string[]) {
  let text = '';
  let stderr = '';
  const code = await runCli(
    args,
    (s) => {
      text += s;
    },
    (s) => {
      stderr += s;
    }
  );
  return { text, stderr, code };
}

it.each(['ko', 'en'] as const)(
  '명령 도움말과 입력·기록 오류가 프로젝트 언어를 따른다 (%s)',
  async (locale) => {
    const root = await mkdtemp(join(tmpdir(), 'cp-cli-locale-'));
    try {
      await scaffoldInit(root, { locale });
      const ko = locale === 'ko';
      const help = await run('settle', '--root', root, '--help');
      expect(help.code).toBe(0);
      expect(help.stderr).toBe('');
      expect(help.text).toContain(ko ? '검토 중' : 'Settle a pending');
      expect(help.text).not.toContain('outputHelp');
      const editHelp = await run('edit-concept', '-h', '--root=' + root);
      expect(editHelp.code).toBe(0);
      expect(editHelp.text).toContain(ko ? '수정할 필드' : 'JSON patch');
      const error = await run('edit-concept', 'item', '--file', 'missing.json', '--root', root);
      expect(error.code).toBe(1);
      expect(JSON.parse(error.text).error).toContain(
        ko ? '--reason이 필요' : '--reason is required'
      );
      expect(() => resolveComparedScope('item', ['item'], ['item'], undefined, locale)).toThrow(
        ko ? '자기 자신' : 'itself'
      );
      expect(() => resolveComparedScope('item', [], ['item', 'target'], undefined, locale)).toThrow(
        ko ? '견주지 않은' : 'missing target'
      );
      const log = cpPaths(root).settledFile;
      await mkdir(dirname(log), { recursive: true });
      await writeFile(log, '{');
      await expect(readSettleLogStrict(root)).rejects.toThrow(
        ko ? '정착 기록 파일' : 'settlement log'
      );
      expect(await readFile(log, 'utf8')).toBe('{');
      await writeFile(join(root, 'package.json'), '{');
      await expect(upsertViewerScript(root)).rejects.toThrow(ko ? '파싱 실패' : 'Could not parse');
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  }
);
