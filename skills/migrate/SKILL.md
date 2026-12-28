---
name: migrate
description: Use when the user requests a newer notation edition for Conceptpowers concepts and features after a format change or plugin update, or accepts a migration suggestion ("migrate", "문서를 최신 판으로", "새 판에 맞게 문서 업데이트", "플러그인 업데이트했으니 문서도 맞춰"). Ordinary edits belong to update-concepts, rebuilding concept scope to scan, and plugin installation to conceptpowers-update.
---

# Migrate document notation

Run only on explicit request in a governed project. A session notice, plugin update or `conceptpowers:auto` diagnosis is an invitation. Preserve meaning and scope. Leave code, tags, mappings and settings alone. Use the project language for reports. Run commands at the project root with the **installed CLI from session start** as `<cli>`.

## Before writing

Record `git rev-parse HEAD`. Check in order and stop at the first unmet condition.

1. Compare installed and public versions as in step 1 of `conceptpowers:conceptpowers-update`. If offline, report that and continue. If behind, hand off to that skill for confirmation and update, then stop until all sessions reopen.
2. Run `node "<cli>" notation-status --root .`. Require `engine.notation` (target edition), `engine.contractHash` (target fingerprint version) and `engine.version`. A missing command means stop. An older hook can block all commits as soon as a new document exists.
3. Match the session's `Conceptpowers v<version>` line and `engine.version` to the installation record.
   - Claude Code — read the applicable `conceptpowers@conceptpowers-dev` entry in `~/.claude/plugins/installed_plugins.json`.
   - Codex — run `codex plugin list --marketplace conceptpowers-dev --json`. Under `installed` match `pluginId` `conceptpowers@conceptpowers-dev`, check `installed` and `enabled`, and read `version`. Check hook trust in `/hooks` after updates.
   - Missing line, mismatched versions or inactive hooks? Stop. Have the user restore trust if needed, reopen every session including other worktrees and invoke `conceptpowers:migrate` again. Even matching manifest numbers alone cannot prove hook compatibility.
4. Require empty `git status --porcelain` except when resuming below.
5. Require empty `pending` and `red`. For unrelated unsettled work, stop for human confirmation via `conceptpowers:update-concepts` G (pending) or D (red), even with automatic approval.

Show `concepts.outdated` (including unversioned prose), `features.outdated`, `baselines.byVersion` and `openDrift`. Save the initial drift list for review. Open drift alone permits migration. If no documents need work, check for unfinished batches and report remaining issues without rewriting anything.

## Agree on batches once

Honor the user's selected slugs and exclusions. Follow user or project order, otherwise sort by group then slug. Plan at most eight concepts per batch plus selected features whose concepts will all be current. Include already eligible features even when only features remain. Defer blocked features and explain why.

Show the plan and ask together whether **all contributors and other environments that commit** support the target edition, and who commits each batch (agent or user). Stop if compatibility is unconfirmed. In user-commit mode pause for the user at each commit and verify the result before continuing.

## Convert one batch

1. **Capture candidates before editing.** Run `node "<cli>" notation-draft <slug> --root .` per concept. Display the JSON as an indented preview grouped by `slug`, `from`, `language` and `resultName`. Show `draft` separately from `plain`, `untranslated`, `references`, `syncs`, `removed` and `issues`. Keep the original interactions and synchronization candidates for features, including later batches. Recover them from the starting commit on resume.
2. **Concepts.** Hand each slug and draft to `conceptpowers:update-concepts` trigger C. Follow its [editing procedure](../update-concepts/references/edit.md) and [notation guide](../update-concepts/references/notation.md). Resolve every issue, formalize plain rules, give judgments a named `plain: name: criterion` line, preserve the prose purpose and change category `feature` to `behavior`. Clear `relations.related`. Describe exclusions without naming peers, pass outside state as action inputs and move cross-concept behavior to features. For example, keep deletion local to Post and Comment and put “deleting a post deletes its comments” in the feature that uses both. The editing skill applies `node "<cli>" edit-concept <slug> --file <patch>` with changed fields only.
3. **Features.** Run `node "<cli>" notation-draft --feature <slug>`. Reconcile `draft`, `interactions`, `missing` and `untranslated` with the saved candidates. Preserve existing paths and concept links. Supply purpose, local names, syncs with sources and operational scenes. Create a feature if a connection lacks a home. Write the complete record with `node "<cli>" feature --file <file>`. Resolve all validation errors.
4. **Check the final scope.** Run `node "<cli>" compare-scope <slug>`, compare with the returned scope, then `node "<cli>" attest-consistency <slug> --result <result> --compared <compared>`. Substitute either `pass` or `conflict` and copy the returned `compared` string verbatim (`all` or comma-separated keys including any `feature:<slug>`). Add `--feature` to both commands for features, passing the bare slug. Recheck after changes or scope growth. Require passing consistency and `node "<cli>" quality <slug>` for each concept.

## Approval and evidence

Follow the settlement rules of `conceptpowers:update-concepts`. Resolve conflicts between approved concepts, unsupported rule choices, deletions, settings, reference snapshots or confidentiality and manual alignment edits only through the human. Never edit `.alignment` by hand.

- **Automatic approval on (default).** The writer hands only this task's changed records to a separate approver at the deepest available reasoning level. The approver verifies scope, quality and fresh evidence, then appends `--by auto-approver` to settlement, approval and the two evidence commands below. On refusal return to the writer and recheck. Never drop the flag to bypass refusal.
- **Off.** Present one batch list with viewer links. Require explicit human confirmation for settlement and evidence. Omit the flag. Stop without committing if anything remains unconfirmed.

Settle pending records with `node "<cli>" settle <slug>`. Use `node "<cli>" approve <slug>` only for red records. Add `--feature` for features and approve them only after all their concepts are green. Even an existing legacy feature starts red on first conversion.

For each changed concept fingerprint, verify linked code and tests. If drift was already open, first obtain a `conceptpowers:review` verdict and cite it instead of assuming unchanged meaning. When no code change is needed, record `node "<cli>" attest-no-code <slug> --note "<reason>"`. For unaffected tests record `node "<cli>" attest-test-review <slug> --result no-impact --tests <paths> --note "<reason>"` with comma-separated reviewed paths. Record actual updates or justified absence with `updated` or `no-tests` as appropriate. Legacy features acquire their first baseline on reconciliation.

If meaning would change and require code, stop for the user to choose between a code owner supplying the fix in this batch and excluding the concept and dependent features.

## Two commits per batch

1. Stage only batch documents, evidence, settlement records and tracked viewer output verified to come from this batch. Run `git add` and `git commit` separately. Include `[migrate v<edition>]` in the subject, substituting `engine.notation`. Fix gate failures in the same batch. Never bypass a gate.
2. Check post-commit reconciliation, including newly added hash lines in `git diff HEAD -U0 -- docs/conceptpowers/concepts/.alignment/alignment.lock.json`. Require the `engine.contractHash` prefix on new hashes. If missing reconciliation or stale hashes appear, stop before committing records. Isolate any stale generated changes, recover only those changes with authorization, recheck hook versions and reopen sessions. Commit only the resulting valid baseline and history separately. Require a clean tree before proceeding.

## Resume and finish

Use Git and document state without a checkpoint file. Repeat checks 1–3. Keep the original recorded HEAD when available. Otherwise inspect `git log --first-parent --format="%H %s"` for subjects containing `[migrate v<edition>]`. Match the document changes and reconciliation history to this run, excluding previous runs for the same edition. Use the parent of this run’s first batch commit as the start. Ask for the starting point if it cannot be established.

- On a clean tree, replan the remaining outdated documents.
- Resume dirty work only if confined to the interrupted batch's concept files, features and `.alignment`, including only verified generated viewer changes for that batch under concepts. Stop at check 4 for **any unrelated or unexplained change**, even in those directories. Verify and commit outstanding reconciliation first if that alone remains. Recheck consistency for inherited current-edition pending or red records and require **human** confirmation even with automatic approval. Unrelated or old-edition pending or red records still block migration.

Rerun `notation-status`. Require no outdated records beyond explicit exclusions, no pending or red records and current baselines except excluded open drift. Check `node "<cli>" quality --root .` for `failed: 0`, `node "<cli>" drift --root .` for no unexcluded drift and `git status --porcelain` for a clean tree. Report unmet checks explicitly.

Check concepts with `node "<cli>" changed --since <start> --root .` and features with `git diff --name-status <start> HEAD -- docs/conceptpowers/features/`. Show the results and one reason per changed concept and feature. List new features, exclusions with reasons and the marks **new rule written**, **line moved**, **boundary decided**. Recommend `conceptpowers:review` for new syncs, `conceptpowers:dedupe` for repeated rules or syncs and `conceptpowers:scan` reconstruction if concept criteria also changed.
