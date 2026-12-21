// @concept:concept-code-mapping @concept:init-gate @concept:concept-provenance
// audit 명령의 전체 스캔·파일 지정 두 모드를 검증한다.
// 검증 대상 규칙 ↔ 시나리오:
//  - concept-code-mapping 허용[1] "표식이 하나도 없는 파일을 격차로 모아 사용자에게 알리는 것"
//    → 전체 스캔이 conceptless를 보고한다 / 비-ASCII 파일명도 포함 / 전 파일이 태그되면 빈 배열
//  - concept-code-mapping 구성요소 "대상: … 문서·설정처럼 코드가 아닌 파일과 무시 목록에 등록된
//    생성물·외부 코드는 대상이 아니다" → .md 문서 안의 @concept 리터럴을 unknownTags로 잡지 않는다
//  - concept-code-mapping 불변 "표식은 파일 첫머리(첫 코드 줄이 나오기 전 주석 부분)에서만 읽는다"
//    → 파일 지정 모드는 .md도 선행 블록 기준으로 스캔한다
//  - concept-code-mapping 제한 "표식이 없다는 이유만으로 커밋을 막는 것" → 격차는 exit 1로 알릴 뿐
//    커밋 경로가 아니다 (이 명령은 보고 수단이다)
//  - concept-provenance 허용 "근거와 코드 연결 목록에 적힌 코드 자리가 지금도 실재하는지 … 감사에서 확인해 알리는 것"
//    → 전체 스캔이 없는 파일을 가리키는 코드 연결을 brokenCodeLinks로 알리고 exit 1이다
//  - concept-code-mapping 허용 "확정된 개념 가운데 연결된 코드가 하나도 없는 것을 감사에서 격차로 알리는 것"
//    + 제한 "연결된 코드가 없다는 이유만으로 개념을 낮추거나 커밋을 막는 것"
//    → 전체 스캔이 unlinkedConcepts로 알리되 그것만으로는 exit 1이 아니다
//  - concept-code-mapping 불변 "개념 없음 영역 안의 파일도 표식을 달면 그 표식을 따른다" + "영역 안의 파일도
//    손으로 쓴 코드로서 표식 검사를 받는다" → 영역 안 표식 없는 파일은 conceptless가 아니고, 영역 안의 미정의 태그는 unknownTags다
//  - concept-code-mapping 표시 생략 허용(사람이 켠 프로젝트만) → 켜면 표시 없는 파일만으로는 exit 0,
//    끄면 exit 1 / 켜도 미정의 태그는 unknownTags·exit 1 / 설정이 깨졌으면 꺼진 것으로 본다
//  - concept-code-mapping 불변 "표식 생략 허용은 검사 파일에 미치지 않는다" → 켜도 표식 없는 검사 파일은
//    conceptless에 나오고 exit 1
//  - "파일 지정 모드는 기존 동작 그대로"는 개념 규칙이 아니라 호출 형태의 하위 호환 계약이다.
import { describe, it, expect, beforeEach } from 'vitest';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { runCli } from '../../src/cli.js';
import { scaffoldInit } from '../../src/init/scaffold.js';
import { writeConcept } from '../../src/store/conceptStore.js';

const COMMIT_ALL = 'git add -A && git commit -m init';

function conceptInput() {
  return {
    slug: 'known-one',
    category: ['behavior'],
    title: 'K',
    description: { definition: '정의' },
    purpose: { reason: '이유' },
    actions: {},
    principle: { immutableRules: ['규칙은 반드시 지켜진다'] },
  };
}

describe('cli: audit 전체 스캔 모드', () => {
  let root: string;
  let output: string;
  const out = (s: string) => {
    output += s;
  };
  beforeEach(async () => {
    root = mkdtempSync(join(tmpdir(), 'cp-audit-'));
    mkdirSync(join(root, 'src'), { recursive: true });
    await scaffoldInit(root, { locale: 'ko' });
    execSync('git init', { cwd: root });
    execSync('git config user.email "test@test.com"', { cwd: root });
    execSync('git config user.name "Test"', { cwd: root });
    output = '';
  });

  it('인자 없이 실행하면 추적 파일 전체를 스캔하고 conceptless를 보고한다 (gap 시 exit 1)', async () => {
    writeFileSync(join(root, 'src/naked.ts'), 'export const x = 1;\n');
    execSync('git add -A && git commit -m init', { cwd: root });
    const code = await runCli(['audit', '--root', root], out);
    expect(code).toBe(1);
    const r = JSON.parse(output);
    expect(r.ok).toBe(false);
    expect(r.conceptless).toContain('src/naked.ts');
  });

  it('개념의 코드 연결이 없는 파일을 가리키면 brokenCodeLinks로 알리고 exit 1이다 [규칙: 코드 자리가 실재하는지 확인해 알린다]', async () => {
    await writeConcept(root, { ...conceptInput(), codeLinks: ['src/gone.ts'] });
    writeFileSync(join(root, 'src/tagged.ts'), '// @concept:known-one\nexport const x = 1;\n');
    execSync('git add -A && git commit -m init', { cwd: root });
    const code = await runCli(['audit', '--root', root], out);
    expect(code).toBe(1);
    const r = JSON.parse(output);
    expect(r.ok).toBe(false);
    expect(r.brokenCodeLinks).toEqual([
      expect.objectContaining({ slug: 'known-one', path: 'src/gone.ts', problem: 'missing-file' }),
    ]);
  });

  it('연결 코드가 없는 green 개념은 unlinkedConcepts로 알리되 그것만으로 exit 1이 아니다 [허용: 격차로 알린다 · 제한: 그 이유만으로 막지 않는다]', async () => {
    await writeConcept(root, { ...conceptInput(), status: 'green' });
    writeFileSync(join(root, 'src/n.ts'), '// @concept:none\nexport const n = 1;\n');
    execSync(COMMIT_ALL, { cwd: root });
    const code = await runCli(['audit', '--root', root], out);
    expect(code).toBe(0);
    expect(JSON.parse(output)).toMatchObject({ ok: true, unlinkedConcepts: ['known-one'] });
  });

  it('개념 없음 영역 안의 표식 없는 파일은 conceptless가 아니고, 영역 안의 미정의 태그는 그대로 잡는다 [불변: 영역 안도 표식 검사를 받는다]', async () => {
    const p = join(root, 'docs/conceptpowers/init.json');
    const cfg = JSON.parse(readFileSync(p, 'utf8'));
    writeFileSync(p, JSON.stringify({ ...cfg, noConceptGlobs: ['src/ui/**'] }));
    mkdirSync(join(root, 'src/ui'), { recursive: true });
    writeFileSync(join(root, 'src/ui/Modal.ts'), 'export const Modal = 1;\n');
    writeFileSync(join(root, 'src/ui/Pay.ts'), '// @concept:ghost\nexport const Pay = 1;\n');
    execSync(COMMIT_ALL, { cwd: root });
    const code = await runCli(['audit', '--root', root], out);
    expect(code).toBe(1);
    const r = JSON.parse(output);
    expect(r.ok).toBe(false);
    expect(r.conceptless).not.toContain('src/ui/Modal.ts');
    expect(JSON.stringify(r.unknownTags)).toContain('ghost');
  });

  it('비-ASCII 파일명도 전체 스캔 대상에 포함되어 conceptless로 보고된다', async () => {
    writeFileSync(join(root, 'src/한글.ts'), 'export const x = 1;\n');
    execSync('git add -A && git commit -m init', { cwd: root });
    const code = await runCli(['audit', '--root', root], out);
    expect(code).toBe(1);
    const r = JSON.parse(output);
    expect(r.conceptless).toContain('src/한글.ts');
  });

  it('전 파일이 태그되어 있으면 exit 0, conceptless 빈 배열', async () => {
    await writeConcept(root, conceptInput());
    writeFileSync(join(root, 'src/tagged.ts'), '// @concept:known-one\nexport const x = 1;\n');
    execSync('git add -A && git commit -m init', { cwd: root });
    const code = await runCli(['audit', '--root', root], out);
    expect(code).toBe(0);
    const r = JSON.parse(output);
    expect(r.ok).toBe(true);
    expect(r.conceptless).toEqual([]);
  });

  it('파일 지정 모드는 기존 동작 그대로 (conceptless 필드 없음)', async () => {
    writeFileSync(join(root, 'src/a.ts'), '// @concept:ghost\n');
    const code = await runCli(['audit', 'src/a.ts', '--root', root], out);
    expect(code).toBe(1);
    const r = JSON.parse(output);
    expect(r.unknownTags.length).toBe(1);
    expect(r.conceptless).toBeUndefined();
  });

  it('전체 스캔 모드: .md 문서 안의 @concept 리터럴은 unknownTags 오탐으로 잡지 않는다', async () => {
    await writeConcept(root, conceptInput());
    writeFileSync(join(root, 'src/tagged.ts'), '// @concept:known-one\nexport const x = 1;\n');
    writeFileSync(
      join(root, 'README.md'),
      '예시: 파일 상단에 `@concept:ghost-doc` 처럼 태그를 답니다.\n'
    );
    execSync('git add -A && git commit -m init', { cwd: root });
    const code = await runCli(['audit', '--root', root], out);
    expect(code).toBe(0);
    const r = JSON.parse(output);
    expect(r.ok).toBe(true);
    expect(r.unknownTags).toEqual([]);
  });

  it('파일 지정 모드는 .md도 그대로 스캔한다 (계약 불변, Task 5b: 선행 블록 표식 기준)', async () => {
    // 확장자로 제외되지 않는다는 계약을 유지하면서, Task 5b 규칙(선행 주석 블록에서만 인식)에
    // 맞춰 표식을 파일 첫머리 마크다운 주석으로 둔다 — 본문 프로즈 속 표식 모양 글자는
    // 더 이상 태그로 인식되지 않는다(옛 전체 스캔 의미론 폐기).
    writeFileSync(
      join(root, 'README.md'),
      '<!-- @concept:ghost-doc -->\n예시: 파일 상단에 표식을 답니다.\n'
    );
    const code = await runCli(['audit', 'README.md', '--root', root], out);
    expect(code).toBe(1);
    const r = JSON.parse(output);
    expect(r.unknownTags).toEqual([{ slug: 'ghost-doc', file: 'README.md' }]);
  });
});

describe('cli: audit 표시 생략 허용(allowUntagged) [규칙: 사람이 켠 프로젝트는 표시 없는 파일을 "없음"으로 친다]', () => {
  let root: string;
  let output: string;
  const out = (s: string) => {
    output += s;
  };
  const setConfig = (patch: Record<string, unknown>) => {
    const p = join(root, 'docs/conceptpowers/init.json');
    writeFileSync(p, JSON.stringify({ ...JSON.parse(readFileSync(p, 'utf8')), ...patch }));
  };
  const audit = async () => {
    execSync(COMMIT_ALL, { cwd: root });
    const code = await runCli(['audit', '--root', root], out);
    return { code, r: JSON.parse(output) };
  };
  beforeEach(async () => {
    root = mkdtempSync(join(tmpdir(), 'cp-audit-untagged-'));
    mkdirSync(join(root, 'src'), { recursive: true });
    await scaffoldInit(root, { locale: 'ko' });
    execSync('git init', { cwd: root });
    execSync('git config user.email "test@test.com"', { cwd: root });
    execSync('git config user.name "Test"', { cwd: root });
    writeFileSync(join(root, 'src/naked.ts'), 'export const x = 1;\n');
    output = '';
  });

  it('켜면 표시 없는 파일만 있는 프로젝트는 exit 0이다', async () => {
    setConfig({ allowUntagged: true });
    const { code, r } = await audit();
    expect(code).toBe(0);
    expect(r.conceptless).toEqual([]);
  });

  it('끄면 exit 1이고 격차로 보고한다', async () => {
    setConfig({ allowUntagged: false });
    const { code, r } = await audit();
    expect(code).toBe(1);
    expect(r.conceptless).toEqual(['src/naked.ts']);
  });

  it('켜도 정의되지 않은 개념을 가리키는 표식은 보고하고 exit 1이다 [허용: 정의되지 않은 표식 보고]', async () => {
    setConfig({ allowUntagged: true });
    writeFileSync(join(root, 'src/pay.ts'), '// @concept:ghost\nexport const pay = 1;\n');
    const { code, r } = await audit();
    expect(code).toBe(1);
    expect(r.unknownTags).toEqual([{ slug: 'ghost', file: 'src/pay.ts' }]);
    expect(r.conceptless).toEqual([]);
  });

  it('켜도 표식 없는 검사 파일은 conceptless에 나오고 exit 1이다 [불변: 허용은 검사 파일에 미치지 않는다]', async () => {
    setConfig({ allowUntagged: true });
    mkdirSync(join(root, 'tests'), { recursive: true });
    writeFileSync(join(root, 'tests/x.test.ts'), 'it();\n');
    const { code, r } = await audit();
    expect(code).toBe(1);
    expect(r.conceptless).toEqual(['tests/x.test.ts']);
  });

  it('설정이 깨졌으면(불리언 아닌 값) 꺼진 것으로 본다', async () => {
    setConfig({ allowUntagged: 'true' });
    const { code, r } = await audit();
    expect(code).toBe(1);
    expect(r.conceptless).toContain('src/naked.ts');
  });
});
