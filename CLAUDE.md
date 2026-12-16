# Conceptpowers — 개발 노트

- 엔진: `src/` (TS, ESM). 빌드 `pnpm build` → `dist/`.
- 훅은 `dist/hooks/*.js`를 직접 실행하므로 **배포 전 빌드 필수**.
- 테스트: `pnpm test` (vitest, 80%+).
- 스키마 변경 시 `src/schema/concept.ts`와 뷰어/감사 영향 확인.
- `version-sync`는 같은 버전이면 no-op(`skipped: up-to-date`). 이 저장소는 `assets/`가 설치판보다 앞서므로
  `--force` 재생성은 로컬 `assets/` 수정을 되돌린다 — `--force`는 사용자가 명시 요청할 때만.
- 기준 문서(baseline, `docs/conceptpowers`)는 `update-concepts` 흐름으로만 바꾼다(흐름 밖 임의 수정 금지). `edit-concept`로 고치면
  green→pending으로 내려가고, 정합성 검사 재통과(증빙 기록) 뒤 `settle`로 green에 재정착한다. 이 저장소는 autoApprove 켜짐이라 개념을 쓴 에이전트와 다른
  승인 에이전트(opus)가 `--by auto-approver`로 정착시키고, 바뀐 목록을 끝 보고에 보인다. green끼리 충돌, init.json·설정, 참고자료 스냅샷·기밀, 개념 삭제,
  `.alignment` 손편집은 사람 몫이다 (CLI `approve`는 red 전용).

# git 관련 동작 (commit, push 등)

- hinyc 계정으로 전환 후 진행
- 동작완료후 이전 계정으로 복구
