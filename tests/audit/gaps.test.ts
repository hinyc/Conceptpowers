// @concept:concept-code-mapping
// tests/audit/gaps.test.ts
// 표식 없는 코드 찾아내기(concept-code-mapping)의 격차 판정을 임시 디렉터리 위에서 검증한다.
// 검증 대상 규칙 ↔ 시나리오:
//  - concept-code-mapping 구성요소[0] "표식: 코드 파일 첫머리에 적는 개념 이름표 — 따를 개념이 없다는 뜻의
//    \"없음\"도 표식으로 친다"
//    → 태그 있는 파일 통과 / @concept:none 도 통과 / 다중 태그도 통과
//  - 구성요소[3] "격차: 대상 파일 가운데 표식이 하나도 없는 것, …" + 허용[1] "표식이 하나도 없는 파일을 격차로
//    모아 사용자에게 알리는 것"
//    → 태그 없는 코드 파일만 검출 / 섞여 있으면 없는 것만 반환
//  - 구성요소[4] "대상: … 코드가 아닌 파일과 무시 목록에 등록된 생성물·외부 코드는 대상이 아니다"
//    → 비코드 확장자(.md/.json/.css) 제외 / ignoreGlobs 매칭 파일 제외
//  - 불변[1] "읽을 수 없거나 이미 사라진 파일은 격차로 판정하지 않고 건너뛴다"
//    → 삭제/부재 파일은 격차로 세지 않는다
//  - 불변[2] "표식은 파일 첫머리(첫 코드 줄이 나오기 전 주석 부분)에서만 읽는다 — 본문 속 문자열이나 예시에
//    등장하는 표식 모양 글자는 표식이 아니다"
//    → 선행 블록의 @concept:none 은 인정 안 함
//  - 구성요소[5] "개념 없음 영역: 사람이 설정에 적어 둔 폴더 — 그 안에서 표식이 없는 파일은 \"없음\" 표식을 단
//    것으로 친다"
//    → 영역 안의 표식 없는 파일은 격차가 아니다 / 영역 밖은 그대로 격차
//    → '없음' 다수 안내는 사람이 정한 영역 안의 파일을 세지 않는다(파일마다 단 '없음'만 센다)
//  - concept-code-mapping 정의 "단, 사람이 설정에서 표식 생략 허용을 켠 프로젝트는 표식 없는 코드 파일을
//    \"없음\"으로 친다" + 허용[2] "… 표식 생략 허용으로 지나간 표식 없는 파일은 이 수에 세지 않는다"
//    → 켜면 격차가 아니고 '없음' 다수 안내의 none·total에서도 빠진다 / 명시한 @concept:none은 그대로 센다
//    → 끄면 기존과 같다
//  - concept-code-mapping 불변[7] "표식 생략 허용은 검사 파일에 미치지 않는다 — 검사 파일은 허용과 무관하게
//    어떤 개념을 가리켜야 한다" → 켜도 표식 없는 검사 파일(testGlobs 매칭)은 격차이고 '없음' 안내의 total에
//    센다(꺼진 때와 같다)
//  - governance-mode 불변[8] "문지기는 커밋에 실제로 들어갈 파일을 기준으로 검사한다"
//    → 내용 읽기 함수를 넘기면 디스크 대신 그 내용(커밋될 내용)으로 표식을 판정한다
import { describe, it, expect, beforeEach } from 'vitest';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  effectiveTestGlobs,
  findConceptlessFiles,
  findNoConceptFiles,
} from '../../src/audit/gaps.js';

let root: string;
beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'cp-'));
  mkdirSync(join(root, 'src'), { recursive: true });
});

const DEFAULT_IGNORE = ['**/*.d.ts', '**/types/**', '**/utils/**'];

describe('findConceptlessFiles', () => {
  it('@concept 태그가 있는 코드 파일은 통과(개념 없음 아님)', async () => {
    writeFileSync(join(root, 'src/a.ts'), '// @concept:admin-role\nexport const a = 1\n');
    expect(await findConceptlessFiles(root, ['src/a.ts'], DEFAULT_IGNORE)).toEqual([]);
  });
  it('태그가 없는 코드 파일은 개념 없는 코드로 검출한다', async () => {
    writeFileSync(join(root, 'src/b.ts'), 'export const b = 1\n');
    expect(await findConceptlessFiles(root, ['src/b.ts'], DEFAULT_IGNORE)).toEqual(['src/b.ts']);
  });
  it('@concept:none(개념 없음 명시)도 마커로 인정해 통과시킨다', async () => {
    writeFileSync(join(root, 'src/n.ts'), '// @concept:none\nexport const n = 1\n');
    expect(await findConceptlessFiles(root, ['src/n.ts'], DEFAULT_IGNORE)).toEqual([]);
  });
  it('여러 개념 태그를 가진 파일도 통과한다(다중 컨셉 허용)', async () => {
    writeFileSync(join(root, 'src/c.ts'), '/* @concept:user-role @concept:admin-role */\n');
    expect(await findConceptlessFiles(root, ['src/c.ts'], DEFAULT_IGNORE)).toEqual([]);
  });
  it('ignoreGlobs에 매칭되는 파일은 태그 없어도 제외한다', async () => {
    mkdirSync(join(root, 'src/utils'), { recursive: true });
    writeFileSync(join(root, 'src/utils/x.ts'), 'export const x = 1\n');
    writeFileSync(join(root, 'src/y.d.ts'), 'export type Y = number\n');
    expect(
      await findConceptlessFiles(root, ['src/utils/x.ts', 'src/y.d.ts'], DEFAULT_IGNORE)
    ).toEqual([]);
  });
  it('비코드 확장자(.md/.json/.css)는 대상이 아니다', async () => {
    writeFileSync(join(root, 'README.md'), '# hi\n');
    writeFileSync(join(root, 'data.json'), '{}\n');
    expect(await findConceptlessFiles(root, ['README.md', 'data.json'], DEFAULT_IGNORE)).toEqual(
      []
    );
  });
  it('읽을 수 없는 파일(삭제/부재)은 개념 없음으로 보지 않고 건너뛴다', async () => {
    expect(await findConceptlessFiles(root, ['src/gone.ts'], DEFAULT_IGNORE)).toEqual([]);
  });
  it('태그 있는 파일과 없는 파일이 섞이면 없는 것만 반환', async () => {
    writeFileSync(join(root, 'src/a.ts'), '// @concept:admin-role\n');
    writeFileSync(join(root, 'src/b.ts'), 'export const b = 1\n');
    expect(await findConceptlessFiles(root, ['src/a.ts', 'src/b.ts'], DEFAULT_IGNORE)).toEqual([
      'src/b.ts',
    ]);
  });
  it('@concept:none이 선행 블록에 있으면 개념 없음 아님 (불변규칙: 표식은 첫 코드 줄 전 주석에서만 읽는다)', async () => {
    writeFileSync(join(root, 'src/n1.ts'), '// @concept:none\nexport const n1 = 1\n');
    expect(await findConceptlessFiles(root, ['src/n1.ts'], DEFAULT_IGNORE)).toEqual([]);
  });
  it('@concept:none이 본문(코드 줄 뒤)에만 있으면 개념 없는 코드로 검출된다 (불변규칙: 본문에 등장하는 표식 모양 글자는 표식이 아니다)', async () => {
    writeFileSync(join(root, 'src/n2.ts'), 'export const n2 = 1\n// @concept:none\n');
    expect(await findConceptlessFiles(root, ['src/n2.ts'], DEFAULT_IGNORE)).toEqual(['src/n2.ts']);
  });
});

describe('개념 없음 영역 [구성요소: 영역 안에서 표식이 없는 파일은 "없음"을 단 것으로 친다]', () => {
  beforeEach(() => mkdirSync(join(root, 'src/ui'), { recursive: true }));
  it('영역 안의 표식 없는 파일은 격차가 아니고, 영역 밖은 그대로 격차다', async () => {
    writeFileSync(join(root, 'src/ui/Modal.ts'), 'export const Modal = 1\n');
    writeFileSync(join(root, 'src/pay.ts'), 'export const pay = 1\n');
    expect(
      await findConceptlessFiles(root, ['src/ui/Modal.ts', 'src/pay.ts'], [], ['src/ui/**'])
    ).toEqual(['src/pay.ts']);
  });
  it("'없음' 다수 안내는 영역 안의 파일을 세지 않는다 — 파일마다 단 '없음'만 센다", async () => {
    writeFileSync(join(root, 'src/ui/Button.ts'), '// @concept:none\nexport const B = 1\n');
    writeFileSync(join(root, 'src/glue.ts'), '// @concept:none\nexport const g = 1\n');
    expect(
      await findNoConceptFiles(root, ['src/ui/Button.ts', 'src/glue.ts'], [], ['src/ui/**'])
    ).toEqual({ none: ['src/glue.ts'], total: 1 });
  });
});

describe('커밋될 내용으로 판정 [규칙: 커밋에 실제로 들어갈 파일 기준]', () => {
  it('읽기 함수가 준 내용에 표식이 없으면 디스크에 표식이 있어도 격차다', async () => {
    writeFileSync(join(root, 'src/a.ts'), '// @concept:x\nexport const a = 1\n');
    const read = async (): Promise<string | null> => 'export const a = 1\n';
    expect(await findConceptlessFiles(root, ['src/a.ts'], [], [], read)).toEqual(['src/a.ts']);
  });

  it('읽기 함수가 null이면(커밋에 없는 파일) 건너뛴다', async () => {
    writeFileSync(join(root, 'src/a.ts'), 'export const a = 1\n');
    const read = async (): Promise<string | null> => null;
    expect(await findConceptlessFiles(root, ['src/a.ts'], [], [], read)).toEqual([]);
  });

  it("'없음' 다수 안내도 읽기 함수가 준 내용으로 센다", async () => {
    writeFileSync(join(root, 'src/a.ts'), 'export const a = 1\n');
    const read = async (): Promise<string | null> => '// @concept:none\nexport const a = 1\n';
    expect(await findNoConceptFiles(root, ['src/a.ts'], [], [], read)).toEqual({
      none: ['src/a.ts'],
      total: 1,
    });
  });
});

describe('표시 생략 허용 [규칙: 사람이 켠 프로젝트는 표시 없는 코드 파일을 "없음"으로 친다]', () => {
  const files = ['src/plain.ts', 'src/glue.ts', 'src/pay.ts'];
  beforeEach(() => {
    writeFileSync(join(root, 'src/plain.ts'), 'export const p = 1\n');
    writeFileSync(join(root, 'src/glue.ts'), '// @concept:none\nexport const g = 1\n');
    writeFileSync(join(root, 'src/pay.ts'), '// @concept:pay-rule\nexport const pay = 1\n');
  });
  it('켜면 표시 없는 파일은 격차가 아니다', async () => {
    expect(await findConceptlessFiles(root, files, [], [], undefined, true)).toEqual([]);
  });
  it('끄면 표시 없는 파일은 격차다', async () => {
    expect(await findConceptlessFiles(root, files, [], [], undefined, false)).toEqual([
      'src/plain.ts',
    ]);
  });
  it("켜면 표시 없는 파일은 '없음' 안내의 none·total에서 빠지고 명시한 none은 센다", async () => {
    expect(await findNoConceptFiles(root, files, [], [], undefined, true)).toEqual({
      none: ['src/glue.ts'],
      total: 2,
    });
  });
  it("끄면 표시 없는 파일은 '없음' 안내의 total에 든다", async () => {
    expect(await findNoConceptFiles(root, files, [], [])).toEqual({
      none: ['src/glue.ts'],
      total: 3,
    });
  });
});

describe('표시 생략 허용은 검사 파일에 미치지 않는다 [규칙: 검사 파일은 허용과 무관하게 어떤 개념을 가리켜야 한다]', () => {
  const testGlobs = effectiveTestGlobs(null);
  const files = [
    'src/plain.ts',
    'tests/naked.test.ts',
    'tests/tagged.test.ts',
    'tests/none.test.ts',
  ];
  beforeEach(() => {
    mkdirSync(join(root, 'tests'), { recursive: true });
    writeFileSync(join(root, 'src/plain.ts'), 'export const p = 1\n');
    writeFileSync(join(root, 'tests/naked.test.ts'), 'it()\n');
    writeFileSync(join(root, 'tests/tagged.test.ts'), '// @concept:pay-rule\nit()\n');
    writeFileSync(join(root, 'tests/none.test.ts'), '// @concept:none\nit()\n');
  });
  it('켜도 표식 없는 검사 파일은 격차이고 표식 없는 일반 코드는 격차가 아니다', async () => {
    expect(await findConceptlessFiles(root, files, [], [], undefined, true, testGlobs)).toEqual([
      'tests/naked.test.ts',
    ]);
  });
  it('켠 결과가 끈 결과와 검사 파일에 대해 같다', async () => {
    const on = await findConceptlessFiles(root, files, [], [], undefined, true, testGlobs);
    const off = await findConceptlessFiles(root, files, [], [], undefined, false, testGlobs);
    expect(on).toEqual(off.filter((f) => f.startsWith('tests/')));
  });
  it("켜도 '없음' 안내의 total에 표식 없는 검사 파일은 세고 표식 없는 일반 파일만 건너뛴다", async () => {
    expect(await findNoConceptFiles(root, files, [], [], undefined, true, testGlobs)).toEqual({
      none: ['tests/none.test.ts'],
      total: 3,
    });
  });
  it('개념 없음 영역 안의 검사 파일은 기존대로 영역이 우선한다', async () => {
    expect(
      await findConceptlessFiles(root, files, [], ['tests/**'], undefined, true, testGlobs)
    ).toEqual([]);
  });
  it('testGlobs가 없거나 비면 스키마 기본 규칙을 쓴다', () => {
    expect(effectiveTestGlobs(null)).toContain('tests/**');
    expect(effectiveTestGlobs({ testGlobs: [] })).toContain('tests/**');
    expect(effectiveTestGlobs({ testGlobs: ['spec/**'] })).toEqual(['spec/**']);
  });
});
