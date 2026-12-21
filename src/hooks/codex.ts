// @concept:governance-mode @concept:human-owns-contract
import { resolve } from 'node:path';
import { gateText } from '../i18n/gateMessages.js';
import type { Locale } from '../schema/initConfig.js';
import type { ConceptEditInput } from './gates/conceptEditGate.js';
import type { PreToolOutput } from './preToolUse.js';

// Only Add File carries a complete replacement. Existing concepts with partial
// edits use the edit gate's unknown-result policy. Check both ends of moves.
export function patchEdits(command: string | undefined, cwd: string): ConceptEditInput[] {
  if (typeof command !== 'string') return [];
  const lines = command.split(/\r?\n/);
  const edits: ConceptEditInput[] = [];
  for (let i = 0; i < lines.length; i++) {
    const header = /^\*\*\* (Add File|Update File|Delete File|Move to): (.+)$/.exec(
      lines[i].trimEnd()
    );
    if (!header) continue;
    const edit: ConceptEditInput = { file_path: resolve(cwd, header[2]) };
    if (header[1] === 'Add File') {
      const content: string[] = [];
      while (lines[i + 1]?.startsWith('+')) content.push(lines[++i].slice(1));
      edit.content = content.join('\n') + '\n';
    }
    edits.push(edit);
  }
  return edits;
}

// Codex treats an unsupported ask as a hook error and continues execution.
// Keep the finding and review context, but never imply that retrying grants consent.
export function codexOutput(decision: PreToolOutput, locale: Locale): PreToolOutput {
  const output = decision.hookSpecificOutput;
  const t = gateText[locale];
  let reason = output.permissionDecisionReason ?? '';
  for (const suffix of [t.askSuffix, t.editAskSuffix]) {
    if (reason.endsWith(suffix)) reason = reason.slice(0, -suffix.length);
  }
  const notice =
    locale === 'ko'
      ? 'Codex에서 확인이 필요한 작업을 차단했습니다. 사유를 해결하거나 사용자가 직접 검토하고 수행해야 합니다.'
      : 'Blocked because this action requires confirmation in Codex. Resolve the finding or leave the action for the user to review and perform.';
  return {
    hookSpecificOutput: {
      ...output,
      permissionDecision: 'deny',
      permissionDecisionReason: [reason, notice].join(' '),
    },
  };
}
