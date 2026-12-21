# Update Concepts — A. Applying reference changes (references/reference-change.md)

This file is loaded by `conceptpowers:update-concepts` for trigger A. The common wrap-up and
prohibitions stay in the skill's `SKILL.md`.

1. Report the `reference-diff` result to the user: counts of changed / removed / added, `affected` (affected concept
   slugs and their status), `newMaterial` (material that may yield new concepts), `unreachable` (registered
   locations not reachable on this machine — not a deletion), `truncated` (a sign the comparison was partial — if
   present, say the result is not complete).
   Show file names to the user only, and never excerpt contents.
   If `unlocked: true`, there is no comparison snapshot — explain that `added` / `newMaterial` are not changed
   material but all material no concept cites, and ask whether to narrow it to the material the user mentioned.
2. **For each affected concept**, read the cited locators per `references/upgrade.md`. Compare only
   promised results, leaving out implementation steps and screen flows.
   - **A disagreement with green stays with the human even when `autoApprove` is on.** Report the
     document, location and conflicting rule. Keep the green concept and hold the edit until the user decides.
   - Leave unaffected content alone. If only the locator is stale, update only `sources`. Remove deleted
     sources or cite an actual decision. Never invent a decision.
   - For necessary edits use `references/edit.md`. With the switch off, propose the exact change and
     wait for approval. With it on, apply grounded edits without asking and mark new rules. Ask if no
     grounds remain. Follow "Settlement paths" in `SKILL.md` for fresh checks and confirmation by the
     user or, with the switch on, a separate approver for concepts changed this task.
3. If there is `newMaterial`, draw concept candidates from that material with the candidate-extraction rules of
   `references/batch.md` and propose them. Define only what the user picks, through `references/new-concept.md`.
   Never skip silently.
4. **Record the snapshot**: only after every affected concept has been handled (updated, or "left as is"), and
   with the user's confirmation — **this stays the human's even with the auto-approve switch on**; the approver agent
   never runs it (the commit hook asks the user). If even one is on hold, do not record it — the engine does not
   block on `--reviewed` alone, so this confirmation is the only line of defense:
   ```
   node "<cli>" reference-snapshot --reviewed --root .
   ```
   `--reviewed` is a declaration that "the affected concepts were re-examined with a human" — never add it without
   a review. If anything is still on hold, do not record it (the notice will come again next session). Report the
   result's `skipped` (files left out because they could not be read) and `mode` (`shared`/`local` — whether the
   snapshot is committed to the repository).
