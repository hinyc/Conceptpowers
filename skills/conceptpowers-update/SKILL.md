---
name: conceptpowers-update
description: Use when the user wants to update the Conceptpowers plugin itself ("update conceptpowers", "conceptpowers 업데이트", "플러그인 업데이트", "새 버전으로 올려줘") or picks "update now" after the session-start <CONCEPTPOWERS-UPDATE> notice. Detects the agent environment (Claude Code or Codex), shows that environment's update steps, runs them only after the user confirms, and says to reopen the session. Works with or without governance (init.json). Use update-concepts for ordinary concept edits and migrate for moving documents to the new notation after an update.
---

# Conceptpowers: Update (plugin self-update)

Update the installed Conceptpowers plugin to the latest version, using the steps of the agent environment the user is
working in right now. This updates the **tool itself** — it never edits concepts, feature specs, architecture/infra
documents, or any other project file. To change a concept, use `conceptpowers:update-concepts` instead.

Talk to the user in their language; the quoted prompts below are templates to render in that language. This skill
works whether or not governance is on in the current project (it does not need `docs/conceptpowers/init.json`).

## Rules

- **Never update without the user's confirmation.** Show the exact commands first, then ask; run them only on a yes.
- **Never pick one environment's steps when the environment is uncertain.** Show the steps for both environments and let
  the user choose.
- After updating, always tell the user the new version is used only once the session (work window) is reopened.

## Steps

1. **Compare versions.**
   - Installed version — the plugin root is two folders above this skill file (`skills/conceptpowers-update/`).
     Read `version` from `<plugin root>/.claude-plugin/plugin.json` (the same file in Claude Code and Codex).
   - Latest version — `version` in
     `https://raw.githubusercontent.com/hinyc/Conceptpowers/main/.claude-plugin/plugin.json`. If the network request
     fails, say so in one line and continue without it (the update command itself fetches the latest).
   - If both are known and equal: "Conceptpowers is already up to date (v<version>)." Stop, unless the user still
     wants to run the update.
2. **Detect the environment** — use the first evidence that is clear, in this order:
   1. Your own identity: you know whether you are Claude Code or Codex.
   2. Environment variables: `CLAUDECODE` or `CLAUDE_PLUGIN_ROOT` → Claude Code; `CODEX_HOME` or other `CODEX_*`
      session variables → Codex. (Codex also passes `CLAUDE_PLUGIN_ROOT` to plugin hooks, so do not read that
      variable alone as Claude Code when a `CODEX_*` variable is also present.)
   3. The plugin install path: under `~/.claude/plugins/` → Claude Code; under `~/.codex/` → Codex.

   If the evidence is missing or conflicting, do not guess: show both procedures from step 3 and ask "Which
   environment are you updating Conceptpowers in? (Claude Code / Codex)".

3. **Show the steps and ask for confirmation.** Show the commands for the detected (or chosen) environment, then ask
   "Run these now? (run / I will run them myself / cancel)".

   **Claude Code** (shell):

   ```bash
   claude plugin marketplace update conceptpowers-dev
   claude plugin update conceptpowers@conceptpowers-dev
   ```

   Inside a session the same steps are `/plugin marketplace update conceptpowers-dev` and
   `/plugin update conceptpowers@conceptpowers-dev`. To get future versions automatically: `/plugin marketplace` →
   **Marketplaces** tab → `conceptpowers-dev` → enable **auto-update** (off by default for third-party marketplaces).

   **Codex** (shell — Codex has no `plugin update` subcommand, so re-add the plugin after refreshing the marketplace):

   ```bash
   codex plugin marketplace upgrade conceptpowers-dev
   codex plugin add conceptpowers@conceptpowers-dev
   ```

   If the hook definition changed in the new version, Codex stops running the hooks until they are trusted again:
   open Codex, run `/hooks`, and trust the Conceptpowers hooks.

4. **Run on confirmation.**
   - **run** → run the commands in order and stop at the first failure, showing its error.
   - If you cannot run shell commands, or the only available form is an in-session slash command, show the commands
     for the user to type. In Claude Code the user can run a shell command from the prompt with the `!` prefix
     (e.g. `! claude plugin update conceptpowers@conceptpowers-dev`).
   - **I will run them myself** / **cancel** → stop; do not run anything.
5. **After the update.**
   - Confirm the result: read the installed version again (step 1) or use the version the command printed, and report
     "v<old> → v<new>".
   - Tell the user: "Reopen the session (work window) to use the new version — the current session keeps running the
     old one." (In Claude Code, `/reload-plugins` also loads it.)
   - Generated artifacts (viewer assets, the `concepts:view` script) are re-synced automatically at the next session
     start or the next Conceptpowers CLI use; the baseline (concepts, feature specs, architecture, infra) is never
     touched.
   - For a governed project, suggest `conceptpowers:migrate` after reopening the session to move older documents to the new notation. If no older documents remain, there is nothing to migrate.
