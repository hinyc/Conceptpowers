# Conceptpowers 형식 표기 2판 계획 — 독립 개념과 기능의 맞물림

- 처음 쓴 날: 2026-12-18 · 다시 쓴 날: 2026-12-24 · Phase 0 결정 마감: 2026-12-24
- 상태: **계획(구현 전) — Phase 0 결정 마감**(6절 Q1~Q8 모두 닫힘, 3-1 예약어 표 확정, 설치판 훅 순서를 4-0과 Phase 6.5로 반영). 출발점은 형식 표기 1판이 들어간 v1.27.0(기능 커밋 `ffcf200`)과 v1.27.1이다. 두 판 모두 원격 `main`에 배포됐다.
- 근거:
  - 질문 보드 답 FS-1~5 (2026-12-18)와 2026-12-24 사용자 대화 — 이 문서 1절이 원본을 옮긴 것이다
  - 형식 표기 시범: [`2026-12-18-formal-notation-trial.md`](2026-12-18-formal-notation-trial.md)
  - 현재 할 일: [`war-room/STATUS.md`](../../war-room/STATUS.md) · 결정 로그: [`war-room/DECISIONS.md`](../../war-room/DECISIONS.md)
- 이 문서의 이전 판(1판 계획과 2026-12-21 전환 기록)은 커밋 `85a91a1`의 같은 파일에서 볼 수 있다.

**왜 다시 쓰나.** 이전 판 1절은 질문 보드 답과 다르게 옮겨졌다. 보드 답은 "한국어 예약어", "맞물림 묶음 — 모든 개념이 독립"이었는데,
이전 판은 다른 표기 언어와 "비원자 개념이 원자 개념을 규칙에서 직접 참조"를 적었고, 그 계획이 v1.27.0으로 구현됐다.
이 문서는 사용자 결정을 다시 적고, 지금 구현에서 출발해 무엇을 바꾸는지를 정한다. 이번 판은 문서만 고쳤다. 코드·개념·스킬은 아직 그대로다.
2026-12-24 사용자가 판단 권한을 위임해 남은 질문 8개를 매니저가 닫았다(6절). 본문의 갈래 서술은 정한 쪽으로 정리했다.

---

## 1. 확정된 방향

### 1-1. 사용자 결정

| 항목 | 결정 | 출처 |
| --- | --- | --- |
| **FS-1 시범** | 개념 2~3개에 먼저 써 보고 정한다 → 시범 문서로 수행(개념 3개) | 보드 답 |
| **FS-2 형식 범위** | 상태·행동·규칙(허용/제한/불변)·맞물림·작동 원리를 **모두 형식 표기**로 쓴다. 까닭: 말로 쓰면 중복을 기계로 가려낼 수 없다 | 보드 답 |
| **FS-3 표기 언어** | **한국어 예약어와 한국어 이름**. 예: `개념 비밀번호`, `목적:`, `상태:`, `행동:`, `작동 원리:`, `맞물림 이름` + `언제:`/`조건:`/`그러면:`, 호출 `확인(사용자, 비밀번호) → 맞음 \| 틀림` | 보드 답, 2026-12-24 |
| **FS-4 적용 범위** | 플러그인 기능으로 모든 사용자 프로젝트에 준다. 이 저장소의 개념도 포함 | 보드 답 |
| **FS-5 엮는 자리** | **모든 개념은 독립이다.** 개념은 다른 개념을 참조하지 않는다. 개념끼리는 **맞물림**으로만 엮이고, 맞물림으로 엮인 덩어리는 개념이 아니라 **기능**이라 부르며 하나의 단위로 다룬다 | 보드 답, 2026-12-24 |
| **이름** | 개념 사이 연결(논문의 synchronization)은 **맞물림**. `drift-reconcile`이 쓰던 "맞물림"(어긋난 개념의 문서나 연결 코드가 이번 커밋에 들어온 상태)은 **걸림**으로 바꾼다 | 2026-12-24 (매니저 권고로 정함 — 되돌리는 법은 1-5 아래) |
| **기존 개념 이전** | 이 저장소의 기존 개념을 모두 새 형식으로 옮긴다 | 2026-12-24 |
| **존재 이유 · 판단 규칙** | 존재 이유는 **평문**으로 둔다(규칙이 아니다). 판단이 들어가는 규칙("같은 규칙인지" 같은 것)은 **형식**으로 쓰고, 판정 이름(`같은규칙(가, 나)`)마다 판단 기준을 평문 한 줄로 붙인다 — 규칙이 모두 형식이므로 FS-2의 중복 검사가 된다 (6절 Q2 (b)) | 매니저(사용자 위임, 2026-12-24) |
| **Phase 0 결정** | 6절 Q1~Q8을 모두 닫았다 — en 프로젝트는 영어 예약어 표(Q1), `atomic` 없앰(Q3), 관계 칸도 참조 금지(Q4), 기능도 승인·검사·지문·어긋남 관리(Q5), 기능이 부르는 이름 선언(Q6), 분류 `feature`는 `behavior`로(Q7), 작동 원리 여러 줄(Q8) | 매니저(사용자 위임, 2026-12-24) |

### 1-2. 사용자가 보인 목표 모습

사용자가 "최초에 원하던 모습"이라고 한 예다. 2판 문법은 이 모습을 그대로 받아들여야 한다.

```
개념 비밀번호
  목적: 사용자를 비밀번호로 확인한다
  상태:
    비밀번호: 사용자 → 문자열
  행동:
    설정(사용자, 비밀번호) → 완료 | 실패 "이미 있음"
    확인(사용자, 비밀번호) → 맞음 | 틀림
  작동 원리:
    설정(u, p) 뒤 확인(u, p) → 맞음
    확인(u, 다른 값) → 틀림

맞물림 글 지우면 댓글도 지움
  언제: 글.삭제(글)
  조건: 댓글.대상(댓글) = 글
  그러면: 댓글.삭제(댓글)
```

### 1-3. 말 정리

- **개념**: 자기 상태와 행동을 가진 독립된 단위. 다른 개념을 모른다. 남의 것을 가리켜야 하면 타입 매개변수(`개념 비밀번호 [사용자]`)처럼 모른 채 받는다.
- **맞물림**: "한 개념에서 이 사건이 일어나고 이 조건이 맞으면, 다른 개념의 이 행동을 한다"는 규칙. `언제:` 사건 하나, 선택 `조건:`, `그러면:` 행동 하나 이상.
- **기능**: 맞물림으로 엮인 덩어리. 사용자가 "A가 c를 이용해 d, e를 한다"고 말하는 그 단위다.
  기능 = **이름·목적(사용자가 보는 결과) + 쓰는 개념 목록 + 맞물림 규칙 + 기능 단위 작동 원리**. 기능은 자기 상태가 없다.
  **다른 개념을 가리킬 수 있는 자리는 기능(의 맞물림)뿐이다.**
  기존 기능 명세(`docs/conceptpowers/features`, 개념 `feature-spec-bridge`)를 넓혀서 만든다 — 지금 기능 기록의 이름·제목·설명·따르는 개념·코드 경로는 그대로 두고 칸을 더한다.
- **걸림**: (`drift-reconcile`) 어긋난 개념의 문서나 연결된 코드 가운데 하나라도 이번 커밋에 들어온 상태. 이전 이름 "맞물림".

### 1-4. 결정에서 따라 나오는 것

아래는 1-1 결정을 계획에 옮기며 읽어 낸 것이다. 각 항목에 6절에서 닫은 질문 번호를 달았다(모두 매니저(사용자 위임, 2026-12-24)가 정함).

1. 개념 안의 `sync` 칸은 없앤다. 개념 사이 연결은 기능의 맞물림에만 둔다.
2. 모든 개념이 독립이면 원자/비원자 구분이 할 일이 없다 → `atomic` 칸을 없앤다(Q3).
3. "다른 개념을 가리키는 것은 기능뿐"이므로 규칙 칸뿐 아니라 **관계를 적는 칸**(`actions.interaction`, `relations.related`)에서도 다른 개념 이름표를 쓰지 않는다(Q4 (a)).
   STATUS가 "FS-5와 함께 정해야 한다"고 적어 둔 물음을 이것으로 닫았다.
4. 맞물림은 코드가 지켜야 할 약속이다. 그러므로 기능도 개념처럼 승인 상태·정합성 검사·지문·어긋남 관리를 받는다(Q5 (a)).
5. 맞물림에서는 개념을 한국어 이름(`글`, `댓글`)으로 부른다. 개념을 가리키는 열쇠는 계속 이름표다 — 기능이 "이 기능 안에서 `글`은 이름표 `post`"처럼 이름을 묶어 선언한다(Q6 (a)).
6. 사용자 예시의 작동 원리는 두 줄이다. 지금 개념 규칙은 "전형적인 한 장면 한 문장"이므로 여러 줄을 허용하고 첫 줄을 목적 장면으로 둔다(Q8 (a)).
7. 이제 "기능"은 맞물림 묶음을 뜻하므로, 같은 낱말을 쓰는 개념 분류 `feature`는 2판 이전 때 `behavior`로 합치고 새로 쓰지 않는다(Q7 (a)).

### 1-5. 번복된 이전 결정

이전 판 1절(2026-12-18)에 적혀 v1.27.0에 구현된 결정이다. 본문에서는 현재 결정으로 쓰지 않는다.

| 이전 결정 (이전 판 1절, v1.27.0) | 지금 결정 | 바꾸는 곳 |
| --- | --- | --- |
| FS-3: 영어 예약어 + 한국어 이름 (`concept`·`state`·`allow`·`sync` 등) | 한국어 예약어 + 한국어 이름. en 프로젝트는 영어 예약어 표(Q1 (b)) | 표기 파서, 뷰어 표시, 스킬 안내 (4절 Phase 1·4·5) |
| FS-5: 원자 개념만 참조 금지, 비원자 개념은 규칙에서 원자 개념을 직접 참조 허용 | 모든 개념 독립, 다른 개념 참조는 기능의 맞물림만 | 참조 검사·품질·비교 범위 (Phase 1) |
| 개념 JSON 최상위 `sync` 칸에 개념 사이 사건 연결 | 기능 기록의 맞물림 | 스키마·지문·뷰어 (Phase 1~4) |
| 개념 사이 연결의 한국어 호칭도 `sync`로 통일, `drift-reconcile`의 "맞물림"은 유지 | 연결 = 맞물림, `drift-reconcile`의 것 = 걸림 | `drift-reconcile` 개념, 코드 주석·문지기 문구 (Phase 3) |
| 상호작용 칸은 참조 제한의 예외 | 관계 칸도 참조하지 않음 (Q4 (a)) | `concept-scope`·`concept-shape` (Phase 1) |
| 존재 이유·경계 설명·판단 기준은 평문 병행 (확정처럼 적힘) | 존재 이유는 평문, 판단 규칙은 형식 + 판정 이름의 기준 평문 한 줄(Q2 (b)). 경계 설명은 개념에서 이름 없이 "다루지 않는 것"만(Q4 (a)) | `concept-shape` 불변 3 (Phase 1), 개념 이전 (Phase 7) |

- `war-room/DECISIONS.md`의 "2026-12-18 · 형식 표기 채택 및 원자 참조" 항목도 같은 이유로 고쳐 적어야 한다(Phase 0).
- **"걸림" 되돌리는 법**: `drift-reconcile` 개념의 "걸림"을 "맞물림"으로 되돌리고, 개념 사이 연결의 이름을 새로 정한 뒤 Phase 3의 이름 바꾸기를 거꾸로 한다.

---

## 2. 출발점 — v1.27.0에 들어가 있는 것

### 2-1. 코드

| 영역 | 자리 | 지금 동작 |
| --- | --- | --- |
| 개념 스키마 | `src/schema/concept.ts` 46~58줄 | 선택 칸 `atomic`, `notationVersion: 1`, `typeParameters`, 최상위 `sync: {name, when, where?, then[]}[]` |
| | 같은 파일 92줄, 101줄 | `actions.signatures`(선택 배열), `principle.operationalPrinciple`(문자열 하나) |
| | 같은 파일 123~138줄 `conceptSchemaForWrite` | 쓸 때 형식 문법·미등록 참조를 검사하고 빈 형식 배열은 지운다 |
| 표기 파서 | `src/concept/notationParser.ts` 18~22줄 `KEYWORDS` | 예약어가 영어 낱말이다(`concept`, `state`, `allow`, `if`, `after`, `success`, `failure`, `sync`, `when` …) |
| | 같은 파일 41줄(토큰), 183~248줄(칸별 문법) | `->`만 화살표로 받는다. 행동 결과는 `success` 한 갈래로 고정(197~208줄), 작동 원리는 `after 사건: 사건` 한 장면(233~238줄) |
| 표기 읽기 | `src/concept/notation.ts` 11~22줄 `ruleValue` | 1판 문서에서 `formal: `로 시작하는 항목만 형식, 나머지는 평문 |
| | 같은 파일 88~112줄 `syncEntries`·`explicitReferences`, 130~204줄 `notationIssues` | `sync` 칸 읽기, `@이름표` 명시 참조 모으기, 이름 중복·판 표시·미등록 참조 검사 |
| 참조 검사 | `src/concept/conceptReference.ts` 36~44줄 `findConceptReferences` | 규칙 다섯 칸만 본다. 비원자 → 원자 참조는 통과, 나머지는 결격 |
| | 같은 파일 46~53줄 | 안내문: "역할 경계는 `actions.interaction`, 사건 연결은 `sync`에" |
| 품질 | `src/concept/quality.ts` 80줄, 85줄 | 형식 오류와 결격 참조를 승격 결격으로 센다 |
| 비교 범위 | `src/concept/compareScope.ts` 36~48줄 `names()` | 관련 목록·상호작용·비원자→원자 참조·`sync` 참조로 서로 가리키면 비교 대상 |
| 문서 모양 | `src/concept/shape.ts` 41~66줄 `FIELD_RULES`(47줄 `sync`), 88~93줄 `ruleSentences` | `sync`는 행동 틀에서만 허용, 형식 항목은 길이·중복 검사에 포함 |
| 구현 누출·중복 | `src/concept/implementationLeak.ts` 84~87줄, `src/concept/dedupe.ts` 126~139줄 | `sync` 이름도 검사, 행동 선언은 이름으로 견줌 |
| 개념 저장 | `src/store/conceptStore.ts` 131~145줄 `validateWrite`, 263~279줄 `EDITABLE_FIELDS`, 297줄~ `editConceptContent` | `atomic`·`sync`를 편집 가능한 칸으로 받고, 1판 전환 때 옛 접두어를 보호(`escapeLegacyMarkers`) |
| 계약 지문 | `src/drift/hash.ts` 8줄(4판), 15~48줄 `contractHash`, 50~55줄 `sameContractHash` | 4판에 `atomic`(33줄)·`sync`(38~44줄)가 들어간다. 3판 기준선은 평문이 같으면 그대로 인정 |
| 어긋남 | `src/drift/detect.ts` 28~39줄 `collectRelatedPaths`, 87줄(판 거르기) | 개념의 연결 코드 = 표식 ∪ 그 개념을 따르는 기능의 `codePaths` |
| | `src/drift/reconcile.ts` 57~76줄 `pruneStaleRecords` | 사라진 이름표의 기록을 지운다 — 기록의 열쇠는 개념 이름표뿐 |
| 기능 기록 | `src/schema/feature.ts` 15~22줄 `FeatureSchema` | `slug, group, title, description, concepts[], codePaths[]`뿐. 승인 상태·지문·검사 없음 |
| | `src/store/featureStore.ts` 15~39줄, `src/cli.ts` 350~361줄 `feature --file` | 기능 이름표는 기능끼리만 유일(개념과 같은 이름표 가능 — 지금도 `redteam-review`, `viewer-navigation`이 둘 다에 있다) |
| 뷰어 | `assets/viewer.js` 15~26줄·148~160줄(표시 낱말), 411~414줄 `atomicBadge`, 1249줄 | 원자 딱지, `sync` 표시 낱말 |
| | 같은 파일 1484~1492줄, 1576~1599줄 `syncSection`, 1689줄 `syncEditor`, 1745줄 `collectEditPatch` | 머리 `concept 제목 [타입]`, `sync`/`when:`/`where:`/`then:` 블록과 편집 |
| | 같은 파일 566줄 `relatedFeatures`, 936줄 `featureTable`, 5줄 주석 | 기능은 색인 줄로만 보이고 `#/feature/<이름표>`는 색인 줄로 돌려보낸다 |
| | `assets/conceptDiff.js` 15·31·36·42·93·160·263줄 | 승인본 비교에 `atomic`·`typeParameters`·행동 선언·`sync` 칸 |
| | `src/viewer/manifest.ts` 18·74줄, `src/viewer/graph.ts` 17·34·79줄 | 목록·그래프에 원자 여부, 기능 점 주소 `#/feature/…` |
| 세션 안내 | `src/hooks/sessionStart.ts` 164줄 | "비원자 개념만 원자 개념을 참조, 사건 연결은 sync" 안내 |
| 문지기 문구 | `src/i18n/gateMessages.ts` 66줄 | 사람이 보는 문구에 "맞물린 커밋" |
| 언어 설정 | `src/schema/initConfig.ts` 11~12줄 | 키 없는 옛 프로젝트는 `ko`, **새 프로젝트 기본값은 `en`** |
| 스킬 | `skills/update-concepts/references/notation.{md,ko.md}` 외 `define`·`edit`·`batch`·`consistency`·`upgrade`, `skills/{scan,review,dedupe,init,auto}` | 1판 문법, 원자 참조, `sync` 작성 안내 (예: `update-concepts/SKILL.ko.md` 101~103줄, `scan/SKILL.ko.md` 88~90줄, `review/SKILL.ko.md` 64~67줄) |

### 2-2. 데이터

- 개념 29개(거버넌스 16 · 플랫폼 6 · 뷰어 7), 모두 초록, 모두 `notationVersion: 1`.
- 규칙 항목(상태·허용·제한·불변) 391개 가운데 **형식 101 · 평문 290**. 작동 원리 29개 가운데 형식 4 · 평문 25. 행동 선언 37개.
- `atomic`을 쓴 개념 0개. `sync`를 쓴 개념 1개(`concept-inline-edit` — 자기 행동끼리 이은 것이지만 조건이 개념 상태 쪽 사실이다).
- 규칙 칸에서 다른 개념을 가리킨 곳 0. **상호작용 칸에서 다른 개념 이름표 89회(29개 전부)**, `relations.related` 88개.
- 기능 기록 20개, 모두 이름·제목·설명·따르는 개념·코드 경로만 있다. `skill-surface`는 어느 기능에도 들어 있지 않다.
- v1.27.x가 배포됐으므로 **다른 사용자 프로젝트에도 1판 데이터(`notationVersion: 1`, `atomic`, `sync`)가 있을 수 있다.**

### 2-3. 그대로 쓰는 것 · 바꾸는 것 · 버리는 것

| 구분 | 내용 |
| --- | --- |
| **그대로** | 규칙을 기존 칸(문자열 배열)에 두는 저장 방식, 항목마다 형식/평문을 가르는 방식, 문법 오류의 칸·위치 안내, 손대지 않은 형식 항목 보존(편집 병합), 타입 매개변수·행동 선언 칸, 계약 지문의 "판만 바뀌면 재기준" 장치, 1판·평문 문서 읽기 |
| **바꿈** | 예약어 표(ko 한국어 · en 영어 두 벌, Q1 (b)), 행동 결과 문법(결과 이름 자유), 작동 원리(여러 줄·`뒤`, Q8 (a)), 평문 자리(판정 이름 기준 한 줄만, Q2 (b)), 참조 검사(모든 개념 독립, 관계 칸 포함), 비교 범위(같은 기능), 지문(5판), 기능 스키마·저장·검사·승인·어긋남(Q5 (a)), 뷰어 표시와 기능 화면, 스킬 안내, "걸림" 이름 |
| **버림(2판에서)** | `atomic` 칸(Q3), 개념 안 `sync` 칸, `@이름표` 명시 참조, 비원자→원자 참조 허용, 관계 칸(상호작용·관련 목록)의 다른 개념 이름표(Q4 (a)), 개념 분류 `feature`(Q7 (a)). 1판 문서는 계속 읽되 새로 쓰지 않는다 |

---

## 3. 2판 설계

### 3-1. 예약어 표 (1판 → 2판, ko · en 두 벌)

모든 줄이 Phase 0에서 확정됐다. ko 프로젝트는 "2판 ko", en 프로젝트는 "2판 en" 낱말을 쓴다(Q1 (b)). en 표는 1판 낱말을 그대로 쓰고,
코드 냄새가 나는 두 낱말(`operationalPrinciple:`, `null`)만 다듬었다. 두 표는 낱말이 한 줄씩 짝을 이루므로 같은 내부 표시로 정규화된다 —
언어만 다른 두 문서는 지문이 같다(3-6). 근거 칸의 "Phase 0 확정"은 매니저(사용자 위임, 2026-12-24)가 정한 줄이다.

| 자리 | 1판 | 2판 ko | 2판 en | 근거 |
| --- | --- | --- | --- | --- |
| 개념 머리 | `concept 제목 [타입]` | `개념 제목 [타입]` | `concept 제목 [타입]` | 사용자 예시 |
| 기능 머리 (보이는 모습, 3-4) | — | `기능 제목` | `feature 제목` | Phase 0 확정 |
| 쓰는 개념 (기능, 3-4) | — | `쓰는 개념: 이름 = 이름표, …` | `uses: 이름 = 이름표, …` | Phase 0 확정 |
| 목적 | `purpose:` | `목적:` | `purpose:` | 사용자 예시 |
| 상태 | `state:` | `상태:` | `state:` | 사용자 예시 |
| 행동 | `actions:` | `행동:` | `actions:` | 사용자 예시 |
| 작동 원리 | `operationalPrinciple:` | `작동 원리:` | `principle:` | 사용자 예시 (en은 다듬음) |
| 허용 · 제한 · 불변 | `allow:` · `restrict:` · `immutable:` | `허용:` · `제한:` · `불변:` | `allow:` · `restrict:` · `immutable:` | 시범 5절 |
| 개념 사이 연결 | `sync 이름` + `when:`/`where:`/`then:` | `맞물림 이름` + `언제:`/`조건:`/`그러면:` (기능 안에서만) | `sync 이름` + `when:`/`where:`/`then:` (기능 안에서만) | 사용자 예시 |
| 실패 갈래 | `failure "사유"` | `실패 "사유"` | `failure "사유"` | 사용자 예시 |
| 성공 갈래 | `success`, `success(타입)` | 고정 낱말 없음 — 결과 이름(`완료`, `맞음`, `틀림` …), 값이 있으면 `이름(타입)` | 같은 규칙 — 결과 이름(`done`, `match`, `mismatch` …) | 사용자 예시 |
| 사건 뒤 | `after 사건: …` | 불변 `사건 뒤: 조건`, 작동 원리 `사건 뒤 사건 → 결과` | 불변 `after 사건: 조건`, 작동 원리 `after 사건, 사건 → 결과` | 사용자 예시·시범 |
| 규칙의 조건 | `호출 if 조건` | `호출 조건: 식` (맞물림과 같은 낱말) | `호출 where: 식` (맞물림과 같은 낱말) | Phase 0 확정 |
| 금지 | `forbid 호출` | `금지 호출` | `forbid 호출` | Phase 0 확정 (시범은 `✗`) |
| 항상 | `always:` | `항상:` | `always:` | 시범 |
| 계산값 · 입력값 | `computed` · `external` | `계산` · `입력` | `computed` · `external` | Phase 0 확정 (시범 "계산값") |
| 논리 | `not` · `and` · `or` | `아님` · `그리고` · `또는` | `not` · `and` · `or` | 시범 |
| 모두 · 속함 | `forall x in 식:` · `in` | `모든 x ∈ 식:` · `∈` | `forall x in 식:` · `in` (`∈`도 받는다) | Phase 0 확정 |
| 값 | `true` · `false` · `null` | `참` · `거짓` · `없음` | `true` · `false` · `none` | Phase 0 확정 (en은 다듬음) |
| 기호 | `->` `!=` `<=` `>=` | `→` `≠` `≤` `≥` (입력은 둘 다 받아 같은 것으로 본다) | ko와 같다 | 사용자 예시·시범 |
| 경계 · 원자 | `boundary:` · `atomic` | 없앰 (Q4 · Q3) | 없앰 | — |

- 작동 원리의 사건 뒤: ko `가 뒤 나 뒤 다 → 결과`와 en `after 가, after 나, 다 → 결과`는 같은 뜻이다 — 마지막 호출이 지켜보는 장면이고, 앞의 호출들이 적힌 순서대로 먼저 일어난다.
- 기능 머리·쓰는 개념은 3-4의 보이는 모습에 쓰는 낱말이다. 저장은 JSON 칸(`title`, `conceptNames`)이다.

### 3-2. 문법에서 달라지는 점

1. **행동 결과**: `행동(매개변수, …) → 결과 | 결과 | 실패 "사유"`. 실패가 아닌 갈래가 하나 이상 있어야 한다. 매개변수는 `이름: 타입`과 `타입`만 쓰는 꼴을 모두 받는다(예시의 `설정(사용자, 비밀번호)`).
2. **작동 원리**: 한 줄에 `사건 뒤 사건 → 결과` 또는 `사건 → 결과`. 여러 줄을 쓸 수 있고 첫 줄이 목적을 이루는 장면이다(Q8 (a)). 자리 표시도 식별자라 띄어 쓰지 않는다(5번) — 사용자 예시의 `확인(u, 다른 값)`은 `확인(u, 다른값)`으로 쓴다.
3. **맞물림**: 기능 안에서만 쓴다. `언제:`는 사건 하나다. 결과를 적지 않으면 "실패가 아닌 결과 아무것이나"로 본다 — `언제: 글.삭제(글)`은 삭제가 실패하지 않았을 때만 발동한다. 특정 결과나 실패에 반응하려면 `→ 결과이름`, `→ 실패 "사유"`를 적는다.
   `조건:`에 처음 나온 이름(예시의 `댓글`)은 조건을 만족하는 값마다 `그러면:`을 한 번씩 실행한다는 뜻이다. 만족하는 값이 없으면 실행하지 않는다. `언제:`에 나온 이름(예시의 `글`)은 그 사건의 값에 묶인다.
   `그러면:` 호출이 여럿이면 적힌 순서를 보여 주되, 순서가 약속이면 기능의 작동 원리에 밝힌다.
4. **개념 부르기**: `이름.행동(…)`, `이름.상태(…)`는 기능 안에서만 쓴다. 이름은 그 기능이 선언한 이름이어야 한다. 개념 문서에 점 붙은 이름이 나오면 결격이다. 2판에는 `@이름표` 표기가 없다.
5. **식별자**: 지금처럼 유니코드 글자로 시작하는 **띄어쓰기 없는** 이름이다. 상태·행동·결과·판정 이름과 자리 표시(`u`, `다른값`) 모두 같다. 예약어는 이름으로 쓸 수 없다. 이름은 NFC로 견준다. 띄어쓰기가 허용되는 것은 맞물림 이름과 기능·개념 제목뿐이다 — 식별자가 아니라 머리 줄의 이름이다(3-4).
6. **예약어 표의 언어**: ko 프로젝트는 3-1 표의 "2판 ko", en 프로젝트는 "2판 en" 낱말을 쓴다(Q1 (b)). 문서를 쓸 때의 프로젝트 언어를 `notationLanguage`에 남기고, 읽을 때는 그 칸의 표로 해석한다. 한 문서에서 두 표의 예약어를 섞으면 결격이다. 지문은 언어와 무관하다(3-6).
7. **판정 이름과 평문 자리** (Q2 (b)): 형식 항목이 상태·행동 선언에 없는 이름을 부르면(`같은규칙(가, 나)`) 그것은 판정 이름이다. 같은 문서에 그 판정 이름의 판단 기준 한 줄 `plain: 같은규칙: 기준 한 문장`이 있어야 한다.
   규칙 다섯 칸에서 평문은 이 기준 줄뿐이다. 존재 이유(`purpose` 칸)는 규칙 칸이 아니므로 평문 그대로다.

### 3-3. 개념 문서 (2판 JSON)

| 칸 | 2판 | 1판과 다른 점 |
| --- | --- | --- |
| `notationVersion` | `2` | 1 → 2. 1판 문서는 그대로 읽는다 |
| 규칙 다섯 칸 (`state.managed`, `actions.allow`, `actions.restrict`, `principle.immutableRules`, `principle.operationalPrinciple`) | 접두어 없는 항목이 **형식**. `plain: `으로 시작하는 항목은 판정 이름의 기준 줄(`plain: 판정이름: 한 문장`)만 허용(Q2 (b), 3-2의 7) | 1판은 `formal: `이 붙은 것만 형식이었다. 모두 형식이 기본이므로 표시를 뒤집는다 |
| `principle.operationalPrinciple` | 문자열 배열 — 여러 줄, 첫 줄이 목적 장면(Q8 (a)). 문자열 하나도 받는다 | 1판은 문자열 하나. **1판 문서에는 배열을 쓰지 않는다**(1.27.x가 읽지 못한다 — 4-0) |
| `purpose.*` (존재 이유) | 평문 그대로 — 규칙 칸이 아니다(Q2 (b)) | — |
| `actions.signatures`, `typeParameters` | 그대로 (문법만 2판) | — |
| `atomic` | 쓰지 않는다(Q3). 1판 값은 읽을 때 무시하고 안내 | — |
| `sync` | 쓰지 않는다. 맞물림은 기능으로 | — |
| `actions.interaction` | 다른 개념 이름표를 쓰지 않는다. "이 개념이 다루지 않는 것"만 이름 없이 적는다(Q4 (a)) | 1판은 다른 개념 이름표 허용 |
| `relations.related` | 비운다. 관련 개념은 같은 기능에서 끌어낸다(Q4 (a)) | — |
| `category` | `feature`를 쓰지 않는다 — 2판으로 옮길 때 `behavior`로 합친다(Q7 (a)) | 1판 문서의 `feature`는 읽기 허용 |
| `notationLanguage` | `"ko"` \| `"en"` — 쓸 때의 프로젝트 언어(Q1 (b)). 지문에는 넣지 않는다 | 새 칸 |

### 3-4. 기능 문서 (2판)

보이는 모습:

```
기능 글 지우기
  목적: 글을 지우면 그 글에 달린 댓글도 함께 사라진다
  쓰는 개념: 글 = post, 댓글 = comment
  맞물림 글 지우면 댓글도 지움
    언제: 글.삭제(글)
    조건: 댓글.대상(댓글) = 글
    그러면: 댓글.삭제(댓글)
  작동 원리:
    댓글.달기(c, g) 뒤 글.삭제(g) 뒤 댓글.보기(c) → 실패 "없는 댓글"
```

JSON (기존 칸은 그대로, 새 칸은 선택이며 `notationVersion: 2`일 때만 쓴다):

```json
{
  "slug": "post-delete",
  "group": "board",
  "title": "글 지우기",
  "description": "",
  "concepts": ["post", "comment"],
  "codePaths": ["src/board/deletePost.ts"],
  "notationVersion": 2,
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
  "sources": []
}
```

- `concepts`는 이름표 배열 그대로 둔다 — 읽는 곳(`src/drift/detect.ts` 28줄, `src/viewer/graph.ts`, `assets/viewer.js` 566줄)이 바뀌지 않는다.
- `conceptNames`는 맞물림에서 부르는 이름 → 이름표. 값은 `concepts` 안에 있어야 한다(Q6 (a)).
- `syncs`는 코드 이름이다. 화면과 문서에는 "맞물림"으로 보인다. 이름은 기능 안에서 유일하고 띄어쓰기를 허용한다(예시의 머리 줄).
- 맞물림이 0개인 기능도 허용한다 — 개념 여럿을 나란히 쓰기만 하는 기능(지금 20개 대부분)이 있다.
- 기능은 자기 상태 칸이 없다. 맞물림과 작동 원리는 쓰는 개념의 행동·상태만 부른다.
- 승인 상태 `status`와 근거 `sources`는 개념과 같은 뜻으로 쓴다(Q5 (a)) — 새 기능은 `red`로 시작하고, 초록 기능의 지문에 드는 칸(3-6)을 고치면 노랑으로 내려간다.

### 3-5. 검사 (기계가 가리는 것)

| 검사 | 1판 문서 | 2판 개념 | 2판 기능 |
| --- | --- | --- | --- |
| 문법 | 1판 문법 (지금 그대로) | 2판 문법 | 2판 문법 |
| 다른 개념 참조 | 지금 결격 규칙 유지 + **경고** "2판으로 옮길 때 기능의 맞물림으로 뺀다"(상호작용 이름표 포함) | 어느 칸이든(관계 칸 `actions.interaction`·`relations.related` 포함, Q4 (a)) 다른 개념 이름표·점 붙은 이름 → **결격** | — |
| 판정 이름 · 평문 | — | 형식 항목이 부른 판정 이름에 기준 줄이 없음 · 기준 줄이 아닌 평문 항목 · 아무도 부르지 않는 기준 줄 → **결격** (Q2 (b)) | 같은 규칙 |
| 예약어 언어 | — | `notationLanguage`와 다른 표의 예약어, 두 표 섞기 → **결격** (Q1 (b)) | 같은 규칙 |
| 분류 | — | `category`에 `feature` → **결격** (Q7 (a)) | — |
| 맞물림 대조 | — | — | 부른 이름이 `conceptNames`에 있음 · 그 이름표가 `concepts`에 있음 · 부른 행동·상태가 그 개념의 행동 선언·상태에 있음 · 호출 인자 개수가 맞음 → 어기면 **결격** |
| 맞물림 모양 | `sync` 이름 중복·빈 `then` (지금 그대로) | 개념에 맞물림 칸이 있으면 결격 | 이름 중복·`그러면` 없음 → 결격. 같은 맞물림이 여러 기능에 → 경고(중복 정리 대상) |
| 승격 전제 | 지금 그대로 | 지금 그대로 + 위 판정 이름·평문 검사 통과 | 쓰는 개념이 모두 초록일 때만 정착 (Q5 (a)) |

1판 문서를 결격이 아니라 **경고**로 다루는 까닭: 배포된 다른 프로젝트의 커밋이 플러그인 업데이트만으로 갑자기 막히지 않게 하려는 것이다(2026-12-11 결정과 같은 이유).

### 3-6. 계약 지문 5판

- 개념 지문: 정의, 구성, 상태, 허용, 제한, 불변, 작동 원리(목록), 생명주기, 존재 이유, 타입 매개변수, 행동 선언. **`atomic`과 `sync`는 뺀다.**
- 형식 항목은 **예약어를 언어와 무관한 내부 표시로 바꿔** 정규화한다(`after`·`뒤`가 같고, `->`·`→`가 같다). 그래서 뜻이 같은 1판 형식 항목을 2판으로 옮기기만 하면 지문이 바뀌지 않는다. 평문을 형식으로 바꾸면 지문이 바뀐다(지금 규칙 그대로).
- 기능 지문(새로): 목적, 쓰는 개념과 부르는 이름, 맞물림(언제·조건·그러면), 작동 원리. 맞물림 이름·제목·설명·코드 경로는 뺀다.
- 4판 → 5판: 기준선이 4판이고 지금 문서의 4판 지문이 기준선과 같으면 맞춰진 것으로 보고 결산 때 5판으로 다시 적는다(3→4 때와 같은 방식, `src/drift/hash.ts` 50~55줄을 넓힘). 다르면 열린 어긋남을 그대로 둔다.
  그러려면 5판 엔진도 **4판 지문 함수를 남겨야** 한다. 증빙 기록(`attest`·`no-code`·`test-review`·`settle`)의 4판 지문도 같은 방식으로 인정한다 — 중간 배포 전에 설치판 CLI로 남긴 4판 기록이 배포 뒤에도 신선해야 한다(4-0).
- 판 거르기: 지금 기준선은 3판 12개 · 4판 17개가 섞여 있다(2026-12-24). 5판 엔진은 3·4·5판 기준선을 모두 대조한다 — `src/drift/detect.ts` 88줄 `[3, CONTRACT_HASH_VERSION]`에서 판 숫자만 올리면 4판 열린 어긋남이 대조에서 빠지고 결산(`src/drift/reconcile.ts` 148~154줄)이 조용히 재기준한다.
- 지문에 넣는 항목이 바뀌므로 `drift-reconcile` 제한 1("사람 승인 없이 늘리거나 줄이지 않는다")에 따라 승인이 필요하다 — Phase 0에서 매니저(사용자 위임, 2026-12-24)가 승인했다. `war-room/DECISIONS.md` 기록은 Phase 0의 남은 일이다.

### 3-7. 다른 사용자 프로젝트 호환과 이전 경로

1. **읽기**: 평문 문서·1판 문서는 지금처럼 읽고 보여 준다. `atomic`·`sync`가 든 1판 문서도 읽는다.
2. **쓰기**: 새 개념과 새 기능은 2판으로 쓴다. 1판 문서를 고칠 때는 1판을 유지할 수 있고, 2판으로 올리는 것은 문서마다 고른다.
   주의: 2판 개념 문서는 1.27.x 이하 설치판의 커밋 게이트를 무너뜨린다(4-0) — 같은 프로젝트에서 옛 판을 쓰는 사람의 커밋이 모두 막히거나(strict) 매번 질문을 받는다(standard). CHANGELOG와 세션 시작 안내에 "2판 문서를 커밋하기 전에 함께 일하는 사람의 플러그인을 새 판으로"를 적는다.
3. **검사**: 3-5 표대로 1판 문서는 경고만 늘어난다.
4. **지문**: 첫 커밋 결산 때 4판 기준선이 5판으로 다시 적힌다. 열린 어긋남은 보존된다.
5. **옮기기 도움**: 새 명령 `notation-draft <이름표>`가 2판 초안을 **출력만** 한다(쓰지 않는다 — 개념은 `update-concepts` 흐름으로만 바뀐다). 형식 항목은 예약어를 프로젝트 언어의 표로 기계로 옮기고, 분류 `feature`는 `behavior`로 바꾸고, `sync`는 기능 맞물림 초안으로 바꾸고, 평문 항목과 다른 개념 이름표가 나온 문장은 목록으로 돌려준다.
6. **안내**: 세션 시작 안내와 `auto`·`scan` 스킬이 "1판 문서 n개 — 2판으로 옮길 수 있음"을 알린다. 강요하지 않는다.
7. **기록 열쇠**: 기능 이름표는 개념 이름표와 겹칠 수 있으므로, 기능의 기준선·증빙·정착·코드무관 기록은 `feature:<이름표>` 열쇠로 적는다. 이름표 모양(`src/schema/concept.ts` 11줄)에 `:`가 없어 개념 열쇠와 겹치지 않는다. 기존 기록 파일은 그대로 읽힌다.

---

## 4. 단계별 계획

> **진행 원칙** (`war-room/roles/manager.md` · `CLAUDE.md`)
> - `docs/conceptpowers/**`는 `concept-steward`만 `update-concepts` 흐름으로 고친다 (`edit-concept` → 노랑 → 정합성 검사 + `attest-consistency` → `settle --by auto-approver` → `changed --since` 보고).
> - 개념이 먼저 바뀌고 코드가 따라온다. 각 Phase의 코드 변경은 "함께 고칠 개념"의 개정과 같은 커밋에 담는다(어긋난 개념의 연결 코드만 커밋하면 문지기가 붙잡는다).
>   이 Phase들에서는 개념의 **내용**만 고치고(1판 표기 그대로), 표기를 2판으로 옮기는 일은 Phase 7에서 한꺼번에 한다 — 설치판 훅이 2판을 알기 전에 2판 문서를 두면 이 저장소의 모든 커밋이 막힌다(4-0).
> - `dist/**`와 `assets/serve.mjs`는 직접 고치지 않는다. `src/` 수정 뒤 `pnpm build`.
> - 커밋은 사용자가 요청할 때만 한다. 릴리스·push·태그도 사용자 승인 뒤에만 한다.
> - **커밋 게이트·결산 훅은 설치판에서 돈다** — 저장소 `dist/`가 아니다. Phase 순서는 4-0의 규칙을 따른다(중간 배포는 Phase 6.5).

### 4-0. 설치판 훅과 Phase 순서

**사실.** 이 저장소의 커밋 게이트(PreToolUse)·결산(PostToolUse)·세션 시작 훅은 사용자 환경에 설치된 플러그인
`~/.claude/plugins/cache/conceptpowers-dev/conceptpowers/<판>/dist/hooks/*.js`에서 돈다(지금 1.27.1). 플러그인을 갱신해도 이미 뜬 세션은 재시작 전까지 옛 훅을 쓴다.
2026-12-24 설치판 1.26.0 세션에서 커밋하자 결산이 `docs/conceptpowers/concepts/.alignment/alignment.lock.json` 지문을 4판→3판으로 다시 썼다(그 변경은 버리고 1.27.1로 갱신·재시작했다).

**1.27.1 설치판 훅이 2판 산출물을 만나면** — 1.27.1 번들은 지금 `src/`와 같다(`git diff v1.27.1 HEAD -- src` 비어 있음. 번들에서 `literal(1)`, `CONTRACT_HASH_VERSION = 4`, `[3, CONTRACT_HASH_VERSION]` 확인).
"실측"은 2026-12-24 이 저장소 `docs/` 사본으로 만든 임시 git 프로젝트에 1.27.1 훅을 직접 돌린 결과다.

| 2판 산출물 | 1.27.1 훅이 하는 일 | 근거 (파일:줄) | 실측 |
| --- | --- | --- | --- |
| 개념 문서 `notationVersion: 2`, 또는 1판 문서의 배열 작동 원리 — **스테이징하지 않고 작업 트리에 있기만 해도** | 게이트가 검사 전에 개념 목록을 읽다 스키마 오류로 무너진다 → strict(이 저장소)는 **모든 커밋 차단**, standard는 매번 질문, light는 검사 없이 통과. 세션 시작은 거버넌스 규칙 대신 오류 안내만 주입. 커밋 뒤 결산도 실패해 기준선·이력이 갱신되지 않고 미결산 커밋으로 넘어간다 | `src/schema/concept.ts` 47줄(`notationVersion: z.literal(1)`)·101줄(작동 원리 문자열 하나) → `src/store/conceptStore.ts` 70~83줄(작업 트리 전체를 읽고 한 파일만 실패해도 throw) → `src/audit/audit.ts` 29~32줄 ← `src/hooks/preToolUse.ts` 434줄 → 590~625줄 `decidePreToolUseSafe` → 561~574줄 → 527~540줄(strict = deny). `src/hooks/sessionStart.ts` 142줄 → 361~385줄. `src/drift/reconcile.ts` 90줄 → `src/hooks/postToolUse.ts` 136~153줄 | deny `[GATE FAILURE] … Failed to parse concept file … expected 1, path notationVersion` (스테이징 안 한 파일), 세션 시작 `<CONCEPTPOWERS-ERROR>` |
| 기능 문서의 2판 칸(`notationVersion`·`status`·`conceptNames`·`syncs`·`operationalPrinciple`·`sources`) | 막지 않는다. 모르는 칸을 조용히 버리고 1판 기능으로 읽는다 — 기능의 승인 상태·맞물림 대조·기능 어긋남은 **검사되지 않는다** | `src/schema/feature.ts` 15~22줄(`z.object`는 모르는 칸을 지움), `src/store/featureStore.ts` 28~39줄 | 게이트 통과 |
| `feature:<이름표>` 열쇠의 기준선·증빙·코드무관 기록 | 커밋마다 결산이 "사라진 개념"으로 보고 **지운다** | `src/drift/reconcile.ts` 156~160줄(기준선), 57~76줄 → `src/concept/attest.ts` 58~70줄, `src/drift/noCode.ts` 56~68줄 | lock·attest의 `feature:` 줄 1 → 0 |
| 5판 지문 기준선(`5:`) | 어긋남 대조에서 빠지고(3·4판만 봄) 결산이 **4판으로 다시 적는다** — 그 사이 계약이 바뀌었어도 어긋남 없이 새 기준선이 된다(1.26.0의 4→3과 같은 꼴) | `src/drift/detect.ts` 88줄, `src/drift/reconcile.ts` 148~154줄, `src/drift/hash.ts` 8줄 | `5:aaaa…` → `4:6dc3…` |
| 5판 지문 증빙(`attest`·`no-code`·`test-review`·`settle`, 이력의 사유) | 신선한 증빙으로 인정하지 않는다 → 개념을 바꾼 커밋 **차단**, 코드무관 기록도 무효 | `src/drift/hash.ts` 51~55줄(3→4만 인정), `src/concept/attest.ts` 72~75줄, `src/hooks/gates/attestGate.ts` 13~24줄, `src/drift/noCode.ts` 72~75줄 | deny "충돌 검사 미실행 — init-gate" |

**그래서 Phase 순서 규칙**

1. **중간 배포(Phase 6.5) 전에는 저장소에 2판 문서를 두지 않는다.** `docs/conceptpowers/concepts/data/**`·`docs/conceptpowers/features/**`에 2판 칸을 쓰지 않는다(커밋 안 한 초안도). 1판 문서에 배열 작동 원리·`notationLanguage`도 쓰지 않는다.
   2판 견본은 테스트 임시 폴더나 저장소 밖 임시 프로젝트에만 둔다. 개념 문서를 2판으로 바꾸는 Phase는 Phase 7뿐이다(Phase 1~6은 내용만, 1판 표기로).
2. **Phase 1·2는 4판 지문 값을 바꾸지 않는다.** 언어 무관 정규화는 새 출력으로 두고 5판 지문(Phase 3)만 쓴다. 4판 값이 바뀌면 저장소 CLI와 설치판 게이트의 지문이 갈라져 증빙이 모두 무효가 된다.
3. **Phase 3 커밋부터 중간 배포까지 기록 명령은 설치판 CLI로 한다.** `attest-consistency`·`attest-no-code`·`attest-test-review`·`settle`·`approve`·`note-change`는
   `node ~/.claude/plugins/cache/conceptpowers-dev/conceptpowers/<설치판>/dist/cli.js …`(세션 시작 안내의 CLI 경로)로 실행한다. 저장소 `node dist/cli.js`는 5판 지문을 남겨 설치판 게이트가 막는다.
   읽기 명령(`quality`·`drift`·`compare-scope`·`changed`·`notation-draft`)은 저장소 CLI를 써도 된다(Phase 3이 4판 기록을 읽게 한다).
4. **중간 배포는 한 번, Phase 6 뒤(Phase 6.5)에 한다.** Phase 1~6이 엔진·뷰어·스킬·안내를 모두 갖춘 뒤 배포하고, 설치·재시작한 다음 Phase 7(이 저장소 이전)을 시작한다. Phase 7에서 코드·스킬이 바뀌면 Phase 8에서 한 번 더 배포한다.
5. **설치판이 바뀔 때마다 열린 모든 세션을 재시작**한다(다른 worktree의 롤 세션 포함). 재시작하지 않은 세션에서는 커밋하지 않는다. Codex에서 이 저장소를 커밋한다면 Codex 쪽 설치판도 같은 판이어야 한다.
6. **지문 판이 내려가면 커밋하지 않는다.** 결산이 새로 적는 기준선 줄은 언제나 설치판의 지문 판이다. 결산 뒤 기준선 변경을 커밋하기 전에 본다.
   - 중간 배포 전(설치판 4판): `git diff -U0 -- docs/conceptpowers/concepts/.alignment/alignment.lock.json | grep -cE '^\+.*"hash": "[0-3]:'` → 0
   - 중간 배포 뒤(설치판 5판): 같은 명령의 `[0-3]`을 `[0-4]`로 → 0
   - 0이 아니면 옛 설치판 세션이 결산한 것이다. 그 변경은 `git restore`로 버리고, 설치판 판(`~/.claude/plugins/installed_plugins.json`)과 세션 재시작부터 확인한다.

**다른 길** (설정 변경이라 사람 몫이다. 권고는 위의 중간 배포)

- 로컬 폴더 마켓플레이스: 이 저장소 폴더를 마켓플레이스로 더해 설치 → 공개 배포 없이 새 훅을 쓴다. 단점: 설치할 때 캐시로 복사되므로 고칠 때마다 빌드·재설치·재시작이 필요하고, 이 기계의 다른 프로젝트도 개발 중인 판을 쓰며 되돌리기를 잊기 쉽다.
- 프로젝트 설정으로 훅 직접 걸기: `.claude/settings.local.json`에서 이 프로젝트의 플러그인을 끄고 네 훅을 저장소 `dist/hooks/*.js`에 건다 → 빌드만 하면 곧바로 새 훅. 단점: 작업 중인 게이트가 자기 커밋을 검사해 고장 나면 막히거나 새어 나가고, 플러그인을 끄면 스킬 자동완성도 사라지며, 다른 worktree·Codex 세션은 여전히 설치판을 쓴다.
- 게이트를 거치지 않는 커밋(터미널 커밋, `git -c … commit`)은 결산까지 건너뛰므로 다른 길이 아니다.

### Phase 0. 결정 마감과 2판 문법 확정 (문서만)

- **[끝, 2026-12-24]** 6절 Q1~Q8을 모두 닫았다 — 매니저(사용자 위임, 2026-12-24). 본문의 갈래 서술(1-4, 1-5, 2-3, 3-x, Phase 1~7, 5절)을 정한 쪽으로 정리했다.
- **[끝, 2026-12-24]** 3-1 예약어 표를 ko·en 두 벌로 확정하고, 3-2의 모호했던 세 가지(식별자 띄어쓰기, `조건:`의 값마다 실행, `언제:`의 결과 생략)를 확정 문장으로 고쳤다.
- **[끝, 2026-12-24]** 설치판 훅 순서를 조사해 4-0 규칙과 Phase 6.5(중간 배포 · 설치판 갱신 · 재시작)를 넣었다.
- **[남음]** 3-2 문법을 별도 명세 `docs/specs/<날짜>-formal-notation-v2-grammar.md`로 굳힌다(모든 토큰·칸별 문법·오류 위치 규칙, ko·en 두 표). Phase 1 시작 전에 한다. 스킬 안내서로 옮기는 일은 Phase 5에서 한다 — 배포되는 스킬을 구현보다 먼저 바꾸지 않는다.
- **[남음, 매니저]** `war-room/DECISIONS.md`의 2026-12-18 항목을 고치고 2026-12-24 결정(이 문서 1절과 6절, "걸림" 되돌리는 법, 지문 항목 변경 승인, 설치판 순서 규칙)을 적는다.
- **완료 기준**
  - `awk '/^## 6\./,/^## 7\./' docs/specs/2026-12-18-formal-notation-and-followup-plan.md | grep -c "열림"` → 0
  - `awk '/^### 3-1/,/^### 3-2/' docs/specs/2026-12-18-formal-notation-and-followup-plan.md | grep -c "권고"` → 0
  - `ls docs/specs/*-formal-notation-v2-grammar.md` → 파일 하나 (남음)
  - `grep -n "2026-12-24" war-room/DECISIONS.md` → 2판 결정 항목이 나온다 (남음)

### Phase 1. 개념 2판: 스키마 · 파서 · 개념 검사

- **함께 고칠 개념**: `concept-scope`, `concept-shape`, `settled-status`(불변 1), `concept-inline-edit`(허용 1) — 5절 참고
- **스키마** `src/schema/concept.ts`: `notationVersion`을 `1 | 2`로. 2판이면 `atomic`·`sync`·분류 `feature`를 쓰지 못하게(1판은 읽기 허용, Q3·Q7), `operationalPrinciple`이 배열도 받게(2판만, Q8), `notationLanguage`(Q1 (b)) 추가. 쓰기 후처리(132~137줄)에 2판 규칙 반영.
- **파서** `src/concept/notationParser.ts`: 예약어 표를 언어별로 둔다(`KEYWORDS` 18~22줄을 3-1의 ko·en 표 둘로). 토큰에 `→` `≠` `≤` `≥` `∈` 추가(41줄). 행동 결과 이름 자유화(197~208줄), 작동 원리 `뒤`(en `after …,`)·여러 줄(233~238줄), 허용·제한 `조건:`(en `where:`)·`금지`, 맞물림 문법(`이름.행동`, 조건에서 이름 묶기 — 3-2의 3). 언어 무관 내부 표시는 **새 출력**으로 낸다(5판 지문용, 3-6). 4판 지문이 쓰는 1판 정규화 문자열은 바꾸지 않는다(4-0 규칙 2).
- **표기 읽기** `src/concept/notation.ts`: `ruleValue`(16~22줄)에 2판 기본 형식·`plain:` 기준 줄 규칙. 판정 이름 검사(3-2의 7, Q2 (b)), 예약어 언어 검사(Q1 (b)). `syncEntries`·`explicitReferences`(88~112줄)는 1판 전용으로 남기고, 2판 개념에서 점 붙은 이름이 나오면 `notationIssues`가 결격을 낸다.
- **참조 검사** `src/concept/conceptReference.ts`: 2판은 원자 예외(40~42줄)를 없애고, 상호작용·관련 목록까지 본다(Q4 (a)). 1판은 결격 규칙을 그대로 두고 경고를 더한다. 안내문(46~53줄)을 "개념 사이 연결은 기능의 맞물림에"로.
- **품질·모양·중복·누출**: `quality.ts` 85줄(2판 결격/1판 경고), `shape.ts` `FIELD_RULES` 47줄(2판에서 `sync` 칸 자체가 결격), `ruleSentences`가 작동 원리 여러 줄을 센다, `dedupe.ts` 134줄(결과 이름 자유화 뒤 행동 이름 뽑기), `implementationLeak.ts` 87줄(1판 전용).
- **저장** `src/store/conceptStore.ts`: `EDITABLE_FIELDS`(263~279줄)에서 2판 문서의 `atomic`·`sync`를 거부, 1판 → 2판 전환 때 접두어 뒤집기(지금 `escapeLegacyMarkers`의 2판짝).
- **옮기기 도움**: `notation-draft` 명령(`src/concept/commands.ts`에 추가, 출력만).
- **비교 범위** `src/concept/compareScope.ts` `names()`(36~48줄): 2판끼리는 "같은 기능에 함께 쓰임"(새 이유 `same-feature`)으로 바꾸고, 1판 문서에는 지금 규칙을 남긴다. 기능 쪽은 Phase 2에서 잇는다.
- **테스트**: `tests/concept/notation.test.ts`, `tests/cli/notation.test.ts`, `tests/concept/conceptReference.test.ts`, `tests/concept/quality.test.ts`, `tests/concept/shape.test.ts`, `tests/concept/dedupe.test.ts`, `tests/concept/compareScope.test.ts`, `tests/schema/concept.test.ts`, `tests/store/conceptStore.test.ts`·`conceptEdit.test.ts` 갱신, 2판 문법 새 테스트(사용자 예시 1-2를 그대로 통과시키는 시험 — `다른 값`은 `다른값`으로 — 과 같은 문서를 en 표로 쓴 시험 포함), 4판 지문 고정값 시험(1판 형식 항목이 든 견본의 4판 지문이 1.27.1 값과 같음).
- **완료 기준**
  - `pnpm vitest run tests/concept tests/schema tests/store tests/cli` → 모두 통과
  - 사용자 예시 `개념 비밀번호`를 2판 JSON으로 쓴 시험 → 결격 없음, 같은 문서에 `글.삭제(글)`을 넣은 시험 → "개념 사이 연결은 기능의 맞물림에" 결격
  - `node dist/cli.js quality --root .` (빌드 뒤) → `"failed":0` — 기존 1판 개념 29개는 경고만 늘어난다
  - `diff <(node dist/cli.js drift --root .) <(node ~/.claude/plugins/cache/conceptpowers-dev/conceptpowers/1.27.1/dist/cli.js drift --root .)` → 차이 없음 (4판 지문 그대로, 4-0 규칙 2)
  - `grep -rlE '"notationVersion": 2|"notationLanguage"' docs/conceptpowers | wc -l` → 0 (4-0 규칙 1)

### Phase 2. 기능 2판: 스키마 · 저장 · 검사 · 승인

- **함께 고칠 개념**: `feature-spec-bridge`, `settled-status`(불변 9·기능의 색), `human-owns-contract`, `globally-unique-slug`, `concept-provenance`, `pending-diff`
- **스키마** `src/schema/feature.ts`(15~22줄): 3-4의 새 칸(`notationVersion`, `purpose`, `conceptNames`, `syncs`, `operationalPrinciple`, `status`, `sources`)을 선택으로 더한다. 기존 기능 JSON 20개는 바꾸지 않아도 읽힌다.
- **검사**(새 `src/feature/check.ts` 정도): 3-5 "맞물림 대조"를 결정론적으로 한다 — 쓰는 개념의 2판 행동 선언·상태를 읽어 이름·인자 개수를 맞춰 본다. 사용자가 형식을 원한 이유(기계로 가려내기)가 여기서 처음 실현된다.
- **저장** `src/store/featureStore.ts` `writeFeature`(15~26줄): 검사를 거쳐 쓰고, 초록 기능을 고치면 노랑으로 내린다(Q5 (a)).
- **승인·정합성**(Q5 (a)): `settle`·`approve`·`attest-consistency`·`compare-scope`에 `--feature` 갈래. 기능의 비교 대상 = 쓰는 개념 + 개념을 함께 쓰는 다른 기능. 기록 열쇠 `feature:<이름표>`(3-7). `src/drift/reconcile.ts`의 기록 정리 `pruneStaleRecords`(57~76줄)와 기준선 정리(156~160줄)가 `feature:` 열쇠를 사라진 개념으로 오인해 지우지 않게 한다 — 1.27.1은 지운다(4-0).
- **저장소 데이터는 그대로**: 이 저장소의 기능 기록 20개에는 2판 칸·`feature:` 기록을 아직 쓰지 않는다(4-0 규칙 1). 검사·승인 시험은 임시 프로젝트에서 한다.
- **CLI** `src/cli.ts` 350~361줄 `feature --file`: 2판 검사 결과를 칸·위치와 함께 알린다.
- **테스트**: `tests/schema/feature.test.ts`, `tests/store/featureStore.test.ts`, 새 `tests/feature/*`(맞물림 대조, 승인·노랑 내리기), `tests/concept/compareScope.test.ts`(같은 기능), `tests/drift/reconcile.test.ts`(기록 열쇠).
- **완료 기준**
  - `pnpm vitest run tests/schema tests/store tests/feature tests/concept tests/drift` → 모두 통과
  - 3-4 예시를 임시 프로젝트에 `node dist/cli.js feature --file <예시> --root <임시>` → `{"ok":true…}`; `conceptNames`에서 `댓글`을 지우면 → "선언되지 않은 이름 댓글" 결격
  - `node dist/cli.js compare-scope <이름표> --root .` → 같은 기능을 쓰는 개념에 `same-feature` 이유가 붙는다

### Phase 3. 계약 지문 5판 · 기능 어긋남 · "걸림" 이름

- **함께 고칠 개념**: `drift-reconcile`, `concept-code-mapping`
- **지문** `src/drift/hash.ts`: 3-6대로 5판. `atomic`(33줄)·`sync`(38~44줄) 제외, 형식 정규화를 언어 무관 표시로, 4→5 인정(50~55줄 넓힘 — 4판 지문 함수를 남겨 기준선과 증빙 기록 모두에 쓴다). 기능 지문 함수 추가.
- **어긋남** `src/drift/detect.ts`: 판 거르기(88줄)를 3·4·5판 모두로(3-6 — 판 숫자만 올리면 4판 열린 어긋남이 조용히 재기준된다), 기능의 어긋남(연결 코드 = 기능의 `codePaths`). 문지기(`src/hooks/gates/driftGate.ts`)와 결산(`src/drift/reconcile.ts`)이 기능 어긋남도 같은 잣대로 다룬다.
- **이 Phase 커밋부터 중간 배포까지**: 저장소 `dist/`는 5판, 설치판은 4판이다. 기록 명령은 설치판 CLI로 한다(4-0 규칙 3).
- **이름 바꾸기 (맞물림 → 걸림)**: 사람이 보는 문구 `src/i18n/gateMessages.ts` 66줄 "맞물린 커밋" → "걸린 커밋". 주석 `src/drift/detect.ts` 20줄, `src/drift/follow.ts` 85·96~98줄, `src/drift/reconcile.ts` 116줄, `src/hooks/preToolUse.ts` 114~115줄, `src/hooks/gates/driftGate.ts` 21·26·91·149줄, `src/hooks/gates/testFollowGate.ts` 3·30줄, `src/hooks/gates/evidenceGate.ts` 3줄. 코드 안 이름(`engaged` 등)은 영어라 그대로 둔다.
- **테스트**: `tests/drift/hash.test.ts`(5판, 4→5, 언어만 다른 두 문서의 같은 지문), `tests/drift/detect.test.ts`(3·4판 열린 어긋남 보존), `tests/drift/reconcile*.test.ts`(맞춰진 3·4판만 5판으로, 열린 것은 그대로), `tests/concept/attest.test.ts` 등(4판 증빙을 5판 엔진이 신선하게 인정), `tests/hooks/gateLocale.test.ts`·`gateFailure.test.ts`(문구).
- **완료 기준**
  - `pnpm vitest run tests/drift tests/hooks` → 모두 통과
  - `grep -rn "맞물" src/drift src/hooks src/i18n/gateMessages.ts | grep -v "기능의 맞물림"` → 0건 (지금은 이 세 곳에 18곳. 기능 어긋남을 말하는 새 문구는 "기능의 맞물림"으로 쓴다)
  - 빌드 뒤 `node dist/cli.js drift --root .` → 지문 판만 바뀐 개념은 어긋남으로 나오지 않는다
  - `diff <(node dist/cli.js drift --root . | grep -o '"slug":"[^"]*"') <(node ~/.claude/plugins/cache/conceptpowers-dev/conceptpowers/1.27.1/dist/cli.js drift --root . | grep -o '"slug":"[^"]*"')` → 차이 없음 (5판 엔진이 4판·3판 기준선의 열린 어긋남을 그대로 본다)

### Phase 4. 뷰어

- **함께 고칠 개념**: `concept-inline-edit`, `knowledge-graph-view`, `pending-diff`, `feature-spec-bridge`(불변 4) / **함께 고칠 기준 문서**: `docs/conceptpowers/architecture/architecture.md` "기능이 나타나는 자리"(74~101줄 — "기능 전용 화면 없음", "옛 기능 주소는 색인 줄로" 줄)
- **개념 화면** `assets/viewer.js`: 2판 머리 `개념 제목 [타입]`과 `목적:`·`상태:`·`행동:`·`허용:`·`제한:`·`불변:`·`작동 원리:` 표시(1484~1541줄), 표시 낱말 표(15~26줄·148~160줄)를 예약어 표 언어에 맞춤. 2판 문서에서 원자 딱지(411~414줄, 1249줄)·`sync` 블록(1576~1599줄)·`sync` 편집(1689줄~)을 내린다. 1판 문서는 지금처럼 보인다.
- **기능 화면(새로)**: `#/feature/<이름표>`가 색인 줄로 돌려보내는 대신 목적·쓰는 개념(이름 = 이름표, 개념으로 건너가기)·맞물림 블록(`맞물림 이름` / `언제:` / `조건:` / `그러면:`)·작동 원리·코드 경로를 보여 준다. 개념 화면의 "관련 기능"(566줄)에는 그 개념이 나오는 맞물림 이름을 함께 단다. 이번 계획에서 기능 편집은 뷰어가 아니라 CLI·스킬로만 한다.
- **그래프·목록** `src/viewer/manifest.ts` 18·74줄, `src/viewer/graph.ts` 17·79줄: 원자 여부 제거. 기능→개념 선에 맞물림 이름을 붙일지는 `knowledge-graph-view` 개정에서 정한다.
- **승인본 비교** `assets/conceptDiff.js`: 2판에서 `atomic`·`sync` 칸 제거(15·42·93·160·263줄), 기능 승인본 비교 추가(Q5 (a)).
- **테스트**: `tests/viewer/conceptDiff.test.ts`, `manifest.test.ts`, `graph.test.ts`, `serve.test.ts`, `featureRoute.test.ts`(돌려보내기 → 기능 화면), `conceptDetail.test.ts`, `i18n.test.ts`.
- **완료 기준**
  - `pnpm vitest run tests/viewer` → 모두 통과, `pnpm build` → 성공(`assets/serve.mjs` 재생성)
  - 2판 견본을 담은 **저장소 밖 임시 프로젝트**로 연 화면에서 2판 개념에 `sync`·`atomic` 표시가 없고, 기능 화면에 맞물림 블록이 보인다(사람 확인 또는 Playwright 캡처). 중간 배포 전에는 이 저장소에 2판 견본을 두지 않는다(4-0 규칙 1)

### Phase 5. 스킬 · 세션 안내 (FS-4: 모든 프로젝트)

- **2판 안내서**: `skills/update-concepts/references/notation.{md,ko.md}`를 2판으로 다시 쓴다(예약어 표, 결과 이름, 작동 원리 여러 줄, 판정 이름의 기준 줄, 기능의 맞물림, 1판 읽기와 옮기기). ko 쪽은 3-1 "2판 ko", en 쪽은 "2판 en" 낱말로(Q1 (b)).
- **개념 작성**: `define.{md,ko.md}` — 원자 분리 기준(ko 70~71줄)을 "다른 개념이 필요하면 그 개념을 따로 세우고 기능의 맞물림으로 엮는다"로, 덜어낸 것이 가는 곳 표(ko 85줄 "허용되지 않은 의존")를 "기능의 맞물림"으로, 품질 점검(ko 207~209줄). `edit`·`batch`·`consistency`·`upgrade`의 `atomic`·`sync` 문장, `SKILL.{md,ko.md}`(ko 101~103줄).
- **기능 작성**: `scan/SKILL.{md,ko.md}`의 "기능 명세 기록"(ko 147~164줄)을 목적·쓰는 개념 이름·맞물림·작동 원리까지 넓히고, 원자 분리 후보 안내(ko 88~90줄)를 "다른 개념 참조를 맞물림으로 뺄 후보"로.
- **판정**: `review/SKILL.{md,ko.md}`(ko 64~67·92줄)와 `review/references/whole`에서 "기능의 맞물림: 언제 사건이 나고 조건이 맞으면 그러면 행동이 일어나는가"를 코드와 대조. `dedupe`(ko 51~52줄)는 여러 기능에 되풀이된 맞물림을 찾는다. `init`(ko 56줄), `auto`(ko 69~70줄)의 원자·`sync` 문장.
- **세션 안내** `src/hooks/sessionStart.ts` 164줄: "개념은 다른 개념을 가리키지 않는다. 개념 사이 연결은 기능의 맞물림에 있다. 1판 문서는 읽기만 하고 옮길 수 있다. 2판 문서를 커밋하기 전에 함께 일하는 사람의 플러그인을 이 판 이상으로(3-7)."
- **테스트**: `tests/compat/*`(스킬 머리말·이름), `tests/hooks/sessionStart.test.ts`.
- **완료 기준**
  - `pnpm vitest run tests/compat tests/hooks` → 모두 통과
  - `grep -rnw "atomic" skills` → 1판 읽기를 설명하는 줄 말고 0건
  - `grep -rn "비원자\|원자 개념" skills src/hooks` → 0건

### Phase 6. 규칙을 정하는 개념과 기준 문서 정리

Phase 1~4에서 각 코드와 함께 내용을 고친 개념들(5절 표)이 모두 정착했는지 확인하고, 남은 기준 문서를 맞춘다.

- `docs/concepts-vs-specs.md` 20~24줄("원자 개념… `sync`로 적는다"), `README.md` 215~219줄, `README.ko.md` 215~219줄, `CHANGELOG.md` 새 항목(읽기 호환, 옮기기는 선택, 2판 문서는 옛 설치판의 게이트를 막으므로 함께 일하는 사람의 플러그인부터 갱신 — 3-7).
- `war-room/STATUS.md`의 "새 참고 논문 개선점 10개 후보"에서 "맞물림 규칙 계약화"가 이 계획으로 처리됐음을 적는다.
- **완료 기준**
  - `node dist/cli.js changed --since <Phase 1 시작 커밋> --root .` → 5절의 "Phase 1~4" 개념이 모두 정착으로 나온다
  - `grep -n "원자 개념\|\`sync\`\|atomic" docs/concepts-vs-specs.md README.md README.ko.md` → 0건 (지금 3건)

### Phase 6.5. 중간 배포 · 설치판 갱신 · 재시작 (Phase 7의 선행)

Phase 1~6으로 엔진(2판 읽기·쓰기·검사, 기능 2판, 5판 지문)·뷰어·스킬·안내가 모두 갖춰진 판을 배포하고, 이 기계의 설치판을 그 판으로 바꾼 뒤 세션을 다시 연다.
그 전까지 이 저장소의 개념·기능 문서는 1판으로 둔다(4-0). 배포 판 번호는 release 롤이 사용자에게 묻는다(1판 데이터 읽기 호환이므로 minor를 권고).

1. **선행 확인**: Phase 1~6 커밋 끝, `git status --short` → 빈 출력(`pnpm release`는 깨끗한 트리를 요구한다).
2. **릴리스**(release 롤): `pnpm release <판>` → typecheck·커버리지 시험·빌드 뒤 develop·main 커밋과 태그까지 만든다. push는 하지 않는다.
3. **push**(사용자 승인 뒤): 출력된 `git push --atomic origin develop main refs/tags/v<판>`. 계정 전환은 `CLAUDE.md`의 git 항목대로.
4. **설치판 갱신**: `claude plugin marketplace update conceptpowers-dev` → `claude plugin update conceptpowers@conceptpowers-dev`.
5. **재시작**: Claude Code를 재시작한다 — 열린 모든 세션(다른 worktree의 롤 세션 포함). 재시작 전 세션에서는 커밋하지 않는다(4-0 규칙 5).
6. **첫 커밋 뒤 확인**: 새 설치판이 결산하면 맞춰진 4판·3판 기준선이 5판으로 다시 적힌다. 이 기준선 변경은 다음 커밋에 담는다.

- **완료 기준**
  - `git ls-remote origin refs/tags/v<판>` → 태그 해시가 나온다
  - `grep -A3 '"conceptpowers@conceptpowers-dev"' ~/.claude/plugins/installed_plugins.json | grep '"version"'` → `"version": "<판>"`
  - `grep -o "CONTRACT_HASH_VERSION = [0-9]" ~/.claude/plugins/cache/conceptpowers-dev/conceptpowers/<판>/dist/hooks/postToolUse.js | head -1` → `CONTRACT_HASH_VERSION = 5`
  - 저장소 밖 임시 git 프로젝트(이 저장소 `docs/` 사본, 개념 하나를 `notationVersion: 2`로)에서 `echo '{"tool_name":"Bash","tool_input":{"command":"git commit -m x"},"cwd":"<임시>"}' | node ~/.claude/plugins/cache/conceptpowers-dev/conceptpowers/<판>/dist/hooks/preToolUse.js` → `[GATE FAILURE]`·`Failed to parse concept file`이 없다 (1.27.1에서는 나온다 — 4-0)
  - 재시작한 세션의 첫 커밋 결산 뒤 `git diff -U0 -- docs/conceptpowers/concepts/.alignment/alignment.lock.json | grep -cE '^\+.*"hash": "[0-4]:'` → 0 (4-0 규칙 6)
  - 재시작 직후(첫 커밋 전) `node ~/.claude/plugins/cache/conceptpowers-dev/conceptpowers/<판>/dist/cli.js drift --root . | grep -o '"slug"' | wc -l` → 배포 전 설치판(1.27.1) `drift`와 같은 수 (지문 판 때문에 생기거나 사라진 어긋남 없음)

### Phase 7. 기존 개념 29개와 기능 20개를 2판으로 옮기기

**선행** — Phase 6.5 완료: 설치판이 2판·5판 지문을 아는 판이고 모든 세션을 재시작했다. 그 전에 이 Phase를 시작하면 첫 2판 문서가 작업 트리에 생기는 순간 이 저장소의 모든 커밋이 막힌다(4-0).
이전 중에 엔진 버그를 고쳐 저장소 `dist/`가 설치판보다 앞서게 되면, 고친 것이 배포·설치될 때까지 기록 명령은 다시 설치판 CLI로 한다(4-0 규칙 3).

**순서** — 규칙을 정하는 개념부터 옮겨야 나머지를 옮길 때 기준이 2판으로 서 있다.

| 묶음 | 개념 | 함께 다룰 기능 |
| --- | --- | --- |
| 1. 규칙을 정하는 개념 (8) | `concept-scope`, `concept-shape`, `feature-spec-bridge`, `settled-status`, `drift-reconcile`, `human-owns-contract`, `globally-unique-slug`, `concept-code-mapping` | `concept-definition`, `concept-status-governance`, `drift-detection`, `feature-registry`, `consistency-check`, `commit-gate` 등 이들을 쓰는 기능 |
| 2. 나머지 거버넌스 (8) | `concept-code-binding`, `concept-driven-tests`, `concept-provenance`, `governance-mode`, `output-locale`, `redteam-review`, `reference-first-duty`, `reference-sync` | 남은 거버넌스 기능 |
| 3. 플랫폼 (6) | `generated-not-hand-edited`, `init-gate`, `plugin-version-sync`, `reference-privacy`, `skill-surface`, `untrusted-text-sanitization` | 플랫폼 기능 3개 + `skill-surface`를 담을 기능(지금 없음 — 새로 만들지 결정) |
| 4. 뷰어 (7) | `concept-inline-edit`, `home-search`, `knowledge-graph-view`, `list-filter`, `pending-diff`, `viewer-navigation`, `viewer-readability` | 뷰어 기능 6개 |

기능은 쓰는 개념이 모두 2판이 된 묶음에서 마무리한다(한 기능이 여러 묶음에 걸치면 마지막 묶음에서).

**개념 하나를 옮기는 방법**

1. 시작 커밋을 적는다: `git rev-parse HEAD`.
2. `node dist/cli.js notation-draft <이름표> --root .` → 2판 초안(형식 항목 기계 변환), 평문 항목 목록, 다른 개념 이름표가 나온 문장 목록을 받는다.
3. 평문 항목을 형식으로 쓴다(FS-2). 존재 이유는 `purpose` 칸에 평문 그대로 둔다. 판단이 들어가는 규칙은 판정 이름을 부르는 형식으로 쓰고, 판정 이름마다 `plain: 판정이름: 기준 한 문장`을 붙인다(Q2 (b)). 분류 `feature`는 `behavior`로 바꾼다(Q7 (a) — 뷰어 개념 5개: `concept-inline-edit`(`feature`+`permission`), `home-search`, `knowledge-graph-view`, `list-filter`, `pending-diff`).
4. **다른 개념 참조를 뺀다.** 상호작용 문장을 세 갈래로 나눈다.
   - **동작 연결**("X가 되면 Y가 한다", 예: 뷰어에서 고치면 개념 상태가 노랑으로 내려감) → 둘을 함께 쓰는 기능의 맞물림으로 옮긴다. 그런 기능이 없으면 새 기능 기록 초안을 만든다.
     `concept-inline-edit`의 `sync`("저장 뒤 노랑으로 바뀌었으면 검토 중 알림")도 조건이 개념 상태 쪽 사실이므로 이 갈래다.
   - **경계 설명**("무엇은 X가 정한다") → 개념에는 "이 개념은 무엇을 정하지 않는다"만 이름 없이 남기거나 지운다. 누가 정하는지는 그 둘을 쓰는 기능의 목적·설명이나 상위 기준 문서로(Q4 (a)). 시범 4-3절에 따르면 상호작용 문장의 절반쯤이 이 갈래다.
   - **다른 개념의 상태에 기대는 규칙** → 그 값을 행동의 입력(인자)이나 타입 매개변수로 받게 고치고, 실제 값을 넘기는 일은 맞물림의 조건으로 옮긴다.
   - `relations.related`는 비운다.
5. 쓰는 기능 기록에 목적·이름·맞물림·작동 원리를 더한다(`node dist/cli.js feature --file …`). 맞물림 대조가 결격 없이 통과해야 한다.
6. `edit-concept`로 개념을 고친다(초록 → 노랑) → `compare-scope <이름표>`로 비교 대상 확인 → 정합성 검사 → `attest-consistency` → `quality <이름표>` 통과 → 별도 승인 에이전트가 `settle --by auto-approver`. 기능도 같은 절차(Q5 (a)).
7. 커밋은 개념 문서·기능 기록·증빙을 함께 담는다. 평문을 형식으로 바꾼 개념은 지문이 바뀌어 걸림이 생긴다 — 코드가 바뀔 일이 없으면 `attest-no-code <이름표> --note "표기 2판 이전, 약속 내용 같음" --by auto-approver`로 남긴다(자동 승인 켜짐일 때 승인 에이전트가 확인을 대신한다. 꺼져 있으면 사람이 확인). 실제로 코드가 바뀌어야 하는 약속 변화가 드러나면 코드 롤에 넘기고 같은 커밋에 담는다.
8. `node dist/cli.js changed --since <시작 커밋> --root .`로 바뀐 목록을 보고한다.

**지금 개념별 이전 분량**

| 개념 | 묶음 | 형식 항목 | 평문 항목 | 행동 선언 | 상호작용 속 다른 개념 | 쓰는 기능 수 |
| --- | --- | --- | --- | --- | --- | --- |
| `concept-code-binding` | 거버넌스 | 0 | 11 | 1 | 4 | 1 |
| `concept-code-mapping` | 거버넌스 | 4 | 19 | 2 | 4 | 1 |
| `concept-driven-tests` | 거버넌스 | 3 | 14 | 2 | 3 | 1 |
| `concept-provenance` | 거버넌스 | 1 | 8 | 1 | 4 | 1 |
| `concept-scope` | 거버넌스 | 7 | 27 | 2 | 5 | 1 |
| `concept-shape` | 거버넌스 | 8 | 17 | 2 | 5 | 1 |
| `drift-reconcile` | 거버넌스 | 9 | 24 | 3 | 3 | 1 |
| `feature-spec-bridge` | 거버넌스 | 3 | 5 | 1 | 3 | 2 |
| `globally-unique-slug` | 거버넌스 | 2 | 14 | 2 | 4 | 3 |
| `governance-mode` | 거버넌스 | 2 | 18 | 1 | 3 | 2 |
| `human-owns-contract` | 거버넌스 | 1 | 34 | 2 | 12 | 3 |
| `output-locale` | 거버넌스 | 1 | 4 | 1 | 1 | 1 |
| `redteam-review` | 거버넌스 | 1 | 13 | 1 | 1 | 1 |
| `reference-first-duty` | 거버넌스 | 2 | 5 | 1 | 2 | 2 |
| `reference-sync` | 거버넌스 | 2 | 11 | 2 | 5 | 1 |
| `settled-status` | 거버넌스 | 14 | 13 | 4 | 5 | 3 |
| `generated-not-hand-edited` | 플랫폼 | 2 | 3 | 1 | 1 | 1 |
| `init-gate` | 플랫폼 | 2 | 2 | 0 | 1 | 1 |
| `plugin-version-sync` | 플랫폼 | 3 | 10 | 0 | 3 | 1 |
| `reference-privacy` | 플랫폼 | 4 | 8 | 1 | 1 | 1 |
| `skill-surface` | 플랫폼 | 6 | 11 | 0 | 2 | 0 |
| `untrusted-text-sanitization` | 플랫폼 | 3 | 3 | 0 | 1 | 1 |
| `concept-inline-edit` | 뷰어 | 3 | 11 | 2 | 3 | 1 |
| `home-search` | 뷰어 | 4 | 4 | 2 | 2 | 1 |
| `knowledge-graph-view` | 뷰어 | 4 | 6 | 2 | 2 | 1 |
| `list-filter` | 뷰어 | 4 | 4 | 1 | 3 | 2 |
| `pending-diff` | 뷰어 | 3 | 7 | 0 | 3 | 1 |
| `viewer-navigation` | 뷰어 | 3 | 3 | 0 | 1 | 1 |
| `viewer-readability` | 뷰어 | 4 | 6 | 0 | 2 | 4 |

(형식·평문 항목은 상태·허용·제한·불변·작동 원리를 센 것. 합계 형식 105 · 평문 315.)

**완료 기준**

- `grep -rl '"notationVersion": 1' docs/conceptpowers/concepts/data | wc -l` → 0
- `grep -rlE '"atomic"|"sync"' docs/conceptpowers/concepts/data | wc -l` → 0
- `node dist/cli.js quality --root .` → `"failed":0`, `"warned":0`
- `node dist/cli.js audit --root .` → 깨진 표식·깨진 코드 자리 0
- 이전을 담은 커밋들 뒤 `node dist/cli.js drift --root .` → 열린 어긋남 0
- `grep -o '"hash": "[0-9]:' docs/conceptpowers/concepts/.alignment/alignment.lock.json | sort | uniq -c` → `5:`만 나온다
- `grep -c '"feature:' docs/conceptpowers/concepts/.alignment/alignment.lock.json` → 2판 기능 수 (결산이 기능 기준선을 지우지 않는다 — 4-0)
- `node -e 'const fs=require("fs"),p=require("path");const w=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?w(p.join(d,e.name)):e.name.endsWith(".json")?[p.join(d,e.name)]:[]);console.log(w("docs/conceptpowers/concepts/data").filter(f=>JSON.parse(fs.readFileSync(f,"utf8")).category.includes("feature")).length)'` → 0 (Q7 (a). 지금 5)
- `node dist/cli.js changed --since <Phase 7 시작 커밋> --root .` → 개념 29개와 2판 기능이 정착으로 나온다

### Phase 8. 마감 검증과 배포

- `pnpm typecheck` → 오류 0 · `pnpm build` → 성공 · `pnpm test` → 모두 통과(커버리지 80% 이상) · `pnpm format:check` → 통과 · `pnpm vitest run tests/compat` → 통과
- 2판 기능은 Phase 6.5에서 이미 배포됐다. Phase 7에서 코드·스킬·뷰어가 바뀌었으면 patch 배포를 한다 — 판 번호와 시점은 release 롤이 사용자에게 묻고, 절차는 Phase 6.5의 1~6단계(push는 사용자 승인, `claude plugin marketplace update conceptpowers-dev` → `claude plugin update conceptpowers@conceptpowers-dev` → 재시작)를 그대로 따른다. 바뀐 것이 개념·기능 데이터와 문서뿐이면 배포하지 않는다.
- CHANGELOG에는 1판 데이터를 가진 외부 프로젝트를 위해 "읽기 호환, 옮기기는 선택, 2판 문서 전에 함께 일하는 사람의 플러그인 갱신"이 적혀 있는지 확인한다(Phase 6).

---

## 5. 바뀌어야 할 개념 문서와 기준 문서 (이번에는 고치지 않음)

Phase 1~4는 **내용**을 1판 표기로 고치고, Phase 7(중간 배포 Phase 6.5 뒤)에서 모든 개념의 **표기**를 2판으로 옮긴다(4-0). 개념 쪽 수정은 모두 `concept-steward`가 `update-concepts`로 한다.

| 개념 | 고칠 곳 | Phase |
| --- | --- | --- |
| `concept-scope` | 구성 "독립 테스트"(원자는…, 비원자는…) → "다른 개념 없이 규칙을 판별할 수 있는가, 필요하면 기능의 맞물림으로 뺀다". 구성 "원자 기준"·상태 `원자기준충족`·행동 `분리`의 실패 "원자 기준 미달"·허용 5·제한 6 → "독립 기준"으로. 제한 7(원자/비원자 참조) → "개념 문서에서 다른 개념을 가리키는 것". 불변 4(참조 제한은 규칙 칸만, 상호작용·`sync`는 예외) → 관계 칸을 포함한 모든 칸에서 다른 개념을 가리키지 않는다(Q4 (a)). 불변 3(한 장면 한 문장) → 여러 줄, 첫 줄이 목적 장면(Q8 (a)). 상호작용 끝 문장("경계는 상호작용에, 사건 연결은 sync에") 삭제 | 1 |
| `concept-shape` | 허용 2·제한 1의 "행동 선언과 sync" → `sync` 삭제. 허용 6(참조가 허용되는 규칙 문장에서 담당 개념을 가리킴) → 가리키기는 기능에서. 제한 2의 공통 칸 목록에서 "원자 여부" 삭제(Q3), "관련 개념 목록"은 비우고 "상호작용"은 이름 없는 "다루지 않는 것"으로(Q4 (a)). 불변 3(형식은 개념마다 선택, 이유·경계·판단은 평문) → 규칙 칸은 모두 형식, 평문은 판정 이름의 기준 한 줄뿐, 존재 이유는 평문(FS-2 + Q2 (b)). 불변 4(예약어 언어) → 프로젝트 언어별 예약어 표(ko 한국어, en 영어)와 `notationLanguage`(Q1 (b)). 분류 `feature`는 2판에서 쓰지 않음(Q7 (a)). 불변 5(성공 한 갈래) → 실패 아닌 결과 갈래 하나 이상. 불변 6(사건 연결은 sync) → 기능의 맞물림으로, 주인은 `feature-spec-bridge` | 1 |
| `settled-status` | 불변 1(올바른 표기와 허용된 참조, 명시 참조는 등록된 개념만) → "다른 개념을 가리키지 않음". 불변 9(관련 목록·상호작용·허용된 참조·sync로 가리키는 상대) → "같은 기능에 함께 쓰인 개념과 그 기능, 같은 코드 파일, 같은 묶음". 색과 정착·승인·거부가 기능에도 적용됨(Q5 (a)). 상호작용의 다른 개념 이름표 정리(Q4 (a)) | 1·2 |
| `concept-inline-edit` | 허용 1의 "원자 여부·…·sync를 고치거나" → 2판 칸으로. `sync` "저장후상태안내"는 `settled-status`와의 맞물림으로 기능에 옮긴다(Phase 7). 불변 7(형식 표기 보존)은 그대로 | 1·4·7 |
| `feature-spec-bridge` | 정의 "기능에 대해 더 읽을 내용은 개념이 맡는다" → 기능은 목적·맞물림·작동 원리를 갖고, 개념의 규칙은 되풀이하지 않는다. 구성·상태·행동 선언에 목적·부르는 이름·맞물림·작동 원리 추가. 새 규칙: 다른 개념을 가리키는 자리는 기능의 맞물림뿐 / 맞물림은 쓰는 개념의 행동·상태만 부른다 / 기능은 자기 상태가 없다 / 맞물림 모양(언제 하나, 그러면 하나 이상). 불변 3 뒷부분, 존재 이유("기능마다 읽는 자리를 두면…") 고침. `concept-shape` 불변 6을 넘겨받는다 | 2·4 |
| `human-owns-contract` | 허용 4·불변 10·12의 "개념에서 뺀 줄을 기능 명세에 옮겨 적는 일" → 맞물림은 계약이므로 기능 내용 변경도 개념 내용과 같은 확인(자동 승인 켜짐이면 승인 에이전트)으로(Q5 (a)). 불변 7의 "승인 에이전트가 대신하는 일"에 기능 정착 추가. 상호작용의 다른 개념 이름표 12회 정리 | 2 |
| `globally-unique-slug` | 불변 8 "개념을 가리키는 자리(코드 표식·기능 기록·관계 표시)에는 이름표만" → 기능 안에서 부르는 이름은 그 기능의 이름 목록에서 이름표에 묶인 것만(Q6 (a)), "관계 표시"는 삭제(Q4 (a)). 기능 기록 열쇠가 종류별임을 기록 자리에도 적용 | 2 |
| `concept-provenance` | 근거 요구를 맞물림이 있는 기능에도 적용(Q5 (a)) | 2 |
| `pending-diff` | 승인본 비교를 기능에도(Q5 (a)) | 2·4 |
| `drift-reconcile` | "맞물림" → "걸림": 정의("맞물린 커밋"), 구성 4·6·7, 상태의 계산값 `맞물림`, 허용 2, 불변 5·7·12, 상호작용. 구성 "약속"에서 "원자로 명시한 사실", "sync의 발동 사건·조건·후속 행동" 삭제, "약속 밖"에서 "sync 이름" 삭제. 불변 4에 4판→5판(3·4판 열린 어긋남 보존, 4판 증빙 인정 — 3-6), 불변 18에 "예약어 언어만 다르면 같은 약속". 기능 지문·기능 어긋남 규칙 추가(Q5 (a)) | 3 |
| `concept-code-mapping` | 상호작용의 "기능 명세" 연결 설명 확인, 기능의 연결 코드가 기능 어긋남에도 쓰임을 반영. 다른 개념 이름표 정리 | 3 |
| `knowledge-graph-view` | 상호작용 "기능은 그래프의 점이면서 훑는 자리의 한 줄로도 산다" → 기능 화면이 생김. 맞물림을 선으로 그릴지 결정 | 4 |
| `concept-driven-tests` | (검토) 테스트 원천에 기능의 맞물림과 작동 원리를 넣을지 — STATUS의 논문 후보 "작동 원리 테스트 원천"과 같은 물음 | 후속 |
| 나머지 개념 전부 | Phase 7 방법대로 표기 2판, 상호작용·관련 목록의 다른 개념 이름표 정리 | 7 |

| 기준 문서 | 고칠 곳 | Phase |
| --- | --- | --- |
| `docs/conceptpowers/architecture/architecture.md` "기능이 나타나는 자리"(74~101줄) | "기능 전용 화면 없음", "옛 기능 주소는 색인 줄로 자리바꿈", "그래프의 기능 점 주소" 줄 → 기능 화면 | 4 |
| `docs/concepts-vs-specs.md` 20~24줄 | 원자·`sync` 설명 → 독립 개념과 기능의 맞물림 | 6 |
| `war-room/DECISIONS.md` 2026-12-18 항목 | 번복 표시와 2026-12-24 결정 | 0 |

---

## 6. 결정한 질문 (Phase 0, 2026-12-24 모두 닫힘)

2026-12-24 사용자가 판단 권한을 위임했다 — "의도대로 수정되면 결정은 매니저가 해서 진행하라". 그래서 8개 질문을 모두 매니저가 닫았다. 정한 사람 칸은 이 위임을 뜻한다.

| 번호 | 질문 | 선택지 | 결정과 근거 | 정한 사람 | 막던 Phase | 상태 |
| --- | --- | --- | --- | --- | --- | --- |
| **Q1** | locale이 `en`인 프로젝트의 예약어 | (a) 모든 프로젝트가 한국어 예약어 — 문법 하나, 그러나 새 프로젝트 기본값이 `en`이라 대부분의 외부 사용자가 읽기 어렵다 / (b) locale에 따라 예약어 표 두 벌(ko 한국어, en 영어 낱말 — 1판 낱말을 다듬어 재사용). 문서에 쓴 언어를 `notationLanguage`로 남기고 지문은 언어 무관 / (c) 언어 중립 구조로 저장하고 보여 줄 때만 locale로 — 편집 왕복이 어려워 변경이 가장 크다 | **(b)**. ko 한국어 · en 영어 두 벌(3-1), `notationLanguage` 기록, 지문은 언어 무관(3-6). 이미 스킬이 ko/en 두 벌이고, 언어를 바꿔도 어긋남이 생기지 않는다 | 매니저(사용자 위임, 2026-12-24) | 0·1 | 닫힘 |
| **Q2** | 존재 이유와 판단이 들어가는 규칙을 평문으로 둘지 형식으로 쓸지 | (a) 모두 형식 — 판단어는 판정 이름(`같은규칙(가, 나)`)으로 두고 기준은 정의 칸에 / (b) 존재 이유는 평문(`목적:` 한 줄만 형식), 판단 규칙은 형식으로 쓰되 판정 이름의 기준을 평문 한 줄로 붙임 / (c) 둘 다 평문 유지 | **(b)**. 존재 이유는 평문, 판단 규칙은 형식 + 판정 이름의 판단 기준을 평문 한 줄(3-2의 7, 3-3). 근거: 사용자 FS-2 "평문은 중복 체크가 안 되니 모두 형식" — 규칙은 모두 형식이라 중복 검사가 되고, 존재 이유는 규칙이 아니다. 시범 6절: 이유 이야기는 형식으로 줄이면 설득력이 사라진다 | 매니저(사용자 위임, 2026-12-24) | 1·7 | 닫힘 |
| **Q3** | `atomic` 칸을 없앨지 | 없앰 / 남김(뜻 없는 표시) | **없앰**. 1판 값은 읽을 때 무시하고 안내. 모든 개념이 독립이면 구분할 것이 없고, 이 저장소에 쓴 개념이 없어 지문도 안 바뀐다 | 매니저(사용자 위임, 2026-12-24) | 1 | 닫힘 |
| **Q4** | "다른 개념 참조 없음"이 관계 칸(`actions.interaction`, `relations.related`)까지 포함하는지 | (a) 포함 — 상호작용은 이름 없이 "다루지 않는 것"만, 관련 목록은 기능에서 끌어냄 / (b) 상호작용만 예외로 두고 평문 경계 설명 허용(지문 밖) | **(a) 포함**. 결정 "다른 개념을 가리키는 것은 기능뿐"과 맞고, 논문 방식이다. 비용: 상호작용 89회·관련 목록 88개 정리(Phase 7) | 매니저(사용자 위임, 2026-12-24) | 1·7 | 닫힘 |
| **Q5** | 기능도 개념처럼 승인 상태·정합성 검사·지문·어긋남 관리를 받게 할지 | (a) 예 — 맞물림이 바뀌면 노랑으로 내려가고 기능의 코드 경로가 따라와야 한다 / (b) 아니오 — 맞물림 대조(기계 검사)와 `review`만 | **(a) 예**. 맞물림은 코드가 지켜야 할 약속이라 개념과 같은 보증이 필요하다. 비용: 승인 절차가 기능에도 생긴다(Phase 2·3) | 매니저(사용자 위임, 2026-12-24) | 2·3 | 닫힘 |
| **Q6** | 맞물림에서 개념을 부르는 이름을 어디서 정할지 | (a) 기능이 `conceptNames`로 선언(이름표는 열쇠로 유지) / (b) 개념에 띄어쓰기 없는 형식 이름 칸을 두고 프로젝트 전체에서 유일 / (c) 1판처럼 `@이름표.행동` | **(a)**. 기능이 `conceptNames`로 이름 선언, 열쇠는 이름표 유지. 한국어 이름(FS-3)과 "열쇠는 이름표"(`globally-unique-slug`)를 함께 지키고, 기능마다 읽기 좋은 이름을 쓸 수 있다 | 매니저(사용자 위임, 2026-12-24) | 0·2 | 닫힘 |
| **Q7** | 개념 분류 `feature`를 어떻게 할지 — 이제 "기능"은 맞물림 묶음을 뜻한다 | (a) 2판 이전 때 `behavior`로 합치고 새로 쓰지 못하게(읽기는 허용) / (b) 그대로 둠 | **(a)**. 같은 낱말 두 뜻을 막는다(이번 "맞물림" 문제와 같은 종류). 분류 `feature`는 뷰어 개념 5개가 쓰고 문서 틀은 이미 `behavior`와 같다(`src/concept/shape.ts` 13줄) | 매니저(사용자 위임, 2026-12-24) | 7 | 닫힘 |
| **Q8** | 작동 원리를 여러 줄 쓸 수 있게 할지 — 사용자 예시는 두 줄 | (a) 여러 줄, 첫 줄이 목적 장면 / (b) 한 줄 유지, 나머지는 불변 규칙으로 | **(a)**. 예시 그대로이고 논문도 여러 장면을 쓴다. `concept-scope` 불변 3을 고친다 | 매니저(사용자 위임, 2026-12-24) | 0·1 | 닫힘 |

**함께 정한 문법 세부** — 사용자 예시에서 모호했던 세 가지. 정한 사람: 매니저(사용자 위임, 2026-12-24).

- 식별자에는 띄어쓰기가 없다. 사용자 예시의 `다른 값`은 `다른값`으로 쓴다(3-2의 2·5).
- `조건:`에 처음 나온 이름은 조건을 만족하는 값마다 `그러면:`을 실행한다는 뜻이다(3-2의 3).
- `언제:`에서 결과를 생략하면 "실패가 아닌 결과"로 본다(3-2의 3).

**되돌리기** — Q3·Q6·Q7·Q8은 되돌리기 쉽다. Q1·Q4·Q5는 외부 프로젝트와 작업량에 영향이 커서, 사용자가 다르게 원하면 Phase 1 시작 전에 이 표와 본문을 고친다.

---

## 7. 이어지는 일

- **settled-status 규칙 구멍 3개**(거부 행동, 승인의 "빨강 아님" 실패, "확정된 빨강"의 뜻)는 v1.27.0에서 이미 채웠다 — 지금 개념에 `거부` 행동, 제한 1 `승인 … 빨강 아님`, 불변 3("빨강과 노랑은 내용을 고쳐도 각각 남는다")이 있다. 이 계획에서는 표기만 옮긴다.
- **새 참고 논문 개선점 후보**(STATUS): "맞물림 규칙 계약화"는 이 계획이 맡는다. "작동 원리 테스트 원천"은 5절 `concept-driven-tests` 검토로 이어진다.
- 그 밖의 후속 일은 [`war-room/STATUS.md`](../../war-room/STATUS.md)에서 추적한다. 이전 판 3절의 통합 대장은 STATUS와 겹치고 줄 번호가 낡아 이 판에서 뺐다(커밋 `85a91a1`에서 볼 수 있음).

## 8. 권장 순서

1. **Phase 0** — 결정 마감은 끝났다(2026-12-24, Q1~Q8 닫힘, 예약어 표 확정, 설치판 순서 4-0). 남은 것: 문법 명세 파일, `war-room/DECISIONS.md` 기록(매니저).
2. **Phase 1 → 2 → 3** — 개념 2판, 기능 2판, 지문·걸림. 각 Phase의 코드와 그 규칙을 정하는 개념 개정을 같은 커밋에. 설치판은 1.27.1 그대로 — 저장소 문서는 1판, 4판 지문 값 불변, Phase 3 커밋부터 기록 명령은 설치판 CLI(4-0 규칙 1~3).
3. **Phase 4 · 5** — 뷰어와 스킬은 서로 기다리지 않으므로 나란히 할 수 있다(롤: viewer, skill-author). 2판 견본은 저장소 밖에서만.
4. **Phase 6** — 기준 문서 정리, CHANGELOG.
5. **Phase 6.5 — 중간 배포 → 설치판 갱신 → 재시작** — `pnpm release <판>`(판 번호·push·태그는 사용자 승인) → `git push --atomic …` → `claude plugin marketplace update conceptpowers-dev` → `claude plugin update conceptpowers@conceptpowers-dev` → Claude Code 재시작(모든 세션). 완료 기준을 확인한 뒤에만 다음으로.
6. **Phase 7** — 묶음 1 → 4 순서로 개념 29개·기능 20개 이전. 묶음마다 커밋. 이 Phase에서 처음으로 저장소 문서가 2판이 된다.
7. **Phase 8** — 마감 검증. Phase 7에서 코드·스킬이 바뀌었으면 patch 배포와 Phase 6.5의 설치판 갱신·재시작을 한 번 더.

중간 배포는 **한 번**(Phase 6.5)이다. Phase 7에서 엔진을 고치면 Phase 8에서 한 번 더 배포한다.
