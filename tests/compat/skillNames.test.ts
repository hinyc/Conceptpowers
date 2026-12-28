// @concept:skill-surface
// tests/compat/skillNames.test.ts
// 검증 대상 규칙 ↔ 시나리오:
//  - skill-surface 불변 "스킬 이름은 폴더 이름과 같다" → name == 디렉터리 이름
//  - skill-surface 허용 "스킬 이름이 여러 도구나 작업 환경이 흔히 쓰는 일반 낱말(업데이트 같은)과 겹칠 때,
//    이름 앞에 이 도구의 이름을 붙여 구별하는 것"
//    → 일반 낱말 허용 목록(GENERIC_WORDS)에 있는 낱말만 conceptpowers-<낱말> 이름을 쓸 수 있다
//      (conceptpowers-update는 허용된다)
//    → 표기 이전 스킬은 migrate라는 이름으로 제공하고 conceptpowers-migrate는 금지한다
//  - skill-surface 제한 "일반 낱말과 겹치지 않는 스킬 이름에 이 도구의 이름을 덧붙이는 것"
//    → 허용 목록 밖의 낱말에 conceptpowers- 접두사를 붙이면 실패한다
// 번역본(SKILL.ko.md)은 스킬이 아니므로 대상이 아니다 — 원본 SKILL.md만 읽는다.
import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const PREFIX = 'conceptpowers-';
// 여러 도구·작업 환경이 흔히 쓰는 일반 낱말 — 이 낱말과 겹치는 스킬만 도구 이름 접두사를 붙인다.
const GENERIC_WORDS: ReadonlySet<string> = new Set(['update']);

function skillEntries(): Array<{ dir: string; name: string }> {
  const dir = 'skills';
  return readdirSync(dir)
    .filter((d) => existsSync(join(dir, d, 'SKILL.md')))
    .map((d) => {
      const m = readFileSync(join(dir, d, 'SKILL.md'), 'utf8').match(/name:\s*(.+)/);
      return { dir: d, name: m ? m[1].trim() : '' };
    });
}

// 접두사가 허용되는 이름인가: 접두사가 없거나, 접두사 뒤가 일반 낱말 허용 목록에 있다.
function prefixAllowed(name: string): boolean {
  if (!name.startsWith(PREFIX)) return true;
  return GENERIC_WORDS.has(name.slice(PREFIX.length));
}

describe('스킬 이름', () => {
  it('conceptpowers- 접두사는 일반 낱말과 겹치는 이름에만 붙는다', () => {
    for (const { name } of skillEntries()) expect(prefixAllowed(name), name).toBe(true);
  });
  it('일반 낱말(update)과 겹치는 conceptpowers-update는 허용된다', () => {
    expect(prefixAllowed('conceptpowers-update')).toBe(true);
    expect(skillEntries().map((e) => e.name)).toContain('conceptpowers-update');
  });
  it('일반 낱말이 아닌 이름에 붙은 접두사는 금지된다', () => {
    for (const name of ['conceptpowers-init', 'conceptpowers-scan', 'conceptpowers-review']) {
      expect(prefixAllowed(name), name).toBe(false);
    }
  });
  it('접두사 없는 이름은 그대로 허용된다', () => {
    expect(prefixAllowed('update-concepts')).toBe(true);
  });
  it('표기 이전 스킬은 접두사 없는 migrate로 제공한다', () => {
    expect(skillEntries()).toContainEqual({ dir: 'migrate', name: 'migrate' });
    expect(prefixAllowed('migrate')).toBe(true);
    expect(prefixAllowed('conceptpowers-migrate')).toBe(false);
  });
  it('스킬 이름은 디렉터리 이름과 일치한다', () => {
    for (const { dir, name } of skillEntries()) expect(name).toBe(dir);
  });
});
