# Update Concepts — D. Approving a red concept · G. Re-checking and settling a pending concept (references/settle.md)

This file is loaded by `conceptpowers:update-concepts` for triggers D and G — the two status transitions that
change no concept body. The common wrap-up and prohibitions stay in the skill's `SKILL.md`.

## D. Approving a red concept (red → green)

Human-written concepts never come here (pending → green settles with `settle`, through a consistency attestation and
the confirmation of "Settlement paths" in `SKILL.md`). Only when the user has reviewed a 🔴 red concept that the full
scan **auto-inferred** and requests approval — or, with the auto-approve switch on, when the approver agent approves a
red concept written or edited in this same task (never an untouched one):

1. Run `references/consistency.md` first (comparison set from `compare-scope`, attested with `--compared`) — green
   takes precedence over red, and a green↔green conflict goes back to the user even with the switch on. If a
   conflict remains, do not approve.
2. Switch off (or the user asked): show the check result and ask the user to confirm approving this content, by the
   "Viewer link procedure" of `SKILL.md`. This flow exists only because the user asked; if they do not confirm, the
   concept stays red. Switch on, concept touched in this task: the approver agent does this step by itself.
3. `node "<cli>" approve --root . <slug>` (the engine refuses without the quality floor + a fresh pass attestation).
   The approver agent writes `--by auto-approver` as well; without `--by` the record is the user's own.
   - Manual alternative (only when the user does it themselves): change `status` in the JSON to `green`, then
     `node "<cli>" render --root .`, and if a conflict was recorded,
     `node "<cli>" resolve-conflict <slug> --root .`. **Reverting (green → red)** is the same procedure with
     `status: red` — also only at the user's request. When the agent writes the concept file with Edit/Write an
     edit-permission prompt appears (writing via Bash shows none) — either way, proceed only for a change the user
     approved.
4. Report the result: it is now green, and if any red concept was pushed aside, say it was revised / re-flagged.
   Approve **only at the user's request** — never approve to get your own change through.

## G. Re-checking and settling a pending concept

Re-check a 🟡 pending concept (a human-written draft or an edited concept) and settle it. **Do not touch the body.**

1. Fix the comparison set with `node "<cli>" compare-scope <slug> --root .`, run `references/consistency.md`
   against it and leave the attestation with `attest-consistency --compared <compared>`.
2. Pass → settle by "Settlement paths" of `SKILL.md` (switch off: ask with the viewer link, then
   `node "<cli>" settle <slug> --root .`; switch on: the approver agent runs `settle <slug> --by auto-approver`, but
   only for a concept written or edited in this task — an untouched pending concept still waits for the user).
   Conflict → record the reason with `note-conflict`, keep it pending, and ask the user about revising / splitting it
   (that revision goes through `references/edit.md`). A conflict between two **green** concepts is always the
   user's to resolve.
