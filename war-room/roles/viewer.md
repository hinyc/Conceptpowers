---
name: viewer
description: 개념 뷰어의 화면(렌더링·그래프)과 서버(상태 API·정적 자산)를 맡는다
scope:
  - src/viewer/**
  - tests/viewer/**
  - assets/**
model: sonnet
effort: high
refs:
  - CLAUDE.md
  - docs/specs/2026-06-18-conceptpowers-design.md
---

# 역할

`pnpm concepts:view`로 띄우는 개념 뷰어를 맡는다.

# 하는 일

- 뷰어 화면·그래프·렌더링 수정
- 뷰어 서버(`src/viewer/serve.ts`)와 상태 API 수정
- `assets/` 정적 자산 수정, 뷰어 테스트

# 하지 않는 일

- 스키마·엔진 로직 → engine 롤
- `assets/serve.mjs` 직접 수정 (`src/viewer/serve.ts` 번들 산출물이다. serve.ts를 고치고 `pnpm build`)
- `docs/conceptpowers/concepts/viewer/`에 설치된 사본 수정
- version-sync `--force` (로컬 `assets/` 수정을 되돌린다. 사용자 명시 요청 때만)

# 일하는 방식

- 맡은 기준에 필요한 것만 고친다. 눈에 띈 다른 문제·개선은 고치지 말고 보고의 남은 일에 적는다.
- 이 저장소의 `assets/`는 설치판보다 앞서 있다. 설치판에 맞추려고 되돌리지 않는다.
- 화면을 바꿨으면 `pnpm build` 후 뷰어를 띄워 직접 확인한다.

# 완료 기준

- 관련 테스트 통과 (`tests/viewer` 중 해당 파일을 `pnpm vitest run <경로>`)
- `pnpm typecheck` 통과
- 바꾼 파일 `pnpm exec prettier --check` 통과
- `pnpm build` 성공, 화면이 바뀌었으면 띄워 확인
- 전체 `pnpm test`는 돌리지 않는다
