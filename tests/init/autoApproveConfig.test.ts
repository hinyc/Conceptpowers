// @concept:human-owns-contract
// tests/init/autoApproveConfig.test.ts
// 자동 승인 스위치(init.json autoApprove)를 검증한다.
// 검증 대상 규칙 ↔ 시나리오:
//  - human-owns-contract 불변[0] "자동 승인 스위치는 사람만 켜고 끈다 — 기본은 꺼짐이고, 설정이 없거나
//    깨졌거나, … 꺼진 것으로 본다" (켠 설정이 아직 커밋되지 않은 경우는 committedAutoApprove.test가 맡는다)
//    → 키가 없으면 false / 불리언이 아닌 값이면 false(다른 설정은 그대로 읽힌다) / true일 때만 켜짐
//    → init.json이 없거나 깨졌으면 꺼짐
//  - human-owns-contract 제한 "도구나 에이전트가 자동 승인 스위치를 켜거나 끄는 것"
//    → 설정 보충(ensureInitConfigDefaults)은 기존 init.json에 autoApprove를 써 넣지 않는다
import { describe, it, expect, beforeEach } from 'vitest';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseInitConfig } from '../../src/schema/initConfig.js';
import { readAutoApprove, readInitConfig } from '../../src/init/readConfig.js';
import { ensureInitConfigDefaults } from '../../src/init/ensureConfigDefaults.js';
import { commitAutoApprove } from '../helpers/autoApproveSwitch.js';

let root: string;
let initPath: string;
const base = { version: '0.1.0', enabled: true } as const;

function writeConfig(raw: unknown): void {
  mkdirSync(join(root, 'docs/conceptpowers'), { recursive: true });
  writeFileSync(initPath, typeof raw === 'string' ? raw : JSON.stringify(raw, null, 2) + '\n');
}

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'cp-auto-'));
  initPath = join(root, 'docs/conceptpowers/init.json');
});

describe('autoApprove 스키마', () => {
  it('키가 없으면 꺼짐(false)이다 [규칙: 기본은 꺼짐]', () => {
    expect(parseInitConfig(base).autoApprove).toBe(false);
  });
  it('불리언이 아닌 값은 꺼짐으로 읽고 다른 설정은 그대로 읽힌다 [규칙: 깨졌으면 꺼진 것으로 본다]', () => {
    for (const broken of ['yes', 1, null, {}, 'true']) {
      const cfg = parseInitConfig({ ...base, enforcement: 'strict', autoApprove: broken });
      expect(cfg.autoApprove).toBe(false);
      expect(cfg.enforcement).toBe('strict');
    }
  });
  it('true일 때만 켜짐이다', () => {
    expect(parseInitConfig({ ...base, autoApprove: true }).autoApprove).toBe(true);
  });
});

describe('readAutoApprove', () => {
  it('init.json이 없으면 꺼짐', async () => {
    expect(await readAutoApprove(root)).toBe(false);
  });
  it('init.json이 깨졌으면(JSON 오류) 꺼짐', async () => {
    writeConfig('{ not json');
    expect(await readAutoApprove(root)).toBe(false);
  });
  it('사람이 적은 true면 켜짐, 깨진 값이면 꺼짐', async () => {
    // 켜짐은 사람이 켜고 커밋한 값뿐이다(커밋되지 않은 켜짐은 tests/init/committedAutoApprove.test.ts)
    writeConfig({ ...base, autoApprove: true });
    commitAutoApprove(root, true);
    expect(await readAutoApprove(root)).toBe(true);
    writeConfig({ ...base, autoApprove: 'on' });
    expect(await readAutoApprove(root)).toBe(false);
    expect((await readInitConfig(root))?.enabled).toBe(true);
  });
});

describe('설정 보충은 스위치를 써 넣지 않는다 [규칙: 도구가 스위치를 켜거나 끄지 않는다]', () => {
  it('빠진 다른 항목은 채우되 autoApprove 키는 만들지 않는다', async () => {
    writeConfig(base);
    const filled = await ensureInitConfigDefaults(root);
    expect(filled).not.toContain('autoApprove');
    expect(filled.length).toBeGreaterThan(0);
    expect(JSON.parse(readFileSync(initPath, 'utf8'))).not.toHaveProperty('autoApprove');
  });
  it('autoApprove만 빠져 있으면 파일을 다시 쓰지 않는다', async () => {
    const full = { ...parseInitConfig(base) } as Record<string, unknown>;
    delete full.autoApprove;
    writeConfig(full);
    const before = readFileSync(initPath, 'utf8');
    expect(await ensureInitConfigDefaults(root)).toEqual([]);
    expect(readFileSync(initPath, 'utf8')).toBe(before);
  });
});
