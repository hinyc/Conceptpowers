// @concept:human-owns-contract @concept:settled-status
// tests/hooks/recordCommandBypass.test.ts
// 자동 승인이 켜져 있을 때 기록 명령의 표기를 비틀어 질문을 피하는 길을 막는지 검증한다(레드팀 재현 사례).
// 검증 대상 규칙 ↔ 시나리오:
//  - human-owns-contract 불변 "자동 승인이 켜져 있으면 승인 에이전트의 통과가 사람의 확인을 대신한다"
//    → 승인 에이전트로 실제로 남는 호출만 묻지 않는다: --by가 정확히 한 번, `--` 앞에, 다른 옵션의 값이 아닐 때
//    → 사람의 이름으로 남게 되는 모양(두 번 적은 --by, `--` 뒤, 옵션 값 자리, 셸이 바꿀 수 있는 단어)은 묻는다
//  - settled-status 제한 "AI가 스스로 판단해서 승인하는 것"
//    → 실행기 옵션·변수로 CLI나 명령 이름을 가려도 묻는다 / 상관없는 명령은 묻지 않는다
import { describe, it, expect } from 'vitest';
import {
  findHumanRecordCalls,
  recordCommandsToAsk,
  UNRESOLVED_RECORD_COMMAND,
} from '../../src/hooks/command/recordCommands.js';

const CLI = '/p/cache/conceptpowers/1.22.1/dist/cli.js';

describe('--by auto-approver 판독 — 애매하면 묻는다 [규칙: 승인 에이전트의 통과만 사람의 확인을 대신한다]', () => {
  const asked: [string, string][] = [
    [`node ${CLI} settle alpha --by auto-approver --by human`, 'settle'],
    [`node ${CLI} settle alpha --by human --by auto-approver`, 'settle'],
    [`node ${CLI} settle alpha --by auto-approver --by=auto-approver`, 'settle'],
    [`node ${CLI} settle beta -- --by auto-approver`, 'settle'],
    [`node ${CLI} approve redc -- --by auto-approver`, 'approve'],
    [`node ${CLI} approve redc --by auto-approver --by human`, 'approve'],
    [`node ${CLI} attest-no-code alpha --note --by=auto-approver`, 'attest-no-code'],
    [
      `node ${CLI} attest-test-review alpha --result no-tests --note --by=auto-approver`,
      'attest-test-review',
    ],
    [`node ${CLI} settle alpha # --by auto-approver`, 'settle'],
    [`node ${CLI} -- settle alpha --by auto-approver`, 'settle'],
    [`node ${CLI} settle alpha beta --by auto-approver`, 'settle'],
    [`node ${CLI} settle alpha --unknown --by auto-approver`, 'settle'],
    [`node ${CLI} settle $X --by auto-approver`, 'settle'],
    [`node ${CLI} settle alpha "\${X[@]}" --by auto-approver`, 'settle'],
    [`node ${CLI} attest-no-code alpha --note $X --by auto-approver`, 'attest-no-code'],
    [`node ${CLI} settle {alpha,--} --by auto-approver`, 'settle'],
    [`node ${CLI} settle alpha --by "$WHO"`, 'settle'],
  ];
  for (const [cmd, name] of asked) {
    it(`묻는다: ${cmd.replace(CLI, 'CLI')}`, () => {
      expect(recordCommandsToAsk(cmd, true)).toEqual([name]);
    });
  }

  const silent = [
    `node "${CLI}" settle alpha --by auto-approver`,
    `node "${CLI}" settle --by=auto-approver alpha --root "$PWD"`,
    `for s in a b; do node "${CLI}" settle "$s" --by auto-approver; done`,
    `node --no-warnings "${CLI}" approve redc --by auto-approver --root .`,
    `node "${CLI}" attest-no-code alpha --note "문구만 [정리] {x}" --by auto-approver`,
    `node "${CLI}" attest-no-code alpha --by auto-approver --note settle`,
    `CLI=${CLI}; node "$CLI" settle alpha --by auto-approver`,
  ];
  for (const cmd of silent) {
    it(`묻지 않는다: ${cmd.replace(CLI, 'CLI')}`, () => {
      expect(recordCommandsToAsk(cmd, true)).toEqual([]);
    });
  }
});

describe('실행기 옵션·변수로 가린 호출 [규칙: AI가 스스로 판단해서 승인하지 않는다]', () => {
  const found: [string, string][] = [
    [`CLI=${CLI}; node "$CLI" settle alpha`, 'settle'],
    [`node "$CLI" approve alpha`, 'approve'],
    [`node "\${CLI}" settle alpha`, 'settle'],
    [`$CLI settle alpha`, 'settle'],
    [`for s in a b; do $CLI settle $s; done`, 'settle'],
    [`node --no-warnings ${CLI} settle alpha`, 'settle'],
    [`node --import tsx src/cli.ts settle alpha`, 'settle'],
    [`node -r ./hook.js --no-warnings ${CLI} settle alpha`, 'settle'],
    [`npx --yes conceptpowers settle alpha`, 'settle'],
    [`FOO=1 ./dist/cli.js settle alpha`, 'settle'],
    [`CMD=settle; node ${CLI} $CMD alpha`, UNRESOLVED_RECORD_COMMAND],
    [`node "${CLI}" "$CMD" alpha --by auto-approver`, UNRESOLVED_RECORD_COMMAND],
    [`CLI=${CLI}; node "$CLI" $CMD alpha`, UNRESOLVED_RECORD_COMMAND],
  ];
  for (const [cmd, name] of found) {
    it(`알아본다: ${cmd.replace(CLI, 'CLI')}`, () => {
      expect(recordCommandsToAsk(cmd, true)).toEqual([name]);
      expect(recordCommandsToAsk(cmd, false)).toEqual([name]);
    });
  }

  const unrelated = [
    'node "$X" test',
    'node "$X" test settle',
    'node "$X" "$Y"',
    'git commit -m "settle x"',
    'git commit -m "$MSG" settle',
    'echo "$X" settle',
    'grep -rn "$X" approve',
    'node dist/cli.js $CMD alpha',
    `node ${CLI} drift --root "$PWD"`,
    `node ${CLI} compare-scope "$slug"`,
    'npx --yes vitest tests/cli -t settle',
    'pnpm exec vitest run tests/cli -t settle',
    'node scripts/run.js tests/cli settle',
    `cat ${CLI} | grep settle`,
  ];
  for (const cmd of unrelated) {
    it(`상관없는 명령은 묻지 않는다: ${cmd.replace(CLI, 'CLI')}`, () => {
      expect(findHumanRecordCalls(cmd)).toEqual([]);
    });
  }
});
