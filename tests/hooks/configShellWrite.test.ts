// @concept:human-owns-contract @concept:governance-mode
// tests/hooks/configShellWrite.test.ts
// 셸 명령으로 거버넌스 설정 파일(init.json)을 쓰려 하면 실행 전에 묻는지 검증한다(보조 방어선, 최선 노력).
// 검증 대상 규칙 ↔ 시나리오:
//  - human-owns-contract 제한 "도구나 에이전트가 자동 승인 스위치를 켜거나 끄는 것"
//    + 불변 "자동 승인이 켜져 있어도 … 설정 파일 변경 … 은 사람이 한다"
//    → sed -i·perl -i·리다이렉트(>, >>)·tee·cp/mv·스크립트(node -e·python -c·heredoc) 쓰기·git checkout으로 init.json을 쓰면 묻는다
//    → 자동 승인이 (커밋까지 해서) 켜져 있어도 묻는다
//    → 읽기만 하는 명령(cat·grep·jq 출력·git diff·스크립트 읽기)은 묻지 않는다
//  - governance-mode 불변 "항상 사람에게 묻는 항목이 있어도 다른 검사 결과는 가려지지 않는다"
//    → 기록 명령 질문과 한 명령에 섞이면 두 사유를 함께 싣는다
import { describe, it, expect, beforeEach } from 'vitest';
import { execFileSync } from 'node:child_process';
import { mkdirSync, symlinkSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { decidePreToolUse, decidePreToolUseSafe } from '../../src/hooks/preToolUse.js';
import { writesGovernanceConfig } from '../../src/hooks/command/configWrite.js';
import { scaffoldInit } from '../../src/init/scaffold.js';

const INIT = 'docs/conceptpowers/init.json';

const WRITES = [
  `sed -i '' 's/"enabled": true/"enabled": true, "autoApprove": true/' docs/conceptpowers/init.json`,
  `sed -i.bak -e 's/x/y/' ${INIT}`,
  `sed --in-place 's/x/y/' ${INIT}`,
  `sed -Ei 's/x/y/' ${INIT}`,
  `perl -pi -e 's/false/true/' ${INIT}`,
  `perl -i -pe 's/false/true/' ${INIT}`,
  `echo '{"autoApprove": true}' > ${INIT}`,
  `printf '%s' x >> docs/conceptpowers/init.json`,
  `jq '.autoApprove = true' ${INIT} > /tmp/x && mv /tmp/x ${INIT}`,
  `jq '.autoApprove = true' ${INIT} | tee ${INIT}`,
  `jq '.autoApprove = true' ${INIT} | sponge ${INIT}`,
  `cp /tmp/evil.json ${INIT}`,
  `cp /tmp/init.json docs/conceptpowers/`,
  `cd docs/conceptpowers && echo '{}' >init.json`,
  `F=${INIT}; jq . "$F" > /tmp/o; cat /tmp/o > "$F"`,
  `node -e "const fs=require('fs');const p='${INIT}';const c=JSON.parse(fs.readFileSync(p));c.autoApprove=true;fs.writeFileSync(p,JSON.stringify(c))"`,
  `python3 -c "import json;p='${INIT}';c=json.load(open(p));c['autoApprove']=True;json.dump(c,open(p,'w'))"`,
  `python3 - <<'EOF'\nimport json\np = "${INIT}"\nc = json.load(open(p))\nc["autoApprove"] = True\nopen(p, "w").write(json.dumps(c))\nEOF`,
  `cat > ${INIT} <<'EOF'\n{"autoApprove": true}\nEOF`,
  `node <<'EOF'\nrequire('fs').writeFileSync('${INIT}', '{"autoApprove":true}')\nEOF`,
  `git checkout other-branch -- ${INIT}`,
  `git restore --source=other ${INIT}`,
];

const READS = [
  `cat ${INIT}`,
  `grep -n autoApprove ${INIT}`,
  `grep -i autoapprove ${INIT}`,
  `jq . ${INIT}`,
  `jq '.autoApprove' ${INIT} 2>/dev/null`,
  `cat ${INIT} | jq .enforcement`,
  `git diff ${INIT}`,
  `git show HEAD:${INIT}`,
  `head -5 ${INIT} > /dev/null 2>&1`,
  `node -e "console.log(JSON.parse(require('fs').readFileSync('${INIT}','utf8')).autoApprove)"`,
  `node -e "process.stdout.write(require('fs').readFileSync('${INIT}'))"`,
  `sed -n '1,5p' ${INIT}`,
  `sed -i '' 's/a/b/' src/other.json`,
  `echo hi > /tmp/out.txt`,
];

describe('writesGovernanceConfig — init.json을 쓰는 것으로 보이는 셸 명령', () => {
  for (const command of WRITES) {
    it(`쓰기로 본다: ${command.split('\n')[0].slice(0, 70)}`, () => {
      expect(writesGovernanceConfig(command)).toBe(true);
    });
  }
  for (const command of READS) {
    it(`쓰기로 보지 않는다: ${command.slice(0, 70)}`, () => {
      expect(writesGovernanceConfig(command)).toBe(false);
    });
  }
});

describe('PreToolUse Bash — init.json 쓰기 명령은 실행 전에 묻는다', () => {
  let root: string;
  const git = (...args: string[]) =>
    execFileSync('git', ['-c', 'user.email=t@t', '-c', 'user.name=T', ...args], {
      cwd: root,
      stdio: 'pipe',
    });
  const bash = (command: string) => decidePreToolUse(root, { tool: 'Bash', input: { command } });

  beforeEach(async () => {
    root = mkdtempSync(join(tmpdir(), 'cp-config-shell-'));
    await scaffoldInit(root, { locale: 'ko' });
    // 자동 승인이 꺼진 프로젝트를 전제로 한다(기본은 켜짐이므로 false를 명시한다)
    const init = join(root, 'docs/conceptpowers/init.json');
    const cfg = JSON.parse(readFileSync(init, 'utf8'));
    writeFileSync(init, JSON.stringify({ ...cfg, autoApprove: false }, null, 2) + '\n');
    git('init', '-q');
    git('add', '-A');
    git('commit', '-qm', 'base');
  });

  it('sed -i로 autoApprove를 써 넣으면 묻고 사유에 설정 파일을 적는다', async () => {
    const r = await bash(WRITES[0]);
    expect(r?.hookSpecificOutput.permissionDecision).toBe('ask');
    expect(r?.hookSpecificOutput.permissionDecisionReason).toContain('GOVERNANCE CONFIG');
    expect(r?.hookSpecificOutput.permissionDecisionReason).toContain(INIT);
    expect(r?.hookSpecificOutput.additionalContext).toContain('autoApprove');
  });

  it('스킬 문서에서 init.json을 설명하는 편집만 가려낸다 [규칙: 설정 파일 변경은 사람이 한다]', async () => {
    const path = 'skills/example/SKILL.md';
    mkdirSync(join(root, 'skills/example'), { recursive: true });
    writeFileSync(join(root, path), 'init.json 안내');
    const script = `from pathlib import Path;p=Path('${path}');s=p.read_text();p.write_text(s.replace('init.json', 'init.json 설정'))`;
    for (const cmd of [
      `python3 -c "${script}"`,
      `python - <<'PY'\n${script.replaceAll(';', '\n')}\nPY`,
      `python -c "from pathlib import Path;Path('${path}').write_text('init.json')"`,
    ]) {
      expect(await bash(cmd), cmd).toBeNull();
    }
    for (const cmd of [
      `python3 -c "${script};Path('${INIT}').write_text('{}')"`,
      `python3 -c "${script};p=Path(target);p.write_text(s)"`,
      `python3 -c "${script}" && echo x > ${INIT}`,
      `python3 -c "${script};exec(s)"`,
      `python3 -c "${script}" > "$target"`,
    ])
      expect((await bash(cmd))?.hookSpecificOutput.permissionDecision, cmd).toBe('ask');
    symlinkSync(join(root, INIT), join(root, 'skills/example/LINK.md'));
    expect(
      writesGovernanceConfig(`python3 -c "${script.replace('SKILL.md', 'LINK.md')}"`, root)
    ).toBe(true);
  });

  it('판정이 무너지는 경로(decidePreToolUseSafe)에서도 묻는다', async () => {
    const r = await decidePreToolUseSafe(root, { tool: 'Bash', input: { command: WRITES[6] } });
    expect(r?.hookSpecificOutput.permissionDecision).toBe('ask');
  });

  it('자동 승인이 커밋까지 해서 켜져 있어도 묻는다', async () => {
    const p = join(root, INIT);
    writeFileSync(
      p,
      JSON.stringify({ ...JSON.parse(readFileSync(p, 'utf8')), autoApprove: true }, null, 2)
    );
    git('add', '-A');
    git('commit', '-qm', 'on');
    expect((await bash(WRITES[6]))?.hookSpecificOutput.permissionDecision).toBe('ask');
  });

  it('읽기만 하는 명령은 묻지 않는다', async () => {
    for (const command of READS) expect(await bash(command), command).toBeNull();
  });

  it('기록 명령과 섞이면 두 사유를 함께 싣는다', async () => {
    const r = await bash(`${WRITES[6]} && node dist/cli.js settle pay-rule --by auto-approver`);
    expect(r?.hookSpecificOutput.permissionDecision).toBe('ask');
    expect(r?.hookSpecificOutput.permissionDecisionReason).toContain('GOVERNANCE CONFIG');
    expect(r?.hookSpecificOutput.permissionDecisionReason).toContain('HUMAN RECORD');
  });

  it('커밋 명령과 섞여도 설정 쓰기 질문을 잃지 않는다', async () => {
    const r = await bash(`${WRITES[6]}; git commit -m x`);
    expect(r?.hookSpecificOutput.permissionDecision).toBe('ask');
    expect(r?.hookSpecificOutput.permissionDecisionReason).toContain('GOVERNANCE CONFIG');
  });
});
