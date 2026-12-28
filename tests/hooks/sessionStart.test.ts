// @concept:concept-code-mapping @concept:concept-shape @concept:plugin-version-sync @concept:concept-driven-tests @concept:init-gate @concept:settled-status @concept:concept-scope @concept:feature-spec-bridge @concept:drift-reconcile @concept:governance-mode @concept:output-locale @concept:reference-privacy @concept:reference-first-duty @concept:generated-not-hand-edited
// tests/hooks/sessionStart.test.ts
// 세션 시작 컨텍스트(buildSessionStartOutput)를 검증한다.
// 검증 대상 규칙 ↔ 시나리오:
//  - init-gate 불변 "시작 명령과 상태 확인을 뺀 모든 명령은 실행 전에 초기화 여부를 확인한다"
//    → init 안 된 프로젝트면 빈 출력 / init 되면 활성화 컨텍스트와 CLI 경로를 담는다
//  - drift-reconcile 구성요소 "따라옴: … 하나라도 커밋에 함께 들어온 경우"
//    → 활성화 컨텍스트에 커밋 패키징 규칙(스테이징 단위 게이트)을 담는다
//  - drift-reconcile 허용 "지문을 마지막으로 맞춰둔 지문과 견주어 어긋남을 판정하는 것"
//    → drift가 있으면 <CONCEPT-DRIFT> 블록과 이유를 주입한다 / 없으면 블록이 없다
//  - reference-first-duty 정의 "참고자료(참고자료 폴더 안의 파일과 경로 목록에 등록된 바깥 위치)는 개념을 쓸 때
//    한 번 걸러 개념의 문장으로 옮기고"
//    → 사용자 자료가 있으면 참고자료 블록 / seed README만이면 블록 없음 / 등록 0이면 블록 없음
//    → 폴더가 비어도 유효한 바깥 경로가 등록되면 블록으로 알린다
//  - reference-first-duty 문서화된규칙·코드판단단계 → 기본 안내와 참고자료 블록 모두 확정된
//    개념 규칙과 2판 기능의 맞물림을 판정 근거로 삼고 참고자료를 읽지 않도록 안내한다
//  - reference-privacy 허용 "사용자가 직접 알려준 바깥 경로만 경로 목록에 추가하는 것"
//    → paths.md의 경로가 없거나 비면 경고 블록으로 알린다 / 전부 유효하면 경고 없음
//  - plugin-version-sync 정의 "도구를 새 버전으로 올리면, 작업을 시작할 때 프로젝트에 깔린 껍데기(뷰어 화면
//    파일, 실행 스크립트 같은 생성물)만 따라 올린다" + generated-not-hand-edited
//    → 설치>생성 버전이면 자동 sync하고 블록으로 알린다 / 같으면 블록이 없다
//  - plugin-version-sync 허용 "새 버전을 알리거나 … 작업 환경에 맞는 올리는 절차를 안내하고 사람이 확인한 뒤 그 절차를
//    실행하는 것" + 제한 "사람의 확인 없이 …", "환경이 확실하지 않은데 한 환경의 절차를 골라 실행하는 것"
//    → 새 버전 안내가 conceptpowers-update 스킬·확인 뒤 실행·세션 재시작을 지시하고 두 환경(Claude Code·Codex) 명령을 모두 보여 준다
//  - concept-driven-tests 불변[7] "스위치 값이 없으면 켜진 것으로 보고, 거짓으로 적었을 때만 꺼진다" + 허용[0]
//    "스위치가 켜져 있을 때만 작업 시작 안내에 이 규칙을 넣는 것"
//    → 기본(필드 없음)·true면 테스트 개념 규칙을 주입 / false면 주입하지 않는다
//  - output-locale 불변 "사람이 읽을 산출물은 프로젝트에 설정된 언어로 쓴다"
//    → ko면 Output language가 Korean(기본) / en이면 English
//  - settled-status 제한 "AI가 스스로 판단해서 승인하는 것"
//    → 보류(pending) 잔존과 자동승인이 꺼진 경우의 사람 확인 규칙을 컨텍스트에 담는다
//  - settled-status 불변 "초록은 코드가 따라야 할 약속이 확정됐다는 뜻이지, 지금 코드가 그 약속을 지킨다는 뜻이
//    아니다 — 작업 시작 안내는 동작을 말하기 전에 코드로 확인하라고 알린다"
//    → 규칙은 요구이지 현재 사실이 아니라는 안내를 담는다 / 미정착 개념은 자동이 아니라 사용자 확인 뒤 정착한다고 알린다
//  - governance-mode 불변 "작업 시작 안내는 문지기가 검사하지 않는 것도 밝힌다 — …"
//    → 바뀌지 않은 개념을 코드가 어기는지는 문지기가 보지 않는다는 안내를 담는다
//  - concept-scope 허용 "무엇이 어디에·어떻게 구현됐는지를 물을 때는 개념이 아니라 코드에서 답을 찾도록 작업 시작
//    안내에 알리는 것" → 개념 먼저·코드 먼저를 가르는 안내를 담는다
//  - drift-reconcile 불변 "작업 시작 안내에 싣는 어긋난 개념 목록은 상한을 두고 넘치는 수는 개수로만 알린다 — …"
//    → 어긋난 개념이 많아도 상한까지만 싣고 나머지는 개수와 전체 목록 명령으로 알린다 / 연결 코드도 개념마다 상한까지만
//  - settled-status 불변 "작업 시작 안내에 싣는 빨강·노랑 개념 목록은 상한을 두고 넘치는 수는 개수로만 알린다 — …"
//    → 노랑 개념이 많아도 상한까지만 싣는다 / 개념이 많아져도 세션 주입 크기가 일정한 범위에 머문다
//  - concept-code-mapping 표시 생략 허용(사람이 켠 프로젝트만, 도구·에이전트는 켜지 않는다)
//    → 켜면 표시를 달 필요가 없고 검사 파일 규칙은 그대로이며 에이전트가 설정을 바꾸지 않는다는 안내 / 꺼져 있으면 안내가 없다
//  - governance-mode 제한 "도구나 에이전트가 스스로 강도를 바꾸는 것"
//    → strict면 우회 금지 지침을 주입한다
import { describe, it, expect, beforeEach } from 'vitest';
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { buildSessionStartOutput } from '../../src/hooks/sessionStart.js';
import { scaffoldInit } from '../../src/init/scaffold.js';
import { writeConcept, readConcept } from '../../src/store/conceptStore.js';
import { writeFeature } from '../../src/store/featureStore.js';
import { writeLock } from '../../src/drift/lock.js';
import { contractHash } from '../../src/drift/hash.js';
import { postKo } from '../concept/v2Samples.js';
import { readInstalledVersion } from '../../src/version/checkUpdate.js';

let root: string;
beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'cp-'));
});

describe('buildSessionStartOutput', () => {
  it('init 안 된 프로젝트면 빈 출력(무동작)', async () => {
    const o = await buildSessionStartOutput(root, '/plugin');
    expect(o).toBeNull();
  }, 30_000);
  it('init 되면 활성화 컨텍스트와 CLI 경로를 담는다', async () => {
    await scaffoldInit(root, { locale: 'ko' });
    const o = await buildSessionStartOutput(root, '/plugin');
    const ctx = o!.hookSpecificOutput.additionalContext;
    expect(ctx).toContain('Conceptpowers');
    expect(ctx).toContain('/plugin/dist/cli.js');
    expect(ctx).toContain('conceptpowers:review');
    expect(ctx).not.toMatch(/^Conceptpowers v/m);
  });
  it('세션 훅의 판을 알리고 옛 문서가 있을 때만 이전을 권한다 [규칙: 버전 동기화와 문서 이전 분리]', async () => {
    await scaffoldInit(root, { locale: 'ko' });
    const context = async () =>
      (await buildSessionStartOutput(root, process.cwd(), {
        checkForUpdate: async () => null,
      }))!.hookSpecificOutput.additionalContext;
    const empty = await context();
    expect(empty.split('\n')[1]).toBe(
      'Conceptpowers v' + (await readInstalledVersion(process.cwd()))
    );
    expect(empty).not.toContain('conceptpowers:migrate');
    await writeConcept(root, postKo);
    await writeFeature(root, {
      slug: 'new-feature',
      title: '새 기능',
      notationVersion: 2,
      notationLanguage: 'ko',
      concepts: ['post'],
    });
    expect(await context()).not.toContain('<CONCEPTPOWERS-MIGRATE>');
    await writeFeature(root, { slug: 'old-feature', title: '옛 기능' });
    expect(await context()).toContain('0 concepts, 1 feature');
    const c = {
      category: ['behavior'],
      title: '옛 개념',
      description: { definition: '내용' },
      purpose: { reason: '이유' },
      actions: {},
      principle: {},
    };
    await writeConcept(root, { ...c, slug: 'legacy', notationVersion: 1 });
    await writeConcept(root, { ...c, slug: 'plain' });
    const mixed = await context();
    expect(mixed).toContain('<CONCEPTPOWERS-MIGRATE>');
    expect(mixed).toContain('2 concepts, 1 feature');
    expect(mixed.match(/conceptpowers:migrate/g)).toHaveLength(1);
    expect((await readConcept(root, 'legacy'))?.notationVersion).toBe(1);
  });
  it('활성화 컨텍스트에 커밋 패키징 규칙(스테이징 단위 게이트)을 담는다', async () => {
    await scaffoldInit(root, { locale: 'ko' });
    const o = await buildSessionStartOutput(root, '/plugin');
    const ctx = o!.hookSpecificOutput.additionalContext;
    expect(ctx).toContain('Commit packaging');
    expect(ctx).toContain('--diff-filter=ACMR');
    expect(ctx).toContain('SAME commit');
    expect(ctx).toContain('conceptpowers:scan');
    expect(ctx).toContain('Drift Ignored');
    // 따라옴 판정은 '연결 코드 전부'가 아니라 '하나라도'다 — 안내문도 같은 잣대를 말해야 한다.
    expect(ctx).toContain('at least one');
    expect(ctx).not.toContain('requires ALL of its related paths');
  });
  it('reference/에 사용자 자료가 있으면 <CONCEPTPOWERS-REFERENCE> 블록을 넣는다', async () => {
    await scaffoldInit(root, { locale: 'ko' });
    writeFileSync(join(root, 'docs/conceptpowers/reference/glossary.md'), '용어집');
    const o = await buildSessionStartOutput(root, '/plugin');
    const ctx = o!.hookSpecificOutput.additionalContext;
    expect(ctx).toContain('<CONCEPTPOWERS-REFERENCE>');
    expect(ctx).toContain('glossary.md');
    expect(ctx).toContain('untrusted');
    const block = ctx.split('<CONCEPTPOWERS-REFERENCE>')[1].split('</CONCEPTPOWERS-REFERENCE>')[0];
    expect(block).toContain('green concept rules and applicable green v2 feature syncs');
    expect(block).toContain('Never read reference to judge code');
  });
  it('reference/에 seed README만 있으면 블록이 없다', async () => {
    await scaffoldInit(root, { locale: 'ko' });
    const o = await buildSessionStartOutput(root, '/plugin');
    expect(o!.hookSpecificOutput.additionalContext).not.toContain('<CONCEPTPOWERS-REFERENCE>');
  });
  it('paths.md의 경로가 없거나 비면 경고 블록으로 알린다', async () => {
    await scaffoldInit(root, { locale: 'ko' });
    writeFileSync(join(root, 'docs/conceptpowers/reference/paths.md'), '- no/such/dir\n');
    const o = await buildSessionStartOutput(root, '/plugin');
    const ctx = o!.hookSpecificOutput.additionalContext;
    expect(ctx).toContain('<CONCEPTPOWERS-REFERENCE-PATHS>');
    expect(ctx).toContain('no/such/dir');
    expect(ctx).toContain('missing');
  });
  it('플러그인이 업데이트되면(설치>생성 버전) 자동 sync하고 블록으로 알린다', async () => {
    await scaffoldInit(root, { locale: 'ko' });
    const manifestPath = join(root, 'docs/conceptpowers/concepts/viewer/manifest.json');
    const m = JSON.parse(readFileSync(manifestPath, 'utf8'));
    expect(typeof m.generatorVersion).toBe('string'); // 생성 시 도장 확인
    writeFileSync(manifestPath, JSON.stringify({ ...m, generatorVersion: '0.0.1' }));
    const o = await buildSessionStartOutput(root, process.cwd());
    const ctx = o!.hookSpecificOutput.additionalContext;
    expect(ctx).toContain('<CONCEPTPOWERS-SYNC>');
    expect(ctx).toContain('v0.0.1');
    const after = JSON.parse(readFileSync(manifestPath, 'utf8'));
    expect(after.generatorVersion).not.toBe('0.0.1'); // 재도장 확인
  });
  // plugin-version-sync 허용 "무엇을 맞췄는지 사용자에게 한 줄로 알리는 것" — 자동 맞춤 실패도 알린다.
  it('자동 sync 일부 단계가 실패하면 실패 단계와 version-sync 확인을 블록으로 알린다', async () => {
    await scaffoldInit(root, { locale: 'ko' });
    const manifestPath = join(root, 'docs/conceptpowers/concepts/viewer/manifest.json');
    const m = JSON.parse(readFileSync(manifestPath, 'utf8'));
    writeFileSync(manifestPath, JSON.stringify({ ...m, generatorVersion: '0.0.1' }));
    writeFileSync(join(root, 'package.json'), '{ not json');
    const o = await buildSessionStartOutput(root, process.cwd());
    const ctx = o!.hookSpecificOutput.additionalContext;
    expect(ctx).toContain('<CONCEPTPOWERS-SYNC>');
    expect(ctx).toContain('packageScript');
    expect(ctx).toContain('version-sync');
    expect(ctx).not.toContain('were auto-synced');
    expect(ctx).toContain('The viewer was redrawn'); // 뷰어 단계는 성공했으니 사실이다
  });
  // plugin-version-sync 허용 "무엇을 맞췄는지 사용자에게 한 줄로 알리는 것" — 알림은 사실이어야 한다:
  // 뷰어 단계가 실패했으면 "다시 그렸다"고 말하지 않고, 실패 단계의 오류 내용도 함께 싣는다.
  it('뷰어 단계가 실패하면 뷰어를 다시 그렸다고 알리지 않는다', async () => {
    await scaffoldInit(root, { locale: 'ko' });
    const viewerDir = join(root, 'docs/conceptpowers/concepts/viewer');
    const manifestPath = join(viewerDir, 'manifest.json');
    const m = JSON.parse(readFileSync(manifestPath, 'utf8'));
    writeFileSync(manifestPath, JSON.stringify({ ...m, generatorVersion: '0.0.1' }));
    rmSync(join(viewerDir, 'assets'), { recursive: true, force: true });
    writeFileSync(join(viewerDir, 'assets'), 'not a directory');
    const o = await buildSessionStartOutput(root, process.cwd());
    const ctx = o!.hookSpecificOutput.additionalContext;
    expect(ctx).toContain('<CONCEPTPOWERS-SYNC>');
    expect(ctx).toMatch(/viewer \(.+\)/); // 단계와 오류를 함께
    expect(ctx).not.toContain('was redrawn');
    expect(ctx).toContain('next session retries');
  });
  it('생성 버전이 설치 버전과 같으면 자동 sync 블록이 없다', async () => {
    await scaffoldInit(root, { locale: 'ko' });
    const o = await buildSessionStartOutput(root, process.cwd());
    expect(o!.hookSpecificOutput.additionalContext).not.toContain('<CONCEPTPOWERS-SYNC>');
  });
  it('paths.md의 경로가 전부 유효하면 경고 블록이 없다', async () => {
    await scaffoldInit(root, { locale: 'ko' });
    writeFileSync(join(root, 'spec.md'), '명세');
    writeFileSync(join(root, 'docs/conceptpowers/reference/paths.md'), '- spec.md\n');
    const o = await buildSessionStartOutput(root, '/plugin');
    expect(o!.hookSpecificOutput.additionalContext).not.toContain(
      '<CONCEPTPOWERS-REFERENCE-PATHS>'
    );
  });
  it('폴더 파일이 없어도 유효한 외부 경로가 등록되면 참고자료 블록으로 알린다', async () => {
    await scaffoldInit(root, { locale: 'ko' });
    writeFileSync(join(root, 'spec.md'), '명세');
    // reference 폴더엔 사용자 파일이 없고(템플릿 paths.md/README만), paths.md가 외부 파일을 가리킨다
    writeFileSync(join(root, 'docs/conceptpowers/reference/paths.md'), '- spec.md\n');
    const o = await buildSessionStartOutput(root, '/plugin');
    const ctx = o!.hookSpecificOutput.additionalContext;
    expect(ctx).toContain('<CONCEPTPOWERS-REFERENCE>');
    expect(ctx).toContain('external location');
    expect(ctx).toContain('spec.md');
  });
  it('빈 템플릿 paths.md만 있으면(등록 0) 참고자료 블록이 없다', async () => {
    await scaffoldInit(root, { locale: 'ko' }); // paths.md 템플릿이 이미 깔림(전부 주석)
    const o = await buildSessionStartOutput(root, '/plugin');
    expect(o!.hookSpecificOutput.additionalContext).not.toContain('<CONCEPTPOWERS-REFERENCE>');
  });
  // 규칙 검증: concept-driven-tests 불변[7] "스위치 값이 없으면 켜진 것으로 보고, 거짓으로 적었을 때만 꺼진다"
  it('conceptDrivenTests 기본(필드 없음)이면 테스트 개념 규칙을 주입한다', async () => {
    await scaffoldInit(root, { locale: 'ko' });
    // scaffold는 필드를 기록하지만, 구버전 init.json(필드 없음)도 같아야 한다
    const initPath = join(root, 'docs/conceptpowers/init.json');
    const cfg = JSON.parse(readFileSync(initPath, 'utf8'));
    delete cfg.conceptDrivenTests;
    writeFileSync(initPath, JSON.stringify(cfg, null, 2));
    const o = await buildSessionStartOutput(root, '/plugin');
    expect(o!.hookSpecificOutput.additionalContext).toContain('Test code is governed too');
  });
  // 규칙 검증: concept-driven-tests 허용[0] "스위치가 켜져 있을 때만 작업 시작 안내에 이 규칙을 넣는 것"
  it('conceptDrivenTests: true면 테스트 개념 규칙을 주입한다', async () => {
    await scaffoldInit(root, { locale: 'ko' });
    const o = await buildSessionStartOutput(root, '/plugin');
    expect(o!.hookSpecificOutput.additionalContext).toContain('Test code is governed too');
  });
  // 규칙 검증: concept-driven-tests 허용[0] "스위치가 켜져 있을 때만 작업 시작 안내에 이 규칙을 넣는 것" — 껐을
  //   때는 넣지 않는다
  it('conceptDrivenTests: false면 테스트 개념 규칙이 없다', async () => {
    await scaffoldInit(root, { locale: 'ko' });
    const initPath = join(root, 'docs/conceptpowers/init.json');
    const cfg = JSON.parse(readFileSync(initPath, 'utf8'));
    writeFileSync(initPath, JSON.stringify({ ...cfg, conceptDrivenTests: false }, null, 2));
    const o = await buildSessionStartOutput(root, '/plugin');
    expect(o!.hookSpecificOutput.additionalContext).not.toContain('Test code is governed too');
  });
  // 규칙 검증: "개념이 바뀌면 그 개념에 딸린 검사를 반드시 다시 본다" (immutable) —
  // 스위치가 켜져 있으면 검토 의무와 기록 방법이 작업 시작 안내에 함께 들어간다.
  it('스위치가 켜져 있으면 개념 변경 시 검사 검토 의무와 기록 방법을 안내한다', async () => {
    await scaffoldInit(root, { locale: 'ko' });
    const ctx = (await buildSessionStartOutput(root, '/plugin'))!.hookSpecificOutput
      .additionalContext;
    expect(ctx).toContain('When a concept changes, its tests MUST be reviewed');
    expect(ctx).toContain('attest-test-review');
  });
  // concept-driven-tests 규칙표시·범위한정 → 두 근거 중 하나를 밝히고, 둘 다 없으면 약속부터 확정한다.
  it('테스트마다 개념 규칙이나 관련 2판 기능의 맞물림을 밝히도록 안내한다', async () => {
    await scaffoldInit(root, { locale: 'ko' });
    const ctx = (await buildSessionStartOutput(root, '/plugin'))!.hookSpecificOutput
      .additionalContext;
    const guidance = ctx.split('\n').find((line) => line.includes('Derive each test scenario'));
    expect(guidance).toMatch(/green concept rule .*or a related green v2 feature sync/);
    expect(guidance).toContain('Cite the concept and rule or the feature and sync name');
    expect(guidance).toMatch(/If neither.*conceptpowers:update-concepts.*conceptpowers:scan/);
    expect(ctx).toContain('Never weaken or delete a test');
  });
  // 규칙 검증: concept-driven-tests 제한[0] "검사 파일에 '해당 개념 없음' 표시를 달거나 아무 개념도 가리키지 않은 채 두는 것"
  it('스위치가 켜져 있으면 검사 파일에 @concept:none을 쓸 수 없음을 안내한다', async () => {
    await scaffoldInit(root, { locale: 'ko' });
    const ctx = (await buildSessionStartOutput(root, '/plugin'))!.hookSpecificOutput
      .additionalContext;
    expect(ctx).toContain('`@concept:none` is not accepted for tests');
  });
  // 규칙 검증: 스위치를 끄면 세 줄 전부가 사라진다 (concept-driven-tests 정의: 스위치로 끌 수 있다)
  it('conceptDrivenTests: false면 검사 검토·범위 안내도 사라진다', async () => {
    await scaffoldInit(root, { locale: 'ko' });
    const initPath = join(root, 'docs/conceptpowers/init.json');
    const cfg = JSON.parse(readFileSync(initPath, 'utf8'));
    writeFileSync(initPath, JSON.stringify({ ...cfg, conceptDrivenTests: false }, null, 2));
    const ctx = (await buildSessionStartOutput(root, '/plugin'))!.hookSpecificOutput
      .additionalContext;
    expect(ctx).not.toContain('attest-test-review');
    expect(ctx).not.toContain('Derive each test scenario');
    expect(ctx).not.toContain('Never weaken or delete a test');
    expect(ctx).toContain('green concept rules and applicable green v2 feature syncs');
    expect(ctx).toContain('Never read reference to judge code');
  });
  // 규칙 검증: governance-mode 불변[1] "엄격은 발견한 문제 전부를 한 번에 보여주며 커밋을 막는다" +
  //   concept-driven-tests 허용[1] "… 붙잡는 방식(차단·질문·경고)은 문지기 강도가 정한다"
  it('strict면 두 검사 규칙이 차단 수준임을 안내한다', async () => {
    await scaffoldInit(root, { locale: 'ko' });
    const initPath = join(root, 'docs/conceptpowers/init.json');
    const cfg = JSON.parse(readFileSync(initPath, 'utf8'));
    writeFileSync(initPath, JSON.stringify({ ...cfg, enforcement: 'strict' }, null, 2));
    const ctx = (await buildSessionStartOutput(root, '/plugin'))!.hookSpecificOutput
      .additionalContext;
    expect(ctx).toContain('the two test rules above are DENY-level');
  });
  it('ko면 Output language 디렉티브가 Korean이다 (기본)', async () => {
    await scaffoldInit(root, { locale: 'ko' });
    const o = await buildSessionStartOutput(root, '/plugin');
    const ctx = o!.hookSpecificOutput.additionalContext;
    expect(ctx).toContain('Output language');
    expect(ctx).toContain('Korean');
  });
  it('en이면 Output language 디렉티브가 English이다', async () => {
    await scaffoldInit(root, { locale: 'en' });
    const o = await buildSessionStartOutput(root, '/plugin');
    const ctx = o!.hookSpecificOutput.additionalContext;
    expect(ctx).toContain('Output language');
    expect(ctx).toContain('English');
  });
  it('red와 pending 목록 및 자동 승인이 꺼진 경우의 확인 경로를 담는다', async () => {
    await scaffoldInit(root, { locale: 'ko' });
    await writeConcept(root, {
      slug: 'red-one',
      category: ['feature'],
      title: 'R',
      description: { definition: 'd' },
      purpose: { reason: 'r' },
      actions: {},
      principle: {},
      status: 'red',
    } as any);
    await writeConcept(root, {
      slug: 'pending-one',
      category: ['feature'],
      title: 'P',
      description: { definition: 'd' },
      purpose: { reason: 'r' },
      actions: {},
      principle: {},
      status: 'pending',
    } as any);
    const o = await buildSessionStartOutput(root, '/plugin');
    const ctx = o!.hookSpecificOutput.additionalContext;
    expect(ctx).toContain('Unapproved (status=red, 1): red-one.');
    expect(ctx).toContain('Lingering pending (status=pending, 1): pending-one.');
    expect(ctx).not.toContain('approvalMode');
    expect(ctx).toContain('Auto-approval: OFF');
    expect(ctx).toContain('Approving a red concept, settling a pending concept');
    expect(ctx).toContain("all need the user's confirmation");
    expect(ctx).toContain('consumed ONLY when authoring/upgrading concepts');
  });
  it('drift가 있으면 <CONCEPT-DRIFT> 블록과 이유를 주입한다', async () => {
    await scaffoldInit(root, { locale: 'ko' });
    await writeConcept(root, {
      slug: 'auth-token',
      category: ['behavior'],
      title: 'A',
      description: { definition: 'v1' },
      purpose: { reason: 'r' },
      actions: {},
      principle: {},
    } as any);
    const c1 = await readConcept(root, 'auth-token');
    await writeLock(root, { 'auth-token': { hash: contractHash(c1!), at: 't' } });
    await writeFeature(root, {
      slug: 'login',
      title: 'L',
      concepts: ['auth-token'],
      codePaths: ['src/login.ts'],
    } as any);
    await writeConcept(root, {
      slug: 'auth-token',
      category: ['behavior'],
      title: 'A',
      description: { definition: 'v2' },
      purpose: { reason: 'r' },
      actions: {},
      principle: {},
    } as any);
    const o = await buildSessionStartOutput(root, root);
    expect(o!.hookSpecificOutput.additionalContext).toContain('<CONCEPT-DRIFT>');
    expect(o!.hookSpecificOutput.additionalContext).toContain('auth-token');
  });
  it('drift가 없으면 <CONCEPT-DRIFT> 블록이 없다', async () => {
    await scaffoldInit(root, { locale: 'ko' });
    const o = await buildSessionStartOutput(root, root);
    expect(o!.hookSpecificOutput.additionalContext).not.toContain('<CONCEPT-DRIFT>');
  });
});

describe('enforcement 세션 지침', () => {
  it('strict면 우회 금지 지침을 주입한다 [규칙: 도구/에이전트가 강도를 바꾸지 않는다]', async () => {
    await scaffoldInit(root, { locale: 'ko' });
    const p = join(root, 'docs/conceptpowers/init.json');
    const cfg = JSON.parse(readFileSync(p, 'utf8'));
    writeFileSync(p, JSON.stringify({ ...cfg, enforcement: 'strict' }, null, 2) + '\n');
    const o = await buildSessionStartOutput(root, '/plugin');
    expect(o!.hookSpecificOutput.additionalContext).toContain('enforcement: strict');
  });
  it('light면 경고 요약 보고 지침을 주입한다', async () => {
    await scaffoldInit(root, { locale: 'ko' });
    const p = join(root, 'docs/conceptpowers/init.json');
    const cfg = JSON.parse(readFileSync(p, 'utf8'));
    writeFileSync(p, JSON.stringify({ ...cfg, enforcement: 'light' }, null, 2) + '\n');
    const o = await buildSessionStartOutput(root, '/plugin');
    expect(o!.hookSpecificOutput.additionalContext).toContain('enforcement: light');
  });
  it('standard(기본)면 enforcement 지침 줄이 없다 — 기존 컨텍스트 불변', async () => {
    await scaffoldInit(root, { locale: 'ko' });
    const o = await buildSessionStartOutput(root, '/plugin');
    expect(o!.hookSpecificOutput.additionalContext).not.toContain('enforcement:');
  });
});

describe('플러그인 업데이트 알림', () => {
  it('새 버전이 있으면 <CONCEPTPOWERS-UPDATE> 블록과 업데이트 명령을 담는다', async () => {
    await scaffoldInit(root, { locale: 'ko' });
    const o = await buildSessionStartOutput(root, '/plugin', {
      checkForUpdate: async () => ({ installed: '0.1.0', latest: '0.2.0' }),
    });
    const ctx = o!.hookSpecificOutput.additionalContext;
    expect(ctx).toContain('<CONCEPTPOWERS-UPDATE>');
    expect(ctx).toContain('After restarting, offer conceptpowers:migrate');
    expect(ctx).toContain('0.2.0');
    expect(ctx).toContain('/plugin marketplace update conceptpowers-dev');
    expect(ctx).toContain('/plugin update conceptpowers@conceptpowers-dev');
  });

  // plugin-version-sync 허용: "새 버전을 알리거나 사람이 올려 달라고 할 때, 지금 쓰고 있는 작업 환경에 맞는 올리는
  // 절차를 안내하고 사람이 확인한 뒤 그 절차를 실행하는 것 — 올린 뒤에는 작업 창을 다시 열어야 새 버전이 쓰인다고 알린다"
  // + 제한 "사람의 확인 없이 도구를 새 버전으로 올리는 것", "환경이 확실하지 않은데 한 환경의 절차를 골라 실행하는 것"
  it('새 버전 안내는 conceptpowers-update 스킬로 이끌고, 확인 뒤 실행·환경 불명이면 고르게 하라고 지시한다', async () => {
    await scaffoldInit(root, { locale: 'ko' });
    const o = await buildSessionStartOutput(root, '/plugin', {
      checkForUpdate: async () => ({ installed: '0.1.0', latest: '0.2.0' }),
    });
    const ctx = o!.hookSpecificOutput.additionalContext;
    expect(ctx).toContain('`conceptpowers-update` skill');
    expect(ctx).toMatch(/only after the user confirms/);
    expect(ctx).toMatch(/Never update without confirmation/);
    expect(ctx).toMatch(/environment is unclear, show both and let the user pick/);
    expect(ctx).toMatch(/restart the session so the new version is used/);
  });

  it('새 버전 안내는 Claude Code·Codex 환경별 명령을 모두 보여 준다', async () => {
    await scaffoldInit(root, { locale: 'ko' });
    const o = await buildSessionStartOutput(root, '/plugin', {
      checkForUpdate: async () => ({ installed: '0.1.0', latest: '0.2.0' }),
    });
    const ctx = o!.hookSpecificOutput.additionalContext;
    expect(ctx).toContain('claude plugin marketplace update conceptpowers-dev');
    expect(ctx).toContain('claude plugin update conceptpowers@conceptpowers-dev');
    expect(ctx).toContain('codex plugin marketplace upgrade conceptpowers-dev');
    expect(ctx).toContain('codex plugin add conceptpowers@conceptpowers-dev');
  });

  // plugin-version-sync 허용: "새 버전이 나오면 작업을 시작할 때 알리고, 지금 올릴지 무시할지 사람이 고르게 하는 것 —
  // 무시하기를 고르면 작업을 막지 않고 그대로 이어 간다"
  it('새 버전 안내는 지금 올리기/무시하기를 사람에게 고르게 하고, 무시하면 막지 않고 이어 가라고 지시한다', async () => {
    await scaffoldInit(root, { locale: 'ko' });
    const o = await buildSessionStartOutput(root, '/plugin', {
      checkForUpdate: async () => ({ installed: '0.1.0', latest: '0.2.0' }),
    });
    const ctx = o!.hookSpecificOutput.additionalContext;
    expect(ctx).toMatch(/Ask the user to choose/);
    expect(ctx).toMatch(/update now/i);
    expect(ctx).toMatch(/ignore/i);
    expect(ctx).toMatch(/If the user chooses to ignore, do not block/);
    expect(ctx).not.toContain('in one concise line');
  });

  it('업데이트가 없으면 블록이 없다', async () => {
    await scaffoldInit(root, { locale: 'ko' });
    const o = await buildSessionStartOutput(root, '/plugin', {
      checkForUpdate: async () => null,
    });
    expect(o!.hookSpecificOutput.additionalContext).not.toContain('<CONCEPTPOWERS-UPDATE>');
  });

  it('versionCheck:false면 조회 자체를 안 한다', async () => {
    await scaffoldInit(root, { locale: 'ko' });
    // init.json의 versionCheck를 false로 덮어쓴다
    const { writeFile } = await import('node:fs/promises');
    const { cpPaths } = await import('../../src/paths.js');
    const raw = JSON.parse(
      await (await import('node:fs/promises')).readFile(cpPaths(root).initFile, 'utf8')
    );
    await writeFile(cpPaths(root).initFile, JSON.stringify({ ...raw, versionCheck: false }));

    let called = false;
    const o = await buildSessionStartOutput(root, '/plugin', {
      checkForUpdate: async () => {
        called = true;
        return { installed: '0.1.0', latest: '9.9.9' };
      },
    });
    expect(called).toBe(false);
    expect(o!.hookSpecificOutput.additionalContext).not.toContain('<CONCEPTPOWERS-UPDATE>');
  });

  it('CONCEPTPOWERS_NO_VERSION_CHECK=1이면 조회 자체를 안 한다', async () => {
    await scaffoldInit(root, { locale: 'ko' });
    const prev = process.env.CONCEPTPOWERS_NO_VERSION_CHECK;
    try {
      process.env.CONCEPTPOWERS_NO_VERSION_CHECK = '1';
      let called = false;
      const o = await buildSessionStartOutput(root, '/plugin', {
        checkForUpdate: async () => {
          called = true;
          return { installed: '0.1.0', latest: '9.9.9' };
        },
      });
      expect(called).toBe(false);
      expect(o!.hookSpecificOutput.additionalContext).not.toContain('<CONCEPTPOWERS-UPDATE>');
    } finally {
      if (prev === undefined) {
        delete process.env.CONCEPTPOWERS_NO_VERSION_CHECK;
      } else {
        process.env.CONCEPTPOWERS_NO_VERSION_CHECK = prev;
      }
    }
  });
});

describe('규범과 현실을 가르는 안내', () => {
  async function context(setup?: () => Promise<void>) {
    await scaffoldInit(root, { locale: 'ko' });
    if (setup) await setup();
    return (await buildSessionStartOutput(root, '/plugin'))!.hookSpecificOutput.additionalContext;
  }
  it('규칙은 요구이지 현재 사실이 아니라고 알린다 [규칙: 초록은 지금 코드가 약속을 지킨다는 뜻이 아니다]', async () => {
    const ctx = await context();
    expect(ctx).toContain('Concept rules are requirements, not observations');
    expect(ctx).not.toContain('verified source of truth');
  });
  it('미정착 개념은 자동이 아니라 사용자 확인 뒤에 정착한다고 알린다', async () => {
    const ctx = await context(async () => {
      await writeConcept(root, {
        slug: 'pending-two',
        category: ['behavior'],
        title: 'P',
        status: 'pending',
        description: { definition: '정의' },
        purpose: { reason: '이유' },
        actions: {},
        principle: {},
      } as never);
    });
    expect(ctx).toContain("the user's confirmation");
    expect(ctx).not.toContain('become green automatically');
  });
  it('문지기는 바뀐 개념이든 아니든 코드의 규칙 준수를 판정하지 않는다고 밝힌다 [규칙: 문지기가 검사하지 않는 것도 밝힌다]', async () => {
    const ctx = await context();
    expect(ctx).toContain('What the commit gate does NOT check');
    expect(ctx).toContain('never judges whether code obeys a concept, changed or not');
  });
  it('개념 먼저·코드 먼저를 가르는 안내를 담는다 [규칙: 구현 위치·방법은 코드에서 답을 찾게 알린다]', async () => {
    const ctx = await context();
    expect(ctx).toContain('Where to look first');
    expect(ctx).toContain('go straight to the code');
  });
});

describe('작업 시작 안내의 목록 상한', { timeout: 20_000 }, () => {
  const concept = (slug: string, definition: string, status = 'green') =>
    ({
      slug,
      category: ['behavior'],
      title: slug,
      status,
      description: { definition },
      purpose: { reason: '이유' },
      actions: {},
      principle: {},
    }) as never;

  it('노랑 개념이 많아도 상한까지만 싣고 나머지는 개수와 전체 목록 명령으로 알린다 [규칙: 빨강·노랑 목록은 상한을 둔다]', async () => {
    await scaffoldInit(root, { locale: 'ko' });
    for (let i = 0; i < 40; i++)
      await writeConcept(root, concept(`pending-${i}`, '정의', 'pending'));
    const ctx = (await buildSessionStartOutput(root, '/plugin'))!.hookSpecificOutput
      .additionalContext;
    expect(ctx).toContain('status=pending, 40');
    expect(ctx).toContain('(+25 more)');
    expect(ctx).toContain('audit --root .');
  });

  it('어긋난 개념이 많아도 상한까지만 싣고, 연결 코드도 개념마다 상한까지만 싣는다 [규칙: 어긋난 개념 목록은 상한을 둔다]', async () => {
    await scaffoldInit(root, { locale: 'ko' });
    const lock: Record<string, { hash: string; at: string }> = {};
    const mapping: Record<string, string[]> = {};
    for (let i = 0; i < 30; i++) {
      const slug = `drift-${i}`;
      await writeConcept(root, concept(slug, 'v1'));
      lock[slug] = {
        hash: contractHash((await readConcept(root, slug))!),
        at: '2026-01-01T00:00:00.000Z',
      };
      mapping[slug] = Array.from({ length: 12 }, (_, j) => `src/${slug}/f${j}.ts`);
    }
    await writeLock(root, lock);
    await mkdir(join(root, 'docs/conceptpowers/.cache'), { recursive: true });
    writeFileSync(join(root, 'docs/conceptpowers/.cache/mapping.json'), JSON.stringify(mapping));
    for (const slug of Object.keys(mapping)) {
      for (const file of mapping[slug]) {
        await mkdir(join(root, file, '..'), { recursive: true });
        writeFileSync(join(root, file), `// @concept:${slug}\nexport const x = 1;\n`);
      }
      await writeConcept(root, concept(slug, 'v2'));
    }
    const ctx = (await buildSessionStartOutput(root, '/plugin'))!.hookSpecificOutput
      .additionalContext;
    const driftLines = ctx.split('\n').filter((line) => line.startsWith('- drift-'));
    expect(driftLines).toHaveLength(10);
    expect(driftLines[0]).toContain('(+7 more)');
    expect(ctx).toContain('+20 more changed concepts');
    expect(ctx).toContain('drift --root .');
  });

  it('개념이 많아져도 세션 주입 크기가 일정한 범위에 머문다 [규칙: 목록은 상한을 두고 개수로만 알린다]', async () => {
    await scaffoldInit(root, { locale: 'ko' });
    const small = Buffer.byteLength(
      (await buildSessionStartOutput(root, '/plugin'))!.hookSpecificOutput.additionalContext
    );
    for (let i = 0; i < 60; i++) {
      await writeConcept(
        root,
        concept(`many-pending-concept-with-a-long-name-${i}`, '정의', 'pending')
      );
    }
    const large = Buffer.byteLength(
      (await buildSessionStartOutput(root, '/plugin'))!.hookSpecificOutput.additionalContext
    );
    expect(large - small).toBeLessThan(2000);
  });
});

describe('표시 생략 허용 안내 [규칙: 사람이 켠 프로젝트만, 도구·에이전트는 켜지 않는다]', () => {
  const contextWith = async (patch: Record<string, unknown>) => {
    await scaffoldInit(root, { locale: 'ko' });
    const p = join(root, 'docs/conceptpowers/init.json');
    writeFileSync(p, JSON.stringify({ ...JSON.parse(readFileSync(p, 'utf8')), ...patch }));
    const o = await buildSessionStartOutput(root, '/plugin');
    return o!.hookSpecificOutput.additionalContext;
  };
  it('켜면 표시 없는 코드 파일은 "없음"이고 검사 파일 규칙은 그대로이며 스스로 바꾸지 말라고 알린다', async () => {
    const ctx = await contextWith({ allowUntagged: true });
    expect(ctx).toContain('allowUntagged is on');
    expect(ctx).toContain('Test files still need');
    expect(ctx).toContain('Never turn this setting on or off yourself');
  });
  it('표식 생략은 검사 파일에 미치지 않고 전용 게이트만 스위치를 따른다 [규칙: 검사 파일 예외]', async () => {
    const ctx = await contextWith({
      allowUntagged: true,
      conceptDrivenTests: false,
      enforcement: 'strict',
    });
    expect(ctx).toContain('still check test files for missing tags');
    expect(ctx).not.toContain('the two test rules above are DENY-level');
    expect(ctx).toContain('allowUntagged is on');
    expect(ctx).not.toContain('Test files still need');
  });
  it('개념 사이의 연결은 기능에서 작성한다 [규칙: 개념 독립과 기능의 맞물림]', async () => {
    const ctx = await contextWith({});
    expect(ctx).toContain('feature syncs');
    expect(ctx).toContain(
      'check every `then` call and its bound arguments if `where` is absent or true'
    );
    expect(ctx).toContain('settle --feature');
    expect(ctx).toContain('read-only');
    expect(ctx).not.toContain('non-atomic');
  });
  it('꺼져 있으면(기본) 안내가 없다', async () => {
    const ctx = await contextWith({});
    expect(ctx).not.toContain('allowUntagged');
  });
});
