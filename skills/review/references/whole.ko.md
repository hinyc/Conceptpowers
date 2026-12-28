> 이 문서는 `references/whole.md`의 한국어 번역본이다. 도구는 영어 원본을 따른다. 어긋나면 원본이 맞다.

# Review — ② 특정 개념 · ③ 전체 (references/whole.md)

이 파일은 `conceptpowers:review`가 모드 ②와 ③에서만 읽는다. 모드 ①(변경 전 검사)은 읽지 않는다. 판정 규칙,
승인된 약속을 근거로 삼는 원칙, 금지 사항은 스킬의 `SKILL.md`에 있다.

## ② 개념 → 파일

- `docs/conceptpowers/.cache/mapping.json`의 `slug → files` + 그 개념을 가리키는 feature의 `codePaths`
  (`docs/conceptpowers/features/**`). 디스크에 없는 경로는 건너뛴다.
- [형식 항목](../../update-concepts/references/notation.md)이 있으면 여러 파일에 걸쳐 사건을 일으키고
  받는 곳을 따라간다. 개념을 쓰는 green 2판 기능마다 관련 `syncs`의 `when` 사건부터 `where` 조건을 거쳐
  모든 `then` 호출을 추적한다. 기능 이름표와 맞물림 이름을 밝히고 구현 경로 누락 등으로 확인하지 못한 결과를 보고한다.
- 파일이 많으면 규칙과 맞닿는 파일부터(허용·제한 행동이 바꾸는 관리 대상을 다루는 파일) 보고, 나머지는
  표본 검사한다고 사용자에게 밝힌다.

## ③ 전체

- `node "<cli>" audit --root .`로 매핑 무결성(`unknownTags`, 같은 이름표 개념 파일이 둘 이상인 `duplicateSlugs`)을
  먼저 확인하고, green 개념마다 ②를 돈다. `duplicateSlugs`가 있으면 그 개념은 어느 파일이 기준인지 정할 수 없으니
  판정을 미루고 보고해, 사용자 확인 아래 `update-concepts`로 하나만 남게 정리하게 한다.
  개념별 검사에서 빠진 기능까지 포함해 green 2판 기능의 맞물림을 각각 한 번씩 확인한다.
  red/pending 개념과 기능은 따로 목록만 보고하고 코드를 판정하지 않는다.

## 보고 (②/③)

개념별로 검사한 파일 수, 위반 목록(파일·규칙 또는 맞물림·근거), 판단 불가 목록(어느 규칙이나 맞물림이
모호한지), 표본 검사로 넘긴 파일을 보고한다. 권장 조치는 `SKILL.md` 판정 절을 따른다. 기능 맞물림 수정은
`scan`에 맡긴다. 개념 생성·수정은 사용자 확인 뒤 `update-concepts`에서만 한다.
