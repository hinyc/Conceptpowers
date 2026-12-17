> 이 문서는 `references/new-concept.md`의 한국어 번역본이다. 도구는 영어 원본을 따른다. 어긋나면 원본이 맞다.

# 개념 업데이트 — B. 새 개념 정의 (references/new-concept.md)

이 파일은 `conceptpowers:update-concepts`가 계기 B에서 읽는다. 공통 마무리와 금지 사항은 스킬의 `SKILL.md`에 있다.

- **실행 전 reference 확인(필수)**: `reference/`가 비어 있으면(파일 없음 + `paths.md` 항목 없음 — 존재 확인만)
  "reference/ 폴더가 비어 있습니다. 이대로 진행하면 코드·UI만 근거로 개념 후보를 뽑게 됩니다. 용어집·PRD·
  외부 명세가 있다면 지금 넣는 것이 정의 품질에 좋습니다." → ① 그냥 진행 ② 파일을 넣을 테니 잠시 중단
  ③ 바깥 경로 등록(`references/register-path.md`)을 묻는다. 조용히 건너뛰지 않는다. 넘겨준 스킬(`scan`·`auto`)이
  이 세션에서 이미 같은 질문을 했으면 다시 묻지 않고 그 답을 따른다.
- 사용자가 개념/주제를 **이미 말했으면** `references/define.md`의 단일 흐름.
- 말하지 않았으면 묻는다: ① 전체 일괄 정의(`references/batch.md`) ② 특정 개념 하나(단일 흐름).
- 저장 전 **중복 확인**과 **자격 관문**(define.md)을 반드시 거친다 — 목적이 같은 개념이 있으면 새로 세우지 않고
  그 개념을 `references/edit.md`로 넓힌다.
- 저장 승인과 정착 확정은 별개다: 개념을 `pending`으로 저장하고 검사한 뒤에야 `SKILL.md`의 「정착 경로」로 정착한다 —
  자동 승인 스위치가 꺼져 있으면 뷰어 링크와 함께 사용자에게 묻고, 켜져 있으면 승인 에이전트에게 넘긴다
  (define.md step 6-9, 또는 batch.md의 checkpoint 2-3).
- 개념은 `SKILL.md`의 「개념 모양」대로 쓴다. 규칙은 결과만 말한다 — 어떻게 만들거나 조작하는지, 다른 규칙에서
  이미 나오는 것, 여러 기능에 공통인 정책은 적지 않고, 참고자료에서 읽은 세부(요청 필드·값·화면 흐름)를 규칙으로
  옮기지 않는다(`references/define.md` 품질 자가점검의 「결과만」). 이미 있는 개념 사이의 되풀이를 합치려면 `conceptpowers:dedupe`로 넘긴다.
- 기능 명세(`features/`)가 없으면 함께 만든다(define.md step 1) — 개념은 기능이 가리켜야 지식 지도에 연결된다.
