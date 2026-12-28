# Conceptpowers 형식 표기 2판 — 문법 명세

- 쓴 날: 2026-12-24
- 상태: **개발판 기준 명세**. [계획](2026-12-18-formal-notation-and-followup-plan.md)의 개념·기능 검사와 작성 안내서에 반영했다. 2026-12-28에 1판 이전 경고와 평문 이름표 판정을 보완했다.
- 근거: 계획 1-2·1-3·1-4·3-1~3-6·4-0·6절, [시범](2026-12-18-formal-notation-trial.md) 5절, 1판 구현
  `src/concept/notationParser.ts`·`src/concept/notation.ts`·`src/schema/concept.ts`·`src/drift/hash.ts` (커밋 `ee3cfa3`), `concept-scope` 불변 4(2026-12-24 정착)
- **정한 것 `[Dn]`**: 계획이 정하지 않아 이 명세가 정한 세부다. 계획 1절·6절의 뜻(논문 방식, 한국어 예약어, 모든 개념 독립, 1판 호환)에 맞춰 정했고 14절에 한 줄씩 모았다.
- 2판 견본은 이 파일 안에만 둔다 — 저장소 `docs/conceptpowers`에는 두지 않는다(계획 4-0 규칙 1).

---

## 1. 원칙

1. **1판은 그대로 둔다.** `notationVersion: 1` 문서는 지금 토큰기·문법·검사로 읽는다(부록 A). 2판 문법은 `notationVersion: 2` 문서에만 쓴다.
2. **4판 지문 값은 바뀌지 않는다**(계획 4-0 규칙 2). 1판 항목의 `normalized`(4판 지문이 쓰는 정규화 문자열)는 한 글자도 바뀌지 않는다.
   언어 무관 내부 표시(10절)는 새 출력 `ir`이고 5판 지문(Phase 3)만 쓴다.
3. **모든 개념은 독립이다**(FS-5). 개념 문서는 자기 상태·행동만 말한다. 다른 개념을 부르는 자리는 기능의 맞물림과 기능 작동 원리뿐이다(7절).
4. **예약어 표는 두 벌**(Q1 (b)): ko 프로젝트는 한국어 낱말, en 프로젝트는 영어 낱말. 두 표는 같은 내부 이름을 나눠 갖는다(3절).
5. 엔진은 문법과 이름만 본다. 식을 계산하거나 맞물림을 실행하지 않는다(1판과 같음).

## 2. 어휘

### 2-1. 토큰기

항목 문자열을 왼쪽부터 나눈다. 자리마다 아래 갈래를 차례로 시도해 처음 맞는 것을 쓴다(1판 `tokenize`와 같은 정규식, 유니코드 모드·sticky).

```text
1 공백        \s+
2 문자열      "[^"\\\u0000-\u001f]*(?:\\(?:["\\/bfnrt]|u[0-9a-fA-F]{4})[^"\\\u0000-\u001f]*)*"
3 이름표 참조  @[a-z0-9]+(?:-[a-z0-9]+)*
4 낱말        [\p{L}_][\p{L}\p{M}\p{N}_]*
5 수          -?(?:0|[1-9]\d*)(?:\.\d+)?(?:[Ee][+-]?\d+)?
6 두 글자 기호 ->  !=  <=  >=
7 한 글자 기호 .  :  (  )  ,  =  <  >  ?  {  }  [  ]  |         (1판)
               →  ≠  ≤  ≥  ∈                                     (2판에서 더함)
```

- 어느 갈래에도 맞지 않으면 그 자리에서 `E_TOKEN`.
- 토큰 값: 낱말은 NFC로 바꾼 값, 문자열은 원문 그대로(뜻은 `JSON.parse` 값), 나머지는 원문. 토큰의 위치는 언제나 **원문** 기준이다.
- 2판에서 3번 갈래(`@이름표`)는 알아보기만 하고 `E_AT_REFERENCE`로 막는다 [D4].

### 2-2. 1판 토큰 경계 유지

- 2판 토큰기 = 1판 토큰기 + 한 글자 기호 다섯 개(`→ ≠ ≤ ≥ ∈`). 다섯 글자는 모두 수학 기호(`\p{Sm}`)라 낱말·수 정규식과 겹치지 않는다.
- **1판 항목은 지금 정규식 그대로 나눈다**(새 기호를 받지 않는다) [D39]. 그래서 1판 항목의 토큰열·`normalized`·참조·문자열 목록·오류 위치가 지금과 같다.
- 한 항목에서 나온 토큰열 하나를 문법·참조(1판 `@이름표`, 2판 점 붙은 호출)·문자열 목록(구현 누출 검사)·`normalized`·`ir`이 함께 쓴다 — 1판의 "같은 토큰 경계" 원칙을 잇는다.

### 2-3. 공백

- 토큰 사이 공백은 뜻이 없다. `조건:`과 `조건 :`이 같고, `확인(u,p)`와 `확인( u , p )`가 같다.
- 낱말·수가 붙으면 한 토큰이다. `값뒤`는 이름 하나, `값 뒤`는 이름 + 예약어다. 예약어는 앞뒤가 공백이나 기호일 때만 예약어로 읽힌다(`확인(u)뒤`는 `)` 다음 `뒤`라 예약어).
- 줄 바꿈·전각 공백(U+3000)도 `\s`라 공백일 뿐이다. 작동 원리의 "한 줄"은 배열 원소 하나다 [D45]. 폭 없는 공백(U+200B)은 공백이 아니라 `E_TOKEN`이다.

### 2-4. 이름 (식별자)

- 낱말 토큰 가운데 예약어(3-3)가 아닌 것. 유니코드 글자나 `_`로 시작하고 글자·결합 표시·숫자·`_`가 이어진다. **띄어쓰기가 없다**(계획 3-2의 5).
- NFC로 견주고 대소문자를 가린다(`After`는 `after`가 아니다) [D6].
- 상태·행동·결과·판정·타입·자리 표시(`u`, `다른값`)·기능의 부르는 이름이 모두 이 규칙을 따른다. 혼자 쓴 `_`도 이름(아무 값 자리)이다.
- 띄어 쓴 이름: 이름 바로 뒤에 공백만 두고 이름이 또 와서 문법이 깨지면, 일반 `E_SYNTAX` 대신 `E_SPACE_IN_NAME`을 뒤 이름 자리에 낸다 [D19] — 사용자 예시의 `다른 값`은 `다른값`으로 쓴다(계획 6절).

### 2-5. 문자열과 수

- 문자열은 JSON 문자열 문법이다(큰따옴표, 이스케이프, 제어 문자 금지). 실패 사유에 쓴다. 값의 앞뒤 공백을 뺀 것이 비면 `E_EMPTY_REASON`.
- 수는 1판 그대로다. `-`는 수의 일부(`-1`)이거나 `->`의 일부일 때만 토큰이다.

### 2-6. 기호

| 뜻 | 2판 철자 | 같은 것으로 받는 철자 | 내부 표시 |
| --- | --- | --- | --- |
| 화살표 (결과·관계·함수 타입) | `→` | `->` | `→` |
| 다름 · 이하 · 이상 | `≠` · `≤` · `≥` | `!=` · `<=` · `>=` | `≠` · `≤` · `≥` |
| 속함 | `∈` | en 문서만 낱말 `in` (ko 문서의 `in`은 `E_KEYWORD_LANGUAGE`) | `#KW_IN` |
| 같음 · 미만 · 초과 | `=` · `<` · `>` | — | 그대로 |
| 갈래 · 소속 · 쌍점 · 쉼표 | `\|` · `.` · `:` · `,` | — | 그대로 |
| 괄호 · 목록 · 값 모음 · 없을 수 있음 | `( )` · `[ ]` · `{ }` · `?` | — | 그대로 |

기호는 언어 표에 속하지 않는다. 한 문서에서 `->`와 `→`를 섞어도 된다.

## 3. 예약어

### 3-1. 표 (ko · en · 내부 이름)

**머리 낱말** — 보이는 모습(12절)의 줄 머리다. JSON에서는 칸 이름이 대신하므로 **항목 안 토큰이 아니고, 이름으로 쓸 수 있다** [D1].

| 내부 이름 | ko | en | 자리 · JSON 칸 | 1판 |
| --- | --- | --- | --- | --- |
| `KW_CONCEPT` | `개념` | `concept` | 개념 머리 `개념 제목 [타입, …]` · `title`, `typeParameters` | `concept` |
| `KW_FEATURE` | `기능` | `feature` | 기능 머리 `기능 제목` · 기능 `title` | — |
| `KW_USES` | `쓰는 개념:` | `uses:` | 기능의 부르는 이름 · `conceptNames` | — |
| `KW_PURPOSE` | `목적:` | `purpose:` | `purpose.reason` / 기능 `purpose` | `purpose:` |
| `KW_STATE` | `상태:` | `state:` | `state.managed` | `state:` |
| `KW_ACTIONS` | `행동:` | `actions:` | `actions.signatures` | `actions:` |
| `KW_PRINCIPLE` | `작동 원리:` | `principle:` | `principle.operationalPrinciple` / 기능 `operationalPrinciple` | `operationalPrinciple:` |
| `KW_ALLOW` · `KW_RESTRICT` · `KW_IMMUTABLE` | `허용:` · `제한:` · `불변:` | `allow:` · `restrict:` · `immutable:` | `actions.allow` · `actions.restrict` · `principle.immutableRules` | 같음 |
| `KW_SYNC` | `맞물림` | `sync` | 기능 안 맞물림 머리 · `syncs[i].name` | `sync` |
| `KW_WHEN` · `KW_THEN` | `언제:` · `그러면:` | `when:` · `then:` | `syncs[i].when` · `syncs[i].then` | `when:` · `then:` |

**항목 예약어** — 항목 안 토큰이다. **두 표의 낱말 모두 2판 문서에서 이름으로 쓸 수 없다** [D2].

| 내부 이름 | ko | en | 자리 | 1판 |
| --- | --- | --- | --- | --- |
| `KW_WHERE` | `조건` | `where` | 허용·제한 `호출 조건: 식`, 맞물림 `조건:` 머리 | `if` (허용·제한), `where:` (sync) |
| `KW_COMPUTED` · `KW_EXTERNAL` | `계산` · `입력` | `computed` · `external` | 상태 항목 머리 | 같음 |
| `KW_FAILURE` | `실패` | `failure` | 결과 갈래 `실패 "사유"` | `failure` |
| `KW_AFTER` | `뒤` | `after` | 불변·작동 원리 사건. ko는 사건 **뒤**에, en은 사건 **앞**에 | `after` |
| `KW_FORBID` | `금지` | `forbid` | 제한 `금지 호출` | `forbid` |
| `KW_ALWAYS` | `항상` | `always` | 불변 `항상: 조건` | `always` |
| `KW_NOT` · `KW_AND` · `KW_OR` | `아님` · `그리고` · `또는` | `not` · `and` · `or` | 논리 (`아님`은 `not`처럼 앞에) [D5] | 같음 |
| `KW_FORALL` | `모든` | `forall` | `모든 x ∈ 식: 조건` | `forall` |
| `KW_IN` | (낱말 없음 — 기호 `∈`) | `in` (기호 `∈`도) | 속함 | `in` |
| `KW_TRUE` · `KW_FALSE` · `KW_NONE` | `참` · `거짓` · `없음` | `true` · `false` · `none` | 값 | `true` · `false` · `null` |

**내부 전용** — 문서에 쓰는 낱말이 없고 내부 표시(10절)에만 나온다.

| 내부 이름 | 뜻 |
| --- | --- |
| `KW_SUCCESS` | 1판 `success`(이름 없는 성공 갈래·사건의 `success(값)`). 2판에는 대응 낱말이 없다 |
| `KW_CRITERION` | 2판 기준 줄 `plain: 이름: 문장`(6-3) |

**2판에서 막는 1판 낱말** (`E_LEGACY_WORD`, ko·en 문서 모두) [D3]: `if` → `조건:`/`where:`, `null` → `없음`/`none`, `success` → 결과 이름(예: `완료`/`done`).
1판 머리 낱말 `boundary`·`atomic`·`operationalPrinciple`·`when`·`then` 등은 2판에서 예약어가 아니다(칸 `atomic`·`sync`는 8-2에서 결격).

### 3-2. 여러 낱말 예약어와 띄어쓰기

- 여러 낱말 예약어는 머리 낱말 `작동 원리:`(`KW_PRINCIPLE`)와 `쓰는 개념:`(`KW_USES`) 둘뿐이다. 보이는 모습에서 낱말 사이를 공백 한 칸으로 적는다. 항목 토큰이 아니므로 토큰기와 무관하고, `작동`·`원리`·`쓰는`은 항목 안에서 이름으로 쓸 수 있다.
- 항목 예약어는 모두 한 낱말이다. `호출 조건: 식`의 `조건`과 `:`, `사건 뒤: 조건`의 `뒤`와 `:`, `항상:`의 `항상`과 `:`는 각각 따로 된 토큰이라 사이 공백은 있어도 없어도 된다.
- 이름(제목) 자리 중 띄어쓰기를 허용하는 것은 개념·기능 제목과 맞물림 이름뿐이다 — 항목 토큰이 아니라 머리 줄의 글이다(계획 3-2의 5).

### 3-3. 예약어는 이름이 아니다

2판 문서의 이름 자리(2-4)에 다음이 오면 결격이다. 비교는 토큰의 NFC 값으로 한다.

| 온 낱말 | 오류 |
| --- | --- |
| 문서 언어 표의 항목 예약어 (예: ko 문서의 `조건`) | `E_RESERVED_AS_NAME` |
| 다른 언어 표의 항목 예약어 (예: ko 문서의 `where`, `in`) | `E_KEYWORD_LANGUAGE` |
| 2판에서 막는 1판 낱말 `if` · `null` · `success` | `E_LEGACY_WORD` |

머리 낱말(`개념`, `상태`, `기능` …)은 이름으로 쓸 수 있다 [D1]. 근거: 지금 저장소의 1판 형식 항목·행동 선언 142개에서 `개념` 30번(타입 이름), `기능` 4번, `허용`·`제한`·`맞물림` 각 1번이 이름으로 쓰였고, 항목 예약어(ko 14낱말)와 겹치는 이름은 0번이다.

### 3-4. 표 고르기 — `notationLanguage`

- 2판 문서(개념·기능)는 `notationLanguage: "ko" | "en"`을 갖는다. 쓸 때의 프로젝트 언어(`init.json`의 `locale`, 키가 없으면 `ko`)를 적는다(계획 3-2의 6). 새 프로젝트 기본값은 `en`이다.
- 읽을 때는 **문서의 `notationLanguage` 표**로 해석한다. 프로젝트 언어가 나중에 바뀌어도 문서는 자기 표로 읽힌다. 문서 언어와 프로젝트 언어가 달라도 결격·경고가 없다 [D36].
- 문서마다 따로다. ko 기능이 en 개념을 써도 된다(맞물림 대조는 이름만 본다) [D37].
- `notationLanguage`가 없거나 `ko`·`en`이 아니면 `E_LANGUAGE`(결격). 다른 오류를 함께 알리려고 그 문서는 프로젝트 언어 표로 해석한다 [D28].
- 언어를 바꾸려면 항목 예약어를 짝 낱말로 바꾸고(`뒤` 자리 포함, 10-4) `notationLanguage`를 고친다. 내부 표시가 같으므로 5판 지문이 바뀌지 않는다(계획 3-6).

### 3-5. 섞임

- 한 문서의 모든 형식 항목에 나오는 항목 예약어는 `notationLanguage` 표의 낱말이어야 한다. 다른 표의 낱말은 `E_KEYWORD_LANGUAGE`(항목마다 첫 자리) — "두 표 섞기"와 "`notationLanguage`와 다른 표"는 이 한 규칙으로 가린다(계획 3-5).
- 문자열 안, 기준 줄의 글(6-3), 평문 칸(`purpose` 등)의 낱말은 보지 않는다.

## 4. 공통 문법

### 4-0. 적는 법

EBNF 비슷하게 쓴다. `{ x }` 0번 이상, `[ x ]` 있어도 없어도, `|` 갈래, `"…"` 기호 토큰, `KW_*`는 문서 언어 표의 낱말, `NAME`·`STRING`·`NUMBER`는 2절 토큰이다.
`ARROW` = `→`|`->`, `NE` = `≠`|`!=`, `LE` = `≤`|`<=`, `GE` = `≥`|`>=`, `IN` = `∈` | (en 문서만) `in`.
중첩 깊이는 1판처럼 128까지다(`E_NESTING`).

### 4-1. 이름 자리 · 호출 · 식

```ebnf
name   = NAME ;                                 (* 3-3 *)
target = name                                   (* 개념 문서 *)
       | name "." name ;                        (* 기능 문서만 — 부르는 이름 . 행동·상태 *)
args   = "(" [ expr { "," expr } ] ")" ;
call   = target args ;
value  = STRING | NUMBER | KW_TRUE | KW_FALSE | KW_NONE ;
expr   = value | call | name ;
```

- 파서는 개념 모드와 기능 모드로 돈다. **개념 모드에서 이름 뒤에 `.`가 오면 그 자리에서 `E_DOTTED_NAME`**(위치는 점 앞 이름의 첫 글자) [D20]. 타입·인자·조건 어디서든 같다.
- 기능 모드에서 점 붙은 이름은 호출로만 쓴다 — 인자가 없는 상태도 `이름.상태()` [D21]. 점 앞 이름은 기능의 부르는 이름(`conceptNames` 열쇠)이고, 점 없는 이름(변수)과 따로 센다 — `글.삭제(글)`에서 앞 `글`은 개념, 괄호 안 `글`은 값이다 [D26].

### 4-2. 타입

```ebnf
type     = typeAtom { ARROW typeAtom } ;
typeAtom = ( "(" type ")" | "{" name { "," name } "}" | name ) { "[" "]" | "?" } ;
```

- `A → B` 관계, `T[]` 목록, `T?` 없을 수 있음, `{가, 나}` 값 모음. `참`·`거짓`은 값이지 타입이 아니다 — 여부를 담는 상태는 `여부` 같은 타입 이름을 쓴다.
- **인자 개수**: 상태를 호출로 부를 때의 인자 개수는 타입 맨 바깥 화살표 수다 [D27]. `사용자 → 문자열` 1, `문서 → 사용자 → 시각` 2, `문장`·`(수 → 수?)[]` 0.

### 4-3. 조건

```ebnf
cond     = conj { KW_OR conj } ;
conj     = neg { KW_AND neg } ;
neg      = { KW_NOT } atomCond ;
atomCond = KW_FORALL name IN expr ":" cond
         | "(" cond ")"
         | expr [ CMP expr ] ;
CMP      = "=" | NE | "<" | LE | ">" | GE | IN ;
```

- 우선순위는 `또는` < `그리고` < `아님` < 비교다. `아님 a = b`는 `아님 (a = b)`다. 비교는 한 번만 — `a < b < c`는 `E_SYNTAX`.
- 비교 없이 혼자 선 식은 참거짓 자리다(호출, 이름, `참`, `거짓`). 문자열·수·`없음`이 혼자 서면 `E_SYNTAX`(비교 연산자 필요).
- `모든 x ∈ 식:` 뒤의 조건은 항목 끝이나 닫는 괄호까지 이어진다.

### 4-4. 사건과 결과

```ebnf
event   = call [ ARROW outcome ] ;
outcome = KW_FAILURE STRING                     (* 실패 "사유" *)
        | name [ "(" expr ")" ] ;               (* 결과 이름, 값이 있으면 이름(값) *)
```

- 결과를 적지 않은 사건은 "실패가 아닌 결과 아무것이나"다. 계획 3-2의 3이 맞물림 `언제:`에 정한 뜻을 불변·작동 원리의 사건에도 준다 [D9].
- 실패 사유는 꼭 적는다. "아무 실패" 꼴은 없다 [D11].
- `이름(값)`의 값 자리에 이름을 쓰면 그 사건의 결과 값에 묶인다.

## 5. 개념 문서 칸별 문법

아래 칸은 모두 **개념 모드**로 읽는다. 칸 경로는 오류 위치(9절)에 그대로 쓴다.

### 5-1. 상태 — `state.managed[i]`

```ebnf
managed = name ":" type                         (* 소유 상태 — 관계 선언 *)
        | KW_COMPUTED name ":" type "=" expr    (* 계산값 *)
        | KW_EXTERNAL name ":" type ;           (* 입력값 *)
```

- 소유 상태만 품질의 "관리 대상 1개 이상"에 든다(1판 `owned`와 같다).
- 예: `비밀번호: 사용자 → 문자열`, `입력 문지기강도: {엄격, 표준, 가벼움}`, `계산 개수: 수 = 보관수(목록)`.

### 5-2. 타입 매개변수 — `typeParameters[i]`

```ebnf
typeParameter = name ;
```

1판과 같다(중복 이름은 지금 검사 그대로 결격). 보이는 모습의 개념 머리 `개념 제목 [타입, …]`이 이 칸이다.

### 5-3. 행동 선언 — `actions.signatures[i]`

```ebnf
signature = name "(" [ param { "," param } ] ")" ARROW branch { "|" branch } ;
param     = name ":" type                       (* 이름: 타입 *)
          | type ;                              (* 타입만 — 이름 다음이 ":"가 아니면 이 갈래 *)
branch    = KW_FAILURE STRING                   (* 실패 "사유" *)
          | name [ "(" type ")" ] ;             (* 결과 이름, 값이 있으면 이름(타입) *)
```

- 결과 이름은 자유다(`완료`, `맞음`, `틀림` / `done`, `match` …). **실패가 아닌 갈래가 하나 이상** 있어야 한다 — 없으면 `E_NO_SUCCESS_BRANCH`(첫 갈래 자리).
- 같은 결과 이름이나 같은 사유(NFC)가 두 번 나오면 `E_DUPLICATE_BRANCH`(두 번째 자리) [D12].
- 행동의 인자 개수는 매개변수 수다.

### 5-4. 허용 — `actions.allow[i]`

```ebnf
allow = call [ KW_WHERE ":" cond ] ;
```

ko `확인(u, p) 조건: 잠김(u) = 거짓` · en `확인(u, p) where: 잠김(u) = false`.

### 5-5. 제한 — `actions.restrict[i]`

```ebnf
restrict = KW_FORBID call [ KW_WHERE ":" cond ]
         | call KW_WHERE ":" cond ARROW KW_FAILURE STRING ;
```

ko `금지 다음방문까지저장하기(검색어)`, `설정(u, p) 조건: 비밀번호(u) ≠ 없음 → 실패 "이미 있음"`.

### 5-6. 불변 — `principle.immutableRules[i]`

```ebnf
immutable  = KW_ALWAYS ":" cond
           | afterEvent ":" cond ;
afterEvent = event KW_AFTER                     (* ko: 사건 뒤 *)
           | KW_AFTER event ;                   (* en: after 사건 *)
```

ko `설정(u, p) 뒤: 비밀번호(u) = p` · en `after 설정(u, p): 비밀번호(u) = p`. 사건은 하나다.

### 5-7. 작동 원리 — `principle.operationalPrinciple`

2판은 **문자열 배열**이다. 원소 하나가 장면 한 줄이다(Q8 (a)). 문자열 하나도 받고, 그때 칸 경로에 색인이 없다 [D46].

```ebnf
scene = event { KW_AFTER event }                (* ko: 가 뒤 나 뒤 다 → 결과 *)
      | { KW_AFTER event "," } event ;          (* en: after 가, after 나, 다 → 결과 *)
```

- 앞 사건들이 적힌 순서대로 먼저 일어나고, 마지막 사건이 지켜보는 장면이다(계획 3-1 아래 주). ko `뒤` 하나가 en `after …,` 하나와 짝이다.
- **마지막 사건은 결과를 꼭 적는다** — 없으면 `E_SYNTAX`(`→` 필요). 앞 사건의 결과는 적어도 되고 생략하면 실패 아닌 결과다 [D10].
- 마지막 호출이 상태면 결과 자리는 그 상태의 값이다(`색(d) → 노랑`). 문법은 같다.
- **첫 형식 줄이 목적 장면**이다. 기준 줄(6-3)이 섞여 있으면 기준 줄은 장면으로 세지 않는다 [D15]. 형식 장면이 하나도 없으면 품질의 "no operational principle"이다.

### 5-8. 개념 문서에서 막는 것

- 점 붙은 이름 `가.나` → `E_DOTTED_NAME` (모든 형식 칸). `@이름표` → `E_AT_REFERENCE`. 개념 사이 연결은 기능의 맞물림에 쓴다(계획 3-2의 4).
- 상태 이름(소유·계산·입력)과 행동 이름은 합쳐서 유일하다. 겹치면 뒤 선언에 `E_DUPLICATE_DECLARATION` [D13] — 맞물림 대조가 이름 하나로 선언 하나를 찾게 한다.
- 선언된 행동·상태를 부를 때 인자 개수가 다르면 `W_ARITY`(경고) [D27].

## 6. 판정 이름과 기준 줄

### 6-1. 선언된 이름

개념의 **선언된 이름** = `state.managed`의 형식 항목이 선언한 이름(소유·계산·입력) ∪ `actions.signatures`의 행동 이름.
타입 매개변수·타입 이름·결과 이름·매개변수 이름은 선언된 이름이 아니다.

### 6-2. 판정 이름 [D14]

규칙 다섯 칸의 형식 항목에서 다음 이름이 **판정 이름**이다(계획 3-2의 7).

1. 호출 머리 `f(…)`인데 `f`가 선언된 이름이 아니다 — `설정(u, p) 조건: 충분히강함(p)`의 `충분히강함`.
2. 조건 자리에 비교 없이 혼자 선 이름인데, 선언된 상태도 아니고 같은 항목의 자리 표시도 아니다.
   자리 표시 = 같은 항목에서 호출 인자·결과 값 자리에 나온 이름, `모든`이 묶은 이름.

판정 이름이 아닌 것: 결과 이름, 타입 이름, 인자와 비교 양쪽의 이름(자리 표시나 값 — `u`, `접수`), `참`·`거짓`·`없음`.
**내장 함수는 없다.** `개수(목록)`처럼 선언하지 않은 호출은 모두 판정 이름이다.

### 6-3. 기준 줄

```ebnf
criterion = "plain: " name ":" TEXT ;
```

- 원문이 정확히 `plain: `(7글자)로 시작하는 항목이다. 접두어 뒤 공백을 건너뛰고 이름 하나, 공백 0개 이상, `:` 하나, 나머지 글.
  나머지 글은 앞뒤 공백을 뺀 뒤 비어 있지 않고 줄 바꿈이 없다(한 줄) [D16]. 이름은 이름 규칙(2-4, 3-3)을 따른다.
- 글은 평문이다 — 토큰으로 나누지 않고 예약어 검사도 하지 않는다. 다른 개념 이름표 찾기(8-2)는 받는다(규칙 칸의 항목이므로).
- `plain: `은 저장 표시라 ko·en이 같다. 기준 줄은 규칙 다섯 칸 어디에 두어도 된다. 그 이름을 처음 부르는 항목 바로 뒤에 두기를 권한다(검사하지 않음) [D15].

### 6-4. 규칙

| 상황 | 오류 (모두 결격) | 칸 · 위치 |
| --- | --- | --- |
| 판정 이름에 기준 줄이 없다 | `E_CRITERION_MISSING` | 그 이름을 처음 부른 자리 하나 — 칸 순서(상태 → 허용 → 제한 → 불변 → 작동 원리), 칸 안 색인, 항목 안 글자 순 [D17] |
| 기준 줄의 이름을 부르는 형식 항목이 없다 (선언된 이름의 기준 줄 포함) | `E_CRITERION_UNUSED` | 그 기준 줄의 이름 첫 글자 |
| 같은 이름의 기준 줄이 둘 이상 | `E_CRITERION_DUPLICATE` | 두 번째부터, 이름 첫 글자 |
| `plain: `으로 시작하지만 기준 줄 모양이 아니다 | `E_PLAIN_NOT_CRITERION` | 8 (접두어 뒤 첫 글자) |

- 규칙 다섯 칸의 평문은 기준 줄뿐이다. 존재 이유(`purpose.*`)·설명(`description.*`)·`actions.interaction`은 규칙 칸이 아니라 평문 그대로다(Q2 (b)).
- 기준 줄은 품질의 "강제 규칙 1개 이상"·"작동 원리"에 세지 않는다.
- 규칙 다섯 칸이나 행동 선언에 문법 오류가 하나라도 있으면 이 표의 검사를 하지 않는다 — 깨진 선언이 판정 이름을 잘못 늘리거나 부름을 놓치지 않게, 고친 뒤 다시 본다 [D17].

## 7. 기능 문서 (구현 Phase 2, 문법은 Phase 1 파서에 함께)

### 7-1. 칸

계획 3-4의 칸에 `notationLanguage`를 더한다 — 3-5가 예약어 언어 검사를 기능에도 걸기 때문이다 [D22]. 새 칸은 `notationVersion: 2`일 때만 쓴다.

| 칸 | 문법 · 뜻 |
| --- | --- |
| `notationVersion` · `notationLanguage` | `2` · `"ko"`\|`"en"` (3-4) |
| `purpose` | 평문 (사용자가 보는 결과) |
| `conceptNames` | `{ 이름: 이름표 }`. 열쇠는 이름(2-4, 3-3 — 띄어쓰기·예약어 안 됨), 값은 `concepts` 안의 이름표(Q6 (a)) |
| `syncs[i].name` | 평문 한 줄, 띄어쓰기 허용, 기능 안에서 유일(앞뒤 공백 뺀 NFC 값) |
| `syncs[i].when` | `event` (4-4) — 사건 하나 |
| `syncs[i].where` (선택) | `cond` (4-3) |
| `syncs[i].then[j]` | `call` (4-1) — 하나 이상 |
| `operationalPrinciple[i]` | `scene` (5-7) |
| `status` · `sources` | 개념과 같은 뜻(Q5 (a)) — 문법 밖 |

모두 **기능 모드**로 읽는다. 기능의 형식 항목은 접두어가 없다. 기능에는 판정 이름이 없으므로(7-4) 기준 줄도 없다 — `plain: ` 항목은 `E_PLAIN_IN_FEATURE` [D23].

### 7-2. 맞물림의 뜻

- `언제:`의 사건에 나온 이름(인자, 결과 값)은 그 사건의 값에 묶인다. 결과를 생략하면 실패 아닌 결과에만 발동한다(계획 3-2의 3).
- `조건:`의 이름 묶기 [D25]:
  1. `언제:`에서 묶인 이름은 그 값이다.
  2. 쓰는 개념의 상태·행동 선언에 나온 값 모음 `{…}`의 낱말은 상수다.
  3. 그 밖에 처음 나온 이름(인자·비교 자리)은 **조건을 만족하는 값마다** `그러면:`을 한 번씩 실행한다는 뜻이다. 만족하는 값이 없으면 실행하지 않는다.
  4. 비교 없이 혼자 선 이름은 1에서 묶인 것이어야 한다 — 아니면 `E_UNBOUND_NAME`.
- `그러면:`의 이름은 1·2·3으로 묶인 것이거나 값(2-5)이어야 한다 — 아니면 `E_UNBOUND_NAME`.
- `그러면:` 호출이 여럿이면 적힌 순서를 보여 주되, 순서가 약속이면 기능 작동 원리에 밝힌다.

### 7-3. 기능 작동 원리

`scene` 문법 그대로(5-7), 기능 모드. 호출은 모두 `이름.행동(…)` 또는 `이름.상태(…)`다. 첫 줄이 목적 장면이다. 자리 표시(`c`, `g`)는 묶기 검사를 하지 않는다.

### 7-4. 맞물림 대조와 모양 (계획 3-5)

| 검사 | 오류 (결격) | 위치 |
| --- | --- | --- |
| 점 앞 이름이 `conceptNames`에 없다 | `E_UNDECLARED_NAME` "선언되지 않은 이름 X" | 점 앞 이름 |
| `conceptNames`의 값이 `concepts`에 없다 | `E_NAME_NOT_IN_CONCEPTS` | 칸 `conceptNames.<이름>`, 1 |
| `conceptNames` 열쇠가 이름 규칙에 맞지 않는다 | `E_BAD_CONCEPT_NAME` | 칸 `conceptNames.<이름>`, 1 |
| 점 뒤 이름이 그 개념의 행동·상태가 아니다 | `E_UNKNOWN_MEMBER` | 점 뒤 이름 |
| 인자 개수가 행동의 매개변수 수·상태의 인자 개수(4-2)와 다르다 | `E_ARITY` | 호출 첫 글자 |
| `언제:`·`그러면:`의 호출이 행동이 아니다 / `조건:`의 호출이 상태가 아니다 | `E_NOT_ACTION` / `E_NOT_STATE` [D24] | 점 뒤 이름 |
| 점 없는 호출 (기능은 쓰는 개념의 행동·상태만 부른다 — 계획 3-4) | `E_UNDOTTED_CALL` [D23] | 호출 머리 |
| 맞물림 이름이 비었거나 겹친다 | `E_SYNC_NAME` | `syncs[i].name`, 1 |
| `그러면:`이 비었다 | `E_EMPTY_THEN` | `syncs[i].then`, 1 |
| 같은 맞물림이 여러 기능에 있다 | `W_SYNC_REPEATED` (경고) | `syncs[i].name`, 1 |

- 쓰는 개념의 선언은 그 개념 문서의 행동 선언과 상태 형식 항목에서 읽는다. 쓰는 개념이 1판이면 1판 형식 항목에서 같은 방식으로 읽는다(평문 상태는 선언으로 세지 않는다).
- "같은 맞물림" = 점 앞 이름을 이름표로 바꾼 `언제`·`조건`·`그러면`의 내부 표시가 모두 같다 [D44].
- 같은 종류·같은 이름의 오류는 항목마다 처음 자리 하나만 낸다.

## 8. 2판 JSON 칸과 형식/평문 판별

### 8-1. 판별

| 문서 | 규칙 다섯 칸의 항목 | 행동 선언 · 타입 매개변수 | 접두어 길이 |
| --- | --- | --- | --- |
| 판 표시 없음 | 모두 평문 | 있으면 판 표시 필요(지금 결격 그대로) | 0 |
| 1판 | `formal: ` → 형식(뗀 글), `plain: ` → 평문(뗀 글), 그 밖 → 평문 — **지금 그대로** | 형식 | 8 · 7 · 0 |
| 2판 | `plain: ` → 기준 줄(6-3), `formal: `으로 시작 → `E_LEGACY_PREFIX` [D18], 그 밖 → **형식** | 형식 (`formal: `으로 시작하면 `E_LEGACY_PREFIX`) | 7 · 0 |

규칙 다섯 칸은 `state.managed`, `actions.allow`, `actions.restrict`, `principle.immutableRules`, `principle.operationalPrinciple`이다(계획 3-3).

### 8-2. 2판 개념의 칸 (계획 3-3)

| 칸 | 2판 | 어기면 |
| --- | --- | --- |
| `notationVersion` | `2` | — |
| `notationLanguage` | `"ko"` \| `"en"`, 지문에 넣지 않는다 | `E_LANGUAGE` |
| 규칙 다섯 칸 | 8-1 | 5·6절 오류 |
| `principle.operationalPrinciple` | 문자열 배열(문자열 하나도 받음), 5-7 | — |
| `actions.signatures`, `typeParameters` | 5-2·5-3 | 5절 오류 |
| `purpose.*`, `description.*` | 평문 | 아래 "다른 개념을 가리키지 않음" |
| `actions.interaction` | 평문, "이 개념이 다루지 않는 것"만 이름 없이(Q4 (a)) | 아래 "다른 개념을 가리키지 않음" |
| `relations.related` | 비운다(Q4 (a)) | 아래 "다른 개념을 가리키지 않음" |
| `atomic` | 쓰지 않는다(Q3) | `E_ATOMIC_V2` |
| `sync` | 쓰지 않는다 — 맞물림은 기능에 | `E_SYNC_IN_CONCEPT` |
| `category` | `feature`를 쓰지 않는다(Q7 (a)) | `E_CATEGORY_FEATURE` (`category[i]`) |

**다른 개념을 가리키지 않음 — 검사 칸** (`concept-scope` 불변 4, 2026-12-24 정착):

- 검사하는 칸은 다음뿐이다. 설명(`description.*`) · 목적(`purpose.*`) · 관리 대상(`state.managed`) · 행동(`actions.signatures`) ·
  규칙(`actions.allow`·`actions.restrict`·`principle.immutableRules`) · 작동 원리(`principle.operationalPrinciple`) · 상호작용(`actions.interaction`) · 관련 개념 목록(`relations.related`).
  다른 개념이 나오면 `E_CONCEPT_REFERENCE`(결격), 위치는 그 이름표·점 붙은 이름이 나온 자리.
- **근거(`sources`)는 검사하지 않는다.** `concept-provenance` 불변 4가 결정 근거에 "기댄 개념"을 밝히라고 요구하고, 근거는 약속(지문)에도 들지 않는다. 계획 3-5의 "어느 칸이든"과 다르다(13절).
  위 목록에 없는 칸(제목·별칭·코드 연결·`principle.tradeoffs`·`lifecycle`·`relations.prev`·`next`)도 보지 않는다.
- **자기 참조는 허용한다** — 자기 이름표는 어느 칸에 나와도 참조로 세지 않는다. 다른 개념의 값은 타입 매개변수처럼 무엇인지 모른 채 받는다.
- 형식 항목(관리 대상·행동·규칙·작동 원리)에서는 점 붙은 이름(`E_DOTTED_NAME`)과 `@이름표`(`E_AT_REFERENCE`)로 가린다. 다른 개념의 이름표와 같은 낱말(`post`)이 이름으로 나와도 그 문서의 이름이다.
  평문 칸·기준 줄의 글·관련 개념 목록은 1판처럼 이름표 경계로 찾는다 [D47].
  영문자·숫자·붙임표가 바로 앞뒤에 없으면 독립된 이름표로 본다. 예를 들어 다른 개념의 이름표가 `user`라면
  `The user can cancel`은 일반 명사로 썼어도 걸리고 `users`나 `user-name`은 이 이름표로 걸리지 않는다.
  일반 명사는 문맥에 맞게 풀어 쓰고, 실제 사건 연결은 기능의 맞물림으로 옮긴다.

### 8-3. 1판 문서

- 읽기·문법·검사는 지금 그대로(부록 A). `atomic`·`sync`·분류 `feature`도 읽는다.
- 1판과 판 표시 없는 문서는 기존 참조 결격 규칙을 유지한다. 이미 결격인 참조는 경고로 되풀이하지 않는다.
  `W_V1_REFERENCE`는 설명·목적·평문 항목·상호작용·관련 목록의 다른 이름표와, 행동 선언·형식 항목·`sync`의 명시 참조를 알린다.
  설명과 목적은 해당 개념의 말로 풀고, 관련 목록은 비우며, 사건 연결은 기능의 맞물림으로 옮긴다. 근거 칸은 검사하지 않는다.
- `notationVersion: 1`인 문서의 품질 검사에서는 평문 항목, `atomic`·`sync` 칸, `feature` 분류도 경고한다.
  판 표시 없는 문서에는 이 네 경고를 추가하지 않는다. 이전 경고는 문서를 바꾸거나 승격을 막지 않는다.
- 1판·판 표시 없는 문서에 `notationLanguage`나 배열 작동 원리가 있으면 `E_V1_FIELD`(결격) — 1.27.x가 읽지 못하는 모양이라 새 엔진도 쓰지 않는다(계획 4-0 규칙 1). 읽기는 막지 않는다 [D29].

### 8-4. 판을 올릴 때의 접두어 뒤집기 [D30]

1판(또는 판 표시 없음) 문서를 같은 쓰기에서 2판으로 올릴 때, 규칙 다섯 칸에서 **올리기 전 같은 칸에 같은 원문으로 있던 항목**만 뒤집는다(지금 `escapeLegacyMarkers`의 2판 짝).

| 올리기 전 (1판 읽기) | 2판 원문 |
| --- | --- |
| 형식 `formal: X` | `X` |
| 평문 (`plain: X`이면 뗀 `X`, 접두어 없으면 원문 `X`) | `plain: X` — 기준 줄 모양이 아니면 `E_PLAIN_NOT_CRITERION`으로 남는다 |
| 판 표시 없음의 항목 `X` | `plain: X` |

새로 쓰거나 고친 항목은 쓴 그대로 2판으로 읽는다. 1판 작동 원리 문자열 하나는 배열 한 원소로 옮긴다.

## 9. 오류

### 9-1. 위치

- 오류 하나 = `{ field, position, message }`, 보일 때는 `칸경로:위치 — 메시지`(지금 `describeNotationIssue`).
- **칸 경로**: 개념 `state.managed[0]`, `actions.allow[2]`, `actions.restrict[0]`, `principle.immutableRules[1]`, `principle.operationalPrinciple[0]`(문자열 하나면 `principle.operationalPrinciple`), `actions.signatures[0]`, `typeParameters[0]`, 문서 칸(`notationLanguage`, `atomic`, `sync`, `category[0]` …).
  기능 `syncs[0].when`, `syncs[0].where`, `syncs[0].then[1]`, `syncs[0].name`, `syncs[0].then`, `operationalPrinciple[0]`, `conceptNames.<이름>`, `notationLanguage`.
- **위치**: 저장된 원문(접두어 포함)에서 1부터 세는 UTF-16 코드 단위 — `1 + 접두어 길이 + 토큰 위치`. 1판과 같다 [D7]. 입력 끝에서 실패하면 원문 길이 + 1. 문서 칸 오류와 항목 전체 오류는 1.
- 항목마다 문법 오류는 처음 하나만 낸다(1판과 같다) [D8].

### 9-2. 검사 순서 [D8]

1. 문서 칸: `notationVersion`·`notationLanguage`·`E_V1_FIELD`·`atomic`·`sync`·`category`, 1판의 타입 매개변수·`sync` 이름 중복.
2. 항목 (칸 순서: 상태 → 허용 → 제한 → 불변 → 작동 원리 → 행동 선언 → 타입 매개변수, 기능은 `syncs[i]`의 언제 → 조건 → 그러면 → 작동 원리). 항목 안에서는
   `E_LEGACY_PREFIX` → 토큰 나누기(`E_TOKEN`) → 미리 보기(`E_AT_REFERENCE`·`E_LEGACY_WORD`·`E_KEYWORD_LANGUAGE` 가운데 가장 앞 자리) → 문법(`E_DOTTED_NAME`·`E_RESERVED_AS_NAME`·`E_SPACE_IN_NAME`·`E_SYNTAX`·`E_NESTING`·`E_EMPTY_REASON`) → 항목 뒤 검사(`E_NO_SUCCESS_BRANCH`·`E_DUPLICATE_BRANCH`).
3. 선언 중복(`E_DUPLICATE_DECLARATION`), 기준 줄과 판정 이름(6-4), 기능의 맞물림 대조(7-4).
4. 다른 개념 참조(`E_CONCEPT_REFERENCE`, 지금처럼 `conceptReference`가 낸다).
5. 경고(`W_*`)는 결격과 따로 낸다 — 결격은 지금처럼 쓰기와 승격을 막고, 경고는 막지 않는다 [D40].

### 9-3. 오류 종류

"판" 칸: 1 = 1판 문서에도, 2 = 2판 문서만, 기능 = 2판 기능만. ko·en 메시지의 `X`·`Y`에 예약어를 넣을 때는 **문서 언어 표의 철자**를 쓴다.

| 코드 | 구분 | 판 | ko 메시지 | en 메시지 |
| --- | --- | --- | --- | --- |
| `E_TOKEN` | 결격 | 1·2 | 올바른 토큰 필요 | Expected token |
| `E_SYNTAX` | 결격 | 1·2 | `X` 필요 (X: 식별자, 입력 끝, 비교 연산자, `)`, `→`, `뒤` …) | Expected `X` |
| `E_NESTING` | 결격 | 1·2 | 중첩이 너무 깊습니다 | Nesting is too deep |
| `E_EMPTY_REASON` | 결격 | 1·2 | 사유 문자열 필요 | Expected reason |
| `E_RESERVED_AS_NAME` | 결격 | 2 | 예약어 `X`는 이름으로 쓸 수 없습니다 | Reserved word `X` cannot be a name |
| `E_KEYWORD_LANGUAGE` | 결격 | 2 | `X`는 en 표의 예약어입니다 — 이 문서(ko)는 `Y` | `X` is a reserved word of the ko table — this document (en) uses `Y` |
| `E_LEGACY_WORD` | 결격 | 2 | 1판 낱말 `X` — 2판은 `Y` | Version 1 word `X` — use `Y` |
| `E_AT_REFERENCE` | 결격 | 2 | 2판에는 @이름표가 없습니다 — 개념 사이 연결은 기능의 맞물림에 적습니다 | Version 2 has no @slug — connections between concepts belong in a feature's sync |
| `E_LEGACY_PREFIX` | 결격 | 2 | 2판에는 formal: 접두어가 없습니다 | Version 2 has no formal: prefix |
| `E_DOTTED_NAME` | 결격 | 2 | 개념 문서에는 점 붙은 이름(`X.Y`)을 쓸 수 없습니다 — 개념 사이 연결은 기능의 맞물림에 적습니다 | A concept cannot use a dotted name (`X.Y`) — connections between concepts belong in a feature's sync |
| `E_SPACE_IN_NAME` | 결격 | 2 | 이름에는 띄어쓰기를 쓸 수 없습니다 — 붙여 씁니다 | Names cannot contain spaces |
| `E_NO_SUCCESS_BRANCH` | 결격 | 2 | 실패가 아닌 결과가 하나 이상 필요합니다 | Expected at least one non-failure result |
| `E_DUPLICATE_BRANCH` | 결격 | 2 | 같은 결과 갈래가 두 번 있습니다 | Duplicate result branch |
| `E_DUPLICATE_DECLARATION` | 결격 | 2 | 같은 이름의 상태·행동이 이미 있습니다: `X` | Duplicate state or action name: `X` |
| `E_CRITERION_MISSING` | 결격 | 2 | 판정 이름 `X`의 기준 줄이 없습니다 — plain: `X`: 한 문장 | Judgment `X` has no criterion line — plain: `X`: one sentence |
| `E_CRITERION_UNUSED` | 결격 | 2 | 기준 줄 `X`를 부르는 형식 항목이 없습니다 | No formal entry uses criterion `X` |
| `E_CRITERION_DUPLICATE` | 결격 | 2 | 판정 이름 `X`의 기준 줄이 이미 있습니다 | Duplicate criterion line for `X` |
| `E_PLAIN_NOT_CRITERION` | 결격 | 2 | 2판 규칙 칸의 평문은 판정 이름의 기준 줄(plain: 이름: 문장)뿐입니다 | Plain entries in version 2 rule fields must be criterion lines (plain: name: sentence) |
| `E_LANGUAGE` | 결격 | 2·기능 | 2판 문서에는 notationLanguage("ko" 또는 "en")가 필요합니다 | Version 2 documents require notationLanguage ("ko" or "en") |
| `E_V1_FIELD` | 결격 | 1 | 1판 문서에는 notationLanguage·여러 줄 작동 원리를 쓰지 않습니다 | Version 1 documents cannot use notationLanguage or a multi-line principle |
| `E_ATOMIC_V2` | 결격 | 2 | 2판 개념에는 atomic이 없습니다 — 모든 개념은 독립입니다 | Version 2 concepts have no atomic flag |
| `E_SYNC_IN_CONCEPT` | 결격 | 2 | 2판 개념에는 맞물림(sync) 칸이 없습니다 — 기능의 맞물림에 적습니다 | Version 2 concepts have no sync — put it in a feature |
| `E_CATEGORY_FEATURE` | 결격 | 2 | 2판 개념은 분류 feature를 쓰지 않습니다 — behavior로 씁니다 | Version 2 concepts cannot use category feature — use behavior |
| `E_CONCEPT_REFERENCE` | 결격 | 2 | 다른 개념 `X`를 가리킵니다 — 개념 사이 연결은 기능의 맞물림에 적습니다. 이름표와 겹친 일반 낱말이면 뜻을 유지해 바꿔 쓰세요 | References concept `X` — connections between concepts belong in a feature's sync. If an ordinary word matches the slug, rephrase it without changing its meaning |
| (1판 참조 결격 · 이름 중복 · 판 표시 필요 · 미등록 참조) | 결격 | 1 | 지금 그대로 | 지금 그대로 |
| `W_V1_REFERENCE` (규칙·사건 연결) | 경고 | 1·판 표시 없음 | 2판으로 옮길 때 `X` 참조를 기능의 맞물림으로 뺍니다 | Move the reference to `X` into a feature's sync when upgrading to version 2 |
| `W_V1_REFERENCE` (설명·목적) | 경고 | 1·판 표시 없음 | 2판으로 옮길 때 `X` 이름표 없이 뜻을 풀어 씁니다 | Rephrase without the slug `X` when upgrading to version 2 |
| `W_V1_REFERENCE` (행동 선언) | 경고 | 1 | 2판으로 옮길 때 `X` 참조를 독립된 타입으로 바꿉니다 | Replace the reference to `X` with an independent type when upgrading to version 2 |
| `W_V1_REFERENCE` (상호작용) | 경고 | 1·판 표시 없음 | 2판으로 옮길 때 `X` 이름표 없이 역할 경계만 적습니다 | Describe the boundary without the slug `X` when upgrading to version 2 |
| `W_V1_REFERENCE` (관련 목록) | 경고 | 1·판 표시 없음 | 2판으로 옮길 때 `X` 참조를 지우고 관련 개념 목록을 비웁니다 | Remove `X` and clear the related concepts list when upgrading to version 2 |
| `W_V1_PLAIN` | 경고 | 1 | 2판으로 옮길 때 평문을 형식으로 쓰고 판단 기준만 이름을 붙여 평문으로 남깁니다 | When upgrading to version 2, formalize this entry and keep only named judgment criteria in prose |
| `W_V1_ATOMIC` | 경고 | 1 | 2판으로 옮길 때 atomic 칸을 지웁니다 | Remove the atomic field when upgrading to version 2 |
| `W_V1_SYNC` | 경고 | 1 | 2판으로 옮길 때 사건 연결을 기능의 맞물림에 적고 sync 칸을 지웁니다 | Remove the sync field after moving event links to a feature's syncs when upgrading to version 2 |
| `W_V1_CATEGORY_FEATURE` | 경고 | 1 | 2판으로 옮길 때 feature 분류를 behavior로 바꿉니다 | Replace category feature with behavior when upgrading to version 2 |
| `W_ARITY` | 경고 | 2 | `X`는 인자 n개를 받습니다 (m개) | `X` takes n arguments (got m) |
| `E_PLAIN_IN_FEATURE` | 결격 | 기능 | 기능에는 평문 항목을 쓰지 않습니다 | Features have no plain entries |
| `E_UNDECLARED_NAME` | 결격 | 기능 | 선언되지 않은 이름 `X` | Undeclared name `X` |
| `E_NAME_NOT_IN_CONCEPTS` · `E_BAD_CONCEPT_NAME` | 결격 | 기능 | `X`의 이름표 `Y`가 concepts에 없습니다 · 부르는 이름 `X`가 이름 규칙에 맞지 않습니다 | Slug `Y` of `X` is not in concepts · `X` is not a valid name |
| `E_UNKNOWN_MEMBER` | 결격 | 기능 | `X`(이름표 `S`)에 `Y`라는 행동·상태가 없습니다 | `X` (`S`) has no action or state `Y` |
| `E_ARITY` | 결격 | 기능 | `X.Y`는 인자 n개를 받습니다 (m개) | `X.Y` takes n arguments (got m) |
| `E_NOT_ACTION` · `E_NOT_STATE` | 결격 | 기능 | 언제·그러면에는 행동을 · 조건에는 상태를 부릅니다 | when/then must call an action · where must read a state |
| `E_UNDOTTED_CALL` | 결격 | 기능 | 기능은 쓰는 개념의 행동·상태만 부릅니다 — 이름.행동(…) | Features only call actions or states of used concepts — name.action(…) |
| `E_UNBOUND_NAME` | 결격 | 기능 | 이름 `X`가 언제·조건에서 묶이지 않았습니다 | Name `X` is not bound by when or where |
| `E_SYNC_NAME` · `E_EMPTY_THEN` | 결격 | 기능 | 비어 있거나 중복된 이름입니다 · 호출이 하나 이상 필요합니다 | Empty or duplicate name · Expected at least one call |
| `W_SYNC_REPEATED` | 경고 | 기능 | 같은 맞물림이 기능 `Y`에도 있습니다 | The same sync also appears in feature `Y` |

## 10. 언어 무관 내부 표시 (`ir`)

### 10-1. 제약

- `ir`은 파서의 **새 출력**이다. 1판 항목도 `ir`을 낸다(5판이 1판 문서도 지문 내므로).
- 1판 항목의 `normalized`(토큰 값을 공백 하나로 이은 것 — 이름 NFC, 문자열 원문)는 **지금과 같다**. 4판 `contractHash`·`sameContractHash`는 손대지 않는다(계획 4-0 규칙 2). Phase 1 시험에 4판 지문 고정값(1판 형식 항목이 든 견본의 4판 지문 = 1.27.1 값)을 둔다.
- 2판 항목의 `normalized`도 같은 규칙으로 낸다. 4판 함수가 2판 문서에서 터지지 않게 하려는 것뿐이고 값에 호환 약속은 없다.
- 5판 지문(Phase 3)은 형식 항목 자리에 `ir`을 넣기를 권한다(4판의 `{ formal: normalized }` 자리). `notationLanguage`·`notationVersion`은 넣지 않는다.

### 10-2. 철자 [D31]

- `ir`은 아래 틀이 내는 토큰을 **공백 한 칸**으로 잇는다(앞뒤 공백 없음).
- 이름: NFC 값. 예약어: `#` + 내부 이름(`#KW_AFTER`) — `#`는 이름에 올 수 없어 이름과 겹치지 않는다.
- 문자열: `JSON.stringify(JSON.parse(원문).normalize('NFC'))`. 수: 원문. 1판 `@이름표`: 원문.
- 기호: `→ ≠ ≤ ≥`(ASCII 철자도 이것으로), 그 밖의 기호는 그대로. 속함은 `#KW_IN`.

### 10-3. 구성별 틀

| 구성 | `ir` |
| --- | --- |
| 값 `참 거짓 없음` / `true false none` / 1판 `true false null` | `#KW_TRUE` `#KW_FALSE` `#KW_NONE` |
| 호출 `f(a, b)` · 점 붙은 호출 `가.f(a)` | `f ( a , b )` · `가 . f ( a )`. 인자가 없으면 `f ( )` |
| 타입 | 토큰 차례 그대로, 화살표는 `→` |
| 비교 `a op b` | `a op b` (op: `=` `≠` `<` `≤` `>` `≥` `#KW_IN`) |
| 아님 · 그리고 · 또는 · 괄호 | `#KW_NOT c` · `c #KW_AND d` · `c #KW_OR d` · `( c )` |
| 모든 | `#KW_FORALL x #KW_IN e : c` |
| 결과 | 실패 `#KW_FAILURE "사유"`, 이름 `n`, 이름(값) `n ( v )`, 1판 `success(값)` `#KW_SUCCESS ( v )` |
| 사건 | `call`, 결과가 있으면 `call → outcome`. **결과 생략 · 1판 결과 없음 · 1판 `-> success`는 모두 `call`** [D32] |
| 상태 | `n : T` · `#KW_COMPUTED n : T = e` · `#KW_EXTERNAL n : T` |
| 행동 선언 | `f ( p , … ) → b \| …`. 매개변수 `n : T` 또는 `T`. 갈래 `#KW_FAILURE "사유"`, `n`, `n ( T )`, 1판 `success` `#KW_SUCCESS`, `success(T)` `#KW_SUCCESS ( T )` |
| 허용 | `call`, 조건이 있으면 `call #KW_WHERE : c` (1판 `call if c`도) |
| 제한 | `#KW_FORBID call [ #KW_WHERE : c ]` · `call #KW_WHERE : c → #KW_FAILURE "사유"` |
| 불변 | `#KW_ALWAYS : c` · `#KW_AFTER e : c` (ko `e 뒤: c`, en·1판 `after e: c`) |
| 장면 | `#KW_AFTER e1 , #KW_AFTER e2 , … , eN` (사건 하나면 `eN`). 1판 `after e1: e2`는 `#KW_AFTER e1 , e2` [D33] |
| 타입 매개변수 | NFC 이름 |
| 기준 줄 | `#KW_CRITERION n : "글"` (글은 앞뒤 공백을 뺀 NFC 값을 JSON 문자열로) |
| 맞물림 언제 · 조건 · 그러면 | 사건 · 조건 · 호출 틀 그대로 |

### 10-4. 같은 문자열이 되는 규칙

1. **언어**: 두 2판 문서가 ① 항목 예약어(같은 내부 이름의 ko·en 짝), ② 기호 철자(`->`/`→`, `!=`/`≠`, `<=`/`≤`, `>=`/`≥`, en `in`/`∈`), ③ 토큰 사이 공백, ④ `뒤`의 자리(ko는 사건 뒤, en은 `after`로 사건 앞 — 장면에서는 `after …,`)만 다르면 모든 형식 항목의 `ir`이 같다.
   `notationLanguage`는 지문 밖이므로 "언어만 다른 두 문서"의 5판 지문이 같다.
2. **1판 → 2판**: 1판 형식 항목을 10-5 표의 "같음" 줄대로 옮긴 2판 항목은 `ir`이 같다.
3. **이름은 내용이다**: 이름(상태·행동·결과·자리 표시)이 다르면 다른 문자열이다. ko 문서를 영어 이름으로 번역하면 지문이 바뀐다.
4. **쓴 모양을 따른다** [D34]: 갈래·조건의 순서, 군더더기 괄호, `→ 완료`와 결과 생략(뜻이 같아도)은 다른 문자열이다 — 평문의 띄어쓰기를 바꾸면 지문이 바뀌는 것과 같은 규칙이다.

### 10-5. 1판 → 2판 대응표 (`notation-draft`의 바탕)

| 1판 | 2판 ko | 2판 en | `ir` |
| --- | --- | --- | --- |
| `formal: X` | `X` | `X` | 아래 줄대로 |
| 평문 `X` / `plain: X` | 형식으로 다시 쓰거나 `plain: 판정이름: 문장` | 같음 | 다름 (평문 → 형식, 계획 3-6) |
| `->` `!=` `<=` `>=` | `→` `≠` `≤` `≥` | 같음 | 같음 |
| `computed` · `external` | `계산` · `입력` | `computed` · `external` | 같음 |
| `호출 if C` | `호출 조건: C` | `호출 where: C` | 같음 |
| `forbid 호출 [if C]` | `금지 호출 [조건: C]` | `forbid 호출 [where: C]` | 같음 |
| `호출 if C -> failure "r"` | `호출 조건: C → 실패 "r"` | `호출 where: C → failure "r"` | 같음 |
| `always: C` | `항상: C` | `always: C` | 같음 |
| `after E: C` · `after E -> success: C` | `E 뒤: C` | `after E: C` | 같음 |
| `after E -> failure "r": C` | `E → 실패 "r" 뒤: C` | `after E → failure "r": C` | 같음 |
| `not` · `and` · `or` · `forall x in E:` · `a in b` | `아님` · `그리고` · `또는` · `모든 x ∈ E:` · `a ∈ b` | `not` · `and` · `or` · `forall x in E:` · `a in b` | 같음 |
| `true` · `false` · `null` | `참` · `거짓` · `없음` | `true` · `false` · `none` | 같음 |
| 작동 원리 `after E1: E2 -> failure "r"` | 배열 한 줄 `E1 뒤 E2 → 실패 "r"` | `after E1, E2 → failure "r"` | 같음 |
| 작동 원리 `after E1: E2` · `… E2 -> success` · `… E2 -> success(v)` | `E1 뒤 E2 → 완료` (결과 이름을 고른다) | `after E1, E2 → done` | 다름 |
| 사건 `E -> success(v)` | `E → 완료(v)` | `E → done(v)` | 다름 |
| 행동 선언 `f(a: T) -> success \| failure "r"` | `f(a: T) → 완료 \| 실패 "r"` | `f(a: T) → done \| failure "r"` | 다름 |
| 행동 선언 `-> success(T)` | `→ 완료(T)` | `→ done(T)` | 다름 |
| `@이름표`, `@이름표.이름` | 없음 — 기능의 맞물림으로 뺀다 | 같음 | 다름 |
| 개념 `sync` | 기능 `syncs` (5판 개념 지문에서 빠진다) | 같음 | — |
| `typeParameters` | 그대로 | 그대로 | 같음 |

- "다름" 줄은 2판이 결과 이름을 요구해서 생긴다. 그래서 행동 선언이 있는 개념(지금 저장소의 행동 선언 37개)은 형식 항목만 옮겨도 5판 지문이 바뀐다 — `migrate`의 걸림 결산(계획 3-8)이 다룬다.
- `notation-draft`가 결과 이름을 대신 고를 때 기본값은 ko `완료`, en `done`이다 [D35]. 사람이 더 나은 이름(`맞음` 등)으로 고칠 수 있다.

## 11. 견본과 반례

모두 Phase 1·2 시험이 그대로 쓸 수 있게 완결된 JSON으로 적는다. 결격 = 품질 결격(`checkConceptQuality(...).deficiencies`)과 표기 결격(`notationIssues`), 기능은 7-4 검사.

### 11-1. 개념 비밀번호 — 2판 ko (결격 0)

계획 1-2의 개념 그대로다(`다른 값` → `다른값`). 1-2의 줄만으로는 표기 결격은 0이지만, 지금 품질 하한 "강제 규칙(허용·제한·불변) 1개 이상"에 걸린다.
그래서 행동 선언에서 읽어 낸 제한·불변 한 줄씩과 근거·정의를 더했다(아래 `restrict`·`immutableRules`, 견본이 더한 줄) [D41].

```json
{
  "slug": "password",
  "category": ["behavior"],
  "title": "비밀번호",
  "notationVersion": 2,
  "notationLanguage": "ko",
  "description": { "definition": "사용자를 비밀번호로 확인한다" },
  "purpose": { "reason": "비밀번호를 아는 사람만 그 사용자로 인정해야 한다" },
  "state": { "managed": ["비밀번호: 사용자 → 문자열"] },
  "actions": {
    "signatures": [
      "설정(사용자, 비밀번호) → 완료 | 실패 \"이미 있음\"",
      "확인(사용자, 비밀번호) → 맞음 | 틀림"
    ],
    "restrict": ["설정(u, p) 조건: 비밀번호(u) ≠ 없음 → 실패 \"이미 있음\""]
  },
  "principle": {
    "immutableRules": ["설정(u, p) 뒤: 비밀번호(u) = p"],
    "operationalPrinciple": ["설정(u, p) 뒤 확인(u, p) → 맞음", "확인(u, 다른값) → 틀림"]
  },
  "sources": [{ "kind": "decision", "supports": "계획 1-2 사용자 예시" }]
}
```

### 11-2. 같은 뜻의 en (결격 0, 11-1과 `ir`이 모두 같다)

`ir`이 같음을 보이려고 이름은 그대로 두고 예약어만 en 표로, 화살표 일부는 ASCII로 썼다(10-4의 1).
실제 en 프로젝트는 이름과 사유도 영어로 쓴다(`concept-shape` "이름과 사유는 프로젝트 언어로") — 예: `set(user, password) → done | failure "already set"`. 이름이 다르므로 그때는 `ir`도 다르다(10-4의 3).

```json
{
  "slug": "password",
  "category": ["behavior"],
  "title": "비밀번호",
  "notationVersion": 2,
  "notationLanguage": "en",
  "description": { "definition": "사용자를 비밀번호로 확인한다" },
  "purpose": { "reason": "비밀번호를 아는 사람만 그 사용자로 인정해야 한다" },
  "state": { "managed": ["비밀번호: 사용자 -> 문자열"] },
  "actions": {
    "signatures": [
      "설정(사용자, 비밀번호) -> 완료 | failure \"이미 있음\"",
      "확인(사용자, 비밀번호) → 맞음 | 틀림"
    ],
    "restrict": ["설정(u, p) where: 비밀번호(u) != none → failure \"이미 있음\""]
  },
  "principle": {
    "immutableRules": ["after 설정(u, p): 비밀번호(u) = p"],
    "operationalPrinciple": ["after 설정(u, p), 확인(u, p) → 맞음", "확인(u, 다른값) → 틀림"]
  },
  "sources": [{ "kind": "decision", "supports": "계획 1-2 사용자 예시" }]
}
```

### 11-3. 두 견본의 `ir` (같은 줄은 같은 문자열)

| 칸 | `ir` |
| --- | --- |
| `state.managed[0]` | `비밀번호 : 사용자 → 문자열` |
| `actions.signatures[0]` | `설정 ( 사용자 , 비밀번호 ) → 완료 \| #KW_FAILURE "이미 있음"` |
| `actions.signatures[1]` | `확인 ( 사용자 , 비밀번호 ) → 맞음 \| 틀림` |
| `actions.restrict[0]` | `설정 ( u , p ) #KW_WHERE : 비밀번호 ( u ) ≠ #KW_NONE → #KW_FAILURE "이미 있음"` |
| `principle.immutableRules[0]` | `#KW_AFTER 설정 ( u , p ) : 비밀번호 ( u ) = p` |
| `principle.operationalPrinciple[0]` | `#KW_AFTER 설정 ( u , p ) , 확인 ( u , p ) → 맞음` |
| `principle.operationalPrinciple[1]` | `확인 ( u , 다른값 ) → 틀림` |

1판에서 같은 `ir`이 나는 항목(10-4의 2): `formal: 설정(u, p) if 비밀번호(u) != null -> failure "이미 있음"`(제한),
`formal: after 설정(u, p) -> success: 비밀번호(u) = p`(불변), `formal: 비밀번호: 사용자 -> 문자열`(상태). 행동 선언과 작동 원리는 대응이 없다(10-5).

### 11-4. 기능 글 지우기 — 2판 ko · en (결격 0)

맞물림 대조가 돌려면 쓰는 개념이 있어야 하므로 2판 개념 두 개(`post`, `comment`)를 함께 둔다. 계획 3-4의 JSON에 `notationLanguage`를 더하고, 승격 하한을 넘게 근거 하나를 넣었다(계획 예시는 `sources: []`).

```json
{
  "slug": "post",
  "category": ["behavior"],
  "title": "글",
  "notationVersion": 2,
  "notationLanguage": "ko",
  "description": { "definition": "쓰고 지울 수 있는 글" },
  "purpose": { "reason": "쓴 글을 다시 지울 수 있어야 한다" },
  "state": { "managed": ["내용: 글 → 문자열"] },
  "actions": {
    "signatures": ["쓰기(글, 문자열) → 완료", "삭제(글) → 완료 | 실패 \"없는 글\""],
    "restrict": ["삭제(g) 조건: 내용(g) = 없음 → 실패 \"없는 글\""]
  },
  "principle": {
    "immutableRules": ["삭제(g) 뒤: 내용(g) = 없음"],
    "operationalPrinciple": ["쓰기(g, s) 뒤 삭제(g) → 완료"]
  },
  "sources": [{ "kind": "decision", "supports": "문법 명세 견본" }]
}
```

```json
{
  "slug": "comment",
  "category": ["behavior"],
  "title": "댓글",
  "notationVersion": 2,
  "notationLanguage": "ko",
  "typeParameters": ["항목"],
  "description": { "definition": "어떤 항목에 다는 짧은 글" },
  "purpose": { "reason": "항목마다 의견을 남길 수 있어야 한다" },
  "state": { "managed": ["대상: 댓글 → 항목"] },
  "actions": {
    "signatures": [
      "달기(댓글, 항목) → 완료",
      "삭제(댓글) → 완료 | 실패 \"없는 댓글\"",
      "보기(댓글) → 보임(항목) | 실패 \"없는 댓글\""
    ],
    "restrict": ["보기(c) 조건: 대상(c) = 없음 → 실패 \"없는 댓글\""]
  },
  "principle": {
    "immutableRules": ["달기(c, t) 뒤: 대상(c) = t", "삭제(c) 뒤: 대상(c) = 없음"],
    "operationalPrinciple": [
      "달기(c, t) 뒤 보기(c) → 보임(t)",
      "달기(c, t) 뒤 삭제(c) 뒤 보기(c) → 실패 \"없는 댓글\""
    ]
  },
  "sources": [{ "kind": "decision", "supports": "문법 명세 견본" }]
}
```

기능 (ko):

```json
{
  "slug": "post-delete",
  "group": "board",
  "title": "글 지우기",
  "description": "",
  "concepts": ["post", "comment"],
  "codePaths": ["src/board/deletePost.ts"],
  "notationVersion": 2,
  "notationLanguage": "ko",
  "status": "red",
  "purpose": "글을 지우면 그 글에 달린 댓글도 함께 사라진다",
  "conceptNames": { "글": "post", "댓글": "comment" },
  "syncs": [
    {
      "name": "글 지우면 댓글도 지움",
      "when": "글.삭제(글)",
      "where": "댓글.대상(댓글) = 글",
      "then": ["댓글.삭제(댓글)"]
    }
  ],
  "operationalPrinciple": ["댓글.달기(c, g) 뒤 글.삭제(g) 뒤 댓글.보기(c) → 실패 \"없는 댓글\""],
  "sources": [{ "kind": "decision", "supports": "계획 3-4 예시" }]
}
```

en은 위 기능에서 두 칸만 다르다(맞물림 세 칸에는 예약어가 없어 ko와 글자까지 같다):

```json
{
  "notationLanguage": "en",
  "operationalPrinciple": [
    "after 댓글.달기(c, g), after 글.삭제(g), 댓글.보기(c) → failure \"없는 댓글\""
  ]
}
```

대조가 보는 것: `글` → `post`의 행동 `삭제`(인자 1), `댓글` → `comment`의 상태 `대상`(인자 1)·행동 `삭제`·`달기`(인자 2)·`보기`. `언제:`가 `글`을 묶고, `조건:`에 처음 나온 `댓글`은 값마다 실행, `그러면:`의 `댓글`은 묶여 있다.
작동 원리 `ir`: `#KW_AFTER 댓글 . 달기 ( c , g ) , #KW_AFTER 글 . 삭제 ( g ) , 댓글 . 보기 ( c ) → #KW_FAILURE "없는 댓글"` (ko·en 같음).

### 11-5. 반례 — 결격이 나야 한다

바꾼 곳 말고는 11-1(개념) 또는 11-4(기능)와 같다. 오류가 여럿이면 9-2 순서의 첫 오류를 적었다.

| # | 바꾼 곳 | 기대 (코드 · 칸:위치) |
| --- | --- | --- |
| C1 | `actions.allow`: `["글.삭제(글)"]` — 개념 안의 다른 개념 호출 | `E_DOTTED_NAME` · `actions.allow[0]:1` ("개념 사이 연결은 기능의 맞물림에", 계획 Phase 1 완료 기준) |
| C2 | `actions.restrict[0]`의 `조건`을 `where`로 — 두 표 섞기 | `E_KEYWORD_LANGUAGE` · `actions.restrict[0]:10` |
| C3 | 11-1 전체를 두고 `notationLanguage`만 `"en"`으로 | 첫 오류 `E_KEYWORD_LANGUAGE` · `actions.restrict[0]:10`, 이어서 `principle.immutableRules[0]:10`, `principle.operationalPrinciple[0]:10`, `actions.signatures[0]:22` |
| C4 | `actions.allow`: `["설정(u, p) 조건: 충분히강함(p)"]` — 기준 줄 없는 판정 이름 | `E_CRITERION_MISSING` · `actions.allow[0]:14` |
| C4-고침 | C4에 `"plain: 충분히강함: 여덟 글자 이상이고 글자 종류가 둘 이상이면 충분히 강하다"`를 `actions.allow` 끝에 더함 | 결격 0 |
| C5 | `principle.immutableRules` 끝에 `"plain: 잠김: 다섯 번 연달아 틀리면 잠긴다"` — 아무도 부르지 않음 | `E_CRITERION_UNUSED` · `principle.immutableRules[1]:8` |
| C6 | `actions.allow`: `["plain: 비밀번호는 안전하게 다룬다"]` | `E_PLAIN_NOT_CRITERION` · `actions.allow[0]:8` |
| C7 | `actions.allow`: `["@post.삭제(글)"]` | `E_AT_REFERENCE` · `actions.allow[0]:1` |
| C8 | `state.managed[0]`: `"formal: 비밀번호: 사용자 → 문자열"` | `E_LEGACY_PREFIX` · `state.managed[0]:1` |
| C9 | `principle.operationalPrinciple[1]`: `"확인(u, 다른 값) → 틀림"` (계획 1-2 원문) | `E_SPACE_IN_NAME` · `principle.operationalPrinciple[1]:10` |
| C10 | `actions.restrict[0]`의 `조건:`을 `if`로 | `E_LEGACY_WORD` · `actions.restrict[0]:10` |
| C11 | `actions.signatures`에 `"지우기(사용자) → 실패 \"없음\""` 더함 | `E_NO_SUCCESS_BRANCH` · `actions.signatures[2]:12` |
| C12 | `state.managed[0]`: `"조건: 사용자 → 문자열"` | `E_RESERVED_AS_NAME` · `state.managed[0]:1` |
| C13 | `principle.immutableRules`: `["항상: 모든 x in 목록: 참"]` | `E_KEYWORD_LANGUAGE` · `principle.immutableRules[0]:10` (ko는 `∈`) |
| C14 | `actions.signatures`에 `"설정(사용자) → 완료"` 더함 | `E_DUPLICATE_DECLARATION` · `actions.signatures[2]:1` |
| C15 | `"atomic": true` · `"sync": [{"name": "x", "when": "설정(u, p)", "then": ["확인(u, p)"]}]` · `"category": ["feature"]` · `notationLanguage` 지움 | 각각 `E_ATOMIC_V2` · `atomic:1`, `E_SYNC_IN_CONCEPT` · `sync:1`, `E_CATEGORY_FEATURE` · `category[0]:1`, `E_LANGUAGE` · `notationLanguage:1` |
| C16 | `actions.interaction`: `"댓글은 comment가 다룬다"` (등록된 개념 `comment`) | `E_CONCEPT_REFERENCE` · `actions.interaction:5` |
| C16-대조 | 같은 문장을 `sources[0].supports`에 쓰거나, 자기 이름표 `password`를 `actions.interaction`에 씀 | 결격 0 (근거 칸 제외 · 자기 참조 허용) |
| F1 | 기능 `conceptNames`에서 `댓글` 지움 | `E_UNDECLARED_NAME` "선언되지 않은 이름 댓글" · `syncs[0].where:1` (계획 Phase 2 완료 기준), 이어서 `syncs[0].then[0]:1`, `operationalPrinciple[0]:1` |
| F2 | 기능 `syncs[0].then`: `[]` | `E_EMPTY_THEN` · `syncs[0].then:1` |
| F3 | 기능 `syncs[0].then`: `["삭제(댓글)"]` | `E_UNDOTTED_CALL` · `syncs[0].then[0]:1` |
| F4 | 기능 `syncs[0].where`: `"댓글.대상(댓글, 글) = 글"` | `E_ARITY` · `syncs[0].where:1` |
| F5 | 기능 `syncs[0].then`: `["댓글.대상(댓글)"]` | `E_NOT_ACTION` · `syncs[0].then[0]:4` |

## 12. 보이는 모습 (표시 전용) [D38]

저장은 JSON이다. 보이는 모습은 뷰어·스킬 안내·`notation-draft` 출력이 쓰는 표시이고, 이 모습을 읽는 파서는 두지 않는다. 들여쓰기는 두 칸씩이다.

```text
개념 비밀번호                         ← KW_CONCEPT title [typeParameters]
  목적: 사용자를 비밀번호로 확인한다      ← KW_PURPOSE purpose.reason
  상태:                               ← KW_STATE, 아래 줄마다 state.managed 원소
    비밀번호: 사용자 → 문자열
  행동:                               ← KW_ACTIONS, actions.signatures
    설정(사용자, 비밀번호) → 완료 | 실패 "이미 있음"
    확인(사용자, 비밀번호) → 맞음 | 틀림
  제한:                               ← KW_RESTRICT (허용·불변도 같은 꼴, 빈 칸은 생략)
    설정(u, p) 조건: 비밀번호(u) ≠ 없음 → 실패 "이미 있음"
  불변:
    설정(u, p) 뒤: 비밀번호(u) = p
  작동 원리:                           ← KW_PRINCIPLE, 첫 줄이 목적 장면
    설정(u, p) 뒤 확인(u, p) → 맞음
    확인(u, 다른값) → 틀림

기능 글 지우기                         ← KW_FEATURE title
  목적: 글을 지우면 그 글에 달린 댓글도 함께 사라진다
  쓰는 개념: 글 = post, 댓글 = comment   ← KW_USES conceptNames
  맞물림 글 지우면 댓글도 지움            ← KW_SYNC syncs[i].name
    언제: 글.삭제(글)
    조건: 댓글.대상(댓글) = 글
    그러면: 댓글.삭제(댓글)              ← then이 여럿이면 줄마다 하나
  작동 원리:
    댓글.달기(c, g) 뒤 글.삭제(g) 뒤 댓글.보기(c) → 실패 "없는 댓글"
```

en은 같은 자리에 en 머리 낱말(`concept`, `purpose:`, `uses:`, `sync`, `when:`, `where:`, `then:`, `principle:` …)과 en 항목 예약어를 쓴다. 기준 줄을 어떻게 보일지는 Phase 4가 정한다(원문 `plain: 이름: 문장`도 된다).

## 13. 계획 대응

| 계획 항목 | 이 명세 |
| --- | --- |
| 3-1 개념 머리 · 기능 머리 · 쓰는 개념 | 3-1 (`KW_CONCEPT`·`KW_FEATURE`·`KW_USES`), 7-1 `conceptNames`, 12 |
| 3-1 목적 · 상태 · 행동 · 작동 원리 | 3-1 머리 낱말, 5-1 · 5-3 · 5-7, 8-2 (`purpose` 평문) |
| 3-1 허용 · 제한 · 불변 | 3-1, 5-4 · 5-5 · 5-6 |
| 3-1 개념 사이 연결 (맞물림 · 언제 · 조건 · 그러면) | 3-1 (`KW_SYNC`·`KW_WHEN`·`KW_WHERE`·`KW_THEN`), 7-1 · 7-2 · 7-4 |
| 3-1 실패 갈래 · 성공 갈래 | 4-4 · 5-3 (결과 이름 자유, 실패 아닌 갈래 하나 이상) |
| 3-1 사건 뒤 (ko 뒤 · en after) | 3-1 `KW_AFTER`, 5-6 · 5-7, 10-4의 1 |
| 3-1 규칙의 조건 · 금지 · 항상 | 3-1 `KW_WHERE`·`KW_FORBID`·`KW_ALWAYS`, 5-4 · 5-5 · 5-6 |
| 3-1 계산값 · 입력값 | 3-1, 5-1 |
| 3-1 논리 · 모두 · 속함 · 값 | 3-1, 4-1 · 4-3, 2-6 |
| 3-1 기호 (입력 둘 다 받음) | 2-1 · 2-6 |
| 3-1 경계 · 원자 없앰 | 3-1 끝, 8-2 (`E_ATOMIC_V2`) |
| 3-1 주: 사건 뒤의 순서 | 5-7 |
| 3-1 주: 머리 · 쓰는 개념은 보이는 모습, 저장은 JSON 칸 | 3-1 머리 낱말, 7-1, 12 |
| 3-2의 1 행동 결과 · 매개변수 두 꼴 | 5-3 |
| 3-2의 2 작동 원리 여러 줄 · `다른값` | 5-7, 2-4, 11-5 C9 |
| 3-2의 3 맞물림 (언제 하나 · 결과 생략 · 조건의 값마다 · 그러면 순서) | 4-4, 7-2 |
| 3-2의 4 개념 부르기 · 점 붙은 이름 결격 · `@` 없음 | 4-1, 5-8, 7-4, 2-1 |
| 3-2의 5 식별자 · 예약어는 이름 아님 · NFC · 띄어쓰기 자리 | 2-4, 3-2 · 3-3 |
| 3-2의 6 예약어 표의 언어 · 섞기 결격 · 지문 무관 | 3-4 · 3-5, 10-4 |
| 3-2의 7 판정 이름과 기준 줄 · 평문 자리 | 6 |
| 3-3 `notationVersion` · `notationLanguage` | 8-2, 3-4 |
| 3-3 규칙 다섯 칸 (접두어 뒤집기) | 8-1 · 8-4 |
| 3-3 `operationalPrinciple` 배열 · 1판에는 배열 금지 | 5-7, 8-3 (`E_V1_FIELD`) |
| 3-3 `purpose.*` 평문 | 6-4, 8-2 |
| 3-3 `actions.signatures` · `typeParameters` | 5-2 · 5-3 |
| 3-3 `atomic` · `sync` · `category` | 8-2 (`E_ATOMIC_V2`·`E_SYNC_IN_CONCEPT`·`E_CATEGORY_FEATURE`) |
| 3-3 `actions.interaction` · `relations.related` | 8-2 (`E_CONCEPT_REFERENCE`) |
| 3-5 문법 | 4~7, 9 |
| 3-5 다른 개념 참조 (1판 경고 · 2판 결격) | 5-8, 8-2, 8-3, 9-3 |
| 3-5 다른 개념 참조의 "어느 칸이든" | **계획과 다름** — 8-2: 검사 칸을 설명·목적·관리 대상·행동·규칙·작동 원리·상호작용·관련 개념 목록으로 한정하고 근거(`sources`)를 뺀다, 자기 참조 허용 (`concept-scope` 불변 4 정착, `concept-provenance` 불변 4와 부딪히지 않게 — 매니저 지시 2026-12-24) |
| 3-5 판정 이름 · 평문 | 6, 7-1 (기능 `E_PLAIN_IN_FEATURE`) |
| 3-5 예약어 언어 | 3-4 · 3-5, 9-3 |
| 3-5 분류 | 8-2 |
| 3-5 맞물림 대조 | 7-4 |
| 3-5 맞물림 모양 (1판 그대로 · 개념의 맞물림 칸 결격 · 기능 이름 중복 · 그러면 없음 · 여러 기능에 같은 맞물림) | 9-3 (1판), 8-2, 7-4 |
| 3-5 승격 전제 | 9-2의 5 (결격은 품질에 든다). 기능 정착 조건(쓰는 개념이 모두 초록)은 문법 밖 — Phase 2 정착 |
| 3-5 아래 "1판은 경고로" | 8-3 |
| 3-6 언어 무관 정규화 · 1판 옮김 · 4판 불변 (4-0 규칙 2) | 10 |

## 14. 정한 것

| # | 정한 것 |
| --- | --- |
| D1 | 머리 낱말(개념·기능·목적·상태·행동·작동 원리·허용·제한·불변·쓰는 개념·맞물림·언제·그러면)은 항목 토큰이 아니며 이름으로 쓸 수 있다. 이름 금지는 항목 예약어만 (3-3 근거: 지금 데이터에서 `개념` 30번 등) |
| D2 | 두 표의 항목 예약어는 모든 2판 문서에서 이름 금지. 다른 표 낱말은 `E_KEYWORD_LANGUAGE` |
| D3 | 1판 낱말 `if`·`null`·`success`는 2판에서 `E_LEGACY_WORD` (en에서 결과 이름 `success`도 막는다 — 1판 `success`와 헷갈리지 않게) |
| D4 | 2판 토큰기는 `@이름표`를 알아보고 `E_AT_REFERENCE`로 막는다 |
| D5 | `아님`은 `not`과 같은 자리(앞)에 둔다 — 우선순위가 언어마다 갈리지 않게 |
| D6 | 예약어는 NFC 값으로, 대소문자를 가려 견준다 (1판과 같음) |
| D7 | 위치 = 원문(접두어 포함)에서 1부터 세는 UTF-16 코드 단위 (1판과 같음) |
| D8 | 항목마다 첫 오류 하나, 검사 순서는 9-2 |
| D9 | 결과를 생략한 사건 = 실패 아닌 결과 — 불변·작동 원리 사건에도 |
| D10 | 작동 원리의 앞 사건에도 결과를 적을 수 있고, 마지막 사건은 결과 필수 |
| D11 | 실패 사유는 꼭 적는다 ("아무 실패" 꼴 없음) |
| D12 | 행동 선언의 같은 결과 이름·같은 사유 두 번은 결격 |
| D13 | 2판 개념의 상태·행동 이름 중복은 결격 |
| D14 | 판정 이름 = 선언 안 된 호출 머리 + 조건 자리에 혼자 선 묶이지 않은 이름. 내장 함수 없음 |
| D15 | 기준 줄은 규칙 다섯 칸 어디든, 이름마다 하나. 작동 원리의 "첫 줄"은 첫 형식 줄 |
| D16 | 기준 줄 모양 = `plain: ` + 이름 + `:` + 비지 않은 한 줄 글 |
| D17 | `E_CRITERION_MISSING`은 이름마다 처음 부른 자리 하나. 규칙 칸·행동 선언에 문법 오류가 있으면 판정 이름·기준 줄 검사(6-4)를 건너뛴다 |
| D18 | 2판 항목이 `formal: `으로 시작하면 `E_LEGACY_PREFIX` |
| D19 | 띄어 쓴 이름은 `E_SPACE_IN_NAME`으로 알린다 |
| D20 | 개념 모드에서 이름 뒤 `.`는 즉시 `E_DOTTED_NAME`, 위치는 점 앞 이름 |
| D21 | 기능에서 점 붙은 이름은 호출로만 (`이름.상태()`) |
| D22 | 기능에도 `notationLanguage` (계획 3-4 JSON에 없음) |
| D23 | 기능에는 판정 이름·기준 줄이 없다 — 점 없는 호출·평문 항목은 결격 |
| D24 | 맞물림 `언제:`·`그러면:`은 행동, `조건:`은 상태를 부른다 |
| D25 | `조건:`의 이름 묶기 — 언제에서 묶인 이름, 쓰는 개념의 `{…}` 값은 상수, 나머지 처음 나온 이름은 값마다. 그러면의 이름은 묶여 있어야 |
| D26 | 점 앞 이름(개념)과 점 없는 이름(값)은 따로 센다 |
| D27 | 인자 개수 = 행동 매개변수 수, 상태 타입의 맨 바깥 화살표 수. 개념 안은 경고, 기능은 결격(계획) |
| D28 | `notationLanguage`가 없거나 틀리면 결격, 해석은 프로젝트 언어 표로 |
| D29 | 1판·판 표시 없는 문서의 `notationLanguage`·배열 작동 원리는 결격 (읽기는 됨) |
| D30 | 판을 2로 올릴 때 손대지 않은 항목의 접두어를 뒤집는다 |
| D31 | `ir` 철자: 공백 한 칸, 예약어 `#KW_…`, 문자열은 NFC 값의 JSON, 수는 원문 |
| D32 | 1판 사건의 결과 없음·`-> success`는 `ir`에서 2판 결과 생략과 같다. 1판 이름 없는 성공 갈래·`success(값)`은 `#KW_SUCCESS` |
| D33 | 1판 작동 원리 `after E1: E2`의 `ir`은 2판 장면 `E1 뒤 E2`와 같은 꼴 |
| D34 | 순서·괄호·결과 이름 적기는 쓴 그대로 `ir`에 남는다 |
| D35 | `notation-draft`가 고르는 기본 결과 이름은 ko `완료`, en `done` |
| D36 | 문서 언어와 프로젝트 언어가 달라도 결격·경고 없음 |
| D37 | 문서마다 언어가 따로다 (ko 기능이 en 개념을 써도 됨) |
| D38 | 보이는 모습은 표시 전용이고 파서를 두지 않는다 |
| D39 | 1판 항목은 지금 토큰 정규식 그대로 (새 기호를 받지 않는다) |
| D40 | 결격은 지금처럼 쓰기와 승격을 막고, 경고(`W_*`)는 따로 낸다 |
| D41 | 비밀번호 견본에 제한·불변 한 줄씩과 근거를 더했다 (품질 하한) |
| D44 | 여러 기능의 "같은 맞물림"은 점 앞 이름을 이름표로 바꾼 `ir`로 견준다 |
| D45 | 항목 안 줄 바꿈은 공백이다. 작동 원리 한 줄 = 배열 원소 하나 |
| D46 | 2판 작동 원리는 문자열 하나도 받고, 그때 칸 경로에 색인이 없다 |
| D47 | 2판 형식 항목에서는 점 붙은 이름·`@`만 다른 개념 참조다. 평문 칸·기준 줄 글·관련 개념 목록은 이름표 경계로 찾는다 |

(D42·D43은 비운 번호다.) 검사 칸 한정과 근거 칸 제외(8-2)는 이 명세가 정한 것이 아니라 `concept-scope` 불변 4와 매니저 지시를 따른 것이다.

## 15. Phase 1 구현 메모 — 1판 코드에서 바뀌는 지점

줄 번호는 커밋 `ee3cfa3` 기준이다.

| 자리 | 할 일 |
| --- | --- |
| `src/concept/notationParser.ts` 3~13줄 `Grammar` | 갈래 이름은 그대로 둔다(`operationalPrinciple` = 장면). `parseNotation(kind, text, options?)`에 `{ version: 1 \| 2, language?: 'ko' \| 'en', mode?: 'concept' \| 'feature' }` — 없으면 1판(지금 호출과 같은 결과) |
| 같은 파일 18~22줄 `KEYWORDS`, 23줄 `COMPARISONS` | 1판 집합은 그대로 두고, 3-1의 ko·en 항목 예약어 표(내부 이름 → 낱말)와 막는 1판 낱말 집합을 더한다. 2판 비교는 `= ≠ ≤ ≥ < > ∈`(+ en `in`) |
| 같은 파일 25~32줄 `NotationError` | `code`(9-3)와 메시지에 넣을 낱말(`detail`)을 더한다. `expected`는 1판 메시지용으로 남긴다 |
| 같은 파일 39~53줄 `tokenize`(41줄 정규식) | 판별 정규식 둘: 1판 그대로, 2판은 한 글자 기호에 `→≠≤≥∈`. 2판은 토큰을 나눈 뒤 미리 보기(9-2)를 한다 |
| 같은 파일 55~60줄 `ParsedNotation` | `normalized`·`references`·`literals`·`owned`는 그대로. 새로 `ir`, `calls`(머리·점 앞 이름·인자 수·위치), `predicates`(혼자 선 이름·위치), `declared`(상태·행동 이름·인자 개수·위치), 기능 모드의 묶인 이름 |
| 같은 파일 89~100줄 `identifier`·`qualified` | 2판: 3-3 이름 검사, `@` 없음, 개념 모드 점은 `E_DOTTED_NAME`, 기능 모드 점은 호출만 |
| 같은 파일 107~122줄 `type`, 123~127줄 `declaration` | 화살표 두 철자. 행동 매개변수는 `이름: 타입`과 `타입` 두 꼴(5-3) |
| 같은 파일 133~160줄 `expression`·`failure`·`event` | 값 `KW_TRUE/FALSE/NONE`, `KW_FAILURE`, 결과 `이름[(식)]`(4-4) |
| 같은 파일 161~190줄 `predicate`·`conjunction`·`condition` | `KW_NOT/AND/OR/FORALL`, `IN` (4-3) |
| 같은 파일 192~253줄 칸별 `switch` | `managed`(`KW_COMPUTED/EXTERNAL`), `signatures`(결과 이름 자유, 실패 아닌 갈래 ≥1, 갈래 중복), `allow`·`restrict`(`if` → `KW_WHERE ":"`), `immutableRules`(ko 뒤붙임·en 앞붙임), `operationalPrinciple`(장면, 마지막 결과 필수), `when`·`where`·`then`(기능 모드) |
| 같은 파일 255~266줄 반환 | `normalized`는 지금 식 그대로(4판). `ir`은 10-3 틀로 AST에서 만든다(토큰 잇기로 만들지 않는다 — `뒤` 자리·`if` 바꾸기 때문) |
| `src/concept/notation.ts` 11~22줄 `ruleValue` | 2판 갈래: `plain: ` → 기준 줄(접두어 7), 그 밖 → 형식(접두어 0). 1판·판 없음은 그대로 |
| 같은 파일 24~41줄 `escapeLegacyMarkers` | 2판 짝 추가: 1판(·판 없음) → 2판 뒤집기(8-4), 작동 원리 문자열 → 배열 |
| 같은 파일 52~69줄 `entry`, 71~86줄 `ruleEntries` | 판·언어·모드를 파서에 넘김, `formal: ` 2판 검사, 기준 줄 읽기, 작동 원리 배열은 `principle.operationalPrinciple[i]` |
| 같은 파일 88~112줄 `syncEntries`·`explicitReferences` | 1판 전용으로 남긴다 (2판은 빈 목록) |
| 같은 파일 120~128줄 `KO`, 130~204줄 `notationIssues` | 9-3 메시지, 9-2 순서. 2판 문서 칸 검사, 선언 중복, 판정 이름·기준 줄(6), 경고는 새 함수(`notationWarnings` 같은 것)로 따로 |
| `src/schema/concept.ts` 46~58줄 | `notationVersion` 1 \| 2, `notationLanguage`는 읽을 때 문자열이면 받고 검사는 `notationIssues`(틀린 값으로 목록 읽기가 무너지지 않게). `atomic`·`sync`·분류 `feature`는 읽기 허용, 2판이면 결격 |
| 같은 파일 101줄 | `operationalPrinciple`: 문자열 또는 문자열 배열(1판 배열은 `E_V1_FIELD`) |
| 같은 파일 132~137줄 쓰기 후처리 | 2판에서 빈 `typeParameters`·`signatures` 지우기는 그대로 |
| `src/concept/quality.ts` 37~56줄, 80~85줄 | 기준 줄은 강제 규칙·작동 원리로 세지 않는다, 작동 원리 배열(형식 장면 1개 이상), 짧은 평문 규칙 검사는 2판 기준 줄에 걸지 않는다 |
| `src/drift/hash.ts` 10~13줄, 30줄 | **4판 값 불변**: 1판·판 없는 문서는 지금 식 그대로(`[0]` 포함). 2판 문서는 작동 원리 전체를 넣어도 된다(호환 약속 없음). `ir`은 Phase 3에서 |
| `src/concept/shape.ts` 88~93줄 `ruleSentences`, `src/concept/dedupe.ts` 134줄 | 2판 형식 항목·작동 원리 여러 줄을 센다. 행동 이름은 `declared`에서 읽으면 결과 이름 자유화와 무관해진다 |
| `src/concept/conceptReference.ts` 20~53줄 | 2판: 8-2의 검사 칸만(근거 칸 제외, 자기 이름표 허용), `E_CONCEPT_REFERENCE`에 위치(이름표가 나온 자리), 원자 예외 없음. 1판: 결격 그대로 + `W_V1_REFERENCE` |
| `src/store/conceptStore.ts` 138줄, 263~279줄 | 뒤집기 호출, `EDITABLE_FIELDS`에 `notationLanguage`. 2판 문서의 `atomic`·`sync`는 `notationIssues` 결격으로 쓰기가 막힌다 |

---

## 부록 A. 1판 문법 (참고 — 바꾸지 않는다)

지금 `parseNotation`이 받는 문법이다. 1판 문서는 앞으로도 이대로 읽는다.

```ebnf
(* 예약어(이름 금지): concept atomic state actions purpose boundary allow restrict immutable
   operationalPrinciple sync when where then computed external if forbid always after success
   failure not and or in forall true false null *)
qname     = "@slug" [ "." name ] | name ;
call      = ( "@slug" "." name | name ) "(" [ expr { "," expr } ] ")" ;
expr      = STRING | NUMBER | "true" | "false" | "null" | call | qname ;
type      = typeAtom { "->" typeAtom } ;
typeAtom  = ( "(" type ")" | "{" name { "," name } "}" | qname ) { "[" "]" | "?" } ;
decl      = name ":" type ;
managed   = "computed" decl "=" expr | "external" decl | decl ;
signature = name "(" [ decl { "," decl } ] ")" "->" "success" [ "(" type ")" ] { "|" failure } ;
failure   = "failure" STRING ;                          (* 사유 비지 않음 *)
event     = call [ "->" ( "success" [ "(" expr ")" ] | failure ) ] ;
cond      = conj { "or" conj } ;  conj = pred { "and" pred } ;
pred      = { "not" } ( "forall" name "in" expr ":" cond | "(" cond ")" | expr [ CMP expr ] ) ;
CMP       = "=" | "!=" | "<" | "<=" | ">" | ">=" | "in" ;
allow     = call [ "if" cond ] ;
restrict  = "forbid" call [ "if" cond ] | call "if" cond "->" failure ;
immutable = ( "always" | "after" event ) ":" cond ;
principle = "after" event ":" event ;
when = event ;  where = cond ;  then = call ;  typeParameter = name ;
```

비교 없이 혼자 선 문자열·수·`null`은 오류다. 중첩 깊이는 128까지다. 정규화 `normalized`는 토큰 값(이름 NFC, 문자열 원문)을 공백 한 칸으로 이은 것이다.
