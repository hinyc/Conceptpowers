// @concept:human-owns-contract @concept:governance-mode
// tests/hooks/autoApprove.test.ts
// 자동 승인 스위치에 따라 문지기가 사람에게 묻는지를 검증한다.
// 검증 대상 규칙 ↔ 시나리오:
//  - human-owns-contract 불변 "자동 승인이 꺼져 있으면 개념 문서의 내용 변경은 반드시 사람의 확인을 거친다"
//    → 꺼져 있으면(false) approve·settle·attest-no-code·attest-test-review 실행, 개념 문서 편집, 새 판단 기록 커밋을 묻는다
//  - human-owns-contract 불변[0] "자동 승인 스위치는 사람만 켜고 끈다" — 기본은 켜짐(키가 없으면 켜짐)
//    → 키가 없는 설정이 커밋돼 있으면 켜짐과 같이 --by auto-approver 명령과 개념 문서 편집을 묻지 않는다
//  - human-owns-contract 불변 "자동 승인이 켜져 있으면 승인 에이전트의 통과가 사람의 확인을 대신한다" + 허용
//    "승인 에이전트가 코드 변경이 필요 없다는 기록과 테스트 검토 기록을 사람 대신 남기는 것"
//    → 켜져 있으면 --by auto-approver 명령, 개념 문서 편집, auto-approver가 남긴 판단 기록의 커밋은 묻지 않는다
//    → 켜져 있으면 사람의 이름으로 남기는 명령(--by 없음)도 실행 전에 묻지 않는다 — 남은 기록은 작업 끝 목록에
//      "확인 필요"로 실린다(사용자 지시 2026-12-16)
//  - governance-mode "누가 남긴 증빙·기록이든 같은 검사 — 달라지는 것은 사람에게 묻던 확인을 자동 승인이 갈음하는 것뿐"
//    → 켜져 있으면 사람 표시(by 없음·human)의 판단 기록이 든 커밋도 묻지 않는다
//  - human-owns-contract 불변[8] "자동 승인이 켜져 있어도 다음은 사람이 한다 — … 설정 파일 변경, 참고자료
//    기준점 이동, 참고자료 기밀 판단, …"
//    → 켜져 있어도 init.json 편집·기록 파일 손편집을 묻는다 / 기준점 찍기(reference-snapshot)를 묻는다
//  - governance-mode 불변 "자동 승인이 켜져 있어도 문지기가 검사하는 항목은 줄지 않는다"
//    → 켜져 있어도 미승인(빨강) 개념 참조 검사는 그대로 걸린다
import { describe, it, expect, beforeEach } from 'vitest';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { decidePreToolUse } from '../../src/hooks/preToolUse.js';
import { scaffoldInit } from '../../src/init/scaffold.js';
import { writeConcept } from '../../src/store/conceptStore.js';

const INIT = 'docs/conceptpowers/init.json';
const NOCODE = 'docs/conceptpowers/concepts/.alignment/no-code.json';
const DOC = 'docs/conceptpowers/concepts/data/billing/pay-rule.json';

let root: string;
const git = (...args: string[]) =>
  execFileSync('git', ['-c', 'user.email=t@t', '-c', 'user.name=T', ...args], {
    cwd: root,
    stdio: 'pipe',
  });

// 스위치는 사람이 커밋해 둔 설정으로 켠다 — 커밋되지 않은 설정 변경 질문과 섞이지 않게 한다.
function commitConfig(autoApprove: boolean | undefined): void {
  const p = join(root, INIT);
  const cfg = JSON.parse(readFileSync(p, 'utf8'));
  const next = { ...cfg, enforcement: 'standard' };
  if (autoApprove === undefined) delete next.autoApprove;
  else next.autoApprove = autoApprove;
  writeFileSync(p, JSON.stringify(next, null, 2) + '\n');
  git('add', '-A');
  git('commit', '-qm', `config ${String(autoApprove)}`);
}

const bash = (command: string, changedFiles?: string[]) =>
  decidePreToolUse(root, {
    tool: 'Bash',
    input: { command },
    ...(changedFiles ? { changedFiles } : {}),
  });
const edit = (file: string) =>
  decidePreToolUse(root, { tool: 'Edit', input: { file_path: join(root, file) } });
const decision = (r: Awaited<ReturnType<typeof bash>>) => r?.hookSpecificOutput.permissionDecision;

const RECORD_COMMANDS = [
  'node dist/cli.js approve pay-rule',
  'node dist/cli.js settle pay-rule',
  'node dist/cli.js attest-no-code pay-rule --note "문구만"',
  'node dist/cli.js attest-test-review pay-rule --result no-tests --note "검사 없음"',
];

beforeEach(async () => {
  root = mkdtempSync(join(tmpdir(), 'cp-autoapprove-'));
  mkdirSync(join(root, 'src'), { recursive: true });
  await scaffoldInit(root, { locale: 'ko' });
  git('init', '-q');
});

describe('자동 승인이 꺼져 있으면(false) 지금처럼 묻는다', () => {
  beforeEach(() => commitConfig(false));

  for (const command of RECORD_COMMANDS) {
    it(`${command.split(' ')[2]} 실행을 묻는다`, async () => {
      expect(decision(await bash(command))).toBe('ask');
      // 승인 에이전트라고 적어도 스위치가 꺼져 있으면 묻는다
      expect(decision(await bash(`${command} --by auto-approver`))).toBe('ask');
    });
  }
  it('개념 문서 편집을 묻는다', async () => {
    expect(decision(await edit(DOC))).toBe('ask');
  });
  it('승인 에이전트 표시가 있는 판단 기록도 커밋 때 묻는다', async () => {
    writeFileSync(
      join(root, NOCODE),
      JSON.stringify({ x: { hash: '3:a', note: 'n', at: 'a', by: 'auto-approver' } })
    );
    const r = await bash('git commit -m x', [NOCODE]);
    expect(decision(r)).toBe('ask');
    expect(r!.hookSpecificOutput.permissionDecisionReason).toContain('HUMAN RECORD');
  });
  it('기준점 찍기는 묻지 않는다(지금 동작 그대로)', async () => {
    expect(await bash('node dist/cli.js reference-snapshot --reviewed')).toBeNull();
  });
});

describe('자동 승인이 켜져 있으면 승인 에이전트의 일은 묻지 않는다', () => {
  beforeEach(() => commitConfig(true));

  for (const command of RECORD_COMMANDS) {
    it(`${command.split(' ')[2]} --by auto-approver는 묻지 않는다`, async () => {
      expect(await bash(`${command} --by auto-approver`)).toBeNull();
      expect(await bash(`${command} --by=auto-approver`)).toBeNull();
    });
    it(`${command.split(' ')[2]}를 사람 이름으로(--by 없이) 남겨도 묻지 않는다 — 작업 끝 목록에 확인 필요로 실린다`, async () => {
      expect(await bash(command)).toBeNull();
      expect(await bash(`${command} --by human`)).toBeNull();
    });
  }
  it('개념 문서 편집은 묻지 않고 승인 에이전트 절차를 안내한다', async () => {
    const r = await edit(DOC);
    expect(decision(r)).toBeUndefined();
    expect(r!.hookSpecificOutput.additionalContext).toContain('auto-approver');
  });
  it('승인 에이전트가 남긴 판단 기록의 커밋은 묻지 않는다', async () => {
    writeFileSync(
      join(root, NOCODE),
      JSON.stringify({ x: { hash: '3:a', note: 'n', at: 'a', by: 'auto-approver' } })
    );
    const r = await bash('git commit -m x', [NOCODE]);
    expect(r!.hookSpecificOutput.permissionDecisionReason ?? '').not.toContain('HUMAN RECORD');
  });
  it('사람 표시(by 없음)·by human의 판단 기록도 켜져 있으면 커밋 때 묻지 않는다 — 누가 남겼든 같은 검사', async () => {
    const TESTREVIEW = 'docs/conceptpowers/concepts/.alignment/test-review.json';
    writeFileSync(join(root, NOCODE), JSON.stringify({ x: { hash: '3:a', note: 'n', at: 'a' } }));
    writeFileSync(
      join(root, TESTREVIEW),
      JSON.stringify({ x: { hash: '3:a', result: 'no-tests', note: 'n', at: 'a', by: 'human' } })
    );
    const r = await bash('git commit -m x', [NOCODE, TESTREVIEW]);
    expect(r?.hookSpecificOutput.permissionDecisionReason ?? '').not.toContain('HUMAN RECORD');
  });

  describe('사람에게 남은 일은 켜져 있어도 묻는다', () => {
    it('init.json 편집을 묻는다 [규칙: 설정 파일 변경]', async () => {
      expect(decision(await edit(INIT))).toBe('ask');
    });
    it('init.json 변경이 든 커밋을 묻는다', async () => {
      const p = join(root, INIT);
      writeFileSync(p, readFileSync(p, 'utf8').replace('"standard"', '"light"'));
      const r = await bash('git commit -m x', [INIT]);
      expect(decision(r)).toBe('ask');
      expect(r!.hookSpecificOutput.permissionDecisionReason).toContain('init.json');
    });
    it('기록 파일 손편집을 묻는다 [규칙: 기록은 정식 명령으로만]', async () => {
      expect(decision(await edit(NOCODE))).toBe('ask');
    });
    it('참고자료 기준점 찍기를 묻는다 [규칙: 참고자료 기준점 이동]', async () => {
      const r = await bash('node dist/cli.js reference-snapshot --reviewed');
      expect(decision(r)).toBe('ask');
      expect(r!.hookSpecificOutput.permissionDecisionReason).toContain('reference-snapshot');
    });
    it('개념 문서 삭제가 든 커밋을 묻는다', async () => {
      const r = await decidePreToolUse(root, {
        tool: 'Bash',
        input: { command: 'git commit -m x' },
        changedFiles: [],
        deletedFiles: [DOC],
      });
      expect(decision(r)).toBe('ask');
    });
  });

  it('검사 항목은 줄지 않는다 — 빨강 개념을 가리키는 코드는 그대로 걸린다', async () => {
    await writeConcept(root, {
      slug: 'pay-rule',
      group: 'billing',
      category: ['behavior'],
      title: '결제',
      description: { definition: '정의' },
      purpose: { reason: '이유' },
      actions: {},
      principle: {},
      status: 'red',
    });
    writeFileSync(join(root, 'src/pay.ts'), '// @concept:pay-rule\nexport const p = 1;\n');
    const r = await bash('git commit -m x', ['src/pay.ts']);
    expect(decision(r)).toBe('ask');
    expect(r!.hookSpecificOutput.permissionDecisionReason).toContain('pay-rule');
  });
});

describe('키가 없으면(기본) 켜짐으로 본다', () => {
  beforeEach(() => commitConfig(undefined));

  it('--by auto-approver 명령은 묻지 않는다 [규칙: 기본은 켜짐]', async () => {
    for (const command of RECORD_COMMANDS) {
      expect(await bash(`${command} --by auto-approver`)).toBeNull();
    }
  });
  it('개념 문서 편집은 묻지 않는다', async () => {
    expect(decision(await edit(DOC))).toBeUndefined();
  });
});

describe('findHumanRecordCalls — 승인 에이전트 표시 판독', () => {
  it.each(['approve', 'settle', 'attest-no-code'])(
    '기능 %s의 승인 에이전트 서명과 도움말을 구분한다',
    async (command) => {
      const { findHumanRecordCalls } = await import('../../src/hooks/command/recordCommands.js');
      const cli = `node cli.js ${command} --feature board`;
      expect(findHumanRecordCalls(cli + ' --by auto-approver')).toEqual([
        { command, byAutoApprover: true },
      ]);
      expect(findHumanRecordCalls(cli)).toEqual([{ command, byAutoApprover: false }]);
      expect(findHumanRecordCalls(cli + ' --help')).toEqual([]);
    }
  );
  it('같은 명령 단위의 --by auto-approver만 승인 에이전트로 본다', async () => {
    const { findHumanRecordCalls } = await import('../../src/hooks/command/recordCommands.js');
    expect(findHumanRecordCalls('node cli.js settle a --by auto-approver')).toEqual([
      { command: 'settle', byAutoApprover: true },
    ]);
    expect(findHumanRecordCalls('sh -c "node cli.js settle a --by=auto-approver"')).toEqual([
      { command: 'settle', byAutoApprover: true },
    ]);
    expect(
      findHumanRecordCalls('node cli.js settle a; echo --by auto-approver').map(
        (c) => c.byAutoApprover
      )
    ).toEqual([false]);
    expect(findHumanRecordCalls('grep -rn "settle" src')).toEqual([]);
  });
});
