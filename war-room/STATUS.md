# 현재 상황

> 지금 상태를 보는 문서다. 이 프로젝트에 실제로 관련 있거나 영향을 주는 내용만 적고, 같은 내용은 최신 것만 남긴다. 이력은 git log에서 본다 (war-room 스킬 references/state-docs.md 0절). 진행도·문제·막힌 이유·하고 있는 일을 적고 끝난 일은 지운다. 매니저가 작업이 끝날 때마다 바뀐 절만 고친다. 통째로 다시 쓰지 않는다.

갱신: 2026-12-17

## 진행 중 (형식: `롤 · 작업 · 등급 · 시도 n/최대 · 남은 실패 기준 · 기준이 적힌 곳(계획·설계 문서 경로)`)

- conceptpowers-update 스킬(호스트별 업데이트) + Gemini 확장 배포 · 중 · 브랜치 feat/update-skill(.worktrees/update-skill). 1단계 완료(개념 skill-surface·plugin-version-sync green 정착, gemini-extension.json·GEMINI.md·릴리스 스크립트 5곳 동기화, tests/scripts 통과)
  - 구현 완료(에이전트 보고 기준, 매니저 전체 검증 전): skill-author 스킬+skillNames 테스트, engine hooks.json 이름 필드(Codex statusMessage), engine 세션 시작 업데이트 알림(sessionStart 46개 통과·build), README·README.ko
  - 2026-12-19 사용자 결정 "Gemini 지원 전부 제거" 반영 완료(gemini 파일 삭제, 릴리스 스크립트·CONTRIBUTING은 dc77b78로 복원, 스킬·알림·README·개념 2개는 Claude Code·Codex만, hooks.json은 statusMessage만)
  - 검증 통과(2026-12-19): gemini 잔존은 war-room·과거 .alignment/history만, typecheck 0, vitest 2393/2394(headWatch rebase 1건은 dc77b78에서도 실패하는 기존 실패), 커버리지 lines 95.77%, prettier·plugin validate 통과, 생성물 `../../node_modules` 0건, audit ok·quality 0
  - release · v1.26.0 릴리즈 · 상 · 시도 1/2 · 커밋 f8c6bc0·af3840d(CHANGELOG)·55e7608(결산) 완료, 로컬 develop ff 머지(워크트리가 develop), push 없음. `pnpm release minor`가 test:coverage의 headWatch 기존 실패로 중단 → 원인은 전역 init.defaultBranch 없음(master)인데 테스트가 `rebase main` 호출. engine이 테스트 `git init -q -b main`으로 수정(커버리지 2394 통과). 2차: 테스트 수정 커밋 9b19942(push 없음). `pnpm release minor` 전 멈춤 — 스크립트가 `update-ref`로 main을 옮기는데 메인 체크아웃이 main + 미커밋 변경. 사용자 결정: 메인 체크아웃을 정리·`git switch --detach`한 뒤 알려주면 릴리스·push · 시도 2/2 · 대기(사용자)
  - 확인 필요: 메인 체크아웃(main)에 미커밋 hooks/hooks.json(다른 statusMessage 문구)·untracked docs/ — 손대지 않음

## 다음 할 일

- 사용자: v1.25.0 push 여부 결정 뒤 plugin update로 새 훅(무질문·Stop 끝 목록 `[확인 필요]`) 적용 확인
- release 확인(선택): Codex가 Stop 훅·systemMessage를 지원하는지. README·스킬에 Stop 훅 안내
- 테스트 정리(결정 후): 개념에서 덜어낸 구현·조작 방식을 검사하는 테스트가 그 개념 표식에 남음(concept-driven-tests i5 범위 밖) — 목록은 이 대화 승인 에이전트 보고. 권장: 검사는 회귀 방지로 두되 architecture 절을 근거로 주석·표식 정리, `[규칙: …]` 옛 문장 인용 갱신
- 사용자 판단(선택): 색으로 하는 구분 전반(지식 그래프 점 종류 등)에 읽어줄 수 있는 이름을 요구할지 — 지금은 pending-diff i2만 같은 약속을 가짐
- dedupe 후보(재구성 보고): 자동 승인 갈음 단서(concept-driven-tests r3·drift-reconcile i17·settled-status r1·i2), 강도가 대응을 정함(concept-code-mapping a6·concept-driven-tests a2·drift-reconcile i7), settled-status r1·r2↔human-owns-contract r2·i4 등
- engine 후속(선택): src/hooks/preToolUse.ts recordCommandFinding 안내문 "--by auto-approver면 묻지 않는다" → 켜짐이면 서명 무관 무질문으로, gateMessages recordUnresolved "(명령 이름을 그대로 적으면 이 질문은 사라집니다)"가 꺼짐에선 부정확
- scan 후속(선택): src/viewer/projectIdentity.ts의 `@concept:human-owns-contract` 표식이 낡음(남은 규칙 없음), tests/concept/viewerLink.test.ts 머리 주석이 지워진 문장 인용, tests/viewer/serve.test.ts "불변[10]" → 지금 [18]
- engine 후속(선택): Stop 목록의 바뀐 코드(workChangedCode)가 세션 전부터 있던 미커밋 변경도 "같은 작업"으로 셈
- skill-author 후속(선택): CLI는 `node "<경로>/cli.js" <명령>` 그대로 쓰고 변수·함수로 감싸지 말라는 한 줄 (zsh에서 `$C` 실패 → 함수로 감싸 훅 질문 유발)
- 참고(선택): 덜어낸 것이 가는 곳 표현을 concept-scope와 update-concepts define 표 사이에서 맞추기(조작 방식 "화면 설계", 공통 정책 "문서", 구현 방식 "여러 곳/프로젝트 전체"), tests/concept/implementationLeak·conceptReference 주석의 제한 번호 갱신
- release 후속(선택): .prettierignore에 .playwright-mcp 추가 — 남은 Playwright 기록 파일이 릴리스 format:check를 실패시킴
- engine 후속: init.json 쓰기 셸 게이트가 스킬 문서를 고치는 python 인라인 명령(본문에 init.json 글자 포함)을 init.json 쓰기로 오인해 막음 — 오탐 줄이기 (2026-12-16 skill-author가 스크립트 파일로 우회, init.json은 안 씀)
- engine 후속(선택): settle·approve·attest-* 가 남는 인자를 조용히 무시함(`settle a b`는 a만 처리) — CLI에서 거부(allowExcessArguments(false))하면 훅 판단과 일치
- 사용자 판단: 참고자료와 green 개념이 어긋날 때 켜짐이어도 사람 몫으로 둘지 (답 전까지 사람 몫)
- skill-author 후속: reference-change.md 2단계에 autoApprove 켜짐 분기 없음
- concept-steward 후속(선택): concept-shape 상호작용 요약 "규칙 문장에 코드 표기를 쓰지 않는다"를 concept-scope의 "주어나 서술어로"에 맞추기
- viewer 후속(선택): viewer.js 주석의 "폭맞춤"과 실제 동작 불일치
- engine 후속(선택): normalizeRel 3개 검사가 개념·기준 문서에 근거 없음 — 검사 위치 정리(src 변경 필요)
- 사용자 사후 확인(선택): 개념 29개 일괄 정비와 자동 승인 기본 켜짐으로 바뀐 개념(`node dist/cli.js changed --since a967af1`). 지적이 있으면 update-concepts로 고침
- concept-steward 후속(사용자 확인): concept-code-mapping의 allowUntagged 스위치는 작업 트리 값만으로 켜짐 — autoApprove(커밋 기준)와 맞출지
- concept-steward 후속: governance-mode의 '함께 들어와야 할 기록'에 정착 기록을 적을지(구현은 이미 봄)
- engine 후속(선택): CLI 하위 명령 `--help`가 exit 1과 {"error":"(outputHelp)"}를 냄
- concept-steward 후속: dedupe 첫 실행 — "자동 승인" 단서가 개념 여러 개에 반복됨(concept-shape '규칙 반복 금지'), '주인' 두 뜻 정리
- 비용 후속(선택): 릴리스 스크립트가 format:check를 맨 먼저 돌리고 init.json 기본값 누락을 시작 전에 알리기 (테스트 시간 제한은 1.23.1에서 전역 15초로 완화함)
- 롤 문서 참고(선택): 결함 정의에 "요구 기준·요청 미충족" 넣기(권장). 그 밖: init.json 승인 커밋 예외를 manager.md 개념 줄에 적기, 직접 실행 예외에 push·권한·마이그레이션 명시, 기준선 임시 worktree의 위치·의존성 설치
- engine 후속(선택): `src/hooks/gates/governanceFilesGate.ts` 편집 안내의 "(conceptDrivenTests is the concept-driven-tests switch)" 괄호가 USER_OWNED_SETTINGS 목록과 겹침 — 정리
- engine 후속(선택): `src/hooks/sessionStart.ts:104-107` 검사 파일 표식 안내가 conceptDrivenTests 켜짐일 때만 붙음. 게이트·감사는 스위치와 무관하게 표식 없는 검사 파일을 잡으므로 조건 맞출지 검토
- 사용자: claude.ai/directory/manage 포털에 플러그인 제출 (최신 v1.25.0)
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
- 2026-12-19 · conceptpowers-update · 훅 이름은 Codex용 statusMessage만 둠(Gemini 제거로 name·description 뺌), skill-author의 범위 밖 수정(tests/compat/skillNames.test.ts, skills/auto 한 줄) 수용, 워크트리 빌드로 생긴 dist의 `../../node_modules` 경로 문자열을 sed로 원복(로직 무변경) · Codex 소스상 제목은 statusMessage, 스킬 이름 테스트·안내 연결에 필요, 메인 빌드 결과와 맞춤 · 각 변경 되돌리기 / 메인 체크아웃에서 pnpm build 재실행
- 2026-12-16 · 자동 승인 무질문(사용자 지시로 갱신) · 켜짐이면 서명 없는 기록 호출·unresolved-command도 묻지 않음(서명 없는 기록은 human으로 저장, 사람 책임), unresolved도 포함한 건 목록이 명령이 아니라 남은 기록 기준이라 빠짐 없음, Stop 목록은 메인 응답 끝마다 지난 표시 이후분, scripts/build.mjs에 진입점 한 줄(release 범위 밖 수정) · 사용자 "책임은 사람이 진다, 끝 목록으로 본다" · 되돌리는 법: recordCommands 켜짐 분기에 서명 조건 복원
- 2026-12-16 · 자동 승인 무질문 개념 반영 · human-owns-contract 새 불변 "확실히 알 수 없는 호출은 사람 기록으로 보고 묻는다"는 사용자 지시가 아니라 훅 코드에서 작성자가 지은 규칙, 응답 끝마다·지난 표시 이후분은 architecture.md로 옮김 · 결과(묻는지/보여 주는지)만 개념에 · 되돌리는 법: 해당 불변 뒷부분 삭제(update-concepts)
- 2026-12-16 · 전 개념 재구성 · 불변→허용으로 옮긴 두 곳을 통과(reference-sync "닿지 않는 자료는 삭제로 세지 않음"→허용 5, viewer-navigation "기록된 선택이 기본값보다 우선"→허용 1 "선택이 없을 때만 기본값") · 결과는 같다고 승인 에이전트 판정 · 되돌리는 법: 두 개념 해당 불변 줄 복원(update-concepts)
- 2026-12-16 · 전 개념 재구성 · 덜어낸 조작 방식은 기능 명세가 아니라 architecture.md 화면 절로 보냄 · 기능 명세에 담을 칸이 없음 · 되돌리는 법: 해당 절을 기능 명세로 옮김
- 2026-12-16 · 규칙 문장 4종 기준 · 새 개념 대신 concept-scope를 넓힘, 조작 방식은 "잃는 것이 있으면 약속" 구제에서 제외, scan 재구성은 여러 개념도 batch가 아니라 개념별 계기 C로 넘김 · 목적이 같음, 사용자가 Confirm·Cancel 규칙 제외를 명시, batch는 새 개념 흐름 · concept-scope 해당 줄·scan 넘기는 방식 되돌리기
- 2026-12-16 · 개념 일괄 정비 · 승인·test-review·no-code 기록을 sonnet 에이전트로 남김(이후 롤별 opus 결정 전), test-review는 `updated`로 기록 · 당시 사용자 지시 "sonnet으로 빠르게" · opus 승인 에이전트로 재검토 후 다시 기록
- 2026-12-16 · 개념 일괄 정비 · concept-provenance·human-owns-contract는 연결 코드가 실제로 바뀌어 no-code 기록 없이 코드와 같은 커밋으로 · no-code는 "코드 변경 불필요"라 사실과 다름 · 해당 개념에 no-code 기록
- 2026-12-16 · 훅 질문 정리 · 여러 slug 나열은 계속 묻게 둠 · CLI가 첫 slug만 처리해 오작동을 사람이 볼 기회가 필요 · recordCommands에서 여러 slug 허용
- 2026-12-16 · 개념 일괄 정비 · concept-code-mapping의 "사람이 손으로 쓴 코드 파일"은 생성물 대비라 그대로, init fillDocs 줄은 빼지 않고 "AI가 채운다"로 · 뜻이 맞음 · 해당 문구 교체
- 2026-12-14 · 개념 자동 승인 커밋 · green 개념의 남은 승인본(.approved) 6개를 커밋하지 않고 스크래치(approved-backup)로 옮김, 생성물 게이트의 질문→안내 변경(2단계)은 의도한 것으로 수용 · 승인본은 green이면 결산이 지우는 대상이고 릴리스는 깨끗한 트리가 필요함 · 스크래치의 파일을 .approved/로 되돌리기
- 2026-12-14 · 개념 자동 승인 5단계 · 켜짐일 때 승인 에이전트가 개념 내용의 저장·수정 확인까지 대신하도록 기준 개념을 고침(스킬이 아니라 개념을 고침) · 사용자 의도 "opus가 자동 수정 및 승인", 2026-12-11 전권 위임 · human-owns-contract를 앞 문구로 되돌리고 스킬에 저장 승인 질문을 되살림
- 2026-12-14 · 개념 자동 승인 5단계 · 작업 중 커밋하면 바뀐 목록이 비는 문제는 스킬이 시작 커밋을 적어 두고 `changed --since`로 부르게 함. 엔진에 "아직 안 보여 준 정착" 상태는 두지 않음 · 새 상태를 늘리지 않으려고 · 엔진 기본 목록에 커밋된 자동 정착을 싣기
- 2026-12-14 · 개념 자동 승인 5단계 · 뷰어 빨강→초록 단추도 엔진 approve와 같은 길로 바꿔 `settled.json`에 남김(앞서 "red→green은 그대로"로 둔 결정을 뒤집음) · 비교 범위 검사가 빠지지 않게 · statusApi.ts의 해당 갈래 되돌리기
- 2026-12-14 · 개념 자동 승인 3단계 · 뷰어의 pending 확정은 엔진 settleConcept로 합치고 red→green은 그대로 둠, 새 스킬 이름은 dedupe, tests/compat/skillFrontmatter.test.ts의 범위 밖 수정 수용 · 판정이 둘로 갈라지지 않게, 검사가 약해지지 않음 · 각 변경 되돌리기
- 2026-12-11 · 개념 자동 승인 2단계 · 새 칸·길이·이력 검사는 결격 아닌 경고, autoApprove는 질문만 생략하고 커밋 검사는 유지, 스위치 없으면 false(2026-12-16 켜짐으로 바뀜)·기존 init.json에 자동 기입 안 함 · 다른 프로젝트 커밋이 갑자기 막히지 않게, governance-mode(검사 항목 안 줄임) · 경고를 결격으로 올리는 상수 변경
- 2026-12-11 · 개념 자동 승인 1단계 · Q2 답(영향 개념 수정 자동 승인 포함)을 반영하며 충돌하는 reference-first-duty도 함께 고쳐 green 확정 · 질문 맥락에 충돌을 적어 두고 사용자가 그 답을 고름 · reference-first-duty를 .approved 승인본으로 되돌리고 재정착
- 2026-12-11 · 개념 자동 승인 1단계 · 보드 답으로 다시 고친 개념도 Q1 승인 범위로 보고 green 확정, 대신 바뀐 목록을 사용자에게 보여줌 · 사용자가 원한 흐름(자동 수정·승인 후 목록 보고·지적) · 지적받은 개념을 다시 edit-concept

- 2026-11-26 · allowUntagged · 검사 파일 판별은 testGlobs(비면 스키마 기본값), conceptDrivenTests와 무관하게 허용에서 제외 · 개념 불변 "허용과 무관하게 검사 파일은 개념을 가리켜야" · gaps.ts의 testGlobs 인자 제거
- 2026-11-26 · allowUntagged 참고 지적 · 게이트 사람용 ko/en 문구에는 "표식 생략 허용"만 넣고 검사 파일 예외 단서는 에이전트용 안내에만 둠 · 사람용 한 줄 문구가 길어지지 않게, 판정 에이전트 동의 · gateMessages.ts에 단서 추가
- 2026-11-26 · allowUntagged 참고 지적 · init·scan의 "test-file rules do not change"는 같은 문단에 예외가 있어 고치지 않음 · 뜻이 맞음, 판정 에이전트 동의 · 해당 문장 교체
- 2026-11-26 · allowUntagged · 허용이 켜져도 표식 없는 검사 파일은 게이트 "개념 없는 코드" 항목에도 나옴(꺼진 때와 동일) · 꺼진 때와 같게 다룬다는 규칙 · testScopeGate.test.ts 단정과 gaps.ts 조건 되돌리기
