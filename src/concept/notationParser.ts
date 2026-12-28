// @concept:concept-shape @concept:concept-scope
// 형식 표기 파서 입구. 식이나 맞물림을 실행하지 않고 문법과 이름만 본다.
// 판·언어·모드를 넘기면 그 판의 문법으로 읽고, 옵션이 없으면 1판으로 읽는다(옛 호출과 같은 결과).
import type { Grammar, NotationOptions, ParsedNotation } from './notationCore.js';
import { parseNotationV1 } from './notationV1.js';
import { parseNotationV2 } from './notationV2.js';

export {
  NotationError,
  type CallRole,
  type Grammar,
  type NameSlot,
  type NotationCall,
  type NotationDeclaration,
  type NotationErrorCode,
  type NotationMode,
  type NotationName,
  type NotationOptions,
  type NotationVersion,
  type ParsedNotation,
} from './notationCore.js';
export type { NotationLanguage } from './notationKeywords.js';

export function parseNotation(
  kind: Grammar,
  text: string,
  options: NotationOptions = {}
): ParsedNotation {
  if (options.version === 2)
    return parseNotationV2(kind, text, options.language ?? 'ko', options.mode ?? 'concept');
  return parseNotationV1(kind, text);
}
