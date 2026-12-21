// @concept:human-owns-contract @concept:governance-mode
// src/hooks/gates/configWriteGate.ts
// 셸 명령으로 거버넌스 설정 파일(init.json)을 쓰려 하면 실행 전에 묻는다 — 보조 방어선(최선 노력).
// 자동 승인 스위치를 포함한 설정은 사람만 바꾼다. 스위치는 마지막 커밋의 값으로만 켜짐이 되므로(진짜 방어선)
// 여기서 놓친 쓰기도 커밋할 때 설정 변경으로 다시 묻는다. 강도와 무관하게, 자동 승인이 켜져 있어도 묻는다.
import { CP_REL } from '../../paths.js';
import { gateText } from '../../i18n/gateMessages.js';
import type { Locale } from '../../schema/initConfig.js';
import { writesGovernanceConfig } from '../command/configWrite.js';
import type { GateFinding } from './types.js';

const INIT_REL = `${CP_REL}/init.json`;

export function configShellWriteFinding(
  command: string,
  locale: Locale,
  cwd?: string
): GateFinding | null {
  if (!writesGovernanceConfig(command, cwd)) return null;
  return {
    gate: 'governance-files',
    reason: gateText[locale].govShellWriteConfig(INIT_REL),
    context:
      'This shell command appears to write docs/conceptpowers/init.json (in-place edit, redirect, tee, copy/move, or a script that writes the file). The settings in it — enforcement level, check scope, ignore lists and the auto-approval switch (autoApprove) — are user-owned; the agent must never change them on its own, and must never turn autoApprove on or off. Proceed only if the user explicitly asked for this exact change. Auto-approval (on by default when the key is absent; false turns it off) takes effect only once the user commits init.json with it on.',
  };
}
