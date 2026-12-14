// @concept:human-owns-contract @concept:settled-status
// src/hooks/gates/conceptEditGate.ts
// 자동 승인이 켜져 있어도 남는 질문 — 개념 문서를 초록으로 직접 쓰거나 초록인 채로 내용을 바꾸는 편집.
// 확정은 품질 최소치·검사 증빙을 확인하는 정식 명령으로만 이뤄지므로, 문서에 초록을 적는 것은 그 확인을 건너뛴다.
// 편집 결과를 미리 계산해 판정하고, 결과를 알 수 없으면 묻는다.
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { sanitizeText } from '../../drift/safe.js';
import { sameJsonText } from '../../util/canonicalJson.js';
import { gateText } from '../../i18n/gateMessages.js';
import type { Locale } from '../../schema/initConfig.js';
import { autoApprovedConceptEdit, governedRel } from './governanceFilesGate.js';
import type { GateFinding } from './types.js';

interface TextEdit {
  old_string?: string;
  new_string?: string;
  replace_all?: boolean;
}

/** 편집 도구의 입력 가운데 결과 내용을 정하는 칸들. */
export interface ConceptEditInput extends TextEdit {
  file_path?: string;
  notebook_path?: string;
  content?: string;
  edits?: TextEdit[];
}

// 글 바꾸기 하나를 적용한다. 도구가 실패하거나 다르게 처리할 수 있는 입력이면 null(결과를 알 수 없음).
function applyEdit(text: string | null, edit: TextEdit): string | null {
  const { old_string: from, new_string: to } = edit;
  if (text === null || typeof from !== 'string' || typeof to !== 'string') return null;
  if (from === '') return text === '' ? to : null;
  const parts = text.split(from);
  if (parts.length < 2 || (parts.length > 2 && edit.replace_all !== true)) return null;
  return parts.join(to);
}

function editedText(before: string, input: ConceptEditInput): string | null {
  if (typeof input.content === 'string') return input.content;
  const edits: TextEdit[] = Array.isArray(input.edits) ? input.edits : [input];
  return edits.reduce<string | null>(applyEdit, before);
}

// 초록이 되거나 초록인 채 내용이 바뀌는 결과인가. 읽을 수 없는 결과는 상태를 알 수 없으므로 그렇다고 본다.
function writesGreen(before: string | null, after: string): boolean {
  let parsed: unknown;
  try {
    parsed = JSON.parse(after);
  } catch {
    return true;
  }
  const status = (parsed as { status?: unknown } | null)?.status;
  return status === 'green' && !sameJsonText(before, after);
}

async function needsAsk(file: string, input: ConceptEditInput): Promise<boolean> {
  let before: string | null = null;
  try {
    before = await readFile(file, 'utf8');
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') return true;
  }
  const after = editedText(before ?? '', input);
  // 없는 파일에 결과를 알 수 없는 편집은 도구가 스스로 실패한다 — 물을 것이 없다.
  if (after === null) return before !== null;
  return writesGreen(before, after);
}

/** 자동 승인이 켜져 있을 때, 개념 문서를 초록으로 직접 쓰는 편집이면 묻는다. */
export async function greenConceptEditFinding(
  root: string,
  input: ConceptEditInput,
  locale: Locale
): Promise<GateFinding | null> {
  const target = input.file_path ?? input.notebook_path;
  const rel = governedRel(root, target);
  if (!target || rel === null || !rel.endsWith('.json')) return null;
  if (!autoApprovedConceptEdit(root, target, true)) return null;
  if (!(await needsAsk(resolve(root, target), input))) return null;
  return {
    gate: 'governance-files',
    reason: gateText[locale].govEditConceptGreen(sanitizeText(rel)),
    context:
      'Auto-approval is on, but this direct edit leaves the concept document green with new content (or its result cannot be determined or parsed). Writing green by hand skips the quality floor, the consistency attestation and the settlement record. Edit an existing green concept through edit-concept (it drops to pending), write new or changed content as pending, and let the separate auto-approver settle it (settle / approve --by auto-approver). Proceed only if the user explicitly asked for this exact direct edit.',
  };
}
