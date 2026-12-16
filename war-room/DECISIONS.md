# 결정 로그

> 되돌리기 어렵거나 나중에 "왜 이렇게 했지?"가 나올 결정만 적는다. 지금 상태를 보는 문서다. 이 프로젝트에 실제로 관련 있거나 영향을 주는 내용만 적고, 같은 내용은 최신 것만 남긴다. 이력은 git log에서 본다 (war-room 스킬 references/state-docs.md 0절). 여러 파일에 걸친 방향·한도·하지 않기로 한 것만 적고 (어디에 적는지는 0절 표), 새 항목은 위에 추가한다. 항목은 600바이트·4줄 안쪽, 파일은 8KB 안쪽이다. 쓰기 전에 같은 주제 항목을 grep으로 찾아 같거나 겹치면 옛 항목을 지금 유효한 규칙 전체로 고쳐 쓴다 (`references/state-records.md` 2절). 규칙이 문서·코드에 들어가면 항목을 지운다. `점검할 결정`에 걸린 항목은 점검이 끝날 때까지 지우지 않는다.

<!-- 형식
## YYYY-MM-DD · 결정 제목
- 결정: 무엇으로 정했나
- 이유: 왜 (버린 대안 포함)
- 정한 사람: 사용자 | <롤 id> (사용자 승인)
- 영향: 관련 롤·파일
-->

## 2026-12-16 · autoApprove 기본값 켜짐
- 결정: 새 init은 init.json에 true를 적고, 키가 없어도 켜짐. false·잘못된 값·파일 깨짐·git 없음/첫 커밋 전/HEAD에 파일 없음·커밋 안 된 변경은 꺼짐(작업 트리와 HEAD 둘 다 켜짐이어야 켜짐). 예전 init이 false를 적어 둔 기존 프로젝트는 그대로 둔다(안내·권유 없음)
- 이유: 사용자 지시("자동승인을 디폴트로", 범위 "둘 다", 기존 false "그대로 둔다"). 도구는 기존 init.json에 스위치를 쓰지 않는다(human-owns-contract)
- 정한 사람: 사용자
- 영향: human-owns-contract, src/schema/initConfig.ts, src/init/scaffold.ts, skills·README

## 2026-12-16 · 롤별 모델: 판단이 무거운 롤 opus, 나머지 sonnet (effort 모두 high)
- 결정: concept-steward·engine·redteam-reviewer·skill-author는 opus, viewer·release는 sonnet. 승인(auto-approver) 에이전트는 opus. 임시 작업 에이전트는 sonnet. 특정 일에 사용자가 다른 모델을 말하면 따른다
- 이유: 사용자 지시("sonnet은 부족할 것 같다, 롤 확인하고 opus가 적절한 것은 opus로"). 개념 규칙 작성·커밋 게이트·적대 검토·스킬 규칙 문구는 해석에 따라 결과가 갈리고, 승인 에이전트는 human-owns-contract가 가장 깊은 추론 등급을 요구함. 화면 구현·릴리스 스크립트는 정형 작업이라 sonnet
- 정한 사람: 사용자(방향), 매니저(롤별 배분)
- 영향: war-room/roles/*.md, 승인 단계 (앞 결정 "모두 sonnet high"를 대체)

## 2026-12-16 · autoApprove 켜짐이면 묻지 않고 고친 뒤 표시
- 결정: 기존 개념 일괄 정비(사용자 승인). 켜짐이면 개선점·근거 있는 새 규칙·기준 문서로 옮겨 적기·경계 판정까지 먼저 하고 끝 보고에 표시(새로 지은 규칙·옮겨 적은 줄·정한 경계). 사람 몫(green끼리 충돌·설정·스냅샷·기밀·삭제·.alignment 손편집)만 묻는다. 기준 문서는 AI가 쓴다('사용자가 직접 작성' 표시 없앰)
- 정한 사람: 사용자
- 영향: skills/scan·update-concepts·auto, human-owns-contract 등 개념, src/i18n 씨앗

## 2026-11-26 · 일반 릴리스는 에이전트 없이 매니저가 직접
- 결정: 이미 검증·커밋한 변경의 릴리스(요청받은 push 포함)는 에이전트·등급·references·중간 STATUS 기록 없이 매니저가 직접 한다. 별도 format:check도 하지 않는다. 릴리스 스크립트 수정이 같은 일이거나 직전 릴리스 이후 마이그레이션·보안·권한 변경이 있으면 기존 절차를 따른다. 아래 항목의 ⑤ 중 "format:check만 먼저"와 ⑥ "push는 release 롤"을 일반 릴리스에 한해 뒤집는다
- 이유: v1.22.1은 문서만 바뀌었는데 실패까지 407초, 환산 토큰 68만 이상(release 에이전트 약 29만, 메인 약 39만)이 들었다. 검사는 릴리스 스크립트가 이미 돌린다. 절감 폭은 아직 재지 않았다
- 정한 사람: 사용자 (이 변경은 사용자 지시로 기준 검토·독립 평가 없이 적용)
- 영향: war-room/roles/manager.md, release.md

## 2026-11-26 · 작은 수정의 비용 규칙, 2026-11-19 릴리스 검사 결정을 뒤집음
- 결정: ① 참고 지적(결함이 아닌 것)은 고치지 않고 목록만 보고한다 ② 하·중 기준은 3개 이내, 전수·표현 형식 기준 금지, 판정 실패 때는 한 줄 수정도 먼저 묻는다 ③ 문구만 바꾸는 일은 롤 하나에 맡긴다 ④ 구현 롤은 관련 테스트만, 전체 테스트는 매니저가 마지막에 한 번 ⑤ `pnpm release` 전후의 별도 typecheck·test·build는 하지 않고 format:check만 먼저 본다 (2026-11-19 "바뀐 파일을 보고 정한다"를 뒤집음) ⑥ 사용자가 요청한 push는 release 롤이 한다
- 이유: 세션 e256a8d0에서 작은 수정이 36.6분, 에이전트 12개, 환산 토큰 약 344만으로 번졌다. 참고 지적 처리가 47%였고 전체 테스트를 18회(약 979초) 돌렸다. 릴리스 스크립트가 typecheck·test:coverage·format:check·build를 이미 돌린다. 유지한 것: 로직 변경의 독립 판정, 개념 수정의 사용자 승인, 요청 없는 push 금지
- 정한 사람: 사용자 (비용 절감 요청, 2026-11-26 새 규칙 커밋·적용 지시. ⑥은 확인 질문 뒤 받은 이 지시에 포함된 것으로 봄. 2026-11-09 "push는 사용자가 한다"를 "요청이 있을 때만 release 롤이 한다"로 바꿈). 세부 규칙은 매니저 판단, 독립 판정 통과
- 영향: war-room/roles/ 7개 파일

## 2026-11-26 · v1.22.0은 minor, init.json 기본값은 릴리스 전 별도 커밋
- 결정: allowUntagged(feat)가 들어가 1.21.2 → 1.22.0(minor)으로 올렸다. version-sync가 새 설정 기본값을 docs/conceptpowers/init.json에 넣으면 릴리스 경로 밖 파일이라 실패하므로, 그 한 줄을 사용자 승인 아래 릴리스 전에 chore로 따로 커밋했다(선례 f8f8e03)
- 이유: init.json은 사람 소유 설정이라 릴리스 허용 경로에 넣지 않는다 (버린 대안: RELEASE_PATHS에 init.json 추가)
- 정한 사람: 사용자 (init.json 커밋 승인, push 요청). 버전 종류는 매니저
- 영향: release 롤, docs/conceptpowers/init.json

## 2026-11-19 · 릴리스 때 별도 전체 테스트·빌드는 바뀐 파일을 보고 정한다
- 결정: release 롤은 develop의 직전 릴리스 커밋 이후 `CHANGELOG.md`·`war-room/`만 바뀌었으면 따로 돌리는 전체 테스트·타입 검사·빌드를 생략하고, 그 밖의 파일이 바뀌었거나 애매하면 돌린다. `pnpm release` 안의 검증·빌드는 그대로 둔다
- 이유: 문서만 바뀐 릴리스에서 같은 검사를 두 번 돌리지 않는다. skills/·README는 .md여도 테스트 대상이라 생략 조건에서 뺐다. 태그는 main 커밋이라 비교 기준으로 쓰지 않는다
- 정한 사람: 사용자 (생략 조건 범위와 비교 기준은 매니저 판단, 검증 에이전트 점검 통과)
- 영향: war-room/roles/release.md

## 2026-11-19 · war-room 템플릿 3 → 4 반영
- 결정: config.json의 templateVersion을 4로, maxAttempts를 3에서 1로 바꿨다. 옮긴 사용자 문장은 0줄이다
- 이유: armory 0.9.0의 새 템플릿에 맞춘다. 판정 실패 때 자동 재시도 없이 보고하고 재시도는 사용자가 정한다
- 정한 사람: 사용자
- 영향: war-room/config.json

## 2026-11-18 · 개념 확정 요청 때 뷰어 링크 제공
- 결정: 저장된 개념의 확정을 물을 때 `viewer-link`로 이 프로젝트의 뷰어를 재사용하거나 브라우저 없이 띄우고 링크를 함께 보여준다. 서버는 `viewer-stop`으로 끌 때까지 유지한다. 새 개념은 저장 승인 뒤 검토 중으로 저장하고 검사 뒤 확정을 묻는다. 뷰어 최상단에 프로젝트 이름을 표시한다
- 이유: 사람이 확정 전에 실제 내용을 바로 보게 한다. 링크와 뷰어 실행은 승인이 아니다
- 정한 사람: 사용자 (구별값·포트 범위·종료 방식은 매니저 판단)
- 영향: human-owns-contract, viewer · engine · skill-author 롤, README, PRIVACY, infra, architecture

## 2026-11-18 · war-room 템플릿 1 → 3 반영
- 결정: roles/manager.md 공통 부분, config.json templateVersion, STATUS.md 절 설명, .gitignore의 war-room/.eval/을 갱신했다. 옮긴 사용자 문장은 0줄이고 프로젝트별 규칙은 유지했다
- 이유: armory 0.8.1의 새 war-room 규칙에 프로젝트 파일을 맞춘다
- 정한 사람: 사용자
- 영향: manager 롤, war-room 문서

## 2026-11-18 · 뷰어 곁 목록 전체 검색과 승인본 보관
- 결정: 곁 목록은 글자를 넣는 동안만 모든 묶음의 개념에서 걸러낸다. 승인본은 green→pending 편집 때 `docs/conceptpowers/concepts/.approved/<slug>.json`에 보관하고 커밋 대상으로 두며, green 복귀·개념 삭제 때 정리한다
- 이유: 평소 곁 목록의 짧음은 유지하면서 다른 묶음도 찾게 한다. git 이력 조회 대신 저장 방식을 사용자가 골랐다. `.alignment` 밖에 두어 정리할 때마다 거버넌스 삭제 질문이 뜨지 않게 했다
- 정한 사람: 사용자 (폴더 위치는 매니저 판단)
- 영향: engine · viewer · concept-steward 롤, list-filter · home-search · pending-diff 개념

## 2026-11-11 · main 허용 목록 보완 (2026-11-09 "main은 배포 전용" 결정에 추가)
- 결정: main 허용 목록에 PRIVACY.md · CONTRIBUTING.md · .gitignore를 더한다. 기준은 scripts/releaseSteps.mjs의 DEPLOY_ALLOWLIST다
- 이유: PRIVACY.md는 plugin.json privacyPolicyUrl이 main의 파일을 가리키고, CONTRIBUTING.md는 GitHub 저장소 첫 화면의 기여 안내로 쓰인다. 레드팀 #13에서 결정 로그와 코드가 어긋난 것이 드러남
- 정한 사람: release 롤 (2026-11-09 사용자 결정 범위 안), 매니저 기록
- 영향: release 롤, CONTRIBUTING.md

## 2026-11-09 · 기존 프로젝트는 locale이 비어 있으면 ko로 본다
- 결정: 새 init만 기본 en을 써 넣는다. 이미 초기화된 프로젝트의 init.json에 locale 값이 없으면 ko로 읽고 빈칸도 ko로 채운다
- 이유: 업데이트만으로 기존 사용자의 안내 언어가 소리 없이 바뀌지 않게 한다 (버린 대안: 전부 en + CHANGELOG 안내)
- 정한 사람: 사용자
- 영향: engine 롤 (src/schema/initConfig.ts, src/init/scaffold.ts)

## 2026-11-09 · main은 배포 전용, 개발은 develop
- 결정: main에는 배포 파일만 둔다(.claude-plugin · .codex-plugin · .agents · hooks · skills · dist(sourcemap 제외) · assets · src · README.md/README.ko.md · LICENSE · CHANGELOG · SECURITY · package.json). 테스트·기획 문서·war-room·이 저장소의 개념 데이터·CLAUDE.md는 develop에만 둔다. 릴리스는 develop에서 빌드해 허용 목록만 main에 커밋·태그한다. push는 사용자가 한다
- 이유: marketplace source "./"가 저장소 전체를 사용자 캐시에 복사해 개인·내부 문서가 배포되고, 디렉터리 심사의 파일 수·크기 기준에도 걸린다. src는 디렉터리 보안 스캔이 번들 대신 읽을 원본이라 main에 남긴다
- 정한 사람: 사용자
- 영향: release 롤, scripts/release*, plugin-version-sync 관련 개념

## 2026-11-09 · 영어 기본, 한국어는 번역본
- 결정: 사용자에게 보이는 문구·기본 locale·스킬 본문을 영어로 한다. 한국어는 locale ko로 계속 지원하고, 스킬 한국어판은 옆에 SKILL.ko.md(references도 *.ko.md)로 둔다. README.md/README.ko.md와 같은 방식
- 이유: 공식 디렉터리 사용자는 영어 사용자가 다수다
- 정한 사람: 사용자 (관련 개념 수정도 승인)
- 영향: engine · skill-author · viewer · concept-steward 롤

## 2026-11-09 · 훅·게이트와 엔진 코어를 engine 롤 하나로 합침
- 결정: 후보였던 hook-gate와 engine-core를 나누지 않고 engine 롤 하나로 둔다
- 이유: 최근 90일 동안 src/hooks를 고친 커밋 45개 중 25개가 엔진 코드도 함께 고쳤다. 나누면 한 일이 두 롤을 자주 오간다
- 정한 사람: 사용자 (매니저 제안 승인)
- 영향: roles/engine.md

## 2026-11-26 · 표식 생략 허용(allowUntagged)은 일반 코드에만
- 결정: init.json `allowUntagged`(기본 꺼짐, 사람만 켬)를 켜면 표식 없는 일반 코드 파일을 "없음"으로 친다. 검사 파일(testGlobs)은 허용에서 빠져 꺼진 때와 똑같이 다룬다
- 이유: 개념 concept-code-mapping 불변 규칙 "표식 생략 허용은 검사 파일에 미치지 않는다"
- 정한 사람: 사용자 (개념 예외 추가 승인). 검사 파일 판별 방식은 매니저 (STATUS 점검할 결정)
- 영향: engine (src/audit/gaps.ts, 게이트 2개, cli audit)

## 2026-11-26 · war-room 템플릿 4 → 8 반영
- 결정: templateVersion 8, PLACES.md 새로 만듦. 옮긴 사용자 문장 0개
- 정한 사람: 사용자
