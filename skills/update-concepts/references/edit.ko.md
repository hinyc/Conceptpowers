> 이 문서는 `references/edit.md`의 한국어 번역본이다. 도구는 영어 원본을 따른다. 어긋나면 원본이 맞다.

# 개념 업데이트 — C. 사용자 요청으로 개념·기준 문서 수정 (references/edit.md)

`conceptpowers:migrate`가 합의된 묶음을 넘기면 `scan` 재구성과 같이 고칠 내용을 붙인 계기 C로 받는다.
그 범위만 옮긴다. 검사를 마친 변경과 맞물림 후보를 `migrate`로 돌려보내 묶음별 정착·증빙·커밋을 이어 간다.
일상적인 수정에서는 현재 표기 판을 유지한다.

이 파일은 `conceptpowers:update-concepts`가 계기 C에서, 그리고 계기 A·F에서 승인된 문장을 적용할 때 읽는다.
공통 마무리와 금지 사항은 스킬의 `SKILL.md`에 있다.

**사용자가 명시적으로 요청했을 때만** 실행한다 — 코드 작업 중 스스로 개념을 고치지 않는다. 자동 승인 스위치가
켜져 있으면(`SKILL.md`의 「정착 경로」), 지금 개념 기준에 맞지 않는 개념을 "trigger C, target `<slug>`"로 넘겨받은
것(`conceptpowers:scan`, `conceptpowers:auto`, `references/consistency.md`의 네 가지 항목에서)도 그 요청으로 본다:
스위치가 켜져 있으면 그런 수정은 매번 묻지 않고 한다(하나하나 묻기를 바라는 사용자는 스위치를 `false`로 둔다).

1. 무엇을 고치는지 확인한다: 개념 / 기능 명세 / `architecture.md` / `infra.md`.
2. **개념을 고칠 때** — 고칠 문장을 제안하기 전에 그 개념의 `sources` 가운데 참고자료 좌표만 확인한다
   (`references/upgrade.md`의 Reference first와 같은 범위 — 폴더 전체를 읽지 않는다). 참고자료가 green 개념과
   어긋나면 개념이 우선이다. 고칠 문장을 사용자에게 보여 승인을 받은 뒤(자동 승인 스위치 켜짐: 묻지 않는다 — 아무도 준 적 없는
   규칙 내용은 근거에서 써서 "새로 지은 규칙"으로 표시하고, 근거가 전혀 없을 때만 묻는다(`SKILL.md` 「정착 경로」). 완성된
   문장에 대한 승인은 그 승인 에이전트 통과로 갈음한다):
   - 바뀌는 항목만 담은 패치 JSON을 만든다(배열과 최상위 절은 통째로 교체한다. 1·2판에서는
     `state`, `actions`, `principle`만 칸별로 합친다).
     교체할 배열에서 손대지 않은 규칙, 선언, 장면은 보존한다. `SKILL.md`의 「개념 모양」과 [형식 표기](notation.md)를 따른다.
   - 목적을 고칠 때는 핵심 한 문장과 필요한 보조 근거를 `purpose.reason`에 함께 쓴다.
     다른 값이 보존되도록 `purpose` 객체 전체를 패치에 담는다. 목적과 무관한 수정에서는 기존 평문을
     그대로 두고 패치에서 `purpose`를 생략한다.
   - 검색용 별칭은 `edit-concept` 패치에 `aliases` 배열 전체를 넣어 바꾼다. 모두 지우려면 `{"aliases":[]}`를 쓴다.
     뷰어에서는 별칭을 고칠 수 없다. 별칭만 바꾸면 계약 지문은 그대로지만 green 개념은 pending으로 돌아간다.
     아래 절차에 따라 다시 정착시킨다.
   - **이전을 넘겨받으면** `node "<cli>" notation-draft <slug> --root .`가 출력한 JSON을 검토한다.
     이름표와 현재 원문을 넘겨받은 내용과 대조하고 초안이 낡았으면 새로 받는다. `draft`를 고칠 내용으로 보고
     검토한 변경 중 편집 가능한 칸만 엔진에 넘긴다.
     - `plain`과 `untranslated`는 형식 규칙으로 고치고 판정마다 기준 줄을 하나 둔다. 목적은 평문으로 둔다.
       `resultName`이 실제 결과에 맞는지, `category`(`feature`에서 `behavior`로)와 `removed`가 맞는지 본다.
     - 편집 전에 `references`와 `syncs`를 확인한다. 경계는 이름 없이 남기고 외부 상태는 행동의 입력으로 받는다.
       `relations.related`는 비운다. 두 개념을 함께 쓰는 기능을 다음 묶음에서 옮기더라도 사건과 주인 개념을 남겨 넘긴다.
     - 원문에 있는 1판 칸 `atomic`과 `sync`는 패치에서 각각 `null`로 지정한다. 생략하면 기존 값이 남는다.
       `issues`를 해결하고 이 개념을 가리키는 참조도 확인한다.
   - **결과만 확인**: 새로 쓰거나 바꾸는 규칙에 구현 방식, 조작 방식(화면의 생김새·배치·문구 포함), 다른 규칙에서
     따라 나오는 것, 여러 기능에 공통인 정책이 들어 있으면 개념에 넣지 않는다 — `references/define.md` 품질
     자가점검의 「결과만」을 적용해 그 줄은 가는 곳 표대로 지우거나 기능 명세·상위 기준 문서·그 정책을 맡는 한 곳으로
     보내고(3단계), 그 규칙들이 지키던 결과를 한 문장으로 남긴다. 스위치가 켜져 있으면 경계 사례는 직접 판정하고 "정한
     경계"로 표시한다.
   - 엔진으로 적용해 pending 강등과 사유 기록을 보장한다:
     `node "<cli>" edit-concept <slug> --file <patch.json> --reason "<왜 바뀌는지>" --root .`
     `--reason`은 필수다 — 비었으면 엔진이 아무것도 고치지 않는다. 사유는 어긋남 안내와 이력에 그대로 남는다.
     green이면 `pending`으로 내려가고(`"downgradedToPending": true`) 뷰어가 다시 그려진다.
     red·pending은 상태를 그대로 유지한다(`"downgradedToPending": false`) — red는 고친 뒤에도 미승인 제안이므로
     끝에 그렇게 알리고(D는 사용자가 승인을 요청할 때만 한다), pending은 G처럼 정합성 검사 뒤 정착한다.
   - **green을 유지하려고 JSON을 손으로 고치지 않는다.** 이전 중이면 `compare-scope`, 정합성 검사,
     `attest-consistency` 기록과 `quality <slug>` 통과 뒤 묶음으로 돌아간다. 그 밖에는 `SKILL.md`의 공통 마무리(`compare-scope` → 정합성 검사 →
     `attest-consistency --compared <compared>` → 「정착 경로」: 스위치가 꺼져 있으면 뷰어 링크로 사용자 확인 뒤
     `settle <slug>`, 켜져 있으면 승인 에이전트가 `settle <slug> --by auto-approver`)를 거친다.
   - **계약 지문 밖 항목만 고쳤을 때**(`sources`·`codeLinks`·`title`·`aliases`·`actions.interaction` — 예: `scan`이
     넘긴 깨진 근거 좌표): **고치기 전 green이었고, 마지막 정합성 증빙이 pass이며, 충돌 사유가 없을 때만** 지문이
     그대로라 기존 pass 증빙이 계속 유효하다. 이때는 정합성 검사를 다시 돌리지 않고 `SKILL.md`의 「정착 경로」로
     green에 재정착한다(지문이 그대로라 코드·테스트 따라오기도 요구되지 않는다). 셋 중 하나라도 아니면 공통 마무리를 그대로 거친다. `actions.interaction`·`relations`·`codeLinks`가 바뀌어
     `compare-scope`가 옛 증빙의 `compared`에 없는 개념을 새로 가리키면 마찬가지로 검사를 다시 돌린다(엔진이
     `settle`·`approve`를 거부하며 빠진 개념 이름을 알려 준다).
   - 개념이 바뀌면 코드 영향 범위(`@concept` 태그·feature `codePaths`)를 보고한다. 관련 코드도 바꿔야 하면
     같은 커밋에 넣고, 정말 코드 변경이 필요 없으면 사용자 확인 후 기록한다(스위치 켜짐: 승인 에이전트가 `--by auto-approver`를
     붙여 기록한다):
     `node "<cli>" attest-no-code <slug> --note "<why>" --root .`
   - **같은 커밋에서 그 개념의 테스트를 검토한다**(conceptDrivenTests, 커밋 게이트 `concept-test-follow` —
     strict 차단·standard 질문·light 경고): 테스트는 매핑 캐시·`@concept` 태그로 찾는다.
     green 개념 규칙과 관련 green 2판 기능의 맞물림에서 시나리오를 다시 뽑아
     해당 테스트를 고쳐 함께 스테이징한다 — 스테이징된 테스트만으로 게이트를 통과하므로 기록은
     남기지 않는다. 고칠 것이 없거나 테스트가 아직 없을 때만 사용자 확인 후 기록한다(스위치 꺼짐: 이 기록은 남길 때와 커밋할 때
     사람에게 묻는다. 켜짐: 승인 에이전트가 `--by auto-approver`로 기록한다):
     `node "<cli>" attest-test-review <slug> --result no-impact|no-tests --tests <paths> --note "<why>" --root .`
     (`--result updated`는 테스트를 이미 앞선 커밋에서 고친 경우에만 쓴다.)
     검토 기록은 개념 단위로 남긴다. green 개념 규칙과 green 2판 기능의 맞물림 어느 쪽에도 근거가 없으면
     검사를 추가하기 전에 멈춘다. 빠진 개념 규칙은 이 절차에서, 기능 맞물림은 `conceptpowers:scan`에서 다룬다.
3. **기능 명세·architecture·infra를 고칠 때** — 상위 기준이 하위 개념을 제약하므로, 이 변경이 어떤 개념을 함께
   바꿔야 하는지 사용자와 검토한다. 저장은 사용자 확인 뒤에만. 예외(스위치 켜짐): 개념에서 뺀 줄(화면 세부나 방법)은 묻지 않고
   저장하고 파일과 절을 붙여 "옮겨 적은 줄"로 표시한다(`SKILL.md` 「정착 경로」). 이 문서들의 그 밖의 수정은 여전히 사용자를
   기다린다.
4. 요약을 보고하고 **수정된 개념의 지금 상태를 다시 알린다** — pending이면 정합성 검사 통과 + 사용자 확인(스위치 켜짐:
   승인 에이전트의 확인)으로 green에 재정착하기 전까지, red면 D를 마치기 전까지(사용자의 요청, 또는 이번 작업에서 쓰거나 고친
   개념에 한해 승인 에이전트) 코드를 다스리지 않는다. 스위치가 켜져 있으면 끝에 `changed` 목록과 표시를 보인다(`SKILL.md`
   「정착 경로」).
