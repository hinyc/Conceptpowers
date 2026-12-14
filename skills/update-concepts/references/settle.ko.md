> 이 문서는 `references/settle.md`의 한국어 번역본이다. 도구는 영어 원본을 따른다. 어긋나면 원본이 맞다.

# 개념 업데이트 — D. red 승인 · G. pending 재검사·정착 (references/settle.md)

이 파일은 `conceptpowers:update-concepts`가 계기 D와 G에서 읽는다 — 개념 본문을 바꾸지 않는 두 상태 전환이다.
공통 마무리와 금지 사항은 스킬의 `SKILL.md`에 있다.

## D. red 개념 승인 (red → green)

사람이 쓴 개념은 여기로 오지 않는다(pending → green은 `settle`로, 정합성 검사 증빙과 `SKILL.md` 「정착 경로」의 확인을
거쳐 정착). 전수 스캔이 **자동 추론**한 🔴 red를 사용자가 검토하고 승인을 요청했을 때만 — 또는 자동 승인 스위치가 켜져
있을 때 승인 에이전트가 이번 작업에서 쓰거나 고친 red를 승인할 때만(손대지 않은 red는 안 된다):

1. `references/consistency.md`를 먼저 실행한다(비교 대상은 `compare-scope`로 정하고 `--compared`로 증빙) — green이
   red보다 우선하고, green↔green 충돌은 스위치가 켜져 있어도 사용자에게 돌아간다. 충돌이 남아 있으면 승인하지 않는다.
2. 스위치 꺼짐(또는 사용자가 요청한 경우): 검사 결과를 보이고 `SKILL.md`의 「뷰어 링크 절차」로 이 내용을 승인할지
   사용자에게 확인한다. 이 흐름은 사용자가 요청했기 때문에 있는 것이며, 확인하지 않으면 개념은 red에 머문다. 스위치
   켜짐 + 이번 작업에서 손댄 개념: 이 단계는 승인 에이전트가 스스로 한다.
3. `node "<cli>" approve --root . <slug>` (품질 최소치 + 신선한 pass 증빙이 없으면 엔진이 거부한다). 승인
   에이전트는 `--by auto-approver`도 적는다 — `--by`를 빼면 사용자 본인의 기록이다.
   - 수동 대안(사용자가 직접 할 때만): JSON의 `status`를 `green`으로 고친 뒤 `node "<cli>" render --root .`, 충돌 기록이 있었으면
     `node "<cli>" resolve-conflict <slug> --root .`. **되돌리기(green → red)**는 같은 절차에 `status: red` —
     역시 사용자 요청 시에만. 에이전트가 Edit/Write로 개념 파일을 쓰면 편집 권한 확인이 뜬다(Bash로 쓰면 뜨지 않는다) — 어느 경우든 사용자가 승인한 변경일 때만 진행한다.
4. 결과를 보고한다: 이제 green이며, 밀려난 red 개념이 있으면 수정/재표시됐음을 함께 알린다. 승인은 **사용자
   요청이 있을 때만** — 자기 변경을 통과시키려고 승인하지 않는다.

## G. pending 재검사·정착

🟡 pending 개념(사람이 쓴 초안 또는 고쳐진 개념)을 다시 검사해 정착시킨다. **본문은 손대지 않는다.**

1. `node "<cli>" compare-scope <slug> --root .`로 비교 대상을 정하고, 그 범위로 `references/consistency.md`를 실행해
   `attest-consistency --compared <compared>`로 증빙을 남긴다.
2. 통과 → `SKILL.md`의 「정착 경로」로 정착한다(스위치 꺼짐: 뷰어 링크와 함께 묻고 `node "<cli>" settle <slug> --root .`;
   켜짐: 승인 에이전트가 `settle <slug> --by auto-approver` — 단 이번 작업에서 쓰거나 고친 개념만이며, 손대지 않은
   pending은 여전히 사용자의 확인을 기다린다). 충돌 → `note-conflict`로 사유를 남기고 pending에 둔 채 사용자에게
   수정/분리를 묻는다(그 수정은 `references/edit.md`). 이미 **green**인 두 개념 사이의 충돌은 언제나 사용자가 푼다.
