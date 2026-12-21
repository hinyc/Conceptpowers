> 이 문서는 `references/settle.md`의 한국어 번역본이다. 도구는 영어 원본을 따른다. 어긋나면 원본이 맞다.

# 개념 업데이트 — D. red 승인 · G. pending 재검사·정착 (references/settle.md)

이 파일은 `conceptpowers:update-concepts`가 계기 D와 G에서 읽는다 — 개념 본문을 바꾸지 않는 두 상태 전환이다.
공통 마무리와 금지 사항은 스킬의 `SKILL.md`에 있다.

## D. red 개념 승인 (red → green)

전수 스캔에서 자동으로 추론한 제안을 포함해 🔴 red 개념에 이 절차를 쓴다. 자동 승인이 켜져 있으면 별도의 승인
에이전트가 이번 작업에서 쓰거나 고친 개념을 확인할 수 있다. 작성한 에이전트는 자기 작업을 승인하지 않는다.
그 외에는 사용자가 승인을 요청하고 확인해야 한다. pending 개념에는 G 절차를 쓴다.

1. `references/consistency.md`를 먼저 실행한다(비교 대상은 `compare-scope`로 정하고 `--compared`로 증빙) — green이
   red보다 우선하고, green↔green 충돌은 스위치가 켜져 있어도 사용자에게 돌아간다. 충돌이 남아 있으면 승인하지 않는다.
2. 사용자가 직접 확인하겠다고 요청하면 자동 승인이 켜져 있어도 사용자 확인 절차를 따른다. 이때 `SKILL.md`의
   「뷰어 링크 절차」에 따라 검사 결과를 보여 주고 개념 내용을 확인받는다. 사용자가 확인하거나 별도의 승인
   에이전트가 통과시키기 전에는 red를 유지한다.
3. `node "<cli>" approve --root . <slug>` (품질 최소치 + 신선한 pass 증빙이 없으면 엔진이 거부한다). 승인
   에이전트는 `--by auto-approver`도 적는다 — `--by`를 빼면 사용자 본인의 기록이다.
   - 수동 대안(사용자가 직접 할 때만): JSON의 `status`를 `green`으로 고친 뒤 `node "<cli>" render --root .`, 충돌 기록이 있었으면
     `node "<cli>" resolve-conflict <slug> --root .`. **되돌리기(green → red)**는 같은 절차에 `status: red` —
     역시 사용자 요청 시에만. 에이전트가 Edit/Write로 개념 파일을 쓰면 편집 권한 확인이 뜬다(Bash로 쓰면 뜨지 않는다) — 어느 경우든 사용자가 승인한 변경일 때만 진행한다.
4. 결과를 보고한다. 수정하거나 재표시한 다른 red 개념이 있으면 함께 알린다.

## G. pending 재검사·정착

🟡 pending 개념(사람이 쓴 초안 또는 고쳐진 개념)을 다시 검사해 정착시킨다. **본문은 손대지 않는다.**

1. `node "<cli>" compare-scope <slug> --root .`로 비교 대상을 정하고, 그 범위로 `references/consistency.md`를 실행해
   `attest-consistency --compared <compared>`로 증빙을 남긴다.
2. 통과 → `SKILL.md`의 「정착 경로」로 정착한다(스위치 꺼짐: 뷰어 링크와 함께 묻고 `node "<cli>" settle <slug> --root .`;
   켜짐: 승인 에이전트가 `settle <slug> --by auto-approver` — 단 이번 작업에서 쓰거나 고친 개념만이며, 손대지 않은
   pending은 여전히 사용자의 확인을 기다린다). 충돌 → `note-conflict`로 사유를 남기고 pending에 둔 채 사용자에게
   수정/분리를 묻는다(그 수정은 `references/edit.md`). 이미 **green**인 두 개념 사이의 충돌은 언제나 사용자가 푼다.
