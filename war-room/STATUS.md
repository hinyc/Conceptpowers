# 현재 상황

> 매니저가 작업이 끝날 때마다 바뀐 절만 고친다. 통째로 다시 쓰지 않는다. 끝난 내용은 최근 완료에 한 줄만 남긴다.

갱신: 2026-12-14

## 진행 중 (형식: `롤 · 작업 · 등급 · 시도 n/최대 · 남은 실패 기준 · 기준이 적힌 곳(계획·설계 문서 경로)`)

- 공식 디렉터리 배포 준비 (develop 브랜치). 단계: 1 개념(concept-steward) → 2 게이트 문구·기본 locale(engine) → 3 스킬 영어화(skill-author) → 4 뷰어(viewer) → 5 배포 준비 → 6 릴리스 흐름 develop→main(release) → 7 레드팀·directory strict validate
- 지금: v1.19.0 push 완료(2026-11-11, develop·main·태그). 다음: 사용자가 claude.ai/directory/manage 포털 제출, Private vulnerability reporting 켜기
- 개념 자동 승인·개념 틀 슬림화·중복 정리 스킬 (2026-12-11 사용자 승인, 상). 단계: 1 기준 개념(concept-steward) → 2 엔진(autoApprove 스위치·settle CLI·훅 질문 생략·정합성 비교 범위 축소·칸 길이/근거 검사·중복 탐지·바뀐 목록 명령·manifest 권한 질문, engine) + 뷰어 확정 미저장 버그(viewer) → 3 스킬 자동 흐름·새 dedupe 스킬(skill-author) → 4 레드팀. 다른 프로젝트 개념 정리는 그다음
  - 제약: 이 저장소의 훅과 게이트는 설치판 1.22.0으로 돈다. 개념·init.json·스키마 변경은 구버전 게이트로도 커밋되게 하위 호환으로 하고, 새 자동 승인은 릴리스와 plugin update 뒤에야 이 저장소에 적용된다. 사용자 지시(2026-12-11): 1단계가 끝나면 `.claude/settings.local.json`에 `enabledPlugins."conceptpowers@conceptpowers-dev": false`를 넣어 플러그인을 끄고 /reload-plugins → 2~4단계 진행·릴리스·plugin update → 그 줄을 지워 다시 켠다. 꺼진 동안 개념 작업은 저장소 skills/·dist CLI를 직접 읽고 쓴다
  - 1단계 완료(2026-12-11, 커밋 전): 기준 개념 8개(human-owns-contract·settled-status·drift-reconcile·concept-driven-tests·reference-sync·governance-mode·reference-first-duty·새 concept-shape) green·증빙 fresh·quality 실패 0·pending-conflicts 비어 있음. 개념 변경은 strict drift 때문에 2단계 엔진 변경과 같은 커밋에 넣는다(.approved/ 포함 여부는 커밋 때 확인). 구버전 플러그인은 settings.local.json에서 끔(enabledPlugins false)
  - 사용자 위임(2026-12-11): 추천안대로 진행해 릴리스까지, 모든 권한 위임(커밋·릴리스·push·plugin update·플러그인 다시 켜기 포함). 결정은 추천안으로 정하고 보고에 적는다
  - 2단계 완료(2026-12-11, 커밋 전): engine(autoApprove·settle·compare-scope·quality 경고 3종·dedupe-scan·changed·stale-artifacts 질문→안내) + viewer(확정 막힘 이유 표시, settle-check API). 합동 기능 점검 10/10 통과: typecheck 0, test 147파일·2082개, build, quality failed 0·warned 28(옛 칸 경고), ccs-front clean
  - skill-author · 3단계 스킬 자동 흐름·새 dedupe 스킬·README · 중 · 시도 1/1 · 기능 점검 통과(2026-12-14: typecheck 0, test 147파일·2087개, build, format:check, quality failed 0, CLI 23개 실재) · 남은 확인: 켜짐일 때 저장·문장 승인도 갈음한다고 쓴 것이 human-owns-contract(갈음은 셋뿐)와 맞는지(레드팀 질문 4), tests/compat/skillFrontmatter.test.ts를 범위 밖으로 고침
  - viewer · 3단계 뷰어 pending→green 판정을 엔진 inspectSettle/settleConcept로 통일(pending-conflict 포함) · 중 · 시도 1/1 · 기능 점검 통과(2026-12-14 합동) · 기준은 위임 프롬프트(이 대화)
  - redteam-reviewer · 4단계 커밋 전 변경 전체 비판 검토 완료(2026-12-14): 지적 12건, 모두 반영하기로 함
  - 5단계 완료(2026-12-14): engine(지적 1·2·4·5·6·7·8·10·11 + 세션 시작 안내)·skill-author(지적 3·8·9·12)·매니저(auto·update-concepts 스킬 문구). 합동 재점검 통과: typecheck 0, test 152파일·2163개, format, build 산출물 최신, quality failed 0, audit ok, 레드팀 사례 a~i 재현 막힘, 복사본에서 pnpm release minor 성공. 남은 승인본 6개(모두 green 개념)는 커밋하지 않고 스크래치로 옮김(엔진이 결산 때 지우는 대상)
  - concept-steward · 5단계 human-owns-contract 넓힘 · 상 · 시도 1/1 · green 재정착 완료(2026-12-14, 지문 3:2bf5abaa5b9e, quality failed 0). 바뀐 문구를 최종 보고에 싣기(사용자 사후 확인 대상)
  - 2단계에 반영할 사용자 답(질문 보드 2026-12-11): 권한 분류=행동 틀, 다중 분류=두 틀 칸 모두 허용 / 행동 개념도 불변 규칙 허용 / 정합성 비교는 관련 개념으로 축소하되 중복 정리 실행 때는 전체 비교 / 참고자료 영향 개념 수정은 자동 승인 대상, 기준점 이동만 사람 / 공통 칸: 제목·분류·별칭·관련 개념 목록·코드 연결 목록·존재 이유·관리 대상·작동 원리·상호작용·출처·용어 예시

## 다음 할 일

- 개념 자동 승인: 커밋 → v1.23.0 릴리스·push → plugin update → settings.local.json enabledPlugins 줄 지워 다시 켜기
- engine 후속(검토): 셸(`sed` 등)로 init.json을 고쳐 autoApprove를 켜면 실행 전에 묻지 않고 이어지는 `--by auto-approver`도 통과함. 커밋할 때는 설정 변경으로 물음
- concept-steward 후속: governance-mode의 '함께 들어와야 할 기록'에 정착 기록을 적을지(구현은 이미 봄)
- engine 후속(선택): CLI 하위 명령 `--help`가 exit 1과 {"error":"(outputHelp)"}를 냄
- concept-steward 후속(사용자 확인 필요): 자동 승인 단서가 개념 5개에 반복돼 concept-shape '규칙 반복 금지'에 걸릴 수 있음, concept-shape 정의 '찾아 고친다' vs 허용 '찾아 알린다' 어긋남, 그 밖 관찰(도장 비유·'노랑(사람 초안)' 낡은 표현, '주인' 두 뜻, 기존 개념 비유·생애 단계 칸이 새 틀 밖) — human-owns-contract의 auto 스킬 출처 설명 "확정은 언제나 사람의 몫"을 새 금지 절에 맞추기 — 3단계 dedupe 스킬 첫 실행 때 함께 정리
- 비용 후속(선택): 릴리스 스크립트가 format:check를 맨 먼저 돌리고 init.json 기본값 누락을 시작 전에 알리기, sessionStart 테스트의 5초 제한 완화
- 롤 문서 참고(선택): 결함 정의에 "요구 기준·요청 미충족" 넣기(권장). 그 밖: init.json 승인 커밋 예외를 manager.md 개념 줄에 적기, 직접 실행 예외에 push·권한·마이그레이션 명시, 기준선 임시 worktree의 위치·의존성 설치
- engine 후속(선택): `src/hooks/gates/governanceFilesGate.ts:336` 편집 안내의 "(conceptDrivenTests is the concept-driven-tests switch)" 괄호가 USER_OWNED_SETTINGS 목록과 겹침 — 정리
- skill-author 후속(선택): init·scan 스킬의 "test-file rules do not change"를 "검사 파일은 허용이 켜져도 마커가 필요하다"처럼 직접적인 표현으로
- engine 후속(선택): `src/hooks/sessionStart.ts:104-107` 검사 파일 표식 안내가 conceptDrivenTests 켜짐일 때만 붙음. 게이트·감사는 스위치와 무관하게 표식 없는 검사 파일을 잡으므로 조건 맞출지 검토
- 단계마다 검증 통과 후 develop에 커밋. main 정리·릴리스는 마지막에 사용자 확인
- push는 사용자가 요청할 때만 (일반 릴리스는 매니저가 계정 전환·원복까지)
- 사용자: `/plugin update`로 설치판을 1.22.1로 올려야 allowUntagged 게이트·안내가 실제로 적용됨
- 사용자 확인: GitHub 저장소 설정에서 Private vulnerability reporting 켜기 (SECURITY.md가 의존)
- 결정 필요: CI matrix에 Node 20 추가 여부 (engines >=20인데 Node 20 실행 검증 없음)
- release 후속: Codex marketplace authentication ON_INSTALL 값 확인, Windows 검증
- skill-author 후속(선택): define.md 8줄 locale 문장에 "missing → ko" 추가, 영어 문장 자연스러움 사람 확인
- engine 후속: 사람이 보는 CLI·오류 문구 en/ko (src/cli.ts, src/concept/*, src/util/readJsonStrict.ts:27, src/init/ensureConfigDefaults.ts:39, src/init/packageScript.ts:56), ko 프로젝트 GATE FAILURE에 섞이는 영어 오류 2건(commitTree.ts:148, evidenceGate.ts:40), viewer render/manifest의 'ko' 폴백 점검

## 막힌 것

- 없음 (아이콘은 사용자가 준비한 logo.png로 해결. 아이콘은 포털에 처음 제출할 때 한 번만 반영됨)

## 롤 후보 (새 롤·분리·갱신 신호, 항목 앞에 [종류] 표시, 다시 쓸 때도 이어서 남김)

- 없음

## 점검할 결정 (중·상 일에서 매니저가 정한 결정. 형식: 날짜 · 작업 · 결정 · 이유 · 되돌리는 법. 점검이 끝나면 지우고, 다시 쓸 때도 이어서 남긴다. 10KB를 넘겨도 옮기거나 자르지 않는다)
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

## 최근 완료 (STATUS.md 전체 10KB 이하, 넘치면 오래된 것부터 archive/로)

- 2026-12-03 · manager · v1.22.1 push (사용자 요청 "푸시만", 새 버전 없음. fast-forward·버전 1.22.1·main 허용 목록 확인 후 --atomic push: develop 5132660, main bf689ac, 태그 v1.22.1 원격 일치)
- 2026-12-03 · manager · 작업 트리 변경 커밋 정리 (하, 임시 작업 에이전트 1개, STATUS.md 1개 파일 → b4116ee, 남긴 파일 없음, push 안 함)
- 2026-11-26 · manager · v1.22.1 릴리스 (새 일반 릴리스 순서, 에이전트 0개, pnpm release 45초 성공, develop 2792dd0, main bf689ac, 태그 v1.22.1, push 안 함. 앞선 2회 실패는 5초 테스트 시간 초과)
- 2026-11-26 · manager · 일반 릴리스를 매니저 직접 실행으로 변경 (파일 2개 manager.md·release.md, 사용자 지시로 기준 검토·평가 생략, 커밋 305ee7e)
- 2026-11-26 · manager · 롤 7개에 비용 규칙 반영 (상, 시도 1/1 통과: 기준 검토 6건 중 5건 반영, 구현 sonnet, manager.md 문장 2개는 판정 전 매니저가 직접 수정, 독립 판정 5/5. 결정 점검: 5개 유지, push 결정은 사용자의 새 규칙 적용 지시로 확정)
- 2026-11-26 · release+manager · v1.22.0 릴리스·push (정형, 시도 3: format:check → 서식 커밋 c64808c, version-sync의 init.json 기본값 → 사용자 승인 chore 38c9e20. develop e74f696, main b61c3f8, 태그 v1.22.0, fast-forward·버전·main 허용 목록 확인 후 사용자 요청으로 push. 설치판 반영은 plugin update 필요)
- 2026-11-26 · skill-author+engine+manager · allowUntagged 참고 지적 반영: redteam·scan 스킬·README에 검사 파일 예외, governanceFilesGate 안내에 allowUntagged·noConceptGlobs (상 병렬, 판정 3회: S1 실패 → scan 수정 → README ignoreGlobs 행 2줄 매니저 직접 수정 후 통과, 테스트 1959개·typecheck·build 통과)
- 2026-11-26 · concept-steward+engine+skill-author · @concept 표식 생략 허용 옵션(allowUntagged) (상, 시도 2/2 통과: 검사 파일은 허용에서 제외, 테스트 1957개 통과, typecheck·build 통과, develop 46fdb5d, .approved/ 제외, push 안 함)
- 2026-11-26 · manager · war-room 템플릿 4 → 8 반영 (하, 스크립트 검사 ✓, PLACES.md 생성, 사용자 문장 0줄)
- 2026-11-19 · release · v1.21.2 패치 릴리스 (정형, 문서만 바뀌어 별도 테스트·빌드 생략, 스크립트 검증 통과, develop 878dfc5, main 713edc6, 태그 v1.21.2, push 완료)
- 2026-11-19 · manager · v1.21.1 push 완료 (develop bf052f6, main 748c06f, 태그 v1.21.1, 사용자 요청으로 계정 전환 후 push, 플러그인 1.21.1 업데이트 확인)
- 2026-11-19 · manager · release 롤에 "직전 릴리스 이후 바뀐 파일로 별도 전체 테스트·빌드 여부 결정" 규칙 추가 (중, 검증 통과 1회, 결정 3개 점검 통과, 커밋 전)
- 2026-11-19 · release · v1.21.1 패치 릴리스 (정형, 문서만 바뀌어 별도 테스트·빌드 생략, 스크립트 검증 통과, develop 72a08e6·bf052f6, main 748c06f, 태그 v1.21.1, push 안 함)
- 2026-11-19 · manager · war-room 템플릿 3 → 4 반영, maxAttempts 1 (하 등급, 파일 1개, upgrade 검사 통과, 커밋 전)
- 2026-11-18 · concept-steward+viewer+engine+skill-author · 개념 확정 요청 시 뷰어 자동 실행·개념 링크, viewer-stop, 프로젝트 이름 띠, 새 개념 저장 승인 흐름 (검증 2회째 통과, 테스트 1927개 통과, 브라우저 확인, 커밋 전)
- 2026-11-18 · concept-steward+engine+viewer · 곁 목록 전체 개념 검색, pending 개념의 승인본 비교(추가·삭제·수정 음영), 승인본 저장, 개념 3개 사용자 확인 후 green 재정착 (독립 검증 통과, 테스트 1879개 통과, 브라우저 확인, develop 커밋, push 안 함)
- 2026-11-11 · release · 아이콘(.claude-plugin/icon.png) 추가, 첫 main 릴리스 v1.19.0 커밋·태그 (시도 1회, main 172개 파일, directory strict validate 통과, push는 사용자)
- 2026-11-11 · engine+release+manager · 레드팀 지적 수정: locale 폴백 단일화(readProjectLocale), 커밋 제목 정제, 릴리스 --resume·원상복구·main 뒤처짐 검사·--atomic·description 검사, README 링크·뷰어·PRIVACY 문서 (검증 19/21 → 문서 2건 매니저 수정)
- 2026-11-09 · redteam-reviewer · develop 변경분 레드팀 (지적 17건)
- 2026-11-09 · release+manager · 매니페스트 URL 필드, sourcemap 제거, Node>=20, 릴리스 흐름 develop→main(--yes 안전장치), CI, format, README·CHANGELOG·SECURITY·PRIVACY·CONTRIBUTING (검증: 문서 1건 실패 → manager 수정)
- 2026-11-09 · skill-author · 스킬 6개·references 14개 영어 원본 + .ko.md 번역본, skill-surface 개념 반영 (검증 통과 2회째)
- 2026-11-09 · viewer · 뷰어 locale 버그 수정(ko 프로젝트도 영어로 보이던 문제), 서버 안내 en/ko (검증 통과 1회)
- 2026-11-09 · engine · 게이트·훅 사람용 문구 en/ko, 새 init en·기존 ko 유지 (검증 통과 1회)
- 2026-11-09 · concept-steward · output-locale·skill-surface 개념 수정·재정착 (검증 통과 1회)
- 2026-11-09 · manager · 공식 디렉터리 배포 준비도 조사 (부족한 점 목록 작성)
- 2026-11-09 · manager · war-room 설치 (롤 6개: engine, viewer, skill-author, concept-steward, redteam-reviewer, release)
