---
name: scan
description: Use when the user wants to find what is NOT yet covered by concepts in a governance-active project ("상태 탐색", "개념 전수 점검", "audit", "감사", "개념 없는 코드 찾기", "구멍 찾기", "기능 명세", "feature spec", "매핑 갱신", "태그 달기") and after modifying, moving, or deleting code to resync @concept tags — concept-less code, broken @concept links, features missing a spec, unapproved red / lingering pending concepts, green concepts that no longer meet the current concept criteria — when the concept criteria changed and every existing concept must be rebuilt to them ("개념 재구성", "바뀐 기준으로 개념 정리"), and to wire @concept tags and the mapping cache. Finds gaps; it does not judge code against rules (that is review), nor critique finished work (that is redteam).
---

# Conceptpowers: Scan (find what no concept covers)

> **Init required:** if `docs/conceptpowers/init.json` is missing, **STOP** — governance is disabled
> until `/conceptpowers:init` runs (the engine CLI refuses too). Offer to run init now.

Talk to the user in the project's output language (`locale` in `init.json`; missing → `ko`); quoted prompts below are templates to
render in that language.

Find **what no concept covers** in the project, list it, and work through it with the user. This skill does not judge
whether code follows its concepts — that is `conceptpowers:review`. It does not author concepts either — when one is
needed, hand off to `conceptpowers:update-concepts`.

> **Concepts ONLY**: never read the content of `reference/` here. The only thing allowed is checking whether it is
> empty (folder listing + whether `paths.md` has entries).

> **When only refreshing the mapping after a code change** (tags/cache for a few files, after moving or deleting
> files): skip the Steps below and run only "Tag rules and mapping refresh". Run the full check when the user asks
> to "scan / find gaps / check everything".

> **Rebuilding every concept to the current criteria** (the user asks to rebuild the concepts, or to tidy every
> concept to criteria that changed): run only steps 5, 6 and 8, and in step 6 read **every** concept — green,
> pending and red alike — not just green ones. Gap, tag and feature-spec checks are not part of this mode.
> For a notation upgrade use `conceptpowers:migrate`. If both are requested, migrate before rebuilding.

## Steps

1. **Integrity + gaps (deterministic)**: run the CLI audit **with no file arguments** — that is full-scan mode. It
   walks `git ls-files` (applying `ignoreGlobs`) and outputs `{...report, conceptless: [...]}`. If there are
   `unknownTags`, `duplicateSlugs` or `conceptless`, it exits 1 — that is diagnostic data, not a failure.
   `node "<cli>" audit --root .`
   `brokenCodeLinks` in the full-scan result are code locations named by concepts' sources and code links that do not
   exist now (missing file, vanished symbol, line range past the file length). Concept documents are the baseline, so
   do not fix them — report the list so the user corrects the sources through `update-concepts` (trigger C, sources
   only — outside the contract fingerprint, so it re-settles without a new consistency check). `brokenCodeLinks` also
   cause exit 1, and that too is diagnostic data.
   - `unknownTags`: tags pointing at a concept that does not exist.
   - `duplicateSlugs`: two or more concept files with the same slug (the files are in `rels`). They are the baseline,
     so do not delete them directly — report them, and under the user's confirmation clean them up through
     `update-concepts` so only one remains.
   - `conceptless`: files with no `@concept` marker at all — the deterministic starting point for the gap judgment in
     step 2.
   - `unapproved`: every 🔴 red concept; `unapprovedRefs`: red concepts referenced by scanned files.
   - `pending`: every 🟡 pending concept; `pendingRefs`: pending concepts referenced by scanned files — the source
     of the list in step 4.
   - `unlinkedConcepts`: 🟢 green concepts with no linked code at all, neither by marker nor by feature spec. For such
     a concept the commit gate never asks for following code even when only its document changes, so recommend
     tagging the code that keeps the promise or linking a feature spec. If the concept truly needs no code (a term,
     an operating principle), leave it — this alone does not cause exit 1.
   - (With file arguments it checks tag consistency only and skips gap detection — run without arguments for a full
     check.)
2. **Gap handling (semantic judgment)**: for each file in the `conceptless` list, decide what it needs. Look for
   features, behaviors, roles, permissions or terms that need a concept but carry no tag.
   - **A concept already exists** → propose a tag (tag rules below).
   - **No concept exists** → hand off to `conceptpowers:update-concepts` (trigger B: defining a new concept). Before
     handing off, check whether reference is empty (existence check only); if it is, say "reference/ is empty —
     defining a concept now means writing it with no source material", then ask: ① proceed as is ② add files
     ③ register an external path (`update-concepts` trigger E).
   - **Code unrelated to any concept** (utils/types/config/scripts, shared UI used by many features — buttons,
     modals, layouts, design system) → an explicit **`@concept:none`** (not silence). Do not attach concepts to
     shared UI and tie down the screen's freedom. If such files gather in one folder, instead of marking each file
     `none`, propose a **no-concept area** to the user (`noConceptGlobs` in `init.json`, e.g.
     `src/components/ui/**`) — the user edits the config file. Files inside the area that carry a marker follow their
     marker, so do not declare a folder as an area if it mixes in files that keep some promise.
   - **A screen or modal for one specific feature** (e.g. an admin delete-confirmation dialog) → tag it with that
     feature's concept. Do not carve one modal out as a separate concept (it cannot explain its purpose without
     that feature's concept).
   - **Only when the behavior of shared UI is itself a promise to the user** (e.g. unsaved input is never discarded
     without confirmation) hand that promise off as a concept candidate — appearance, layout and wording belong to
     the top-level baseline documents, not to concepts.
   - The commit gate also catches code with no marker (`[WARNING] Code without a concept`, shown in the project's `locale`). `@concept:none` counts as
     a marker. Only regenerated or external code matching `ignoreGlobs` in `init.json` (`dist/**`,
     `**/*.generated.*` …) is exempt, and unmarked files inside `noConceptGlobs` — or anywhere in the project when
     `allowUntagged` is on (tag rules below; test files (`testGlobs`) are excluded — they are handled as if it were off) — count as `none`. At no enforcement level does this warning alone block
     a commit.
3. **Feature coverage (knowledge graph)**: for every entry point through which the user uses a feature (form submit,
   menu, route, command, etc. — per feature), check that `features/` has a feature spec with `concepts`
   (feature → concept) and `codePaths` (feature → code) filled in. If missing or empty, create it with the
   **Recording a feature spec** procedure below. This keeps `#/graph` connected. Do not create a spec for each shared
   UI element such as a button or modal — specs are per feature.
4. **red / pending (status)**:
   - 🔴 red (auto-inferred, unapproved) → show the list. Only if the user asks to approve one, go to
     `conceptpowers:update-concepts` (trigger D). **scan neither suggests nor grants approval on its own.**
   - 🟡 pending (user-authored draft, not yet settled) → show the list and recommend `update-concepts` (trigger G,
     consistency re-check and settling — the user confirms, or the approver agent does when
     `autoApprove` in `init.json` is on and the concept was written or edited in that same task). Do not call pending
     "unapproved" — it is a draft, not an inference. scan never settles or approves anything itself.
5. **Green quality floor**: `node "<cli>" quality --root .` (no slug — every concept). If there are deficiencies,
   report them and recommend filling them in with the user (no automatic filling; demotion is also the human's call).
6. **Green concepts against the current criteria (content)**: step 4 sorts concepts by status; this step reads the
   rule sentences of 🟢 green concepts and compares them with the criteria a new concept must meet now. Those
   criteria run only when a concept is written or edited, so a concept settled before a criterion existed can stay
   green while failing it. Do not restate the criteria here — judge by the new-concept definition procedure of
   `conceptpowers:update-concepts` (its qualification gate and "Results only" in its quality self-check) and the
   "Concept shape" section of that skill (fields that fit the category, no history in a rule, one rule with one
   owning concept). Start from the `warnings` of the `quality` run in step 5, then read each green concept's rule
   fields.
   - **Results only — four kinds a rule leaves out.** Read every rule sentence (`state.managed`, `actions.allow`,
     `actions.restrict`, `principle`) for the four kinds, judged by the tests in "Results only" of that skill's
     new-concept definition procedure: **implementation method** (timing, intervals, time values, request values, cache, how
     something is stored, internal code values), **interaction method (UX)** (which button, order or screen flow;
     screen look, placement or wording), **derivable from another rule**, **cross-cutting policy** (security,
     storage, logging … applied alike to many features). Rules that state only a result — permission, target scope,
     whether something can be done at all, that two things do not change each other — are not findings.
   - Check [notation](../update-concepts/references/notation.md) for dependencies on other concepts.
     In v2, check descriptions, purposes, criteria, interactions and related concepts as well as rules.
     Flag references whose event links belong in feature syncs. Name the participating concepts, event,
     condition and calls. Keep each concept's own promise independent. In v1, prose alone is not a defect.
     Treat `W_V1_REFERENCE` as a warning and report separate errors. Preserve legacy links until migration.
   - Show **one line per concept**: slug · which criterion it misses · where the rule sentence is (field and item,
     e.g. `actions.restrict` item 2). For the four kinds, show **one line per rule** under the concept: the rule
     sentence (field and item) · which kind · the result sentence to keep instead, or "delete" when the result is
     already kept elsewhere. Rules that collapse into one result sentence are listed together with that one
     proposal. A borderline case — e.g. a rule promising accessibility or findability that may or may not be screen
     detail, or a limit that may be a result promise or an implementation value — is shown as a **candidate** for
     the user to decide when the switch is off; with it on, scan decides it by the same criteria and marks it
     "boundary decided" (one-line reason).
   - scan never edits a concept or changes its status itself — it hands a concept to `conceptpowers:update-concepts`
     with "trigger C, target `<slug>`" (the edit demotes it green → pending, and it settles again only after a fresh
     consistency check and confirmation), with the proposed result sentences as the edit to make. Several concepts go
     as one list and update-concepts edits each by its trigger C edit procedure; the batch flow there is for
     defining new concepts, not for these edits. A rule repeated in another concept goes to `conceptpowers:dedupe`
     instead. Who picks follows the auto-approve switch, read as "Settlement paths" of `conceptpowers:update-concepts` says:
     - **Switch on — do not ask which to fix.** Hand over every listed concept, borderline ones included.
       update-concepts fixes each (the writer never settles it) and a separate approver agent settles it; end with
       that section's `changed --since <start commit>` list, one line per concept on why it changed, and the three
       marks of "Make first, report after" there: **new rule written**, **line moved** (an interaction-method or
       screen detail, or a cross-cutting policy, taken out of a concept is saved into a feature spec or top-level baseline document without asking — file and section) and
       **boundary decided**. Stop and ask only for that section's human-only matters (a green ↔ green conflict,
       `init.json` or other settings, the reference snapshot or confidentiality, deleting a concept, hand-editing
       `.alignment`) and for rule content with no ground at all — rule content nobody has given is otherwise written
       from its grounds.
     - **Switch off — list only.** Show every proposal at once, as the draft review of the batch flow does, and hand
       over only the concepts the user picks.
   - This compares concept text with the criteria only — it does not read reference and does not judge code.
7. **Tagging + mapping refresh** (rules below), then `node "<cli>" render --root .`.
8. **Report**: gaps / broken tags / missing feature specs / red / pending / quality deficiencies / green concepts off
   the current criteria (every concept in the rebuild mode, with the per-rule lines of step 6) + the recommended
   action for each. The baseline is read-only, so concepts are created or
   edited only in `update-concepts` — after the user confirms, or with the switch on through the approver agent
   (step 6; the report then carries the `changed` list and the three marks). Whether code follows its concepts was not judged here —
   for a full judgment continue with `conceptpowers:review` in whole-project mode.
   Run `node "<cli>" notation-status --root .` and include separate counts for `concepts.outdated` and
   `features.outdated`. If either is nonempty, offer `conceptpowers:migrate`. Only hand off by user choice.

## Tag rules and mapping refresh

1. **Every governed code file carries an explicit `@concept` marker at the top** — no silent gaps. The project-wide
   exception is `allowUntagged` below.
   - **`allowUntagged`** (`init.json`, default `false`): when a person has turned it on, a code file with no marker
     counts as `none` — it is not a warning or a gap, so do not require or push a tag on it (this also applies to the
     Steps above). A file that does carry a marker follows that marker, and a tag pointing at an undefined concept is
     still checked (`unknownTags`). The test-file rules do not change. `noConceptGlobs` covers folders;
     `allowUntagged` covers the whole project. Only a person turns it on, by editing the config file — **never turn
     it on yourself and never edit `init.json` for it.**
   - If a concept applies, put `@concept:<slug>` **inside the top comment block, before the first line of code**.
     The engine scans only that block — if `'use client';`, a docstring or `<template>` comes first, the marker is
     not seen. The slug must match the concept slug exactly. If a file spans several concepts, add several tags
     (after the split review of concept `concept-code-binding`).
   - If no concept applies, put **`@concept:none`** in the same place. It is a reserved word: it passes the gate but
     is not treated as a concept.
   - `ignoreGlobs` auto-excludes only regenerated and external code. Unless `allowUntagged` is on, hand-written code
     needs a marker — inside a no-concept area the user declared with `noConceptGlobs`, it counts as `none` without a
     marker. Even when `allowUntagged` is on, test files (`testGlobs`) are excluded — they are handled as if the option
     were off, so they still need a marker.
     Add a path to `ignoreGlobs` only when it is truly generated — never widen it to dodge the audit.
2. Refresh the mapping cache:
   `node "<cli>" map --root . <changed files...>`
   - Incremental by default: only entries for the given files change; the rest are kept. **Deleted files must also be
     passed as arguments** for their stale entries to be removed.
   - To rebuild from scratch (recovering a corrupted cache) use `--full`:
     `node "<cli>" map --full --root . <all source files...>`.
   - Then `node "<cli>" render --root .`.
3. If a tag points at a concept that does not exist (`unknownTags`), define the concept (`update-concepts` trigger B)
   or fix the tag.
4. When moving or deleting files, move the tags and refresh the mapping in the **same commit**.
5. `mapping.json` is a **cache**, not the baseline. The truth is the `@concept` tags in the code.

## Recording a feature spec (feature → concept, feature → code)

> Do not read reference here. Feature specs are the **only source** of feature→concept and feature→code links.
> Use the project `locale` (default `ko`). For new and v2 records, use the v2 procedure below with steps 1–4
> and 6–7. Step 5 describes legacy records only. Keep those intact until the user requests migration.

1. **Identify the feature** — one concrete user surface: a button, form submit, menu action, route, command. A short
   `title` and a one-line `description`.
2. **Feature → code** (`codePaths`): the list of implementing files.
3. **Feature → concept** (`concepts`): the concept slugs this feature realizes. If none exists, define it first with
   `update-concepts` (trigger B) and come back.
4. Decide the slug (kebab-case, unique) and `group` (optional).
5. Validate and record through the engine (schema check, duplicate slugs rejected):
   `node "<cli>" feature --root . --file <feature.json>`
   JSON: `{ slug, group?, title, description?, concepts[], codePaths[] }` → `docs/conceptpowers/features/[group/]<slug>.json`.
6. Check that the same files carry `@concept:<slug>` tags and refresh with `map` — concept and feature meet at the
   same file node.
7. `render`. Slugs in `concepts` must be exact — edges to a concept that does not exist are silently dropped.

### Version 2 features (unreleased development CLI, unavailable in 1.28.0)

Run `node "<cli>" notation-status` to check versions and `features.outdated`. This read-only command skips
automatic version sync. Check `openDrift`, `pending` and `red` even when versions are current. Feature records
use `feature:<slug>` as their key. Pass only the bare slug to commands with `--feature`.

1. To preview an existing feature, run `node "<cli>" notation-draft --feature <slug>`. This skips automatic
   version sync and writes no files. Review `missing` concepts, `interactions` and `untranslated` syncs alongside
   the proposed `draft.syncs`. For an existing v2 record, `draft` is the saved feature.
2. Keep the links from steps 1–4. Set `notationVersion` to 2 and `notationLanguage` to `ko` or `en`.
   Map local names to slugs in `concepts` via `conceptNames`. Describe the outcome in `purpose` and write
   example event sequences in `operationalPrinciple` (an array). Each entry in `syncs` has a name, a `when`
   event, an optional `where` condition and a `then` list of calls. Include at least one source in `sources`
   for a feature with syncs.
3. Save just the completed feature object with `node "<cli>" feature --file <feature.json>`. The JSON selects
   the version. A new v2 contract starts red. Changing a green contract makes it pending. Never set the
   approval status by hand. Refresh links and render as in steps 6–7.
   After rendering in development, open `#/feature/<slug>` to check the read-only feature details and syncs.
   Compare pending features with their approved versions when available. Use `#/group/__features/<slug>`
   for the index row. In 1.28.0 the feature URL also leads to that row.
4. Run `node "<cli>" compare-scope --feature <slug>`. Check the concepts it uses (`uses`) and other features
   sharing any of them (`shared-concept`). If `requiresAll`, check every entry in `all`. Compare the calls,
   results and conditions against the declarations and other syncs. Record the actual outcome with
   `node "<cli>" attest-consistency --feature <slug> --result pass|conflict --compared <compared>`.
   Use the returned `compared` unchanged, including any `feature:<slug>` keys.
5. Only after approval and a current pass covering the full required scope, with all used concepts green
   and conflicts resolved, use `node "<cli>" approve --feature <slug>` for red or
   `node "<cli>" settle --feature <slug>` for pending. Follow the existing human or separate approver procedure.
   Omitting `--feature` on draft, scope, attestation and approval commands targets a concept, even if the slug matches.
6. For a v2 feature tracked with a v5 hash, record why it changed with
   `node "<cli>" note-change --feature <slug> --reason "<reason>"`. Open drift applies to a commit that
   includes the feature document or code in its own `codePaths`. Only after checking the linked code and
   confirming no code change is needed, follow the approval procedure to record
   `node "<cli>" attest-no-code --feature <slug> --note "<why>"`. A change reason alone does not attest this.

## Backfill modes

- incremental: report gaps only and recommend gradual backfill — including missing feature specs and links.
- strict: push to resolve every gap immediately (init strict or at the user's request).

## Viewer link (last step — never skip)

After `render`, end with a clickable viewer link by following the "Viewer link procedure" section of
`conceptpowers:update-concepts`.
