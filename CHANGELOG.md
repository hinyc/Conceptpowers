# Changelog

All notable changes to Conceptpowers are recorded here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/).

Versions before 1.14.0 are not summarized here; see the git history and tags.

## [Unreleased]

## [1.30.0] - 2026-12-28

### 추가

- 뷰어에서 개념의 목적을 첫 문장과 보충 설명으로 나눠 볼 수 있다. 편집할 때 첫 줄에 핵심을 쓰고 필요에 따라 문제·위험·기대 효과를 한 줄씩 덧붙인다. 기존 평문은 그대로 표시한다.
- `edit-concept`로 홈 검색용 별칭을 바꿀 수 있다. 패치에 `aliases` 목록 전체를 넣고, 모두 지우려면 빈 배열을 넣는다. 별칭만 바꿔도 확정된 개념은 다시 승인을 받아야 한다.

### 변경

- 홈 검색과 곁 목록 검색의 규칙을 ‘범위별 검색’으로 통합했다. 홈에서는 개념·기능·파일 경로를 찾고, 곁 목록에서는 읽던 본문을 유지한 채 모든 묶음의 개념을 찾는다.
- 코드 검토와 레드팀의 위반 판정, 테스트 시나리오 작성에 승인된 개념 규칙과 승인된 2판 기능의 맞물림을 근거로 쓴다. 맞물림을 검사할 때도 테스트 파일에 대상 개념의 `@concept` 표식을 남긴다.

### 업그레이드 안내

- 새 세션 안내와 커밋 검사 메시지를 적용하려면 플러그인을 업데이트하고 세션을 다시 연다. Codex에서는 `/hooks`에서 변경된 훅의 신뢰 상태를 확인한다.

## [1.29.0] - 2026-12-28

### 추가

- 2판 기능 문서에 목적, 쓰는 개념과 부르는 이름, 맞물림, 작동 원리를 기록한다. 기능마다 사건과 조건, 뒤따르는 행동을 검사하고 승인본과 비교할 수 있다.
- 뷰어에서 기능 제목을 누르면 상세 화면이 열린다. 개념 화면에서는 그 개념이 참여하는 맞물림을 확인하고 2판 문서의 언어와 작동 원리를 편집할 수 있다.
- `notation-status`로 옛 판 문서와 기준선, 승인 대기, 열린 어긋남을 확인한다. `notation-draft --feature <slug>`는 기능의 이전 초안을 보여 준다. 두 명령 모두 파일을 바꾸지 않는다.
- 세션을 시작할 때 실행 중인 플러그인 버전과 옛 판 문서 수를 알린다. 문서 이전은 선택 사항이다. 요청하면 `conceptpowers:migrate`가 개념과 기능을 묶음별로 옮기고 확인한다.

### 변경

- 계약 지문 5판으로 2판 기능의 변경도 추적한다. 기존 3·4판 지문과 증빙을 대조하며, 미해결 상태인 어긋남을 보존한다.
- 판 표시가 없는 문서와 1판 문서는 계속 읽고 고칠 수 있다. 1판 품질 검사에서는 평문 규칙, 원자 여부 표시, 사건 연결, 기능 분류와 다른 개념 참조를 검토 대상으로 알린다. 새 경고는 승인을 막지 않는다.

### 업그레이드 안내

- **2판 문서를 쓰기 전에** 같은 프로젝트에서 커밋하는 모든 사람과 작업 환경의 플러그인을 갱신하고 열린 세션을 모두 다시 연다. Codex에서는 `/hooks`에서 변경된 훅의 신뢰 상태를 확인한다. 플러그인 갱신만으로 개념이나 기능 문서가 이전되지는 않는다.
- 1.27.x 이하는 작업 트리에 2판 개념이 있으면 커밋 검사에 실패할 수 있다. 엄격 모드에서는 커밋이 막히고 표준 모드에서는 매번 확인을 요청한다. 1.28.0은 2판 개념을 읽지만 2판 기능과 5판 지문을 지원하지 않는다.

## [1.28.0] - 2026-12-28

### 추가

- 개념 형식 표기 2판을 읽고 검사한다. 2판 문서는 `notationVersion: 2`와 표기 언어(`notationLanguage`: ko·en)를 갖고, 그 언어의 예약어로 쓴다. 2판 개념은 다른 개념의 이름표를 참조하지 않는 독립 개념으로 검사한다.
- `notation-draft` 명령을 추가했다. 1판 개념 문서의 2판 초안과 옮기며 빠지는 항목을 보여 주며, 파일은 쓰지 않는다.

### 변경

- 1판 문서는 지금처럼 읽고 쓴다. 품질 검사는 1판 문서의 다른 개념 참조에 `W_V1_REFERENCE` 경고를 낸다(결격 아님).
- 개념을 2판으로 올리는 편집에서는 `atomic`·`sync`를 지운다.
- `compare-scope`가 같은 기능을 쓰는 2판 개념에 `same-feature` 이유를 붙인다.
- 계약 지문은 4판을 유지한다. 2판 기능 문서, 뷰어의 2판 표시, 스킬 안내는 다음 판에서 이어진다.

## [1.27.1] - 2026-12-22

### 수정

- Codex에서 확인이 필요한 작업은 사유와 함께 차단한다. 원인을 해결하거나 사용자가 직접 검토하고 수행해야 한다. 업데이트 후 `/hooks`에서 변경된 훅을 다시 신뢰한다. Claude Code에서는 기존 확인 창을 사용한다.
- Codex의 `apply_patch`에서 추가·수정·삭제한 파일과 이동 전후 경로를 검사한다.
- 세션 안내와 승인 지침에 자동 승인 설정에 따른 별도 승인 에이전트의 역할을 명시했다.
- 전체 `audit`에서 개념 표식 누락이나 깨진 코드 연결로 실패하면 JSON에도 `ok: false`를 반환한다.

## [1.27.0] - 2026-12-21

### 추가

- 개념별 형식 표기 1판을 도입했다. 기존 평문과 함께 상태, 행동 시그니처, 허용·제한·불변 규칙, 작동 원리, 개념 간 `sync`를 쓸 수 있다.
- 뷰어에서 원자 개념을 표시하고, 형식 항목을 편집하거나 승인본과 비교할 수 있다. 문법 오류와 미등록 참조는 해당 위치에 표시한다.

### 변경

- 비원자 개념의 규칙에서 원자 개념을 직접 참조할 수 있다. 허용된 참조와 `sync` 연결은 정합성 비교 범위에 반영한다.
- 계약 지문을 4판으로 올렸다. 형식 규칙·행동 선언·`sync`를 지문에 반영하고, 3판에서 열려 있던 어긋남을 보존한다.
- 한영 작성·검토 지침을 갱신했다. CI에 Ubuntu Node.js 20 검사와 Windows 형식 표기 기본 검증을 추가했다.

### 수정

- 스킬 문서의 Python 인라인 편집이 설정 파일 수정으로 감지되던 오탐을 줄였다. CLI 도움말은 정상 종료하고, 승인·증빙 명령은 초과 인자를 거부한다.

## [1.26.0] - 2026-12-19

### Added

- A new `conceptpowers-update` skill updates the plugin itself for the environment you are working in (Claude Code or Codex). It shows that environment's commands, runs them only after you confirm, and tells you to reopen the session; if the environment is unclear, it shows both procedures and lets you choose. It works with or without governance.

### Changed

- The session-start new-version notice now points to `conceptpowers-update` and lists the update commands for both Claude Code and Codex.
- Each hook now carries a status message, so Codex `/hooks` lists them by name instead of "Unnamed hook". After updating, Codex shows the hooks as modified and they must be trusted again in `/hooks`.

## [1.25.0] - 2026-12-17

### Added

- A new Stop hook lists, at the end of each response while `autoApprove` is on, the judgment records left without asking a person, the concepts that changed and the code files that changed. Each record shows who left it: `[auto-approver]` for records signed by the approval agent, `[needs review]` (`[확인 필요]` in Korean projects) for unsigned records, which are saved as the person's own confirmation.

### Changed

- With `autoApprove` on, record commands (`settle`, `attest-*`, and the like) are no longer asked about, at the command or at commit, whether or not they carry `--by auto-approver`. Unsigned records count as the person's record and responsibility, and the end-of-work list shows them for review. Calls that may be human-only (reference snapshots) are still asked. With `autoApprove` off, record commands are asked as before.
- Concept rules now state results only. Implementation, screen operation, rules implied by other rules and policy shared across features are left out of concepts; `concept-scope` was broadened and `scan` can rebuild existing concepts to this standard. The 25 affected concepts were rebuilt.

### Fixed

- The commit gate hook recognizes CLI calls wrapped in a shell function (`cp() { node …/cli.js "$@"; }; cp settle …`) and no longer asks about `--help` calls.

## [1.24.1] - 2026-12-16

### Changed

- `autoApprove` now defaults to on. A new `init` writes `"autoApprove": true` to `init.json`, and a project whose `init.json` has no `autoApprove` key also counts as on. It stays off for `false`, an invalid value, a broken file, no git repository, no first commit yet, no `init.json` in `HEAD`, or an uncommitted change to the setting. Projects whose earlier `init` wrote `"autoApprove": false` stay off; only a person turns it on or off, by editing `init.json`.
- With `autoApprove` on, improvements to a concept, new rules that have grounds, and moving a screen detail or method out of a concept into a feature spec or top-level baseline document are made without asking first, and the end-of-work report marks what was changed (new rule written, line moved, boundary decided). A new rule with no ground at all still stops for a question.
- `scan` now checks for green concepts that no longer meet the current concept standard.
- The baseline document seed and the `init` guidance no longer mark baseline documents as "written by the user"; the AI fills them in.
- The 29 existing concepts were brought in line with the current definition (including the limit on screen forms).

### Fixed

- The commit gate hook now recognizes approver records written through a loop variable (`for s in …; do … --by auto-approver`, with `$s` or `${s}`) and no longer asks about them.

## [1.24.0] - 2026-12-16

### Changed

- Concepts no longer restrict the look, placement or wording of the screen. A rule may name a UI form only when the concept itself is about a specific form of UI element (a modal, a carousel), and even then it names only the form, never layout, wording or table format. Screen details go to a feature spec or a top-level baseline document instead.
- This check now runs on every path that adds or changes concept rules, not only when defining a new concept: concept edits, resolving undecidable concepts, consistency checks (which report such rules as candidates to move out, not as conflicts) and rule additions while fixing redteam findings.

## [1.23.1] - 2026-12-14

### Fixed

- `autoApprove` now counts as on only when `init.json` in the last commit and in the working tree both say `true`; a value set only in the working tree (for example written by a shell command) no longer lets `--by auto-approver` commands, concept-document edits or approver records skip the question, and the CLI rejects `--by auto-approver` as if the switch were off.
- The PreToolUse hook now asks before shell commands that appear to write `docs/conceptpowers/init.json` (`sed -i`, redirects, `tee`, `cp`/`mv`, inline scripts).
- If you turned on `autoApprove` without committing `init.json`, auto-approval now stays off until that change is committed.

## [1.23.0] - 2026-12-14

### Added

- New `init.json` option `autoApprove` (default `false`, only a human turns it on). When on, an approver agent (`--by auto-approver`) can save, edit and settle concepts without asking first; settling is recorded in `.alignment/settled.json` and the commit gate still runs every check. Conflicts between green concepts, settings changes, reference baseline moves and rules without grounds stay with the human.
- New CLI commands: `settle`, `compare-scope`, `dedupe-scan`, and `changed [--since <ref>] [--json]`, which lists the concepts whose contract, status or settle record changed so the user can review what was approved automatically.
- New skill `conceptpowers:dedupe` scans for overlapping concepts and merges them.
- Concept quality now warns (does not fail) about over-long fields and rules repeated across concepts, toward a slimmer concept shape.

### Changed

- Consistency checks compare a concept only with its related concepts; the full comparison runs during `dedupe`. `attest-consistency` rejects evidence whose compared set misses a related concept (`attest-scope`).
- Regenerated viewer files left out of a commit no longer trigger a question; the gate adds a note instead.
- The viewer's settle buttons (pending → green, red → green) go through the same engine checks as the CLI and record the settle, and the reason a settle is blocked stays on screen.
- The commit gate treats `settled.json` as evidence and asks when approver-agent settle records arrive while `autoApprove` is off.
- Session start points to `changed --since <start commit>` for the end-of-work list.

## [1.22.1] - 2026-11-26

### Changed

- Maintenance release. Only the repository's internal development documents changed since 1.22.0; plugin behavior is unchanged.

## [1.22.0] - 2026-11-26

### Added

- New `init.json` option `allowUntagged` (default `false`, only a human turns it on). When on, a code file without an `@concept` tag is treated as `@concept:none`. Test files (`testGlobs`) are excluded from this allowance and are handled as if the option were off.

### Changed

- The commit gate's notice about human-owned settings now also lists `allowUntagged` and `noConceptGlobs`.

## [1.21.2] - 2026-11-19

### Changed

- Maintenance release with no user-facing changes.

## [1.21.1] - 2026-11-19

### Changed

- Maintenance release with no user-facing changes.

## [1.21.0] - 2026-11-18

### Added

- When asking the user to approve a concept, `viewer-link` reuses this project's viewer or starts one without opening a browser, and returns a link to the concept.
- `viewer-stop` shuts down this project's viewer without touching other projects' viewers.
- Every viewer screen now shows the project name at the top.

### Changed

- A new concept is saved as pending after the user approves saving it, then checked and offered for approval with a viewer link.
- The viewer port range is now 4173 to 4192.
- An automatically started viewer stays up until it is turned off.

## [1.20.0] - 2026-11-18

### Added

- The detail view of a concept under review (pending) now shows what differs from its last approved version, marking each change as Added, Removed, or Changed with a background tint.
- When an approved concept is edited, its approved version is kept in `docs/conceptpowers/concepts/.approved/` and cleaned up once the concept is approved again. Concepts that became pending before this feature have no approved version to compare against.

### Changed

- The sidebar search in the concept detail view now searches the concepts of every group while you type.

## [1.19.0] - 2026-11-11

### Added

- Commit-gate messages are available in English and Korean, following the project's `locale`.
- `init` writes `en` as the default output language for new projects (`init --lang ko` for Korean). Projects whose `init.json` has no `locale` are still read as Korean.
- Each skill's original text is now English. Korean translations live next to them as `SKILL.ko.md` (and `references/*.ko.md`) for human readers and are never loaded as skills.
- User-facing docs for the plugin directory: Requirements, Example prompts, Privacy / Network, Performance, and FAQ in the README, plus this changelog and the security, privacy, and contributing documents.
- A plugin icon for the plugin directory listing.

### Changed

- `main` is now a release-only branch that holds just the files the plugin needs; development happens on `develop`. `pnpm release` builds on `develop`, copies the allowed files to `main`, and tags that `main` revision.
- Built files no longer ship source maps.
- The supported Node.js range is now 20 or later (`engines`), matching the build target.

### Fixed

- The concept viewer now follows the project's `locale`.
- Several issues found in repeated red-team reviews of the plugin itself were fixed.

## [1.18.0] - 2026-10-27

### Added

- `redteam` skill: an adversarial review of finished work from five angles (concept compliance, critique, duplication, overreach and purpose drift, side effects), with a refuter step and fixes only for the findings you pick.
- `auto` offers the redteam review as an optional last step; it runs only if the user chooses it.
- No-concept areas (`noConceptGlobs` in `init.json`) and an audit for green concepts that have no linked code.
- The post-commit hook detects commits made by commands that did not look like a commit and settles/warns about them.
- `edit-concept` now requires `--reason`.

### Changed

- The plugin is now standalone; wording that depended on another plugin was removed.
- The README introduction was rewritten around the guardrail framing, with a separate list of supported agents.

### Fixed

- `strict` commit gate no longer blocks a commit only because of files without a marker.
- The code-location audit no longer mistakes abbreviations and product names in descriptions for symbols.
- The viewer server no longer drops the connection before sending a rejection response.
- Bypass and missed-detection cases in the commit gate.

## [1.17.0] - 2026-09-15

### Added

- The audit checks that the code locations named in concept evidence and code links actually exist.

### Fixed

- Session-start guidance lists are capped so injected size stays bounded.
- Alignment history is written as one file per record, which removes branch-merge conflicts.
- Built-in git commands are no longer mistaken for alias candidates, which blocked commands that do not commit.
- Coverage threshold enforcement and pre-release verification were added; index copy timestamps are preserved.
- Guidance that presented concept rules as current facts was corrected.

## [1.16.1] - 2026-09-15

### Fixed

- The commit gate builds the tree the commit would produce and reads the file list and contents directly from git.

## [1.16.0] - 2026-09-15

### Fixed

- The commit gate inspects the files that will actually be committed (command parsing was redesigned).
- The gate no longer auto-approves a command when it passes.
- Self-attested evidence can no longer be used to get past the commit gate.
- The viewer server blocks cross-site mutation requests and host spoofing reads.

### Documentation

- README gained the differences of the Codex build and a note about the marketplace `source` setting.

## [1.15.0] - 2026-09-14

### Added

- Codex (OpenAI) plugin distribution (`conceptpowers-dev` marketplace).

### Fixed

- The commit gate no longer passes silently when it fails to run.

## [1.14.0] - 2026-09-14

### Added

- Reference-material change tracking: `reference-snapshot` / `reference-diff` CLI commands and a session-start notice.

### Changed

- Skills were consolidated from 11 to 5 (`init`, `auto`, `scan`, `review`, `update-concepts`).

[Unreleased]: https://github.com/hinyc/Conceptpowers/compare/v1.30.0...HEAD
[1.30.0]: https://github.com/hinyc/Conceptpowers/compare/v1.29.0...v1.30.0
[1.29.0]: https://github.com/hinyc/Conceptpowers/compare/v1.28.0...v1.29.0
[1.28.0]: https://github.com/hinyc/Conceptpowers/compare/v1.27.1...v1.28.0
[1.27.1]: https://github.com/hinyc/Conceptpowers/compare/v1.27.0...v1.27.1
[1.27.0]: https://github.com/hinyc/Conceptpowers/compare/v1.26.0...v1.27.0
[1.18.0]: https://github.com/hinyc/Conceptpowers/compare/v1.17.0...v1.18.0
[1.17.0]: https://github.com/hinyc/Conceptpowers/compare/v1.16.1...v1.17.0
[1.16.1]: https://github.com/hinyc/Conceptpowers/compare/v1.16.0...v1.16.1
[1.16.0]: https://github.com/hinyc/Conceptpowers/compare/v1.15.0...v1.16.0
[1.15.0]: https://github.com/hinyc/Conceptpowers/compare/v1.14.3...v1.15.0
[1.14.0]: https://github.com/hinyc/Conceptpowers/compare/v1.13.0...v1.14.0
