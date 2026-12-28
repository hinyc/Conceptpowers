---
name: dedupe
description: Use when the user wants to find and merge rules or terms that are repeated between concept documents in a governance-active project ("개념 중복 정리", "중복 개념 찾아줘", "개념 문서 다이어트", "dedupe"), when concept documents have grown long with the same rule copied into several concepts, or when auto offers it as an optional stage. Also flag repeated syncs across feature specs. Repeated code or work products is redteam, editing one named concept is update-concepts, and finding code without concepts is scan.
---

# Conceptpowers: Dedupe (repetition between concept documents)

> **Init required:** if `docs/conceptpowers/init.json` is missing, **STOP** — governance is disabled
> until `/conceptpowers:init` runs (the engine CLI refuses too). Offer to run init now.

Talk to the user in the project's output language (`locale` in `init.json`; missing → `ko`); quoted prompts below are
templates to render in that language.

A concept keeps one rule in one place — its **owner** (concept `concept-shape`). When the same rule or term is written
into several concepts, every copy has to be edited and re-checked together, and nobody can tell which one is the real
promise. This skill finds that repetition, decides the owner, and removes the copies while preserving the promise.
Report repeated feature syncs separately. The merge procedure below applies only to concept rules and terms.
It only **moves and merges** rules; it never deletes a rule or changes its meaning.

## Boundaries with other skills

| Work                                                               | Owner                                                        |
| ------------------------------------------------------------------ | ------------------------------------------------------------ |
| Rules or terms repeated between concept documents                  | **This skill**                                               |
| Writing or editing a concept body, checking, settling              | `conceptpowers:update-concepts` — every edit here goes there |
| Repeated code, utilities or work products; overreach; side effects | `conceptpowers:redteam`                                      |
| Code with no concept, broken `@concept` tags                       | `conceptpowers:scan`                                         |

This skill does not re-implement update-concepts: it decides **what** to edit and hands each edit to the edit path
(trigger C of that skill, `edit-concept --reason`), the consistency check, and "Settlement paths" in its
`SKILL.md`. It never reads reference material.

## Steps

1. **Read the settlement switch.** `autoApprove` in `init.json` (on by default, also when the key is absent; `false` turns it off) decides who confirms in
   step 7 — see "Settlement paths" in `conceptpowers:update-concepts`. Only the user turns it on or off. Also write
   down `git rev-parse HEAD` now, for step 8.
2. **Scan.** `node "<cli>" dedupe-scan --json --root .` prints similar rule pairs (`a`, `b`, `similarity`, `owner` —
   the estimated owner, or `null` for "cannot tell") and repeated terms (`term`, `definedBy`, the concepts that repeat
   it). Report the counts. Separately compare `syncs` across v2 records in `docs/conceptpowers/features/**`.
   Resolve local names through each feature's `conceptNames`. Compare `when`, optional `where` and every
   `then` call, preserving literal values and outcomes. Report matching feature slugs and sync names as
   candidates for `conceptpowers:scan` to review. Do not remove a sync from an independent feature.
   If there are no concept pairs or terms, stop after this report.
3. **Judge each pair.** Open the two concepts. A pair is a real duplicate only if both sentences make **the same
   promise**; similar wording with a different promise is not (leave it, list it as skipped). Then name the **owner**
   — the concept whose purpose, managed state or definition the rule belongs to:
   - `owner` given → check it against the two concepts' purpose and use it unless it is clearly wrong.
   - `owner` is `null` ("cannot tell") → decide on evidence (which concept's purpose and managed state this rule
     serves, which one the other already points at) and say the grounds in one line. If the evidence does not settle
     it, **ask the user** — do not guess. Switch on: do not ask — take the concept whose purpose and managed state the
     rule serves more closely and mark the call "boundary decided" (one-line reason); if neither is closer, leave the
     pair undecided in the report.
   - If the non-owner's sentence says something the owner's does not (an extra condition), the meanings differ: do
     not merge, ask the user. Switch on: do not merge and do not ask — leave the pair and list it as skipped, with
     the extra condition named.
4. **Judge each repeated term.** `definedBy` names the concept that defines the term; the other concepts should point
   at it rather than explain it again. If `definedBy` is `null`, the phrase has no defining concept — ask the user
   whether it deserves one (hand to `update-concepts` trigger B) or is ordinary wording (skip). Switch on: do not ask
   — judge it by the new-concept qualification gate of `conceptpowers:update-concepts` and mark the call "boundary
   decided"; a phrase that passes goes to trigger B, the rest is skipped.
5. **Plan the edits.** One line per edit: the rule or term, the owner, the concept to change. Switch off: show the plan
   and let the user cut or change it before anything is edited. Switch on: continue, and the end-of-task `changed` list
   is where the user looks.
6. **Edit through update-concepts.** For each non-owner concept, remove the repeated rule (or rewrite the sentence so
   it no longer explains the term). Respect each concept’s [notation](../update-concepts/references/notation.md).
   Compare meaning across formal entries and prose. Preserve distinct outcomes, conditions and calls.
   Reading a v1 reference alone does not establish duplication. In v2 keep other slugs out and preserve
   links in feature syncs. If the owner's wording needs a tidy-up, edit the owner
   too. Follow the "Concept shape" section of `conceptpowers:update-concepts` and apply with
   `edit-concept <slug> --file <patch.json> --reason "<rule> is owned by <owner>" --root .`. If the edit would leave a
   concept with no rule at all, stop and ask the user — that is a merge or a deletion, which is the user's call.
   **Keep the code under review:** once a rule is removed, code linked only to that concept is no longer reviewed
   against it (`review` reads only the concepts a file's `@concept` marker names). For the code that actually kept the
   removed rule, add the owner's `@concept:<owner>` marker (tag rules of `conceptpowers:scan`) and refresh the mapping
   with `node "<cli>" map --root . <those files>`.
7. **Check against everything, then settle.** For every concept edited:
   - `node "<cli>" compare-scope <slug> --for-dedupe --root .` — in a dedupe run the comparison set is **every other
     concept**, never a subset.
   - Run the consistency-check procedure of update-concepts, then
     `node "<cli>" attest-consistency <slug> --result pass|conflict --compared all --for-dedupe --root .`.
   - Test review and the code-impact report as in the edit procedure of update-concepts (the contract changed, so they still apply).
   - Settle by "Settlement paths": switch off — the user confirms with a viewer link per concept, then
     `settle <slug>`; switch on — a different agent (the approver), at the deepest-reasoning tier, runs
     `settle <slug> --by auto-approver`. The agent that edited never settles its own edit.
   - A conflict between two **green** concepts surfaced by the check is the user's to resolve, even with the switch on.
8. **Verify and show the result.** Run `dedupe-scan` again and report which pairs and terms are gone and which remain
   (skipped, asked, or undecided). Then show `node "<cli>" changed --since <the HEAD noted in step 1> --root .` (if you lost it, the commit before this
   run's first commit from `git log`; in a repository with no commit yet, the bare command). A non-owner concept will carry `⚠R`
   (rules shrank) — say that is expected here because the owner still holds the rule; point out any `⚠C` and any owner
   whose rules shrank. With the switch on, also show the marks of "Settlement paths" that this run made (boundary
   decided, and any new rule written or line moved from a concept it handed to trigger B). The user flags only what
   looks wrong; a flagged concept is reworked through the same edit path.
   End with the viewer link by the "Viewer link procedure" of `conceptpowers:update-concepts`.

## Prohibited

- Deleting a rule the owner does not already hold with the same meaning, or changing a rule's meaning while tidying —
  differing meanings go to the user (switch on: they are left alone and listed as skipped).
- Choosing an owner without evidence when `dedupe-scan` says it cannot tell.
- Comparing the edited concept with only its related concepts — a dedupe run always compares with all others.
- Settling or approving a concept this run edited by the same agent that edited it; writing `--by auto-approver` while
  the switch is off.
- Resolving a green ↔ green conflict, changing `init.json` (including the switch), moving the reference snapshot, or
  deleting a concept — these stay with the user even when the switch is on.
- Editing a concept's JSON directly or changing its `status` by hand — edits go through `edit-concept`, settling
  through `settle`.
- Reading reference material, or turning the scan into a code review.
