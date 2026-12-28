> 이 문서는 `SKILL.md`의 한국어 번역본이다. 도구는 영어 원본을 따른다. 어긋나면 원본이 맞다.

# 문서의 표기 판 맞추기

거버넌스가 켜진 프로젝트에서 사용자가 명시적으로 요청할 때만 실행한다. 세션 안내, 플러그인 갱신, `conceptpowers:auto`의 진단은 이전을 권하는 데 그친다. 약속의 뜻과 범위를 유지한다. 코드·태그·매핑·설정은 그대로 둔다. 보고는 프로젝트 언어로 한다. 프로젝트 루트에서 **세션 시작 때 안내된 설치판 CLI**를 `<cli>`로 쓴다.

## 쓰기 전 확인

`git rev-parse HEAD`를 기록한다. 차례로 확인하고 처음 맞지 않는 곳에서 멈춘다.

1. `conceptpowers:conceptpowers-update` 1단계대로 설치판과 공개 최신판을 견준다. 네트워크가 끊겼으면 알리고 계속한다. 설치판이 뒤처졌으면 그 스킬에 확인과 갱신을 맡기고 모든 세션을 다시 열 때까지 멈춘다.
2. `node "<cli>" notation-status --root .`를 실행한다. `engine.notation`(대상 표기 판), `engine.contractHash`(대상 지문 판), `engine.version`이 있어야 한다. 명령이 없으면 멈춘다. 옛 훅은 새 판 문서 하나만 생겨도 모든 커밋을 막을 수 있다.
3. 세션의 `Conceptpowers v<버전>` 줄과 `engine.version`을 설치 기록과 대조한다.
   - Claude Code — `~/.claude/plugins/installed_plugins.json`에서 이 환경의 `conceptpowers@conceptpowers-dev` 항목을 읽는다.
   - Codex — `codex plugin list --marketplace conceptpowers-dev --json`을 실행한다. `installed` 목록에서 `pluginId`가 `conceptpowers@conceptpowers-dev`인 항목의 `installed`와 `enabled`를 확인하고 `version`을 읽는다. 갱신 뒤에는 `/hooks`에서 훅 신뢰 상태도 확인한다.
   - 판 줄이 없거나 판이 다르거나 훅이 꺼져 있으면 멈춘다. 필요하면 사용자가 훅을 다시 신뢰하게 하고 다른 작업 트리를 포함한 모든 세션을 다시 연 뒤 `conceptpowers:migrate`를 다시 부르도록 안내한다. 플러그인 명세의 버전 숫자만으로는 훅 호환성을 확인할 수 없다.
4. 아래 이어 가기 예외 외에는 `git status --porcelain` 출력이 비어 있어야 한다.
5. `pending`과 `red`가 비어 있어야 한다. 이전과 무관한 미정착 항목이 있으면 자동 승인이 켜져 있어도 멈춘다. `conceptpowers:update-concepts` 계기 G(노랑)나 D(빨강)로 사람이 먼저 확인한다.

`concepts.outdated`(판 표시 없는 평문 포함), `features.outdated`, `baselines.byVersion`, `openDrift`를 보인다. 시작 때 열린 어긋남 목록을 검토용으로 기억한다. 열린 어긋남만 있으면 이전할 수 있다. 옮길 문서가 없으면 끝나지 않은 묶음이 있는지 확인하고 남은 문제만 보고한다. 파일은 다시 쓰지 않는다.

## 묶음 계획 한 번에 확인

사용자가 고른 이름표와 제외 범위를 지킨다. 사용자나 프로젝트가 정한 순서가 없으면 묶음 폴더, 이름표 순으로 정렬한다. 한 묶음은 개념 최대 8개와, 그때까지 쓰는 개념이 모두 새 판이 되는 대상 기능으로 짠다. 기능만 남았을 때도 바로 옮길 수 있는 기능을 포함한다. 막힌 기능은 미루고 까닭을 알린다.

계획을 보이면서 **함께 커밋하는 모든 사람과 다른 작업 환경**이 대상 판을 지원하는지, 묶음마다 누가 커밋할지(에이전트 또는 사용자) 함께 묻는다. 호환성을 확인하지 못하면 멈춘다. 사용자가 직접 커밋하면 커밋 차례마다 기다렸다가 결과를 확인하고 계속한다.

## 한 묶음 옮기기

1. **고치기 전에 후보 모으기.** 개념별로 `node "<cli>" notation-draft <slug> --root .`를 실행한다. JSON을 `slug`, `from`, `language`, `resultName`별로 들여써서 보인다. `draft`와 `plain`, `untranslated`, `references`, `syncs`, `removed`, `issues`를 구분한다. 뒤 묶음의 기능까지 고려해 원래의 상호작용과 맞물림 후보를 보존한다. 이어 갈 때는 시작 커밋에서 되찾는다.
2. **개념.** 이름표와 초안을 `conceptpowers:update-concepts` 계기 C로 넘긴다. [수정 절차](../update-concepts/references/edit.md)와 [표기 안내서](../update-concepts/references/notation.md)를 따른다. 모든 결격을 풀고 평문 규칙을 형식으로 옮긴다. 판정에는 이름을 붙이고 `plain: 이름: 기준` 줄을 둔다. 존재 이유는 평문으로 유지하고 분류 `feature`는 `behavior`로 바꾼다. `relations.related`를 비운다. 다루지 않는 범위는 다른 개념 이름 없이 설명하고, 외부 상태는 행동 입력으로 받으며, 개념을 잇는 동작은 기능으로 옮긴다. 예를 들어 글과 댓글은 각각 자기 삭제만 다룬다. “글을 지우면 댓글도 지운다”는 둘을 쓰는 기능에 둔다. 수정 스킬이 바뀐 칸만 담아 `node "<cli>" edit-concept <slug> --file <patch>`로 적용한다.
3. **기능.** `node "<cli>" notation-draft --feature <slug>`를 실행한다. `draft`, `interactions`, `missing`, `untranslated`를 앞서 모은 후보와 대조한다. 기존 경로와 개념 연결은 유지한다. 목적, 부르는 이름, 근거를 갖춘 맞물림, 작동 원리 장면을 채운다. 연결을 담을 기능이 없으면 새로 만든다. `node "<cli>" feature --file <file>`로 온전한 기능 기록을 쓴다. 검사의 결격을 모두 해결한다.
4. **최종 범위 확인.** `node "<cli>" compare-scope <slug>`가 돌려준 범위와 대조하고 실제 판정으로 `node "<cli>" attest-consistency <slug> --result <result> --compared <compared>`를 실행한다. `pass` 또는 `conflict` 하나를 쓰고 `compared` 문자열은 출력 그대로 넘긴다(`all` 또는 `feature:<slug>` 등을 포함한 쉼표 구분 목록). 기능은 두 명령에 `--feature`를 더하고 이름표에 접두사를 붙이지 않는다. 내용이 바뀌거나 범위가 늘면 다시 검사한다. 정합성을 통과하고 개념마다 `node "<cli>" quality <slug>`를 통과해야 한다.

## 승인과 증빙

`conceptpowers:update-concepts`의 정착 경로를 따른다. 초록끼리 충돌, 근거가 전혀 없는 규칙, 삭제, 설정, 참고자료 기준선·기밀, `.alignment` 기록 손편집은 사람 몫이다. `.alignment`를 직접 고치지 않는다.

- **자동 승인 켜짐(기본).** 쓴 쪽은 이번 작업에서 바꾼 기록만 별도 승인 에이전트(가장 깊은 추론)에 넘긴다. 승인 쪽은 비교 범위, 품질, 증빙 신선함을 확인한 뒤 정착·승인과 아래 두 증빙 명령에 `--by auto-approver`를 붙인다. 거부되면 쓴 쪽으로 돌려보낸 뒤 다시 검사한다. 표시를 빼서 우회하지 않는다.
- **꺼짐.** 한 묶음을 뷰어 링크와 함께 한 목록으로 보인다. 정착과 증빙은 사람이 명시적으로 확인해야 한다. 위 표시는 뺀다. 확인하지 못한 항목이 하나라도 있으면 커밋하지 않고 멈춘다.

노랑은 `node "<cli>" settle <slug>`로 정착한다. `node "<cli>" approve <slug>`는 빨강에만 쓴다. 기능은 `--feature`를 붙이고 쓰는 개념이 모두 초록이 된 뒤에만 승인한다. 기존 옛 판 기능도 처음 옮기면 빨강으로 시작한다.

지문이 바뀐 개념마다 연결 코드와 테스트를 확인한다. 이미 어긋남이 열려 있었으면 `conceptpowers:review`의 판정을 먼저 받아 근거로 적는다. 뜻이 같다고 단정하지 않는다. 코드를 고칠 필요가 없으면 `node "<cli>" attest-no-code <slug> --note "<까닭>"`를 남긴다. 테스트에 영향이 없으면 검토한 경로를 쉼표로 구분해 `node "<cli>" attest-test-review <slug> --result no-impact --tests <paths> --note "<까닭>"`를 남긴다. 실제로 고쳤거나 테스트가 없으면 사유와 함께 각각 `updated`, `no-tests`로 기록한다. 옛 판 기능은 결산 때 처음 기준선이 생긴다.

뜻이 바뀌어 코드를 고쳐야 하면 멈춘다. 코드 담당이 고쳐 같은 묶음에 담을지, 그 개념과 그 개념을 쓰는 기능을 뺄지 사용자가 고른다.

## 묶음마다 커밋 두 번

1. 이 묶음 문서·증빙·정착 기록과 이 묶음에서 생성됐음을 검증한 Git 추적 대상 뷰어 파일만 스테이징한다. `git add`와 `git commit`은 따로 실행한다. 제목에 `[migrate v<edition>]`을 넣고 `<edition>`에 `engine.notation`을 쓴다. 문지기가 막으면 같은 묶음에서 원인을 고친다. 우회하지 않는다.
2. 커밋 뒤 결산 결과를 확인한다. `git diff HEAD -U0 -- docs/conceptpowers/concepts/.alignment/alignment.lock.json`의 새 지문 줄도 확인한다. 새 지문은 `engine.contractHash`로 시작해야 한다. 결산이 없거나 옛 지문이 새로 기록됐으면 기록을 커밋하기 전에 멈춘다. 잘못 생성된 변경을 분리해 허락을 받아 그것만 복구하고 훅 판을 다시 확인한 뒤 세션을 다시 연다. 올바르게 생성된 기준선과 이력만 따로 커밋한다. 깨끗한 작업 트리에서 다음 묶음으로 간다.

## 이어 가기와 마무리

별도 상태 파일 없이 Git과 문서 상태를 쓴다. 선행 조건 1~3을 다시 확인한다. 처음 기록한 HEAD가 있으면 그대로 쓴다. 없으면 `git log --first-parent --format="%H %s"`에서 제목에 `[migrate v<edition>]`이 들어 있는 커밋을 찾는다. 묶음별 문서 변경과 결산 이력으로 이번 작업의 첫 묶음을 확인하고 그 부모를 시작 커밋으로 쓴다. 이전 작업의 같은 표시는 제외한다. 시작점을 확인할 수 없으면 추측하지 말고 확인을 요청한다.

- 작업 트리가 깨끗하면 남은 옛 판 문서로 묶음을 다시 짠다.
- 깨끗하지 않으면 끊긴 묶음의 개념 문서·기능·`.alignment`만 바뀐 경우에 한해 이어 간다. 개념 폴더의 뷰어 생성물도 이 묶음에서 생성됐음을 확인한 것만 포함한다. 해당 폴더 안이라도 **관련이 없거나 출처가 불분명한 변경이 하나라도 있으면** 선행 조건 4에서 멈춘다. 결산 기록만 남았으면 검증하고 먼저 커밋한다. 앞 세션이 남긴 새 판 노랑·빨강은 정합성 검사부터 다시 하고 자동 승인이 켜져 있어도 **사람이 확인한다**. 무관한 문서나 옛 판의 노랑·빨강은 여전히 이전을 막는다.

`notation-status`를 다시 실행한다. 명시적으로 뺀 것 외에 옛 판 문서가 없고 노랑·빨강이 없어야 한다. 뺀 문서의 열린 어긋남 외에는 기준선이 최신이어야 한다. `node "<cli>" quality --root .`에서 `failed: 0`, `node "<cli>" drift --root .`에서 제외 범위 밖 어긋남 0건, `git status --porcelain`에서 빈 출력을 확인한다. 미달한 항목을 분명히 보고한다.

`node "<cli>" changed --since <start> --root .`로 개념을, `git diff --name-status <start> HEAD -- docs/conceptpowers/features/`로 기능을 확인한다. 개념·기능마다 바뀐 까닭 한 줄을 보인다. 새 기능, 뺀 문서와 이유, **새로 지은 규칙**, **옮겨 적은 줄**, **정한 경계**를 표시한다. 새 맞물림은 `conceptpowers:review`, 되풀이된 규칙이나 맞물림은 `conceptpowers:dedupe`, 개념 기준까지 바뀌었으면 `conceptpowers:scan` 재구성을 권한다.
