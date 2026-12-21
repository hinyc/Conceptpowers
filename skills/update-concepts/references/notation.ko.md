> 이 문서는 `references/notation.md`의 한국어 번역본이다. 도구는 영어 원본을 따른다. 어긋나면 원본이 맞다.

# 개념 형식 표기 1판

개념을 쓰고 검토할 때 이 안내를 따른다. 관찰할 수 있는 동작을 적는다. 엔진은 문법을 검사한다.
조건 계산, `sync` 실행, 구현 생성은 하지 않는다.

## 먼저 범위를 정한다

- 자기 목적이 있고 원래 개념에서 떼어 내도 규칙이 홀로 성립할 때만 `atomic: true`로 쓴다.
  생략하거나 false면 비원자 개념이다.
- 평문과 형식 항목 모두 **다섯 칸**을 확인한다. `state.managed`, `actions.allow`,
  `actions.restrict`, `principle.immutableRules`, `principle.operationalPrinciple`이다.
  원자 개념은 여기서 다른 개념을 참조할 수 없다. 비원자 개념은 여기서 다른 **원자** 개념만
  참조할 수 있다. 예를 들어 `delete`가 원자라면 `@delete.삭제(항목)`을 쓸 수 있다. 자기 참조는 허용한다.
- `@slug`나 `@slug.이름`에는 등록된 이름표를 쓴다. 문자열 리터럴과 문서 안의 타입 매개변수는 참조로
  세지 않는다. 평문에서도 등록된 이름표를 찾는다. 목적, 설명, 판단 기준과 역할 경계(`actions.interaction`)는
  평문으로 적는다. 사건 연결은 최상위 `sync`에 둔다. 경계와 사건 연결은 두 종류의 개념 모두 가리킬 수 있다.

## 약속 하나를 한 항목에 쓴다

예약어는 영어로 쓰고 이름과 사유는 프로젝트의 `locale`을 따른다(기본값 `ko`, 한국어).
식별자에는 공백 없는 유니코드 이름을 쓴다. 기존 문자열 배열과 작동 원리 문자열 한 개를 유지한다.
`notationVersion: 1`일 때 다섯 칸의 형식 항목에만 `formal: `을 붙인다. 보통 문장은 평문으로 둔다.
버전이 없으면 접두어까지 모두 평문이다. 1판을 켤 때 `formal: ` 또는 `plain: `으로 시작하는 기존
평문 앞에는 `plain: `을 한 번 더 붙인다. 읽을 때는 첫 접두어 하나만 뗀다. 형식으로 바꿀 때는 원래 항목을 교체한다.

선택 배열 `typeParameters`(중복 없는 이름), `actions.signatures`, `sync`에 내용이 있으면 1판을 명시한다.
빈 배열은 생략한다. 이 배열 안의 문자열은 **접두어 없이** 쓴다. 알림이 원자 개념이라고 가정한
`locale: ko` 예시의 일부다.

```json
{
  "notationVersion": 1,
  "typeParameters": ["주문"],
  "state": { "managed": ["formal: 상태: 주문 -> {접수, 배송중, 취소됨}"] },
  "actions": {
    "signatures": ["취소(대상: 주문) -> success | failure \"이미 배송 중\""],
    "allow": ["formal: 취소(대상) if 상태(대상) = 접수"],
    "restrict": ["formal: 취소(대상) if 상태(대상) = 배송중 -> failure \"이미 배송 중\""]
  },
  "principle": {
    "immutableRules": ["formal: after 취소(대상) -> success: 상태(대상) = 취소됨"],
    "operationalPrinciple": "formal: after 취소(대상) -> success: @notification.알리기(대상)"
  },
  "sync": [
    {
      "name": "취소알림",
      "when": "취소(대상) -> success",
      "then": ["@notification.알리기(대상)"]
    }
  ]
}
```

- 소유 상태는 `이름: 타입`으로 쓴다. `computed 이름: 타입 = 식`과 `external 이름: 타입`은 소유 상태로
  세지 않는다. 타입에 `T[]`, `T?`와 괄호도 쓸 수 있다.
- 도메인 행동마다 성공 한 갈래(결과 타입이 있으면 `success(타입)`)와 실패 0개 이상을 선언한다.
  내부 절차, 코드 식별자, 호출 방법은 적지 않는다. 사건은 호출에 결과를 선택해 붙인다.
  사건의 `success(값)`은 실제 결과를 나타낸다.
- 허용은 호출에 `if` 조건을 선택해 붙인다. 제한은 `forbid 호출`에도 조건을 붙일 수 있다.
  규칙이 겹치면 함께 적용하는 방식을 명시한다. 조건에는 비교, `in`, `not`, `and`, `or`, 괄호와
  `forall 항목 in 목록: 조건`을 쓴다.
- 불변 규칙은 `always: 조건` 또는 `after 사건: 조건`으로 쓴다. 작동 원리는 `after 사건: 사건`으로
  전형적인 결과 한 장면을 보인다.
- `sync`마다 고유한 이름, `when` 사건 하나, 선택 `where` 조건, `then` 호출 하나 이상을 적는다.
  변수는 `when`에서 받는다. 순서가 약속이면 따로 명시한다.
