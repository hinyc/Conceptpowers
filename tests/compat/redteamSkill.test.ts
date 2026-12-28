// @concept:redteam-review
// tests/compat/redteamSkill.test.ts
// redteam 스킬 문서(영어 원본 SKILL.md·references/axes.md)가 개념 redteam-review의 약속을 절차로 담고 있는지, 해당 절 안에서 확인한다.
// 번역본(.ko.md)은 도구가 따르지 않으므로 검사 대상이 아니다.
// 시나리오마다 확인하는 규칙을 it 이름 앞 꼬리표로 밝힌다:
//  [불변[0]] "점검 전에 개념이 최신인지 확인하고, 점검 대상에 닿는 낡음이 있으면 사람에게 묻기 전에는 진행하지 않는다"
//  [불변[1]] "점검의 목적과 지적 범위를 점검할 때마다 사람에게 확인받는다"
//  [불변[3]] "고친 뒤에는 그 수정이 새 과잉·목적 이탈·중복을 만들지 않았는지 다시 확인한다"
//  [판정근거구분] 확정된 개념 규칙이나 확정된 2판 기능의 맞물림 위반만 보고하고 작업 목적·일반 품질만 근거라면 개선을 제안한다.
//  [허용[2]/제한[2]] "사람이 고른 지적에 한해 고치는 것" / "사람이 고르지 않은 지적을 고치는 것"
//  [제한[0]/제한[1]] 반박 검증에서 기각된 지적을 보고하지 않고, 반박을 거치지 않은 지적은 미검증으로 밝혀서만 보인다
//  [제한[3]] "개념 없음으로 밝힌 코드를 어느 개념도 요구하지 않는다는 이유만으로 과잉으로 모는 것"
//  [제한[4]] "점검하는 동안 참고자료를 읽거나 개념을 고치는 것"
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const DIR = join('skills', 'redteam');
const read = (rel: string) => readFileSync(join(DIR, rel), 'utf8');

// 제목에 `title`이 든 절을, 같은 깊이 이상의 다음 제목 전까지 잘라 낸다.
function section(text: string, title: string): string {
  const lines = text.split('\n');
  const start = lines.findIndex((l) => /^#+ /.test(l) && l.includes(title));
  expect(start, `절 "${title}"이 없다`).toBeGreaterThanOrEqual(0);
  const depth = lines[start].match(/^#+/)![0].length;
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((l) => {
    const m = l.match(/^(#+) /);
    return m !== null && m[1].length <= depth;
  });
  return (end === -1 ? rest : rest.slice(0, end)).join('\n');
}

const skill = (title: string) => section(read('SKILL.md'), title);
const axes = (title: string) => section(read('references/axes.md'), title);

describe('redteam 스킬 문서', () => {
  it('[불변[0]] 0단계는 auto Stage 0 진단을 가리킨다', () => {
    const s = skill('Step 0');
    expect(s).toContain('conceptpowers:auto');
    expect(s).toContain('Stage 0');
  });

  it('[불변[0]] 0단계는 기준점 없음(unlocked)을 최신으로 치지 않고 묻는다', () => {
    const s = skill('Step 0');
    expect(s).toContain('unlocked');
    expect(s).toMatch(/unlocked[^\n]*ask/);
  });

  it('[불변[1]] 1단계는 목적과 함께 일반 품질 범위를 항상 묻는다', () => {
    const s = skill('Step 1');
    expect(s).toContain('general quality');
    expect(s).toContain('always ask');
  });

  it('[판정근거구분] 위반 근거는 확정된 개념 규칙과 확정된 2판 기능의 맞물림으로 한정한다', () => {
    const report = skill('Step 5').replace(/\*\*/g, '').replace(/\s+/g, ' ');
    expect(report).toMatch(/violation only [^.]*green concept rule or a green v2 feature sync/);
    expect(report).toMatch(/purpose of the work[^.]*general quality[^.]*improvement suggestions/);
    expect(skill('Prohibited')).toMatch(
      /violation[^.]*green concept rule or a green v2 feature sync/
    );
  });

  it('[판정근거구분] 리뷰어와 반박자가 두 근거를 확인하고 결과에 출처를 남긴다', () => {
    const instructions = axes('Per-axis instructions').split('2. **Red-team critique**')[0];
    for (const text of [instructions, axes('Refutation (step 4)')]) {
      expect(text).toContain('green concept rule');
      expect(text).toContain('green v2 feature sync');
    }
    expect(axes('Result format')).toMatch(
      /Grounds:.*concept slug and rule.*feature slug and sync name/
    );
  });

  it('[판정근거구분] 리뷰어 결과 종류에 판단 불가 자리가 있다', () => {
    expect(axes('Result format')).toMatch(/Kind:[^\n]*undecidable/);
  });

  it('[허용[2]/제한[2]] 수정은 사람이 고른 항목만 한다', () => {
    expect(skill('Step 6')).toContain('only the items the user picked');
  });

  it('[불변[3]] 고친 뒤 과잉·목적 이탈·중복을 다시 본다', () => {
    const s = skill('Step 6');
    for (const axis of ['overreach', 'purpose drift', 'duplication'])
      expect(s, axis).toContain(axis);
    expect(s).toContain('check again');
  });

  it('[제한[4]] 개념 수정을 고르면 이번 점검은 거기서 끝낸다', () => {
    expect(skill('Step 6')).toContain('this review ends here');
  });

  it('[제한[0]] 반박자는 판정을 근거와 함께 돌려주고 기각된 지적은 버린다', () => {
    const a = axes('Refutation (step 4)');
    expect(a).toMatch(/Verdict:[^\n]*holds[^\n]*rejected/);
    expect(a).toContain('Grounds:');
  });

  it('[제한[1]] 반박을 거치지 않은 지적은 미검증으로 밝혀서만 보인다', () => {
    expect(axes('Refutation (step 4)')).toContain('unverified');
    expect(skill('Step 5')).toContain('unverified');
  });

  it('[제한[0]/제한[1]] 서브에이전트가 없어도 반박은 축 리뷰를 마친 뒤 따로 한다', () => {
    expect(skill('When no subagents are available')).toContain('separately');
  });

  it('[제한[3]] 개념 없음 코드는 개념 부재만으로 과잉이 아니다', () => {
    const a = axes('Code classification table');
    expect(a).toContain('@concept:none');
    expect(a).toContain('overreach');
  });

  it('[제한[4]] 금지 절과 반박자 지시에 참고자료 읽기 금지가 있다', () => {
    expect(skill('Prohibited')).toContain('reference/');
    expect(axes('Refutation (step 4)')).toContain('reference/');
  });
});
