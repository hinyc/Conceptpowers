# 시행착오 · 롤 문서 개선 후보

> 같은 실수를 막는 데 필요한 첫 실수만 한 줄로 적는다. 두 번째면 롤 파일에 넣고 지운다. 30일 지난 항목은 지운다 (이력은 git log). 찾는 말로 grep해 읽는다. 규칙: war-room 스킬 references/state-docs.md 0절, state-records.md 3절.

<!-- 형식
## YYYY-MM-DD · <롤 id> · 한 줄 요약
- 겪은 일: 무엇이 안 됐나
- 원인·해결: 
- 롤 문서 반영 후보: roles/<id>.md 의 어느 절에 무엇을 (없으면 생략)
-->

## 2026-12-24 · engine · 빌드·zsh 함정
- 겪은 일: build가 serve.mjs도 굽고, zsh `$F`는 안 쪼개져 prettier 오판
- 원인·해결: 산출물은 기준에 허용, 목록은 xargs
