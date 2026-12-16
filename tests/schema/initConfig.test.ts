// @concept:concept-driven-tests @concept:governance-mode @concept:output-locale @concept:concept-code-mapping @concept:plugin-version-sync @concept:reference-privacy
// 시작 설정(InitConfig)의 스키마와 기본값을 검증한다 — 여러 개념의 스위치가 여기 모여 있다.
// 검증 대상 규칙 ↔ 시나리오:
//  - governance-mode 불변[6] "강도 설정이 없거나 깨졌으면 표준으로 동작한다"
//    → enforcement 기본값은 standard / strict·light 허용 / 알 수 없는 값은 거부(readInitConfig가 표준 폴백)
//  - concept-driven-tests 불변[7] "스위치 값이 없으면 켜진 것으로 보고, 거짓으로 적었을 때만 꺼진다"
//    → conceptDrivenTests 누락 시 true / false로 명시하면 false / boolean이 아니면 거부
//  - concept-driven-tests 불변[8] "어떤 파일이 검사에 해당하는지 알려주는 이름 규칙을 시작 설정에 적지 않으면
//    흔히 쓰는 기본 규칙을 쓴다" (이름 규칙 묶음은 관리 대상[1]) → testGlobs 누락 시 기본 규칙 / 사용자 지정
//    목록으로 덮어쓴다
//  - output-locale 정의 "프로젝트마다 산출물의 언어를 하나로 정해 둔다"
//    → locale 없는 기존 설정은 ko로 읽고 새 프로젝트 기본은 en / en 허용 / 알 수 없는 locale 거부
//  - concept-code-mapping 구성요소 "대상: … 무시 목록에 등록된 생성물·외부 코드는 대상이 아니다"
//    → ignoreGlobs 누락 시 합리적 기본값 / 스캐폴드 산출물 경로를 제외 / 사용자 지정 목록으로 덮어쓴다
//  - concept-code-mapping 허용 "따를 개념이 없는 코드가 모인 폴더를 사람이 개념 없음 영역으로 정하는 것"
//    → noConceptGlobs 누락 시 빈 목록(사람이 정하기 전엔 영역이 없다) / 적은 목록을 그대로 쓴다 / 문자열 배열이 아니면 거부
//  - concept-code-mapping 표시 생략 허용(사람이 설정에서 켠 프로젝트만, 기본은 꺼짐)
//    → allowUntagged 누락 시 false / 참·거짓으로 명시하면 그대로 / boolean이 아니면 거부
//  - plugin-version-sync 허용 "버전 도장이 깔린 도구와 다를 때만 생성물을 다시 만드는 것"
//    → versionCheck 누락 시 true / false로 명시하면 false
//  - init-gate 관리 대상[0] "프로젝트에 개념 관리를 시작했다는 표시가 있는지 여부" → enabled가 true가 아니면
//    거부 / 옛 설정 키가 남아 있어도 검증 통과
import { describe, it, expect } from 'vitest';
import { parseInitConfig, LEGACY_LOCALE, NEW_PROJECT_LOCALE } from '../../src/schema/initConfig.js';

describe('InitConfig', () => {
  // 읽히지 않던 옛 설정 키(backfillMode·enforceScope·project)는 스키마에서 빠졌다.
  // 기존 사용자 init.json에 남아 있어도 검증이 깨지면 안 된다(init-gate: 초기화 표시가 계속 유효).
  it('옛 설정 키가 남아 있어도 검증을 통과하고 결과에는 싣지 않는다', () => {
    const c = parseInitConfig({
      version: '0.1.0',
      enabled: true,
      backfillMode: 'strict',
      enforceScope: 'new-feature-behavior',
      project: { name: 'demo', description: '' },
    }) as Record<string, unknown>;
    expect(c.enabled).toBe(true);
    expect(c).not.toHaveProperty('backfillMode');
    expect(c).not.toHaveProperty('enforceScope');
    expect(c).not.toHaveProperty('project');
  });
  it('enabled가 true가 아니면 거부한다', () => {
    expect(() => parseInitConfig({ version: '0.1.0', enabled: false })).toThrow();
  });
  it('locale 키가 없는 기존 설정은 ko로 읽는다 (읽을 때 기본값 = LEGACY_LOCALE)', () => {
    expect(LEGACY_LOCALE).toBe('ko');
    expect(parseInitConfig({ version: '0.1.0', enabled: true }).locale).toBe('ko');
  });
  it('새 프로젝트에 써 넣는 기본 언어는 en이다 (NEW_PROJECT_LOCALE) — 읽기 기본값과 별개', () => {
    expect(NEW_PROJECT_LOCALE).toBe('en');
    expect(NEW_PROJECT_LOCALE).not.toBe(LEGACY_LOCALE);
  });
  it('en locale을 허용한다', () => {
    expect(parseInitConfig({ version: '0.1.0', enabled: true, locale: 'en' }).locale).toBe('en');
  });
  it('알 수 없는 locale을 거부한다', () => {
    expect(() => parseInitConfig({ version: '0.1.0', enabled: true, locale: 'fr' })).toThrow();
  });
});

describe('ignoreGlobs', () => {
  const base = { version: '0.1.0', enabled: true } as const;
  it('누락 시 합리적 기본값을 채운다', () => {
    const g = parseInitConfig({ ...base }).ignoreGlobs;
    expect(Array.isArray(g)).toBe(true);
    // 자동 제외 대상: 생성물·빌드 산출물·외부 의존성
    expect(g).toContain('docs/conceptpowers/**');
    expect(g).toContain('dist/**');
    expect(g).toContain('node_modules/**');
    expect(g).toContain('**/*.generated.*');
    // utils/types/config 등 손으로 쓴 코드는 더 이상 자동 제외하지 않는다(@concept:none 필요)
    expect(g).not.toContain('**/utils/**');
    expect(g).not.toContain('**/*.d.ts');
    expect(g).not.toContain('**/*.config.*');
  });
  it('스캐폴드 산출물 경로(뷰어 js)를 매칭 제외한다', () => {
    const { ignoreGlobs } = parseInitConfig({ version: '0.1.0', enabled: true });
    // matchesAny는 util 테스트에서 검증하므로 여기선 글롭 존재만 확인하고
    // 실제 매칭은 gaps/preToolUse 테스트에서 커버한다.
    expect(ignoreGlobs.some((g) => g === 'docs/conceptpowers/**')).toBe(true);
  });
  it('사용자 지정 목록으로 덮어쓴다', () => {
    const g = parseInitConfig({ ...base, ignoreGlobs: ['**/*.test.*'] }).ignoreGlobs;
    expect(g).toEqual(['**/*.test.*']);
  });
});

describe('noConceptGlobs', () => {
  const base = { version: '0.1.0', enabled: true } as const;
  it('누락 시 빈 목록 — 사람이 정하기 전엔 개념 없음 영역이 없다', () => {
    expect(parseInitConfig({ ...base }).noConceptGlobs).toEqual([]);
  });
  it('적은 목록을 그대로 쓰고, 문자열 배열이 아니면 거부한다', () => {
    expect(parseInitConfig({ ...base, noConceptGlobs: ['src/ui/**'] }).noConceptGlobs).toEqual([
      'src/ui/**',
    ]);
    expect(() => parseInitConfig({ ...base, noConceptGlobs: 'src/ui/**' })).toThrow();
  });
});

describe('versionCheck', () => {
  const base = { version: '0.1.0', enabled: true } as const;
  it('누락 시 기본값 true', () => {
    expect(parseInitConfig({ ...base }).versionCheck).toBe(true);
  });
  it('false로 명시하면 false', () => {
    expect(parseInitConfig({ ...base, versionCheck: false }).versionCheck).toBe(false);
  });
});

describe('conceptDrivenTests', () => {
  const base = { version: '0.1.0', enabled: true } as const;
  // 규칙 검증: concept-driven-tests 불변[7] "스위치 값이 없으면 켜진 것으로 보고, 거짓으로 적었을 때만 꺼진다"
  it('누락 시 기본값 true', () => {
    expect(parseInitConfig({ ...base }).conceptDrivenTests).toBe(true);
  });
  // 규칙 검증: concept-driven-tests 불변[7] "… 거짓으로 적었을 때만 꺼진다" + 정의 "이 동작은 시작 설정의
  //   스위치로 끌 수 있다"
  it('false로 명시하면 false', () => {
    expect(parseInitConfig({ ...base, conceptDrivenTests: false }).conceptDrivenTests).toBe(false);
  });
  it('boolean이 아니면 거부한다', () => {
    expect(() => parseInitConfig({ ...base, conceptDrivenTests: 'yes' })).toThrow();
  });
});

describe('testGlobs (검사 파일 판별 규칙)', () => {
  const base = { version: '0.1.0', enabled: true } as const;
  // 규칙 검증: "적지 않으면 흔히 쓰는 기본 규칙을 쓴다" (concept-driven-tests 구성요소)
  it('누락 시 흔히 쓰는 기본 규칙이 들어간다', () => {
    const globs = parseInitConfig({ ...base }).testGlobs;
    expect(globs).toContain('tests/**');
    expect(globs).toContain('**/*.test.*');
    expect(globs).toContain('**/*.spec.*');
  });
  // 규칙 검증: concept-driven-tests 불변[8] "… 이름 규칙을 시작 설정에 적지 않으면 흔히 쓰는 기본 규칙을 쓴다"
  //   — 프로젝트가 정한 목록이 기본값을 대체한다
  it('사용자 지정 목록으로 덮어쓴다', () => {
    expect(parseInitConfig({ ...base, testGlobs: ['spec/**'] }).testGlobs).toEqual(['spec/**']);
  });
  it('문자열 배열이 아니면 거부한다', () => {
    expect(() => parseInitConfig({ ...base, testGlobs: 'tests/**' })).toThrow();
  });
});

describe('enforcement (거버넌스 강도)', () => {
  const base = { version: '0.1.0', enabled: true };
  it('기본값은 standard다 — 필드 없는 기존 프로젝트는 동작 불변 [규칙: 설정이 없으면 표준으로 동작]', () => {
    expect(parseInitConfig(base).enforcement).toBe('standard');
  });
  it('strict/light를 허용한다', () => {
    expect(parseInitConfig({ ...base, enforcement: 'strict' }).enforcement).toBe('strict');
    expect(parseInitConfig({ ...base, enforcement: 'light' }).enforcement).toBe('light');
  });
  it('알 수 없는 값은 거부한다 (readInitConfig가 null→standard 폴백) [규칙: 깨졌으면 표준]', () => {
    expect(() => parseInitConfig({ ...base, enforcement: 'hard' })).toThrow();
  });
});

// reference-privacy 허용[2] "프로젝트 설정으로 공유를 택했을 때만 참고자료 기준점(파일 이름과 지문의 목록)을
//   저장소에 함께 올리는 것"
describe('referenceLock', () => {
  const base = { version: '0.1.0', enabled: true } as const;
  it('누락 시 기본값 shared', () => {
    expect(parseInitConfig(base).referenceLock).toBe('shared');
  });
  it('local을 허용한다', () => {
    expect(parseInitConfig({ ...base, referenceLock: 'local' }).referenceLock).toBe('local');
  });
  it('알 수 없는 값은 거부한다', () => {
    expect(() => parseInitConfig({ ...base, referenceLock: 'private' })).toThrow();
  });
});

describe('allowUntagged [규칙: 표시 생략 허용은 기본 꺼짐]', () => {
  const base = { version: '0.1.0', enabled: true } as const;
  it('누락 시 false', () => {
    expect(parseInitConfig(base).allowUntagged).toBe(false);
  });
  it('명시한 값을 그대로 쓴다', () => {
    expect(parseInitConfig({ ...base, allowUntagged: true }).allowUntagged).toBe(true);
    expect(parseInitConfig({ ...base, allowUntagged: false }).allowUntagged).toBe(false);
  });
  it('boolean이 아니면 거부한다', () => {
    for (const bad of ['true', 1, null, ['src/**']])
      expect(() => parseInitConfig({ ...base, allowUntagged: bad })).toThrow();
  });
});
