> 이 문서는 `SKILL.md`의 한국어 번역본이다. 도구는 영어 원본을 따른다. 어긋나면 원본이 맞다.

# Conceptpowers: Update (플러그인 자체 업데이트)

설치된 Conceptpowers 플러그인을 최신 버전으로 올린다. 사용자가 지금 일하고 있는 작업 환경의 절차를 쓴다. 이 스킬은
**도구 자체**를 올린다 — 개념, 기능 명세, architecture/infra 문서 같은 프로젝트 파일은 절대 고치지 않는다. 개념을
바꾸려면 `conceptpowers:update-concepts`를 쓴다.

사용자에게는 사용자의 언어로 말한다. 아래 따옴표 안 문구는 그 언어로 옮겨 쓰는 틀이다. 이 스킬은 현재 프로젝트에서
거버넌스가 켜져 있든 아니든 동작한다(`docs/conceptpowers/init.json`이 필요 없다).

## 규칙

- **사용자 확인 없이 올리지 않는다.** 정확한 명령을 먼저 보이고 묻는다. "예"일 때만 실행한다.
- **작업 환경이 확실하지 않으면 한 환경의 절차를 골라 실행하지 않는다.** 두 환경의 절차를 모두 보이고 사용자가 고르게
  한다.
- 올린 뒤에는 세션(작업 창)을 다시 열어야 새 버전이 쓰인다고 반드시 알린다.

## 절차

1. **버전 비교.**
   - 설치 버전 — 플러그인 루트는 이 스킬 파일(`skills/conceptpowers-update/`)에서 두 단계 위 폴더다.
     `<플러그인 루트>/.claude-plugin/plugin.json`의 `version`을 읽는다(Claude Code·Codex 모두 같은 파일).
   - 최신 버전 — `https://raw.githubusercontent.com/hinyc/Conceptpowers/main/.claude-plugin/plugin.json`의
     `version`. 네트워크 요청이 실패하면 한 줄로 알리고 그 없이 계속한다(업데이트 명령이 직접 최신을 가져온다).
   - 둘 다 알고 같으면: "Conceptpowers는 이미 최신입니다 (v<버전>)." 하고 끝낸다. 사용자가 그래도 업데이트를 원하면
     계속한다.
2. **작업 환경 판별** — 아래 순서로 처음 분명한 근거를 쓴다:
   1. 자기 정체: 자신이 Claude Code인지 Codex인지 안다.
   2. 환경 변수: `CLAUDECODE` 또는 `CLAUDE_PLUGIN_ROOT` → Claude Code, `CODEX_HOME` 또는 다른 `CODEX_*` 세션 변수 →
      Codex. (Codex도 플러그인 훅에 `CLAUDE_PLUGIN_ROOT`를 넘기므로 `CODEX_*` 변수가 함께 있으면 그 변수
      하나만으로 Claude Code라고 읽지 않는다.)
   3. 플러그인 설치 경로: `~/.claude/plugins/` 아래 → Claude Code, `~/.codex/` 아래 → Codex.

   근거가 없거나 서로 어긋나면 추측하지 않는다: 3단계의 두 절차를 모두 보이고 "어느 작업 환경에서 Conceptpowers를
   업데이트하나요? (Claude Code / Codex)"라고 묻는다.

3. **절차를 보이고 확인을 받는다.** 판별된(또는 고른) 환경의 명령을 보이고 "지금 실행할까요? (실행 / 직접 실행 / 취소)"
   라고 묻는다.

   **Claude Code** (셸):

   ```bash
   claude plugin marketplace update conceptpowers-dev
   claude plugin update conceptpowers@conceptpowers-dev
   ```

   세션 안에서는 같은 절차가 `/plugin marketplace update conceptpowers-dev`와
   `/plugin update conceptpowers@conceptpowers-dev`다. 이후 버전을 자동으로 받으려면: `/plugin marketplace` →
   **Marketplaces** 탭 → `conceptpowers-dev` → **auto-update** 켜기(서드파티 마켓플레이스는 기본 꺼짐).

   **Codex** (셸 — Codex에는 `plugin update` 서브명령이 없으므로 마켓플레이스를 새로 고친 뒤 플러그인을 다시 추가한다):

   ```bash
   codex plugin marketplace upgrade conceptpowers-dev
   codex plugin add conceptpowers@conceptpowers-dev
   ```

   새 버전에서 훅 정의가 바뀌었으면 Codex는 다시 신뢰하기 전까지 훅을 실행하지 않는다: Codex를 열어 `/hooks`에서
   Conceptpowers 훅을 신뢰(trust)한다.

4. **확인되면 실행.**
   - **실행** → 명령을 순서대로 실행하고 첫 실패에서 멈춰 그 오류를 보인다.
   - 셸 명령을 실행할 수 없거나 쓸 수 있는 형태가 세션 안 슬래시 명령뿐이면, 사용자가 직접 칠 명령을 보인다. Claude
     Code에서는 입력창에서 `!` 접두사로 셸 명령을 실행할 수 있다
     (예: `! claude plugin update conceptpowers@conceptpowers-dev`).
   - **직접 실행** / **취소** → 멈춘다. 아무것도 실행하지 않는다.
5. **올린 뒤.**
   - 결과를 확인한다: 설치 버전을 다시 읽거나(1단계) 명령이 출력한 버전을 써서 "v<이전> → v<새 버전>"으로 알린다.
   - 사용자에게 알린다: "새 버전을 쓰려면 세션(작업 창)을 다시 여세요 — 지금 세션은 이전 버전으로 계속 돕니다."
     (Claude Code에서는 `/reload-plugins`로도 불러온다.)
   - 생성물(뷰어 자산, `concepts:view` 스크립트)은 다음 세션 시작이나 다음 Conceptpowers CLI 사용 때 자동으로 다시
     맞춰진다. baseline(개념, 기능 명세, architecture, infra)은 건드리지 않는다.
   - 거버넌스가 켜진 프로젝트라면 세션을 다시 연 뒤 `conceptpowers:migrate`로 옛 판 문서를 새 표기 판에 맞출 수 있다고 안내한다. 옛 판 문서가 없으면 옮길 일도 없다.
