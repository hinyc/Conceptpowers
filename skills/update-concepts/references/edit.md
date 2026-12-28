# Update Concepts — C. Editing a concept or top-level baseline document at the user's request (references/edit.md)

A `conceptpowers:migrate` handover for an agreed batch is trigger C with the proposed changes attached,
as in a `scan` restructuring. Keep migration within that scope. Return the checked edits and synchronization
candidates to `migrate` for batch settlement, evidence and commits. An ordinary edit keeps the current notation.

This file is loaded by `conceptpowers:update-concepts` for trigger C, and by triggers A and F when an approved
sentence is applied. The common wrap-up and prohibitions stay in the skill's `SKILL.md`.

Run **only when the user explicitly asked** — never edit a concept on your own initiative during code work. With the
auto-approve switch on ("Settlement paths" of `SKILL.md`), a hand-over of "trigger C, target `<slug>`" for a concept
found off the current concept criteria (by `conceptpowers:scan`, `conceptpowers:auto` or the four-kinds item of
`references/consistency.md`) counts as that request: with the switch on, such fixes run without a question each
time (a user who wants each one asked sets the switch to `false`).

1. Confirm what is being edited: a concept / a feature spec / `architecture.md` / `infra.md`.
2. **When editing a concept** — before proposing the sentence to change, check only the reference locators among
   that concept's `sources` (the same scope as Reference first in `references/upgrade.md` — do not read the whole
   folder). If reference material disagrees with a green concept, the concept wins. Show the user the sentence to
   change, get approval, then (auto-approve switch on: do not ask — write rule content nobody has given from its
   grounds and mark it "new rule written", asking only when there is no ground at all, as "Settlement paths" of
   `SKILL.md` says; the approver's pass there replaces the user's approval of the finished sentence):
   - Build a patch JSON holding only changed fields. Replace arrays and top-level sections in full.
     In v1 and v2, `state`, `actions` and `principle` merge by field.
     Preserve untouched rules, signatures and scenes in each replaced array. Apply the "Concept shape"
     section of `SKILL.md` and the [notation guide](notation.md).
   - When revising the purpose, put the sentence and any optional supporting lines in `purpose.reason`.
     Copy the full `purpose` object into the patch to preserve its other values. For unrelated edits,
     leave existing prose as written and omit `purpose` from the patch.
   - To edit search aliases, include the entire `aliases` array in the `edit-concept` patch. Use `{"aliases":[]}`
     to clear it. The viewer cannot edit aliases. An alias-only edit preserves the contract fingerprint but
     still moves a green concept to pending. Settle it again as described below.
   - **For a migration handover**, inspect the JSON from `node "<cli>" notation-draft <slug> --root .`.
     Check the slug and current source against the handover. Refresh a stale preview. Use `draft` as
     proposed content and pass only reviewed, editable changes to the engine.
     - Rewrite `plain` and `untranslated` as formal rules with one criterion per judgment. Keep purpose in prose.
       Review `resultName` against the actual outcomes, `category` (`feature` becomes `behavior`) and `removed`.
     - Inspect `references` and `syncs` before editing. Retain only unnamed boundaries, take external state
       as action input and clear `relations.related`. Carry forward events and their owners for a feature
       that uses both concepts, even if the feature will move in a later batch.
     - For v1 fields `atomic` and `sync` present in the source, set each to `null` in the patch. Omission
       retains the old value. Resolve `issues` and check incoming references too.
   - **Results-only check**: if a new or changed rule carries an implementation method, an interaction method
     (including the look, placement or wording of the screen), something derivable from another rule, or a
     cross-cutting policy, it does not belong in a concept — apply "Results only" in the quality self-check of
     `references/define.md`: delete the line or send it, by the destination table, to a feature spec, a top-level
     baseline document or the one place that owns the policy (step 3), and keep the result those rules served as one
     sentence. With the switch on, decide a borderline case yourself and mark it "boundary decided".
   - Apply it through the engine so the pending demotion and the reason record are guaranteed:
     `node "<cli>" edit-concept <slug> --file <patch.json> --reason "<why it changes>" --root .`
     `--reason` is required — if empty, the engine changes nothing. The reason stays as is in the drift notice and
     history. A green concept drops to `pending` (`"downgradedToPending": true`) and the viewer is redrawn.
     red and pending keep their status (`"downgradedToPending": false`) — red is still an unapproved proposal after
     the edit, so say so at the end (D runs only if the user asks for approval); pending settles after a consistency
     check, as in G.
   - **Never hand-edit the JSON to keep it green.** For a migration, run `compare-scope`, check consistency,
     record `attest-consistency` and pass `quality <slug>` before returning to the batch. Otherwise follow
     the common wrap-up of `SKILL.md` (`compare-scope` →
     consistency check → `attest-consistency --compared <compared>` → "Settlement paths": the user confirms with the
     viewer link when the switch is off, then `settle <slug>`; the approver agent runs
     `settle <slug> --by auto-approver` when it is on).
   - **When only fields outside the contract fingerprint changed** (`sources`, `codeLinks`, `title`, `aliases`,
     `actions.interaction` — e.g. a broken source locator handed over by `scan`): **only if it was green before the
     edit, its last consistency attestation is pass, and it has no conflict reason**, the fingerprint is unchanged
     and the existing pass attestation stays valid. In that case do not re-run the consistency check; re-settle by
     "Settlement paths" of `SKILL.md` (the fingerprint is unchanged, so code and tests are not required to follow
     either). If any one of the three does not hold, go through the common wrap-up as usual. The same goes when
     `actions.interaction`, `relations` or `codeLinks` changed and `compare-scope` now names a concept the old
     attestation's `compared` does not cover — re-run the check (the engine refuses `settle`/`approve` and names the
     missing concepts).
   - When a concept changes, report the code impact (`@concept` tags, feature `codePaths`). If related code must
     change too, put it in the same commit; if truly no code change is needed, record that after the user
     confirms (switch on: the approver agent records it, adding `--by auto-approver`):
     `node "<cli>" attest-no-code <slug> --note "<why>" --root .`
   - **Review that concept's tests in the same commit** (conceptDrivenTests, commit gate `concept-test-follow` —
     strict denies, standard asks, light warns): find the tests through the mapping cache and `@concept` tags.
     Re-derive scenarios from green concept rules and relevant green v2 feature syncs.
     Update the affected tests and stage them together —
     staged tests alone pass the gate, so leave no record. Only when there is nothing to fix or no tests exist yet,
     record it after the user confirms (switch off: this record asks the human both when written and at commit;
     switch on: the approver agent records it with `--by auto-approver`):
     `node "<cli>" attest-test-review <slug> --result no-impact|no-tests --tests <paths> --note "<why>" --root .`
     (Use `--result updated` only when the tests were already fixed in an earlier commit.)
     The record stays per concept. If neither a green concept rule nor a green v2 feature sync supports a new
     assertion, stop before adding it. Route the missing rule here or the missing feature sync to `conceptpowers:scan`.
3. **When editing a feature spec, architecture or infra** — the top-level baseline documents constrain the concepts below them,
   so review with the user which concepts must change along with it. Save only after the user confirms. Exception,
   switch on: a line taken out of a concept (screen detail or method) is saved without asking and marked "line moved"
   with its file and section ("Settlement paths" of `SKILL.md`); any other edit of these documents still waits for
   the user.
4. Report a summary and **restate the current status of the edited concept** — if pending, it governs no code until
   it re-settles to green via a passing consistency check + the user's confirmation (switch on: the approver
   agent's); if red, until D completes (the user's request, or the approver on a concept written or edited in this
   task). With the switch on, finish by showing the `changed` list and the marks ("Settlement paths" of `SKILL.md`).
