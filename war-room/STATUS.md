# 현재 상황

> 지금 상태를 보는 문서다. 이 프로젝트에 실제로 관련 있거나 영향을 주는 내용만 적고, 같은 내용은 최신 것만 남긴다. 이력은 git log에서 본다 (war-room 스킬 references/state-docs.md 0절). 진행도·문제·막힌 이유·하고 있는 일을 적고 끝난 일은 지운다. 매니저가 작업이 끝날 때마다 바뀐 절만 고친다. 통째로 다시 쓰지 않는다.

갱신: 2026-12-16

## 진행 중 (형식: `롤 · 작업 · 등급 · 시도 n/최대 · 남은 실패 기준 · 기준이 적힌 곳(계획·설계 문서 경로)`)

- 공식 디렉터리 배포 준비 (develop 브랜치). 단계: 1 개념(concept-steward) → 2 게이트 문구·기본 locale(engine) → 3 스킬 영어화(skill-author) → 4 뷰어(viewer) → 5 배포 준비 → 6 릴리스 흐름 develop→main(release) → 7 레드팀·directory strict validate
- 지금: v1.19.0 push 완료(2026-11-11, develop·main·태그). 다음: 사용자가 claude.ai/directory/manage 포털 제출, Private vulnerability reporting 켜기
- concept-steward·engine·skill-author · autoApprove 기본 켜짐(init이 true 기록 + 키 없으면 켜짐, false·잘못된 값·커밋 안 된 변경·커밋에 없음은 꺼짐) · 상 · 시도 1/2 · 전부 · 시작 커밋 b87e47e

## 다음 할 일

- engine 후속: init.json 쓰기 셸 게이트가 스킬 문서를 고치는 python 인라인 명령(본문에 init.json 글자 포함)을 init.json 쓰기로 오인해 막음 — 오탐 줄이기 (2026-12-16 skill-author가 스크립트 파일로 우회, init.json은 안 씀)
- engine 후속(선택): settle·approve·attest-* 가 남는 인자를 조용히 무시함(`settle a b`는 a만 처리) — CLI에서 거부(allowExcessArguments(false))하면 훅 판단과 일치
- 릴리스(사용자 승인됨 2026-12-16, push 포함): 1.24.1 — autoApprove 기본 켜짐 작업 커밋 뒤 진행. 훅 반복문 변수 인식 + 기본 켜짐이 설치판에 들어감
- 사용자 판단: CLAUDE.md "기준 문서 임의 수정 금지" 문구가 autoApprove 켜짐 방침(에이전트가 고치고 표시)과 맞지 않음
- 사용자 판단: 참고자료와 green 개념이 어긋날 때 켜짐이어도 사람 몫으로 둘지 (답 전까지 사람 몫)
- skill-author 후속: reference-change.md 2단계에 autoApprove 켜짐 분기 없음
- concept-steward 후속(선택): concept-shape 상호작용 요약 "규칙 문장에 코드 표기를 쓰지 않는다"를 concept-scope의 "주어나 서술어로"에 맞추기
- viewer 후속(선택): viewer.js 주석의 "폭맞춤"과 실제 동작 불일치
- engine 후속(선택): normalizeRel 3개 검사가 개념·기준 문서에 근거 없음 — 검사 위치 정리(src 변경 필요)
- 사용자 사후 확인: v1.23.0 개념 자동 승인으로 바뀐 기준 개념 8개(`node dist/cli.js changed --since 46597a3`)와 human-owns-contract 새 문구. 지적이 있으면 update-concepts로 고침
- concept-steward 후속(사용자 확인): concept-code-mapping의 allowUntagged 스위치는 작업 트리 값만으로 켜짐 — autoApprove(커밋 기준)와 맞출지
- concept-steward 후속: governance-mode의 '함께 들어와야 할 기록'에 정착 기록을 적을지(구현은 이미 봄)
- engine 후속(선택): CLI 하위 명령 `--help`가 exit 1과 {"error":"(outputHelp)"}를 냄
- concept-steward 후속(사용자 확인 필요): 자동 승인 단서가 개념 5개에 반복돼 concept-shape '규칙 반복 금지'에 걸릴 수 있음, concept-shape 정의 '찾아 고친다' vs 허용 '찾아 알린다' 어긋남, 그 밖 관찰(도장 비유·'노랑(사람 초안)' 낡은 표현, '주인' 두 뜻, 기존 개념 비유·생애 단계 칸이 새 틀 밖) — human-owns-contract의 auto 스킬 출처 설명 "확정은 언제나 사람의 몫"을 새 금지 절에 맞추기 — 3단계 dedupe 스킬 첫 실행 때 함께 정리
- 비용 후속(선택): 릴리스 스크립트가 format:check를 맨 먼저 돌리고 init.json 기본값 누락을 시작 전에 알리기 (테스트 시간 제한은 1.23.1에서 전역 15초로 완화함)
- 롤 문서 참고(선택): 결함 정의에 "요구 기준·요청 미충족" 넣기(권장). 그 밖: init.json 승인 커밋 예외를 manager.md 개념 줄에 적기, 직접 실행 예외에 push·권한·마이그레이션 명시, 기준선 임시 worktree의 위치·의존성 설치
- engine 후속(선택): `src/hooks/gates/governanceFilesGate.ts:336` 편집 안내의 "(conceptDrivenTests is the concept-driven-tests switch)" 괄호가 USER_OWNED_SETTINGS 목록과 겹침 — 정리
- skill-author 후속(선택): init·scan 스킬의 "test-file rules do not change"를 "검사 파일은 허용이 켜져도 마커가 필요하다"처럼 직접적인 표현으로
- engine 후속(선택): `src/hooks/sessionStart.ts:104-107` 검사 파일 표식 안내가 conceptDrivenTests 켜짐일 때만 붙음. 게이트·감사는 스위치와 무관하게 표식 없는 검사 파일을 잡으므로 조건 맞출지 검토
- 단계마다 검증 통과 후 develop에 커밋. main 정리·릴리스는 마지막에 사용자 확인
- push는 사용자가 요청할 때만 (일반 릴리스는 매니저가 계정 전환·원복까지)
- 사용자 확인: GitHub 저장소 설정에서 Private vulnerability reporting 켜기 (SECURITY.md가 의존)
- 결정 필요: CI matrix에 Node 20 추가 여부 (engines >=20인데 Node 20 실행 검증 없음)
- release 후속: Codex marketplace authentication ON_INSTALL 값 확인, Windows 검증
- skill-author 후속(선택): define.md 8줄 locale 문장에 "missing → ko" 추가, 영어 문장 자연스러움 사람 확인
- engine 후속: 사람이 보는 CLI·오류 문구 en/ko (src/cli.ts, src/concept/*, src/util/readJsonStrict.ts:27, src/init/ensureConfigDefaults.ts:39, src/init/packageScript.ts:56), ko 프로젝트 GATE FAILURE에 섞이는 영어 오류 2건(commitTree.ts:148, evidenceGate.ts:40), viewer render/manifest의 'ko' 폴백 점검

## 막힌 것

- 없음 (아이콘은 사용자가 준비한 logo.png로 해결. 아이콘은 포털에 처음 제출할 때 한 번만 반영됨)

## 롤 후보 (새 롤·분리·갱신 신호, 항목 앞에 [종류] 표시, 다시 쓸 때도 이어서 남김)

- 없음

## 점검할 결정 (중·상 일에서 매니저가 정한 결정. 형식: 날짜 · 작업 · 결정 · 이유 · 되돌리는 법. 점검이 끝나면 지우고, 다시 쓸 때도 이어서 남긴다)
- 2026-12-16 · 개념 일괄 정비 · 승인·test-review·no-code 기록을 sonnet 에이전트로 남김(이후 롤별 opus 결정 전), test-review는 `updated`로 기록 · 당시 사용자 지시 "sonnet으로 빠르게" · opus 승인 에이전트로 재검토 후 다시 기록
- 2026-12-16 · 개념 일괄 정비 · concept-provenance·human-owns-contract는 연결 코드가 실제로 바뀌어 no-code 기록 없이 코드와 같은 커밋으로 · no-code는 "코드 변경 불필요"라 사실과 다름 · 해당 개념에 no-code 기록
- 2026-12-16 · 훅 질문 정리 · 여러 slug 나열은 계속 묻게 둠 · CLI가 첫 slug만 처리해 오작동을 사람이 볼 기회가 필요 · recordCommands에서 여러 slug 허용
- 2026-12-16 · 개념 일괄 정비 · concept-code-mapping의 "사람이 손으로 쓴 코드 파일"은 생성물 대비라 그대로, init fillDocs 줄은 빼지 않고 "AI가 채운다"로 · 뜻이 맞음 · 해당 문구 교체
- 2026-12-14 · 개념 자동 승인 커밋 · green 개념의 남은 승인본(.approved) 6개를 커밋하지 않고 스크래치(approved-backup)로 옮김, 생성물 게이트의 질문→안내 변경(2단계)은 의도한 것으로 수용 · 승인본은 green이면 결산이 지우는 대상이고 릴리스는 깨끗한 트리가 필요함 · 스크래치의 파일을 .approved/로 되돌리기
- 2026-12-14 · 개념 자동 승인 5단계 · 켜짐일 때 승인 에이전트가 개념 내용의 저장·수정 확인까지 대신하도록 기준 개념을 고침(스킬이 아니라 개념을 고침) · 사용자 의도 "opus가 자동 수정 및 승인", 2026-12-11 전권 위임 · human-owns-contract를 앞 문구로 되돌리고 스킬에 저장 승인 질문을 되살림
- 2026-12-14 · 개념 자동 승인 5단계 · 작업 중 커밋하면 바뀐 목록이 비는 문제는 스킬이 시작 커밋을 적어 두고 `changed --since`로 부르게 함. 엔진에 "아직 안 보여 준 정착" 상태는 두지 않음 · 새 상태를 늘리지 않으려고 · 엔진 기본 목록에 커밋된 자동 정착을 싣기
- 2026-12-14 · 개념 자동 승인 5단계 · 뷰어 빨강→초록 단추도 엔진 approve와 같은 길로 바꿔 `settled.json`에 남김(앞서 "red→green은 그대로"로 둔 결정을 뒤집음) · 비교 범위 검사가 빠지지 않게 · statusApi.ts의 해당 갈래 되돌리기
- 2026-12-14 · 개념 자동 승인 3단계 · 뷰어의 pending 확정은 엔진 settleConcept로 합치고 red→green은 그대로 둠, 새 스킬 이름은 dedupe, tests/compat/skillFrontmatter.test.ts의 범위 밖 수정 수용 · 판정이 둘로 갈라지지 않게, 검사가 약해지지 않음 · 각 변경 되돌리기
- 2026-12-11 · 개념 자동 승인 2단계 · 새 칸·길이·이력 검사는 결격 아닌 경고, autoApprove는 질문만 생략하고 커밋 검사는 유지, 스위치 없으면 false·기존 init.json에 자동 기입 안 함 · 다른 프로젝트 커밋이 갑자기 막히지 않게, governance-mode(검사 항목 안 줄임) · 경고를 결격으로 올리는 상수 변경
- 2026-12-11 · 개념 자동 승인 1단계 · Q2 답(영향 개념 수정 자동 승인 포함)을 반영하며 충돌하는 reference-first-duty도 함께 고쳐 green 확정 · 질문 맥락에 충돌을 적어 두고 사용자가 그 답을 고름 · reference-first-duty를 .approved 승인본으로 되돌리고 재정착
- 2026-12-11 · 개념 자동 승인 1단계 · 보드 답으로 다시 고친 개념도 Q1 승인 범위로 보고 green 확정, 대신 바뀐 목록을 사용자에게 보여줌 · 사용자가 원한 흐름(자동 수정·승인 후 목록 보고·지적) · 지적받은 개념을 다시 edit-concept

- 2026-11-26 · allowUntagged · 검사 파일 판별은 testGlobs(비면 스키마 기본값), conceptDrivenTests와 무관하게 허용에서 제외 · 개념 불변 "허용과 무관하게 검사 파일은 개념을 가리켜야" · gaps.ts의 testGlobs 인자 제거
- 2026-11-26 · allowUntagged 참고 지적 · 게이트 사람용 ko/en 문구에는 "표식 생략 허용"만 넣고 검사 파일 예외 단서는 에이전트용 안내에만 둠 · 사람용 한 줄 문구가 길어지지 않게, 판정 에이전트 동의 · gateMessages.ts에 단서 추가
- 2026-11-26 · allowUntagged 참고 지적 · init·scan의 "test-file rules do not change"는 같은 문단에 예외가 있어 고치지 않음 · 뜻이 맞음, 판정 에이전트 동의 · 해당 문장 교체
- 2026-11-26 · allowUntagged · 허용이 켜져도 표식 없는 검사 파일은 게이트 "개념 없는 코드" 항목에도 나옴(꺼진 때와 동일) · 꺼진 때와 같게 다룬다는 규칙 · testScopeGate.test.ts 단정과 gaps.ts 조건 되돌리기
