# 결정 로그

> 되돌리기 어렵거나 나중에 "왜 이렇게 했지?"가 나올 결정만 적는다. 지금 상태를 보는 문서다. 이 프로젝트에 실제로 관련 있거나 영향을 주는 내용만 적고, 같은 내용은 최신 것만 남긴다. 이력은 git log에서 본다 (war-room 스킬 references/state-docs.md 0절). 여러 파일에 걸친 방향·한도·하지 않기로 한 것만 적고 (어디에 적는지는 0절 표), 새 항목은 위에 추가한다. 항목은 600바이트·4줄 안쪽, 파일은 8KB 안쪽이다. 쓰기 전에 같은 주제 항목을 grep으로 찾아 같거나 겹치면 옛 항목을 지금 유효한 규칙 전체로 고쳐 쓴다 (`references/state-records.md` 2절). 규칙이 문서·코드에 들어가면 항목을 지운다. `점검할 결정`에 걸린 항목은 점검이 끝날 때까지 지우지 않는다.

<!-- 형식
## YYYY-MM-DD · 결정 제목
- 결정: 무엇으로 정했나
- 이유: 왜 (버린 대안 포함)
- 정한 사람: 사용자 | <롤 id> (사용자 승인)
- 영향: 관련 롤·파일
-->

## 2026-12-24 · 지문 5판 계약 항목 (Phase 3)
- 결정: 5판 지문은 atomic·sync를 빼고 언어 무관 `ir`로 정규화하며 기능 문서도 지문을 둔다. 지문은 프로젝트 언어 설정을 받지 않는다(같은 문서는 어디서나 같은 지문). Phase 1·2는 4판 값을 바꾸지 않는다
- 이유: 2판에서 atomic·sync가 사라지고 ko·en 표기는 같은 뜻이어야 함. 계약 지문 항목 변경은 사람 승인 사항이라 위임받아 승인
- 정한 사람: 매니저(사용자 위임)
- 영향: src/drift/hash.ts, 문법 명세 10·13절, 계획 Phase 3

## 2026-12-24 · 판 맞추기 스킬 `migrate`
- 결정: 플러그인 갱신·재시작 뒤 프로젝트 문서를 설치판의 최신 판으로 맞추는 스킬을 둔다. 2판이 첫 대상이고, Phase 5에서 만들어 이 저장소 Phase 7을 첫 실행으로 한다
- 이유: 사용자 요청. 다른 프로젝트도 같은 절차로 옮기게
- 정한 사람: 사용자(요청), 매니저(설계, 위임)

## 2026-12-24 · 형식 표기 2판 세부와 배포 순서 (사용자 위임)
- 결정: 계획 6절 Q1~Q8은 권고안(언어별 예약어 표, 근거는 평문, `atomic` 삭제, 관계 칸도 참조 금지, 기능도 승인·지문 관리, 분류 feature는 behavior로). 설치판이 2판을 읽게 되는 중간 배포(Phase 6.5) 뒤에만 저장소 문서를 2판으로 옮긴다
- 이유: 사용자 "판단은 위임, 의도대로만". 설치판 1.27.1 훅은 작업 트리에 2판 개념이 하나라도 있으면 모든 커밋을 막음(계획 4-0)
- 정한 사람: 매니저(사용자 위임)

## 2026-12-24 · 형식 표기 2판: 개념은 모두 독립, 맞물림 묶음은 "기능"
- 결정: 개념은 다른 개념을 참조하지 않고 맞물림으로만 엮는다. 엮인 덩어리는 "기능"(기능 명세를 넓힘, 자기 상태 없음). 예약어·이름은 한국어, 전 영역 형식 표기, 플러그인 기능으로 제공, 기존 개념 전부 이전.
- 이유: 논문 방식. 2026-12-18 결정(영어 예약어, 비원자→원자 참조 허용, 개념 JSON 안 `sync`)을 사용자가 번복
- 정한 사람: 사용자
- 영향: [계획](../docs/specs/2026-12-18-formal-notation-and-followup-plan.md) 1·4·6절, 구현 전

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

## 2026-11-18 · 뷰어 곁 목록 전체 검색과 승인본 보관
- 결정: 곁 목록은 글자를 넣는 동안만 모든 묶음의 개념에서 걸러낸다. 승인본은 green→pending 편집 때 `docs/conceptpowers/concepts/.approved/<slug>.json`에 보관하고 커밋 대상으로 두며, green 복귀·개념 삭제 때 정리한다
- 이유: 평소 곁 목록의 짧음은 유지하면서 다른 묶음도 찾게 한다. git 이력 조회 대신 저장 방식을 사용자가 골랐다. `.alignment` 밖에 두어 정리할 때마다 거버넌스 삭제 질문이 뜨지 않게 했다
- 정한 사람: 사용자 (폴더 위치는 매니저 판단)
- 영향: engine · viewer · concept-steward 롤, list-filter · home-search · pending-diff 개념

## 2026-11-09 · main은 배포 전용, 개발은 develop
- 결정: main에는 배포 파일만 둔다(.claude-plugin · .codex-plugin · .agents · hooks · skills · dist(sourcemap 제외) · assets · src · README.md/README.ko.md · LICENSE · CHANGELOG · SECURITY · package.json). 테스트·기획 문서·war-room·이 저장소의 개념 데이터·CLAUDE.md는 develop에만 둔다. 릴리스는 develop에서 빌드해 허용 목록(scripts/releaseSteps.mjs DEPLOY_ALLOWLIST)만 main에 커밋·태그한다. push는 사용자가 요청할 때만 매니저가 한다
- 이유: marketplace source "./"가 저장소 전체를 사용자 캐시에 복사해 개인·내부 문서가 배포되고, 디렉터리 심사의 파일 수·크기 기준에도 걸린다. src는 디렉터리 보안 스캔이 번들 대신 읽을 원본이라 main에 남긴다
- 정한 사람: 사용자
- 영향: release 롤, scripts/release*, plugin-version-sync 관련 개념

## 2026-11-26 · 표식 생략 허용(allowUntagged)은 일반 코드에만
- 결정: init.json `allowUntagged`(기본 꺼짐, 사람만 켬)를 켜면 표식 없는 일반 코드 파일을 "없음"으로 친다. 검사 파일(testGlobs)은 허용에서 빠져 꺼진 때와 똑같이 다룬다
- 이유: 개념 concept-code-mapping 불변 규칙 "표식 생략 허용은 검사 파일에 미치지 않는다"
- 정한 사람: 사용자 (개념 예외 추가 승인). 검사 파일 판별 방식은 매니저 (STATUS 점검할 결정)
- 영향: engine (src/audit/gaps.ts, 게이트 2개, cli audit)
