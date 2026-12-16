// @concept:human-owns-contract @concept:governance-mode @concept:settled-status
// tests/hooks/autoApproveGates.test.ts
// 정착 기록(settled.json)의 커밋 검사와 초록 개념의 직접 편집 질문을 검증한다(레드팀 재현 사례).
// 검증 대상 규칙 ↔ 시나리오:
//  - governance-mode 불변 "고쳐진 개념과 맞물린 커밋에는 판정에 쓰이는 … 기록의 지금 내용이 함께 들어와야 한다"
//    → 정착 기록이 달라졌는데 커밋에 빠지면 잡는다 / 정착 기록이 없는 옛 프로젝트는 조용히 지나간다
//  - human-owns-contract 불변 "자동 승인 스위치는 사람만 켜고 끈다 — … 꺼진 것으로 본다"
//    → 꺼져 있는데 새 auto-approver 정착 기록이 커밋에 들어오면 묻는다 / 켜져 있거나 사람의 정착이면 묻지 않는다
//  - human-owns-contract 불변 "… 검사 증빙이 모두 갖춰졌을 때만 통과시킨다"
//    → 켜져 있어도 개념 문서를 초록으로 직접 쓰거나 초록인 채 내용을 바꾸는 편집은 묻는다
//    → 빨강·검토 중 개념의 내용 편집은 켜져 있으면 묻지 않는다
import { describe, it, expect, beforeEach } from 'vitest';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { decidePreToolUse, type PreToolEvent } from '../../src/hooks/preToolUse.js';
import { scaffoldInit } from '../../src/init/scaffold.js';
import { writeConcept } from '../../src/store/conceptStore.js';
import { commitAutoApprove } from '../helpers/autoApproveSwitch.js';

const INIT = 'docs/conceptpowers/init.json';
const SETTLED = 'docs/conceptpowers/concepts/.alignment/settled.json';
const DOC = 'docs/conceptpowers/concepts/data/billing/pay-rule.json';

let root: string;
const git = (...args: string[]) =>
  execFileSync('git', ['-c', 'user.email=t@t', '-c', 'user.name=T', ...args], {
    cwd: root,
    stdio: 'pipe',
  });
const concept = (status: string, definition = '정의') => ({
  slug: 'pay-rule',
  group: 'billing',
  category: ['behavior'],
  title: '결제',
  description: { definition },
  purpose: { reason: '이유' },
  actions: {},
  principle: {},
  status,
});
const writeSettled = (by: string, hash = '3:a') =>
  writeFileSync(
    join(root, SETTLED),
    JSON.stringify({ 'pay-rule': { hash, by, from: 'pending', at: '2026-12-14T00:00:00.000Z' } })
  );
const commitAll = () => {
  git('add', '-A');
  git('commit', '-qm', 'base');
};
const setSwitch = (on: boolean) => {
  const p = join(root, INIT);
  writeFileSync(p, JSON.stringify({ ...JSON.parse(readFileSync(p, 'utf8')), autoApprove: on }));
};
const commit = async (command = 'git commit -m x') =>
  (await decidePreToolUse(root, { tool: 'Bash', input: { command } }))!.hookSpecificOutput;
const text = (h: Awaited<ReturnType<typeof commit>>) =>
  `${h.permissionDecisionReason ?? ''} ${h.additionalContext ?? ''}`;

beforeEach(async () => {
  root = mkdtempSync(join(tmpdir(), 'cp-auto-gates-'));
  await scaffoldInit(root, { locale: 'ko' });
  git('init', '-q');
});

describe('정착 기록의 커밋 검사', () => {
  it('정착 기록이 달라졌는데 스테이징하지 않았으면 잡는다 [규칙: 기록의 지금 내용이 함께 들어와야 한다]', async () => {
    await writeConcept(root, concept('pending'));
    commitAll();
    await writeConcept(root, concept('green', '새 정의'));
    writeSettled('human');
    git('add', DOC);
    const before = text(await commit());
    expect(before).toContain('[EVIDENCE]');
    expect(before).toContain('settled.json');
    git('add', SETTLED);
    expect(text(await commit())).not.toContain('settled.json');
  });

  it('정착 기록이 없는 옛 프로젝트는 조용히 지나간다', async () => {
    await writeConcept(root, concept('pending'));
    commitAll();
    await writeConcept(root, concept('pending', '새 정의'));
    git('add', DOC);
    expect(text(await commit())).not.toContain('settled.json');
  });

  it('꺼져 있는데(false) 새 auto-approver 정착 기록이 들어오면 묻는다 [규칙: 사람만 켜고 끈다]', async () => {
    setSwitch(false);
    commitAll();
    writeSettled('auto-approver');
    git('add', SETTLED);
    const h = await commit();
    expect(h.permissionDecision).toBe('ask');
    expect(h.permissionDecisionReason).toContain('pay-rule(settled)');
    const mixed = await commit('git add -A && git commit -m x');
    expect(mixed.permissionDecisionReason).toContain('pay-rule(settled)');
  });

  it('이미 커밋된 auto-approver 정착 기록은 다시 묻지 않는다', async () => {
    writeSettled('auto-approver');
    commitAll();
    writeFileSync(
      join(root, SETTLED),
      JSON.stringify({
        ...JSON.parse(readFileSync(join(root, SETTLED), 'utf8')),
        other: { hash: '3:b', by: 'human', from: 'red', at: 'a' },
      })
    );
    git('add', SETTLED);
    expect(text(await commit())).not.toContain('(settled)');
  });

  it('켜져 있거나 사람의 정착이면 묻지 않는다', async () => {
    commitAll();
    writeSettled('human');
    git('add', SETTLED);
    expect((await commit()).permissionDecision).toBeUndefined();
    setSwitch(true);
    git('add', INIT);
    git('commit', '-qm', 'on', '--', INIT);
    writeSettled('auto-approver');
    git('add', SETTLED);
    expect((await commit()).permissionDecision).toBeUndefined();
  });
});

describe('켜져 있을 때 개념 문서 직접 편집', () => {
  const edit = async (tool: string, input: Omit<PreToolEvent['input'], 'file_path'>, file = DOC) =>
    (await decidePreToolUse(root, { tool, input: { file_path: join(root, file), ...input } }))!
      .hookSpecificOutput.permissionDecision;
  const json = (c: object) => JSON.stringify(c, null, 2) + '\n';
  const toGreen = { old_string: '"status": "pending"', new_string: '"status": "green"' };
  const define = { old_string: '"definition": "정의"', new_string: '"definition": "새 정의"' };

  // 켜짐은 사람이 켜고 커밋한 값뿐이다
  beforeEach(() => commitAutoApprove(root, true));

  it('검토 중 → 초록으로 직접 쓰면 묻는다 [규칙: 증빙이 모두 갖춰졌을 때만 통과]', async () => {
    await writeConcept(root, concept('pending'));
    expect(await edit('Edit', toGreen)).toBe('ask');
    expect(await edit('Write', { content: json(concept('green')) })).toBe('ask');
    expect(await edit('MultiEdit', { edits: [define, toGreen] })).toBe('ask');
  });

  it('초록 상태의 새 문서를 직접 만들면 묻는다', async () => {
    expect(await edit('Write', { content: json(concept('green')) })).toBe('ask');
    expect(await edit('Edit', { old_string: '', new_string: json(concept('green')) })).toBe('ask');
  });

  it('초록인 채로 내용을 바꾸면 묻고, 같은 내용이면 묻지 않는다', async () => {
    await writeConcept(root, concept('green'));
    expect(await edit('Edit', define)).toBe('ask');
    const same = readFileSync(join(root, DOC), 'utf8');
    expect(await edit('Write', { content: same })).toBeUndefined();
  });

  it('편집 결과를 알 수 없거나 읽을 수 없는 문서가 되면 묻는다', async () => {
    await writeConcept(root, concept('pending'));
    expect(await edit('Edit', { old_string: '없는 글', new_string: 'x' })).toBe('ask');
    expect(await edit('Write', { content: '{ 깨짐' })).toBe('ask');
  });

  it('빨강·검토 중 개념의 내용 편집은 묻지 않는다', async () => {
    for (const status of ['red', 'pending']) {
      await writeConcept(root, concept(status));
      expect(await edit('Edit', define), status).toBeUndefined();
      expect(
        await edit('Write', { content: json(concept(status, '또 다른 정의')) }),
        status
      ).toBeUndefined();
    }
  });
});
