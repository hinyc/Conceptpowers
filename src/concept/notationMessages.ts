// @concept:concept-shape @concept:concept-scope
// 형식 표기 결격·경고 문구. 메시지 말은 프로젝트 언어, 안에 넣는 예약어는 문서 언어 표의 철자다.
import type { Locale } from '../schema/initConfig.js';
import type { NotationErrorCode } from './notationCore.js';

export type NotationIssueCode =
  | NotationErrorCode
  | 'E_VERSION'
  | 'E_LANGUAGE'
  | 'E_V1_FIELD'
  | 'E_ATOMIC_V2'
  | 'E_SYNC_IN_CONCEPT'
  | 'E_CATEGORY_FEATURE'
  | 'E_DUPLICATE_NAME'
  | 'E_DUPLICATE_DECLARATION'
  | 'E_CRITERION_MISSING'
  | 'E_CRITERION_UNUSED'
  | 'E_CRITERION_DUPLICATE'
  | 'E_CONCEPT_REFERENCE'
  | 'W_ARITY'
  | 'W_V1_PLAIN'
  | 'W_V1_ATOMIC'
  | 'W_V1_SYNC'
  | 'W_V1_CATEGORY_FEATURE'
  | 'W_V1_REFERENCE';

// 받침 있는 한글 낱말 뒤에는 '은/을', 그 밖에는 '는/를'.
function particle(word: string, withFinal: string, withoutFinal: string): string {
  const code = word.charCodeAt(word.length - 1);
  const hangul = code >= 0xac00 && code <= 0xd7a3;
  return word + (hangul && (code - 0xac00) % 28 !== 0 ? withFinal : withoutFinal);
}
const withTopic = (word: string) => particle(word, '은', '는');
const withObject = (word: string) => particle(word, '을', '를');

const LABELS: Readonly<Record<string, readonly [string, string]>> = {
  identifier: ['식별자', 'identifier'],
  end: ['입력 끝', 'end'],
  comparison: ['비교 연산자', 'comparison'],
};

const label = (expected: string, ko: boolean): string => {
  const pair = Object.prototype.hasOwnProperty.call(LABELS, expected)
    ? LABELS[expected]
    : undefined;
  return pair ? pair[ko ? 0 : 1] : expected;
};

type Template = (d: readonly string[]) => string;

const KO: Readonly<Record<NotationIssueCode, Template>> = {
  E_TOKEN: () => '올바른 토큰 필요',
  E_SYNTAX: ([x]) => `${label(x, true)} 필요`,
  E_NESTING: () => '중첩이 너무 깊습니다',
  E_EMPTY_REASON: () => '사유 문자열 필요',
  E_RESERVED_AS_NAME: ([x]) => `예약어 ${withTopic(x)} 이름으로 쓸 수 없습니다`,
  E_KEYWORD_LANGUAGE: ([x, y, table, doc]) =>
    `${withTopic(x)} ${table} 표의 예약어입니다 — 이 문서(${doc})는 ${y}`,
  E_LEGACY_WORD: ([x, y]) => `1판 낱말 ${x} — 2판은 ${x === 'success' ? `결과 이름(예: ${y})` : y}`,
  E_AT_REFERENCE: () => '2판에는 @이름표가 없습니다 — 개념 사이 연결은 기능의 맞물림에 적습니다',
  E_LEGACY_PREFIX: () => '2판에는 formal: 접두어가 없습니다',
  E_DOTTED_NAME: ([x, y]) =>
    `개념 문서에는 점 붙은 이름(${x}.${y})을 쓸 수 없습니다 — 개념 사이 연결은 기능의 맞물림에 적습니다`,
  E_SPACE_IN_NAME: () => '이름에는 띄어쓰기를 쓸 수 없습니다 — 붙여 씁니다',
  E_NO_SUCCESS_BRANCH: () => '실패가 아닌 결과가 하나 이상 필요합니다',
  E_DUPLICATE_BRANCH: () => '같은 결과 갈래가 두 번 있습니다',
  E_PLAIN_NOT_CRITERION: () =>
    '2판 규칙 칸의 평문은 판정 이름의 기준 줄(plain: 이름: 문장)뿐입니다',
  E_VERSION: ([x]) => `지원하지 않는 표기 판 ${x}입니다 — notationVersion은 1 또는 2입니다`,
  E_LANGUAGE: () => '2판 문서에는 notationLanguage("ko" 또는 "en")가 필요합니다',
  E_V1_FIELD: () => '1판 문서에는 notationLanguage·여러 줄 작동 원리를 쓰지 않습니다',
  E_ATOMIC_V2: () => '2판 개념에는 atomic이 없습니다 — 모든 개념은 독립입니다',
  E_SYNC_IN_CONCEPT: () => '2판 개념에는 맞물림(sync) 칸이 없습니다 — 기능의 맞물림에 적습니다',
  E_CATEGORY_FEATURE: () => '2판 개념은 분류 feature를 쓰지 않습니다 — behavior로 씁니다',
  E_DUPLICATE_NAME: () => '비어 있거나 중복된 이름입니다',
  E_DUPLICATE_DECLARATION: ([x]) => `같은 이름의 상태·행동이 이미 있습니다: ${x}`,
  E_CRITERION_MISSING: ([x]) => `판정 이름 ${x}의 기준 줄이 없습니다 — plain: ${x}: 한 문장`,
  E_CRITERION_UNUSED: ([x]) => `기준 줄 ${withObject(x)} 부르는 형식 항목이 없습니다`,
  E_CRITERION_DUPLICATE: ([x]) => `판정 이름 ${x}의 기준 줄이 이미 있습니다`,
  E_CONCEPT_REFERENCE: ([x]) =>
    `다른 개념 ${withObject(x)} 가리킵니다 — 개념 사이 연결은 기능의 맞물림에 적습니다. 이름표와 겹친 일반 낱말이면 뜻을 유지해 바꿔 쓰세요`,
  W_ARITY: ([x, n, m]) => `${withTopic(x)} 인자 ${n}개를 받습니다 (${m}개)`,
  W_V1_PLAIN: () =>
    '2판으로 옮길 때 평문을 형식으로 쓰고 판단 기준만 이름을 붙여 평문으로 남깁니다',
  W_V1_ATOMIC: () => '2판으로 옮길 때 atomic 칸을 지웁니다',
  W_V1_SYNC: () => '2판으로 옮길 때 사건 연결을 기능의 맞물림에 적고 sync 칸을 지웁니다',
  W_V1_CATEGORY_FEATURE: () => '2판으로 옮길 때 feature 분류를 behavior로 바꿉니다',
  W_V1_REFERENCE: ([x, field = '']) => {
    if (field.startsWith('relations.related['))
      return `2판으로 옮길 때 ${x} 참조를 지우고 관련 개념 목록을 비웁니다`;
    if (field === 'actions.interaction')
      return `2판으로 옮길 때 ${x} 이름표 없이 역할 경계만 적습니다`;
    if (field.startsWith('actions.signatures['))
      return `2판으로 옮길 때 ${x} 참조를 독립된 타입으로 바꿉니다`;
    if (field.startsWith('description.') || field.startsWith('purpose.'))
      return `2판으로 옮길 때 ${x} 이름표 없이 뜻을 풀어 씁니다`;
    return `2판으로 옮길 때 ${x} 참조를 기능의 맞물림으로 뺍니다`;
  },
};

const EN: Readonly<Record<NotationIssueCode, Template>> = {
  E_TOKEN: () => 'Expected token',
  E_SYNTAX: ([x]) => `Expected ${label(x, false)}`,
  E_NESTING: () => 'Nesting is too deep',
  E_EMPTY_REASON: () => 'Expected reason',
  E_RESERVED_AS_NAME: ([x]) => `Reserved word ${x} cannot be a name`,
  E_KEYWORD_LANGUAGE: ([x, y, table, doc]) =>
    `${x} is a reserved word of the ${table} table — this document (${doc}) uses ${y}`,
  E_LEGACY_WORD: ([x, y]) =>
    `Version 1 word ${x} — use ${x === 'success' ? `a result name (e.g. ${y})` : y}`,
  E_AT_REFERENCE: () =>
    "Version 2 has no @slug — connections between concepts belong in a feature's sync",
  E_LEGACY_PREFIX: () => 'Version 2 has no formal: prefix',
  E_DOTTED_NAME: ([x, y]) =>
    `A concept cannot use a dotted name (${x}.${y}) — connections between concepts belong in a feature's sync`,
  E_SPACE_IN_NAME: () => 'Names cannot contain spaces',
  E_NO_SUCCESS_BRANCH: () => 'Expected at least one non-failure result',
  E_DUPLICATE_BRANCH: () => 'Duplicate result branch',
  E_PLAIN_NOT_CRITERION: () =>
    'Plain entries in version 2 rule fields must be criterion lines (plain: name: sentence)',
  E_VERSION: ([x]) => `Unsupported notationVersion ${x} — use 1 or 2`,
  E_LANGUAGE: () => 'Version 2 documents require notationLanguage ("ko" or "en")',
  E_V1_FIELD: () => 'Version 1 documents cannot use notationLanguage or a multi-line principle',
  E_ATOMIC_V2: () => 'Version 2 concepts have no atomic flag',
  E_SYNC_IN_CONCEPT: () => 'Version 2 concepts have no sync — put it in a feature',
  E_CATEGORY_FEATURE: () => 'Version 2 concepts cannot use category feature — use behavior',
  E_DUPLICATE_NAME: () => 'Empty or duplicate name',
  E_DUPLICATE_DECLARATION: ([x]) => `Duplicate state or action name: ${x}`,
  E_CRITERION_MISSING: ([x]) => `Judgment ${x} has no criterion line — plain: ${x}: one sentence`,
  E_CRITERION_UNUSED: ([x]) => `No formal entry uses criterion ${x}`,
  E_CRITERION_DUPLICATE: ([x]) => `Duplicate criterion line for ${x}`,
  E_CONCEPT_REFERENCE: ([x]) =>
    `References concept ${x} — connections between concepts belong in a feature's sync. If an ordinary word matches the slug, rephrase it without changing its meaning`,
  W_ARITY: ([x, n, m]) => `${x} takes ${n} arguments (got ${m})`,
  W_V1_PLAIN: () =>
    'When upgrading to version 2, formalize this entry and keep only named judgment criteria in prose',
  W_V1_ATOMIC: () => 'Remove the atomic field when upgrading to version 2',
  W_V1_SYNC: () =>
    "Remove the sync field after moving event links to a feature's syncs when upgrading to version 2",
  W_V1_CATEGORY_FEATURE: () => 'Replace category feature with behavior when upgrading to version 2',
  W_V1_REFERENCE: ([x, field = '']) => {
    if (field.startsWith('relations.related['))
      return `Remove ${x} and clear the related concepts list when upgrading to version 2`;
    if (field === 'actions.interaction')
      return `Describe the boundary without the slug ${x} when upgrading to version 2`;
    if (field.startsWith('actions.signatures['))
      return `Replace the reference to ${x} with an independent type when upgrading to version 2`;
    if (field.startsWith('description.') || field.startsWith('purpose.'))
      return `Rephrase without the slug ${x} when upgrading to version 2`;
    return `Move the reference to ${x} into a feature's sync when upgrading to version 2`;
  },
};

export function notationMessage(
  code: NotationIssueCode,
  detail: readonly string[],
  locale: Locale
): string {
  return (locale === 'ko' ? KO : EN)[code](detail);
}
