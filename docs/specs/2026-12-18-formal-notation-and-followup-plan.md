# Conceptpowers 전체 수정 계획 및 후속 작업 통합 정리

- 작성일: 2026-12-18
- 상태: Phase 0~5 반영. 2026-12-21 기준 전체 개념 29개에 형식 표기 1판 적용 및 정착 완료.
- 기준 문서 및 근거:
  - 형식 표기 시범: `docs/specs/2026-12-18-formal-notation-trial.md`
  - 현재 할 일 원본: `war-room/STATUS.md`
  - 남은 일 보드(질문 보드 FS-2~5 연계): `~/Downloads/conceptpowers-remaining-work-2026-12-18.html`
  - 결정 로그: `war-room/DECISIONS.md`

12월 18일 통합 검증에서 빌드와 커버리지 검사를 통과했다. 12월 21일에는 남은 21개 전환과 참고자료 7개 기준점 기록을 마쳤다. 전체 테스트 164개 파일 2,455건, 타입·포맷 검사, 개념 품질 검사와 감사를 통과했다. Windows CI 첫 실행과 포털 제출은 [STATUS.md](../../war-room/STATUS.md)에서 추적한다.

---

## 1. 확정된 방향 요약 (2026-12-18 질문 보드 결정)

사용자가 2026-12-18에 확정해 준 8가지 결정이다.

| 항목 | 확정 내용 | 비고 |
| --- | --- | --- |
| **FS-1 (시범 채택)** | 형식 표기가 읽기 좋고 도입할 만함 | `docs/specs/2026-12-18-formal-notation-trial.md` 방향 수용 |
| **FS-2 (형식 범위)** | `state` · `actions` · 규칙(`allow` · `restrict` · `immutableRules`) · `sync` · `operationalPrinciple` 모두 형식 표기 | 시범 6절 원칙 유지 — 행동 내부 구현 절차는 적지 않고 시그니처와 결과(성공/실패)까지만 적음. 존재 이유(`purpose.reason`)·경계 설명·판단어 기준은 평문 병행 |
| **FS-3 (표기 언어)** | **영어 예약어 + 한국어 이름** (`concept` · `state` · `actions` · `allow` · `restrict` · `sync` 등) | 본문·이름·사유 문구는 프로젝트 언어 설정(`locale`)을 따름 |
| **FS-4 (적용 범위)** | **플러그인 기능**으로 제공 (모든 사용자 프로젝트 대상) | 이 저장소 자체 개념 포함 |
| **FS-5 (개념 내부 참조)** | **원자 개념**만 "다른 개념 참조 없음"을 지키고, **비원자(일반/복합) 개념**은 설명뿐 아니라 규칙(`allow` 등) 안에서도 원자 개념을 직접 참조해 설명·사용하는 것을 허용 | 예: `휴지통` 개념의 `allow`에서 원자 개념 `삭제`(메모리 제거)를 직접 참조 |
| **FS-5 연계 1 (원자 기준 범위)** | 규칙 문장(`state.managed` · `actions.allow` · `actions.restrict` · `principle.immutableRules` · `principle.operationalPrinciple`)만 참조 제한 대상, `actions.interaction` 및 설명/목적 칸은 예외 | 규칙의 소유자가 비원자 개념이면 원자 개념을 직접 참조할 수 있다. 개념 간 사건 연결은 `sync`에 둔다. |
| **FS-5 연계 2 (용어 충돌)** | `drift-reconcile`의 기존 `"맞물림"`(어긋난 개념 문서/연결 코드가 커밋에 걸린 경우)은 그대로 유지하고, 개념 간 동작 연결(논문 synchronization)은 한국어 호칭도 **`sync`**로 통일 | FS-3에서 영어 예약어(`sync`)를 골랐으므로 키워드·호칭 일치 |
| **후속 개념 정리** | `settled-status` 규칙 구멍 3개는 **FS-2~5 방향을 정한 뒤 함께 반영** | 아래 2부 Phase 5에 통합 |

---

## 2. 전체 수정 계획 (형식 표기 + 원자 참조 + `settled-status`)

> **진행 원칙 (`war-room/roles/manager.md` · `CLAUDE.md`)**
> - `docs/conceptpowers/**`(기준 개념)는 반드시 `concept-steward` 롤이 `update-concepts` 흐름으로만 수정한다(`edit-concept` → pending → 정합성 검사 + `attest-consistency` → `settle --by auto-approver` → `changed --since` 보고).
> - `dist/**`와 `assets/serve.mjs` 직접 수정은 금지하며 `src/` 수정 후 `pnpm build`로 생성한다.
> - 커밋은 사용자가 요청할 때만 수행한다.

### Phase 0. 결정 기록 및 표기 문법 명세 확정

#### JSON 저장 모델

기존 칸에 평문과 형식 문자열을 함께 저장하고, 타입 매개변수·행동 시그니처·`sync`만 별도 필드를 둔다. 한 규칙의 원본은 한 항목에 저장한다. 예를 들어 `actions.allow`의 평문을 형식화할 때 같은 배열 항목을 교체한다.

| JSON 경로 | 저장 규칙 | 생략 시 |
| --- | --- | --- |
| `atomic` | 선택 불리언. `true`는 원자 개념으로 명시한 경우 | 비원자(`false`) |
| `notationVersion` | 선택 정수. `1`은 이 절의 문법을 활성화한다. 명시한 미지원 버전은 오류로 알린다. | 평문 |
| `typeParameters` | 중복 없는 이름 배열. 문서 머리의 `concept 이름 [타입, …]`에 표시 | `[]` |
| `state.managed`, `actions.allow`, `actions.restrict`, `principle.immutableRules`, `principle.operationalPrinciple` | 기존 타입 유지. `notationVersion: 1`에서 `formal: `로 시작하는 항목만 해당 칸의 문법으로 해석 | 기존 기본값 |
| `actions.signatures` | 행동 선언 문자열 배열. 각 문자열은 시그니처 한 건 | `[]` |
| `sync` | `{ name, when, where?, then }[]`. 개념 안에서 `name`은 고유하고, `when`과 `where`는 문자열, `then`은 한 개 이상의 행동 호출 문자열 배열 | `[]`. `where` 생략 시 조건 없이 연결 |
| `purpose.reason`, `actions.interaction` 등 | 기존 타입 유지. `purpose:`에는 존재 이유, `boundary:`에는 `actions.interaction`의 역할 경계를 표시 | 기존 기본값 |

`typeParameters`, `actions.signatures`, `sync`의 내용이 있으면 `notationVersion: 1`을 요구한다. 새 배열은 읽을 때 빈 배열로 취급하고 비었으면 저장에서 생략한다. 엔진과 뷰어의 편집은 바꾼 칸 이외의 형식 데이터를 보존한다. 형식 표기를 켤 때 `formal: ` 또는 `plain: `으로 시작하는 기존 평문에는 `plain: `을 한 번 덧붙인다. 읽을 때는 맨 앞의 `plain: `만 떼고 나머지를 평문으로 다룬다.

#### 형식 표기 1판

머리의 이름은 `title`에서 가져오고 원자 개념에는 `atomic`을 표시한다. 표의 `formal: `은 JSON 안에서 평문을 구별하는 접두어다. `actions.signatures`와 `sync` 내부는 형식 전용이므로 저장값에 접두어를 붙이지 않는다.

| 자리 | 문법과 예 |
| --- | --- |
| `state:` | `이름: 타입`으로 소유 상태를 선언한다. 예: `항목: 항목식별자 -> 상태`. `computed 이름: 타입 = 식`은 파생값, `external 이름: 타입`은 입력이다. 두 종류는 상태 섹션에 표시하되 소유 상태의 수에서 뺀다. |
| `actions:` | `행동(매개변수: 타입, ...) -> success \| failure "사유"`. 선언마다 성공 갈래가 하나 있고 실패 갈래는 0개 이상이다. `success(타입)`으로 결과 타입을 적을 수 있다. 호출 순서나 내부 절차는 적지 않는다. |
| `allow:` | `호출` 또는 `호출 if 조건`. 여러 허용 조건과 제한이 적용되는 관계는 계약에서 명시한다. |
| `restrict:` | `호출 if 조건 -> failure "사유"` 또는 `forbid 호출` (`if 조건` 생략 가능). |
| `immutable:` | `always: 조건` 또는 `after 사건: 조건`. |
| `operationalPrinciple:` | `after 사건: 사건`으로 목적을 이루는 장면을 적는다. 후행 사건에 관찰 가능한 결과를 적고, 선행 사건과 후행 사건은 각각 한 건이다. |
| `sync 이름` | `when: 사건`, 선택 `where: 조건`, `then: 호출` 한 개 이상. `then`은 문서에서 배열 순서로 표시한다. 순서가 계약인 경우 후행 사건 사이의 순서를 해당 계약에 명시한다. |

- 식별자는 유니코드 문자 또는 밑줄로 시작하고 유니코드 문자·결합 문자·숫자·밑줄로 이어진다. 이름은 NFC로 비교하고 대소문자를 구별한다. 이름과 사유에는 프로젝트 언어를 쓰고, 예약어는 영어 소문자로 고정한다(`operationalPrinciple`은 표의 철자를 따른다). 공백이나 문장이 필요한 사유에는 JSON 문자열 리터럴을 쓴다.
- 타입은 선언한 타입 매개변수 또는 도메인 이름이다. 유한한 값의 집합은 `{이름, ...}`, 목록은 `타입[]`, 빈값 허용은 `타입?`, 대응은 `타입 -> 타입`으로 적는다. 목록·빈값 표기가 대응보다 먼저 묶이며, 괄호로 묶음을 지정할 수 있다.
- 호출은 `이름(인자, ...)` 또는 `@slug.이름(인자, ...)`다. 괄호 안 인자는 0개 이상이고, JSON 문자열·수·`true`·`false`·`null`, 이름, 호출을 식에 쓸 수 있다. 사건은 위 호출 하나에 `-> success`, `-> success(식)` 또는 `-> failure "사유"`를 선택해 붙인다. `sync`의 `when`에서 들어온 변수를 `where`와 `then`에 쓸 수 있다.
- 조건은 `=`, `!=`, `<`, `<=`, `>`, `>=`, `in`으로 값을 견주거나 판정 이름·호출을 쓴다. 비교 → `not` → `and` → `or` 순으로 먼저 묶고, 같은 수준의 `and`와 `or`는 왼쪽부터 읽는다. 괄호로 범위를 명시할 수 있다. `forall 이름 in 식: 조건`은 범위 내 모든 항목을 검사한다. 사람의 판단이 필요한 경우 판단 기준을 `description.components` 또는 해당 칸의 평문 항목에 적는다.
- 형식 참조는 `@slug` 또는 `@slug.이름`으로 표시한다. `@slug`는 저장소의 개념 이름표를 가리킨다. 타입 매개변수는 이 문서 안의 이름이며, 다른 개념으로 해석하려면 별도의 `@slug` 참조가 필요하다. 문자열 리터럴에 든 단어는 형식 참조로 세지 않는다.

다음은 관계를 드러내기 위한 휴지통 개념의 JSON 일부다. `@delete`는 원자 개념 ‘삭제’의 이름표라고 가정한다.

```json
{
  "slug": "trash",
  "title": "휴지통",
  "atomic": false,
  "notationVersion": 1,
  "typeParameters": ["항목"],
  "state": { "managed": ["formal: 보관: 항목 -> 상태"] },
  "actions": {
    "signatures": [
      "넣기(대상: 항목) -> success",
      "비우기(대상: 항목) -> success | failure \"이미 비어 있음\""
    ],
    "allow": ["formal: @delete.삭제(대상) if 보관(대상) = 들어있음"],
    "restrict": ["formal: 비우기(대상) if 보관(대상) = 비어있음 -> failure \"이미 비어 있음\""]
  },
  "principle": {
    "immutableRules": ["formal: after 비우기(대상) -> success: 보관(대상) = 비어있음"],
    "operationalPrinciple": "formal: after 넣기(대상) -> success: 비우기(대상) -> success"
  },
  "sync": [
    {
      "name": "비운 항목 알림",
      "when": "비우기(대상) -> success",
      "then": ["@notification.알리기(대상)"]
    }
  ]
}
```

#### 호환·검증 기준

- 기존 29개 개념과 외부 프로젝트의 평문 JSON은 파일 변환 없이 읽고 편집한다. `notationVersion`이 빠졌으면 `formal: `로 시작하는 기존 문장도 평문으로 읽는다. 형식 기능을 제공하는 플러그인에서 프로젝트별 설정 없이 개념 단위로 채택한다. 형식 데이터를 편집하는 프로젝트는 지원 버전으로 도구와 플러그인을 함께 올려야 한다. 구버전의 편집기는 새 필드를 보존하지 못할 수 있다.
- 형식은 검토와 표시를 위한 표기다. 실행 시 조건을 계산하거나 `sync`를 실행하는 기능은 이 계획의 범위 밖이다. 명시적으로 선택한 문법에 오류가 있으면 필드와 위치를 안내하고 저장·정착을 막는다. 평문 항목에는 기존 검사를 유지한다. 뷰어는 이미 저장된 오류 항목의 원문과 위치를 보여준다.
- 아래 표는 규칙 칸에서 다른 개념을 참조할 때 적용한다. 자기 참조는 허용한다. 미등록 `@slug`는 명시 참조 오류이며, 기존 평문은 등록된 slug 탐지 방식을 유지한다. 상호작용과 `sync`에는 원자 제약을 적용하지 않는다. 비교 범위에는 평문이나 형식 규칙에서 허용된 참조와 `sync`의 명시 참조를 양방향·구판/신판 기준으로 포함한다.
- 계약 지문 4판에는 기존 계약 칸, `atomic: true`, 비어 있지 않은 `typeParameters`·`actions.signatures`, `sync`의 발동 사건·조건·후속 행동을 넣는다. `sync.name`, `notationVersion`, `actions.interaction`은 지문에서 제외한다. 각 규칙의 평문·형식 구분은 보존하고, 형식 항목의 토큰 사이 공백만 정규화한다. 문자열 리터럴의 값과 동작 순서는 보존한다. 지문 3판 기준선을 발견하면 기존 알고리즘으로 현재 계약을 대조해 열린 어긋남을 보존한다. 3판에 없던 계약이 추가됐거나 평문이 형식 규칙으로 바뀌면 새 계약을 점검하고, 내용 변화 없이 계산 판만 바뀌면 재기준한다.

| 규칙을 소유한 개념 | 다른 원자 개념 참조 | 다른 비원자 개념 참조 |
| --- | --- | --- |
| 원자 | 결격 | 결격 |
| 비원자 | 허용 | 결격 |

#### 구현 착수 순서

현행 `concept-scope`는 규칙 문장이 다른 개념에 기대는 것을 금지하고, `concept-shape`는 분류별로 허용할 칸을 정한다. `drift-reconcile`은 지문 대상의 증감을 사람의 승인 없이 할 수 없게 하고, `settled-status`는 정합성 비교 범위를 정한다. Phase 1~3의 동작 변경 가운데 이 규칙에 걸리는 부분은 Phase 5의 해당 문구 개정 및 정합성 확인과 함께 진행한다. Phase 5의 개념 변환은 이를 지원하는 스키마·엔진·뷰어 검증 뒤에 진행한다.

### Phase 1. 스키마 (`src/schema/`)

- **대상 파일**: `src/schema/concept.ts`, `tests/schema/concept.test.ts`
- **변경 내용**:
  1. **원자 구분**: 선택 `atomic`을 추가하고 생략 시 비원자로 읽는다.
  2. **형식 표기 구조**: 선택 `notationVersion: 1`, `typeParameters`, `actions.signatures`, 최상위 `sync`를 추가한다. 기존 규칙 배열과 작동 원리 문자열의 타입을 보존한다. CLI·뷰어 편집과 승인본 읽기에서 새 필드가 유지되는지 확인한다.
  3. **참고**: `src/schema/concept.ts` 18줄 주석에 이미 적힌 `red = 미승인(자동추론 기본/거부)`와 `settled-status` 규칙을 Phase 5에서 맞춘다.

### Phase 2. 엔진 · 검증 · 지문 · CLI (`src/concept/`, `src/drift/`, `src/audit/`)

| 영역 | 대상 파일 | 변경 내용 |
| --- | --- | --- |
| **원자 참조 판정 (FS-5 + 연계 1)** | `src/concept/conceptReference.ts`, `src/concept/quality.ts` | 현재 품질 검사는 규칙 5개 칸에서 찾아낸 다른 개념의 slug를 결격 처리한다.<br>형식 참조는 문법에서 추출하고, 평문 참조는 기존 방식으로 찾는다. 출발·대상 개념의 `atomic`을 확인해 Phase 0의 허용표를 적용한다. ko/en 안내는 규칙 참조와 `sync`·경계 설명의 적절한 자리를 알려 준다. |
| **구현 누출 오탐 방지** | `src/concept/implementationLeak.ts` | 파서가 식별한 도메인 행동과 참조 표기를 코드 호출 오탐 대상에서 제외한다. 평문과 형식에 병기된 설명·사유의 파일 경로·내부 구현 식별자 검출을 유지한다. |
| **문서 모양 · 길이 · 중복** | `src/concept/shape.ts`, `src/concept/shapeLimits.ts`, `src/concept/dedupe.ts` | - `FIELD_RULES`, `ruleSentences()`, `conceptBodyChars()`에 새 형식/sync 필드 반영.<br>- 형식 표기를 쓰면 본문 JSON 크기가 늘어날 수 있으므로 `CONCEPT_MAX_CHARS`(현 `10_000`) / `RULE_MAX_CHARS`(현 `200`) 적정성 점검.<br>- `dedupe.ts`가 형식 표기·`sync`와 일반 규칙 문장을 올바르게 비교하도록 정규화 확인. |
| **비교 범위** | `src/concept/compareScope.ts` | 규칙의 허용 참조와 `sync`의 명시 참조를 `names` / `named-by`에 포함한다. 편집 전·후 판을 모두 검토한다. |
| **계약 지문(해시)** | `src/drift/hash.ts`, `src/drift/detect.ts`, `src/drift/reconcile.ts` | Phase 0의 4판 지문과 3판 재기준을 구현한다. 판 변경만 있는 경우와 이전부터 열려 있던 어긋남을 구별한다. |
| **테스트** | `tests/concept/*`, `tests/drift/*`, `tests/cli/*` | 원자/비원자 참조 허용·차단, 구현 누출 비오탐, `compare-scope`, `contractHash` v4, `settle` 품질 검사 단위/통합 테스트 추가 및 갱신. |

### Phase 3. 뷰어 · 국제화 (`src/viewer/`, `assets/`, `src/i18n/`)

- **대상 파일**:
  - `src/viewer/manifest.ts`, `src/viewer/graph.ts`, `src/viewer/render.ts`, `src/viewer/i18n.ts`
  - `src/i18n/conceptTools.ts`
  - `assets/viewer.js`, `assets/conceptDiff.js`, `assets/concept.css`
- **변경 내용**:
  1. `manifest.ts` · `graph.ts`: 개념 메타에 `atomic` 여부 전달, 필요 시 지식 그래프에서 `비원자 개념 → 원자 개념` / `sync` 연결 시각화 검토.
  2. `assets/viewer.js` · `assets/concept.css`: 형식 표기(`state`, `actions` 시그니처·결과, `sync` 블록, `atomic` 배지)의 읽기 좋은 렌더링과 인라인 편집 UI 지원(기존 평문 개념도 깨지지 않게 렌더링).
  3. `assets/conceptDiff.js`: 신규 필드 diff 비교 키 등록.
  4. `src/i18n/conceptTools.ts` · `assets/viewer.js`: `sync` 용어를 ko/en 모두 `sync`로 표기하고 `drift-reconcile`의 `맞물림`과 구분.

### Phase 4. 플러그인 훅 · 스킬 (FS-4: 모든 프로젝트 적용)

- **대상 파일**:
  - `skills/update-concepts/SKILL.md`, `skills/update-concepts/SKILL.ko.md`
  - `skills/update-concepts/references/{define,edit,upgrade,batch,consistency}.{md,ko.md}`
  - `skills/review/{SKILL,references/whole}.{md,ko.md}`
  - `skills/scan/SKILL.{md,ko.md}`
  - `skills/dedupe/SKILL.{md,ko.md}`
  - `skills/init/SKILL.{md,ko.md}`, `skills/auto/SKILL.{md,ko.md}`
  - `src/hooks/sessionStart.ts`
- **변경 내용**:
  1. `update-concepts`:
     - 자격 기준 관문·작성 절차에 **영어 예약어 + 한국어 이름** 형식 표기법, 행동은 시그니처+성공/실패 결과까지만 적는 선(생성 계약 팽창 방지), `sync` 작성 규칙 반영.
     - **원자 개념 판별 및 참조 규칙**: 원자 개념(`atomic`)은 다른 개념 참조 금지, 비원자 개념은 규칙 문장에서 원자 개념 직접 참조 허용(비원자 개념 간 연결은 `actions.interaction` / `sync`로 분리).
     - `define` 표와 `concept-scope` 사이 덜어낸 것 이동처 표현 일관화(STATUS 25줄 연계).
  2. `scan` · `dedupe` · `review`:
     - `scan`: 원자 분리 후보 도출 및 비원자 개념의 원자 참조 안내.
     - `dedupe`: `sync`와 원자 개념 참조를 고려한 중복 정리 안내.
     - `review`: 형식 표기(`state`, `actions` 결과, `immutableRules`, `sync`, `operationalPrinciple`) 기반 위반 판정 안내.
  3. `src/hooks/sessionStart.ts`: 필요 시 새 세션 컨텍스트 안내에 `sync`/원자 참조 요지 반영 (간결성 유지).
  4. 스킬 호환성 검증: `pnpm vitest run tests/compat`.

### Phase 5. 기준 개념 반영 (`docs/conceptpowers/`) 및 `settled-status` 구멍 3개 해결 (A8)

> **실행 방식**: `concept-steward` 롤이 `update-concepts`(`edit-concept` → 정합성 검사 + `attest-consistency` → `settle --by auto-approver`)로 실행.

1. **`settled-status` (`docs/conceptpowers/concepts/data/governance/settled-status.json`) — 규칙 구멍 3개 + 형식 표기 적용**
   - **구멍 1 (거부 행동)**: 빨강(`red`)으로 내리는 행동(거부)을 개념에 추가 (`src/schema/concept.ts` 주석과 정합).
   - **구멍 2 (`approve` 실패 조건)**: `approve` 시 `"빨강이 아니면 실패"` 조건을 개념 규칙에 명시 (`src/concept/approve.ts` 가드 반영).
   - **구멍 3 ("확정된 빨강" 정의)**: 불변 규칙 3번 `"한 번 확정된 초록·빨강은 시스템 경로로는 되돌리지 않는다"`와 구성요소 `"빨강: AI 추측 또는 미승인"`의 모순 정리 — 빨강이 어떤 의미에서 잠금/유지되는지, 빨강 문서를 고쳤을 때 노랑으로 내려가는지 빨강에 남는지 명확히 정의.
   - 시범 4-1절의 부가 모호함(충돌 외 품질 미달/증빙 없음 막힘 시 사유 기록 여부, `정착` 확인자 인자 명시)도 함께 점검.
   - 정합성 비교 범위에 규칙에서 허용하는 개념 참조와 `sync`의 명시 참조를 반영.
   - 확정된 영어 예약어 + 한국어 이름 형식 표기로 변환.

2. **`concept-scope` (`docs/conceptpowers/concepts/data/governance/concept-scope.json`)**
   - 원자 개념(`atomic`) 기준 적용 범위(규칙 문장만, `actions.interaction` 예외) 및 **비원자 개념의 규칙 문장 내 원자 개념 참조 허용** 반영.
   - 형식 표기 적용.

3. **`concept-shape` (`docs/conceptpowers/concepts/data/governance/concept-shape.json`)**
   - 형식 표기 칸·언어(`영어 예약어 + 한국어 이름`), `sync` 자리 규칙 추가.
   - 시범 4-1·4-2절에 드러난 세부 정리: `허2`의 `"불가"`와 다른 곳의 `"제한"` 명칭 통일, `발견` 목록 비움 시점, 사실상 불변인 `제5`·`제2`의 불변 규칙 칸 배치 여부 검토.
   - 형식 표기 적용.

4. **`drift-reconcile` (`docs/conceptpowers/concepts/data/governance/drift-reconcile.json`)**
   - `"맞물림"`(커밋에 걸린 개념) 용어를 그대로 유지하고 개념 간 연결은 `sync`로 표기. 계약 지문 대상과 재기준 조건은 Phase 0의 설계에 맞춰 사용자 승인 후 개정.
   - 시범 4-2절에서 드러난 누락(문서만 커밋하고 코드가 안 따라올 때 막는 명시 규칙, 결산 `"미룸"` 이력 기록 여부) 검토 및 형식 표기 적용.

5. **나머지 기준 개념(25개) 전환 및 문서·빌드 마감**
   - 1차 전환에서 핵심 4개와 직접 연계된 `concept-inline-edit`, `governance-mode`, `concept-code-mapping`, `concept-driven-tests`까지 8개를 적용했다. 나머지 21개는 거버넌스·플랫폼·뷰어 순으로 전환하고, 바뀐 지문에 맞춰 정합성·코드무관·테스트 검토 기록을 다시 남겼다.
   - `docs/concepts-vs-specs.md`, `README.md`, `README.ko.md` 갱신.
   - 최종 검증: `pnpm typecheck`, `pnpm build`, `pnpm test`, `pnpm vitest run tests/compat`, `pnpm exec prettier --check`, `node dist/cli.js audit --root .`, `changed --since` 보고.

#### 2026-12-21 개념 전환 기록

거버넌스 9개, 플랫폼 6개, 뷰어 6개에 형식 표기 1판을 적용했다. 전환은 기존 계약을 기준으로 했으며, 역할이나 예외를 판별하는 데 평문이 필요한 항목은 그 문장을 유지했다. `R`은 기존 제한·불변 문장을 형식으로 옮긴 곳이다. `C`는 시작 커밋 이후 연결 코드도 바뀐 개념이며, 이전 구현에서 남은 작업 트리 변경이다.

| 개념 | 표시 | 형식으로 옮긴 내용 |
| --- | --- | --- |
| `concept-code-binding` | C | 사람이 결론을 정하는 분리 검토 |
| `concept-provenance` | C | 근거 목록과 코드 자리 실재 여부 확인 |
| `feature-spec-bridge` | C | 기능 기록, 따르는 개념, 구현 코드의 대응 |
| `globally-unique-slug` | C | 종류별 이름표와 개념 별칭으로 찾기 |
| `human-owns-contract` | C | 자동 승인 상태와 초안·사후 확인 목록 표시 |
| `output-locale` | C | 프로젝트 언어와 사람이 읽는 새 산출물 작성 |
| `redteam-review` | | 사람이 확인한 점검 범위와 선택한 지적 처리 |
| `reference-first-duty` | C | 단계별 참고자료 읽기와 모호한 규칙의 개정 제안 |
| `reference-sync` | C | 자료별 기준점, 영향 개념, 변경 비교와 알림 |
| `generated-not-hand-edited` | C | 원본·생성물과 재생성 결과 비교 |
| `init-gate` | RC | 초기화 표시와 표시가 없을 때 정상 보고 금지 |
| `plugin-version-sync` | RC | 버전 도장, 기존 설정값, 기준 문서 보존 |
| `reference-privacy` | C | 참고자료 추적 제외, 바깥 경로, 자료 반영 허용 |
| `skill-surface` | RC | 스킬의 설명과 연결 대상, 폴더 이름 일치 |
| `untrusted-text-sanitization` | R | 제거 대상 문자, 비신뢰 표시, 겉모양만 바꾼 글의 취급 |
| `home-search` | RC | 검색 상태, 다음 방문까지 저장 금지, 전체 목록 복원 |
| `knowledge-graph-view` | RC | 그래프와 초점, 화면 내 편집 금지, 전체 보기 복원 |
| `list-filter` | RC | 좁히기 입력, 다음 방문까지 저장 금지, 숨긴 목록 복원 |
| `pending-diff` | RC | 승인본, 비교 중 변경 금지, 검토 중에만 표시 |
| `viewer-navigation` | C | 기록한 선택과 기본값 적용 조건 |
| `viewer-readability` | RC | 항목·텍스트 표시 상태와 좁은 화면의 목록 접근 |

---

## 3. 전체 후속 작업 통합 대장 (`war-room/STATUS.md` 기준)

`war-room/STATUS.md`의 「다음 할 일」(2026-12-17~18 기준) 전체를 누락 없이 분류·통합한 목록이다.

### 3-1. 사용자 직접 실행 · 판단 대기 항목

| 구분 | 항목 | 상태 / 비고 | `STATUS.md` 출처 |
| --- | --- | --- | --- |
| **완료** | `reference-snapshot --reviewed`로 참고자료 기준점 기록 | 2026-12-21 기록 7개, 누락 0개, 후속 비교에서 변경 0개 | L13 |
| **직접 확인** | `plugin update`로 v1.25.0 새 훅(무질문 · Stop 끝 목록 `[확인 필요]`) 동작 확인 | 배포판 캐시 반영 확인 | L16 |
| **포털/보안** | `claude.ai/directory/manage` 포털에 플러그인 제출 (최신 v1.25.0) | | L43 |
| **포털/보안** | GitHub 저장소 설정에서 Private vulnerability reporting 켜기 | `SECURITY.md`가 이 설정에 의존 | L44 |
| **판단 (해소됨)** | 형식 표기 시범 검토(FS-1) + 질문 보드 FS-2~5 + 원자 범위 + 맞물림 충돌 | **2026-12-18 결정 기록 및 Phase 0 설계 완료 → 2부 구현 계획으로 전환** | L14 |
| **판단 필요** | 참고자료와 green 개념이 어긋날 때 `autoApprove` 켜짐이어도 사람 몫으로 둘지 | 답 전까지 현재처럼 사람 몫 유지 | L29 |
| **판단 필요** | CI matrix에 Node 20 추가 여부 (`engines >=20`이나 Node 20 실행 검증 없음) | | L45 |
| **판단 (선택)** | 색으로 하는 구분 전반(지식 그래프 점 종류 등)에 읽어줄 수 있는 이름(접근성 라벨)을 요구할지 | 현재 `pending-diff` i2만 같은 약속 보유 | L19 |
| **사후 확인 (선택)** | 개념 29개 일괄 정비·자동 승인 기본 켜짐으로 바뀐 개념 확인 (`node dist/cli.js changed --since a967af1`) | 지적이 있으면 `update-concepts`로 수정 | L34 |
| **후보 선별** | 새 참고 논문에서 나온 개선점 10개 후보(맞물림 규칙 계약화·작동 원리 테스트 원천 등) 중 새 일로 삼을 항목 선택 | 사용자가 고른 것만 새 일로 착수 | L13 |

### 3-2. `concept-steward` 롤 후속

| 우선순위 | 항목 | 2부 계획과 관계 | `STATUS.md` 출처 |
| --- | --- | --- | --- |
| **필수** | `settled-status` 규칙 구멍 3개 채우기 (거부 행동 · `approve` 조건 · "확정된 빨강" 정의) | **2부 Phase 5에 통합** | L15 |
| **필수** | `dedupe` 후보 해소: 자동 승인 갈음 단서(`concept-driven-tests` r3 · `drift-reconcile` i17 · `settled-status` r1·i2), 강도가 대응을 정함(`concept-code-mapping` a6 · `concept-driven-tests` a2 · `drift-reconcile` i7), `settled-status` r1·r2 ↔ `human-owns-contract` r2·i4 등 | 2부 Phase 5에서 핵심 개념 손볼 때 함께 정리 가능 | L20 |
| **필수** | `dedupe` 첫 실행 — 여러 개념에 반복된 `"자동 승인"` 단서 정리(`concept-shape` 규칙 반복 금지), `'주인'` 두 뜻 정리 | 위 `dedupe` 후보 작업과 묶어 일괄 처리 권장 | L38 |
| **필수** | `governance-mode`의 `'함께 들어와야 할 기록'`에 정착 기록을 적을지 정리 (구현은 이미 봄) | Phase 5 개념 정비 시 동시 확인 가능 | L36 |
| **확인 필요** | `concept-code-mapping`의 `allowUntagged` 스위치가 작업 트리 값만으로 켜짐 — `autoApprove`(커밋 기준)와 맞출지 | 사용자 확인 후 엔진/개념 동시 반영 | L35 |
| **선택** | `concept-shape` 상호작용 요약 `"규칙 문장에 코드 표기를 쓰지 않는다"`를 `concept-scope`의 `"주어나 서술어로"`에 맞추기 | Phase 5 `concept-shape` 수정 시 함께 반영 가능 | L31 |

### 3-3. `engine` 롤 후속

| 우선순위 | 항목 | 2부 계획과 관계 | `STATUS.md` 출처 |
| --- | --- | --- | --- |
| **필수** | `init.json` 쓰기 셸 게이트가 스킬 문서를 고치는 python 인라인 명령(본문에 `init.json` 글자 포함)을 `init.json` 쓰기로 오인해 막는 오탐 줄이기 | 독립 엔진 버그 수정 | L27 |
| **필수** | 사람이 보는 CLI·오류 문구 en/ko 점검 (`src/cli.ts`, `src/concept/*`, `src/util/readJsonStrict.ts:27`, `src/init/ensureConfigDefaults.ts:39`, `src/init/packageScript.ts:56`), ko 프로젝트 `GATE FAILURE`에 섞이는 영어 오류 2건(`commitTree.ts:148`, `evidenceGate.ts:40`), viewer render/manifest `'ko'` 폴백 점검 | Phase 2·3 코드 수정 시 신규 문구부터 규격 맞춤 권장 | L48 |
| **선택** | `src/hooks/preToolUse.ts` `recordCommandFinding` 안내문(`--by auto-approver면 묻지 않는다` → 켜짐이면 서명 무관 무질문), `gateMessages` `recordUnresolved` 안내 문구 정확도 보완 | 독립 문구 정리 | L21 |
| **선택** | Stop 목록의 `workChangedCode`가 세션 전부터 있던 미커밋 변경도 `"같은 작업"`으로 세는 문제 개선 | 독립 훅 개선 | L23 |
| **선택** | `settle` · `approve` · `attest-*`가 남는 인자를 조용히 무시함 — `allowExcessArguments(false)`로 CLI에서도 거부해 훅 판단과 일치시키기 | 독립 CLI 개선 | L28 |
| **선택** | `normalizeRel` 3개 검사가 개념·기준 문서에 근거 없음 — 검사 위치 정리(`src` 변경 필요) | 독립 정리 | L33 |
| **선택** | CLI 하위 명령 `--help`가 exit 1과 `{"error":"(outputHelp)"}`를 내는 문제 개선 | 독립 CLI 개선 | L37 |
| **선택** | `src/hooks/gates/governanceFilesGate.ts` 편집 안내 괄호(`conceptDrivenTests...`)가 `USER_OWNED_SETTINGS` 목록과 겹치는 문구 정리 | 독립 문구 정리 | L41 |
| **선택** | `src/hooks/sessionStart.ts:104-107` 검사 파일 표식 안내가 `conceptDrivenTests` 켜짐일 때만 붙는 조건과 게이트·감사 동작(스위치 무관) 일치 여부 검토 | Phase 4 `sessionStart.ts` 수정 시 함께 검토 가능 | L42 |

### 3-4. `skill-author` · `viewer` · `release` · 테스트/표식 정리 후속

| 롤 / 영역 | 우선순위 | 항목 | `STATUS.md` 출처 |
| --- | --- | --- | --- |
| **skill-author** | **필수** | `skills/update-concepts/references/reference-change.md` 2단계에 `autoApprove` 켜짐 분기 추가 | L30 (Phase 4와 함께 반영 가능) |
| **skill-author** | **선택** | CLI는 `node "<경로>/cli.js" <명령>` 그대로 쓰고 변수·함수로 감싸지 말라는 한 줄 추가 (zsh에서 `$C` 실패 → 함수로 감싸 훅 질문 유발) | L24 |
| **skill-author** | **선택** | `define.md` 8줄 locale 문장에 `"missing → ko"` 추가, 영어 문장 자연스러움 사람 확인 | L47 |
| **skill-author/참고** | **선택** | 덜어낸 것이 가는 곳 표현을 `concept-scope`와 `update-concepts define` 표 사이에서 맞추기(조작 방식 "화면 설계", 공통 정책 "문서", 구현 방식 "여러 곳/프로젝트 전체"), `tests/concept/implementationLeak` · `conceptReference` 주석 제한 번호 갱신 | L25 (Phase 2·4·5와 연계 권장) |
| **viewer** | **선택** | `assets/viewer.js` 주석 `"폭맞춤"`과 실제 동작 불일치 정리 | L32 (Phase 3 시 함께 확인 가능) |
| **테스트 / scan** | **결정 후** | 개념에서 덜어낸 구현·조작 방식을 검사하는 테스트가 그 개념 표식에 남음(`concept-driven-tests` i5 범위 밖) — 검사는 회귀 방지로 두되 `architecture.md` 절 근거로 주석·표식 정리, `[규칙: …]` 옛 문장 인용 갱신 | L18 |
| **scan** | **선택** | `src/viewer/projectIdentity.ts` `@concept:human-owns-contract` 낡은 표식, `tests/concept/viewerLink.test.ts` 머리 주석 옛 문장 인용, `tests/viewer/serve.test.ts` `"불변[10]"` → `[18]` 갱신 | L22 |
| **release** | **필수** | Codex marketplace `authentication ON_INSTALL` 값 확인, Windows 검증 | L46 |
| **release** | **선택** | Codex가 Stop 훅 · `systemMessage`를 지원하는지 확인, README·스킬에 Stop 훅 안내 | L17 |
| **release** | **선택** | `.prettierignore`에 `.playwright-mcp` 추가 (남은 Playwright 기록 파일의 `format:check` 실패 방지) | L26 |
| **release / 비용** | **선택** | 릴리스 스크립트가 `format:check`를 맨 먼저 돌리고 `init.json` 기본값 누락을 시작 전에 알리기 | L39 |
| **롤 문서 참고** | **선택** | 결함 정의에 `"요구 기준·요청 미충족"` 넣기(권장), `manager.md`에 `init.json` 승인 커밋 예외·직접 실행 예외(push·권한·마이그레이션)·기준선 임시 worktree 위치/의존성 설치 적기 | L40 |

---

## 4. 권장 실행 순서 (로드맵)

1. **Phase 0 완료 및 참고자료 기준점 확인**
   - 매니저: 2026-12-18 질문 보드 결정, 형식 표기 1판과 JSON 저장 모델을 기록함.
   - 사용자 확인 후 `node dist/cli.js reference-snapshot --reviewed`로 참고자료 기준점 기록 완료(2026-12-21).
2. **1차 마일스톤 — 엔진 · 스키마 · 뷰어 기반 구축 (Phase 1~3)**
   - `src/schema/concept.ts` → 참조 판정·형식 검증·비교 범위·지문 → 뷰어 및 테스트·빌드 검증. 현재 기준과 충돌하는 변경은 앞당긴 Phase 5의 해당 규칙 개정과 함께 진행한다.
3. **2차 마일스톤 — 스킬 · 핵심 개념 반영 & 구멍/중복 해소 (Phase 4~5 + `concept-steward` 필수 후속)**
   - `skills/*`에 형식 표기 · 원자 참조 · `sync` · `reference-change.md` `autoApprove` 분기 반영.
   - `concept-steward`가 `update-concepts` 흐름으로 `settled-status`(구멍 3개 포함) · `concept-scope` · `concept-shape` · `drift-reconcile` 개정 및 정착 + `dedupe` 중복 해소 실행.
4. **3차 마일스톤 — 나머지 엔진/스캔/릴리스 후속 및 배포**
   - `engine` 필수 후속(L27 `init.json` 오탐 수정, L48 en/ko 오류 문구 정비) + 선택 항목 중 취사선택.
   - 기준 개념 전체의 형식 표기 확대는 2026-12-21에 마침.
   - 테스트/표식 정리(L18, L22), `.prettierignore` 등 릴리스 보완 후 릴리스·포털 제출.
