// @concept:concept-shape @concept:concept-scope
// 형식 표기 2판의 항목 예약어 표. ko·en 두 표가 같은 내부 이름을 나눠 가져 언어와 무관한 내부 표시를 만든다.
export type NotationLanguage = 'ko' | 'en';

export type KeywordName =
  | 'KW_WHERE'
  | 'KW_COMPUTED'
  | 'KW_EXTERNAL'
  | 'KW_FAILURE'
  | 'KW_AFTER'
  | 'KW_FORBID'
  | 'KW_ALWAYS'
  | 'KW_NOT'
  | 'KW_AND'
  | 'KW_OR'
  | 'KW_FORALL'
  | 'KW_IN'
  | 'KW_TRUE'
  | 'KW_FALSE'
  | 'KW_NONE';

// ko의 속함은 낱말 없이 기호 `∈`만 쓴다.
const WORDS: Readonly<Record<NotationLanguage, Readonly<Partial<Record<KeywordName, string>>>>> = {
  ko: {
    KW_WHERE: '조건',
    KW_COMPUTED: '계산',
    KW_EXTERNAL: '입력',
    KW_FAILURE: '실패',
    KW_AFTER: '뒤',
    KW_FORBID: '금지',
    KW_ALWAYS: '항상',
    KW_NOT: '아님',
    KW_AND: '그리고',
    KW_OR: '또는',
    KW_FORALL: '모든',
    KW_TRUE: '참',
    KW_FALSE: '거짓',
    KW_NONE: '없음',
  },
  en: {
    KW_WHERE: 'where',
    KW_COMPUTED: 'computed',
    KW_EXTERNAL: 'external',
    KW_FAILURE: 'failure',
    KW_AFTER: 'after',
    KW_FORBID: 'forbid',
    KW_ALWAYS: 'always',
    KW_NOT: 'not',
    KW_AND: 'and',
    KW_OR: 'or',
    KW_FORALL: 'forall',
    KW_IN: 'in',
    KW_TRUE: 'true',
    KW_FALSE: 'false',
    KW_NONE: 'none',
  },
};

const NAMES: Readonly<Record<NotationLanguage, ReadonlyMap<string, KeywordName>>> = {
  ko: reverse(WORDS.ko),
  en: reverse(WORDS.en),
};

function reverse(
  table: Readonly<Partial<Record<KeywordName, string>>>
): ReadonlyMap<string, KeywordName> {
  return new Map(Object.entries(table).map(([name, word]) => [word, name as KeywordName]));
}

export const otherLanguage = (language: NotationLanguage): NotationLanguage =>
  language === 'ko' ? 'en' : 'ko';

/** 문서 언어 표의 낱말. 낱말이 없는 자리(ko 속함)는 undefined. */
export function keywordWord(language: NotationLanguage, name: KeywordName): string | undefined {
  return WORDS[language][name];
}

/** 낱말이 그 언어 표의 항목 예약어면 내부 이름. 비교는 NFC 값으로 대소문자를 가린다. */
export function keywordName(language: NotationLanguage, word: string): KeywordName | undefined {
  return NAMES[language].get(word);
}

/** 문서 언어 표에서 같은 내부 이름의 철자 — 낱말이 없으면 기호로 적는다. */
export function keywordSpelling(language: NotationLanguage, name: KeywordName): string {
  return keywordWord(language, name) ?? (name === 'KW_IN' ? '∈' : name);
}

// 2판에서 막는 1판 낱말과 그 자리를 대신할 2판 철자.
const LEGACY_REPLACEMENT: Readonly<Record<string, Readonly<Record<NotationLanguage, string>>>> = {
  if: { ko: '조건:', en: 'where:' },
  null: { ko: '없음', en: 'none' },
  success: { ko: '완료', en: 'done' },
};

export function legacyReplacement(word: string, language: NotationLanguage): string | undefined {
  return Object.prototype.hasOwnProperty.call(LEGACY_REPLACEMENT, word)
    ? LEGACY_REPLACEMENT[word][language]
    : undefined;
}
