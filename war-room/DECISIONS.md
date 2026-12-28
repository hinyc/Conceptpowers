# 결정 로그

> 지금 유효한 결정만 둔다: 여러 파일에 걸친 방향·한도·하지 않기로 한 것. 새 항목은 위에, 제목에 규칙이 드러나게 쓴다. 같은 주제는 옛 항목을 고치고, 코드·문서에 들어간 결정은 지운다 (이력은 git log). `점검할 결정`에 걸린 항목은 점검까지 남긴다. 통째로 읽지 말고 `grep -n '^## '`로 제목을 본 뒤 필요한 항목만 읽는다. 규칙: war-room 스킬 references/state-docs.md 0절, state-records.md 2절.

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
- 이유: 사용자 지시로 기본값만 바꾼다. 기존 설정은 덮어쓰지 않는다(human-owns-contract).
- 정한 사람: 사용자
- 영향: human-owns-contract, src/schema/initConfig.ts, src/init/scaffold.ts, skills·README

## 2026-12-16 · 롤별 모델: 판단이 무거운 롤 opus, 나머지 sonnet (effort 모두 high)
- 결정: concept-steward·engine·redteam-reviewer·skill-author는 opus, viewer·release는 sonnet. 승인(auto-approver) 에이전트는 opus. 임시 작업 에이전트는 sonnet. 특정 일에 사용자가 다른 모델을 말하면 따른다
- 이유: 규칙 해석·적대 검토에는 깊은 추론이 필요하다. 승인 등급은 human-owns-contract를 따른다.
- 정한 사람: 사용자(방향), 매니저(롤별 배분)
- 영향: war-room/roles/*.md, 승인 단계 (앞 결정 "모두 sonnet high"를 대체)

## 2026-12-16 · autoApprove 켜짐이면 묻지 않고 고친 뒤 표시
- 결정: 기존 개념 일괄 정비(사용자 승인). 켜짐이면 개선점·근거 있는 새 규칙·기준 문서로 옮겨 적기·경계 판정까지 먼저 하고 끝 보고에 표시(새로 지은 규칙·옮겨 적은 줄·정한 경계). 사람 몫(green끼리 충돌·설정·스냅샷·기밀·삭제·.alignment 손편집)만 묻는다. 기준 문서는 AI가 쓴다('사용자가 직접 작성' 표시 없앰)
- 정한 사람: 사용자
- 영향: skills/scan·update-concepts·auto, human-owns-contract 등 개념, src/i18n 씨앗

## 2026-11-18 · 뷰어 곁 목록 전체 검색과 승인본 보관
- 결정: 곁 목록은 글자를 넣는 동안만 모든 묶음의 개념에서 걸러낸다. 승인본은 green→pending 편집 때 `docs/conceptpowers/concepts/.approved/<slug>.json`에 보관하고 커밋 대상으로 두며, green 복귀·개념 삭제 때 정리한다
- 이유: 평소 목록은 짧게 유지한다. 사용자가 승인본 저장을 선택했고, 정리 시 삭제 확인을 피하려고 `.alignment` 밖에 둔다.
- 정한 사람: 사용자 (폴더 위치는 매니저 판단)
- 영향: engine · viewer · concept-steward 롤, list-filter · home-search · pending-diff 개념

## 2026-11-09 · main은 배포 전용, 개발은 develop
- 결정: `develop`에서 개발·빌드한다. 릴리스 때만 `scripts/releaseSteps.mjs`의 `DEPLOY_ALLOWLIST`를 따라 `main`에 커밋·태그한다. 매니저는 사용자 요청이 있을 때만 push한다.
- 이유: `source: "./"`가 저장소 전체를 캐시에 복사하므로 내부 자료를 제외한다. `src`는 보안 검사에 필요하다.
- 정한 사람: 사용자
- 영향: release 롤, scripts/release*, plugin-version-sync 관련 개념

## 2026-11-26 · 표식 생략 허용(allowUntagged)은 일반 코드에만
- 결정: init.json `allowUntagged`(기본 꺼짐, 사람만 켬)를 켜면 표식 없는 일반 코드 파일을 "없음"으로 친다. 검사 파일(testGlobs)은 허용에서 빠져 꺼진 때와 똑같이 다룬다
- 이유: 개념 concept-code-mapping 불변 규칙 "표식 생략 허용은 검사 파일에 미치지 않는다"
- 정한 사람: 사용자 (개념 예외 추가 승인). 검사 파일 판별 방식은 매니저 (STATUS 점검할 결정)
- 영향: engine (src/audit/gaps.ts, 게이트 2개, cli audit)
