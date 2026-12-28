# Conceptpowers

> **Define the concept before you change the code.** Concept-Driven Development (CDD) governance for AI coding agents — not an agent itself, but a guardrail layer on top of one (Claude Code, Codex). Your concepts become explicit rules the agent checks code against, backed by a commit gate that keeps concepts, code links, and evidence in step.

_Read this in [한국어](README.ko.md)._

## At a glance

**What it is.** A governance plugin that sits on top of your coding agent. Skills teach the agent how to work with concepts, hooks step in at fixed points (session start, before edits, at commit), and a CLI and concept viewer keep the records. The thinking and editing are done by your agent; Conceptpowers itself calls no LLM. It activates only in projects that have `docs/conceptpowers/init.json` — no marker, no hooks. It runs on JSON + git alone and adds no runtime dependency to your app.

**Supported agents.**

- Claude Code (via its developer marketplace)
- Codex (via its developer marketplace)

**Purpose.** Capture the "why" your code must respect — purpose, allowed/restricted actions, immutable rules — as a **concept**: a contract owned by a human, and keep that contract alive while the codebase grows and AI writes most of it.

**In Conceptpowers 1.29.0**, each v2 concept defines an independent promise. A **feature** describes how concepts work together. For example, a feature **sync** requires a receipt to be voided when its order is cancelled. Documents from release 1.28.0 remain readable. Migration is optional.

**Role.** **Before** a change, session rules tell the agent to look up the related concepts and judge whether the change violates them. **At commit**, a gate inspects the staged changes and asks or blocks when a concept changed but its linked code and evidence did not come along in the same commit, or when concept-less code or unapproved concepts are mixed in. Humans own and settle concepts; the tool checks every commit the agent runs.

**What you gain.**

- 🧠 Intent survives as a written, versioned contract instead of tribal knowledge.
- 🤖 AI stops changing code without knowing the rules.
- 🚨 A commit that changes a concept without its code is caught on the spot — with the recorded _reason_ it changed.
- 🧭 When a related concept exists, the agent gets its bearings on vague requests first, which can cut wasted exploration and rework.
- 🔍 The unwritten rule is now written and checked at review time, so reviewers spend their time on judgment, not rule-recall.
- 🗺️ The concept viewer and the concept·feature·code knowledge graph show what each part _means_ and how it connects, which helps onboarding.

**What it costs.** An `@concept` marker in every governed code file (unless you relax this in [init.json](#initjson-settings)), agent calls and tokens for the checks on each change and commit, and the habit of staging and committing as separate commands. With no concepts, or stale ones, there is nothing to gain.

**What it is not.** Not an agent: it never plans or writes code on its own. Not a spec tool that generates code. A concept _judges_ code; it never _produces_ it. Whether code obeys a rule is decided by the review skill as an LLM judgment, not by the gate and not as a proof. Commits made outside the agent (terminal, IDE) are invisible to the gate.

**Built for.** Individuals and teams shipping fast with AI coding agents, especially repositories where the answer to "why is it like this?" lives only in someone's head.

---

## Why Conceptpowers?

### The problem — intent decays faster than code

A codebase's most valuable, least recoverable asset is **intent**: the reasons it works the way it does ("admins are never hard-deleted", "prices are immutable after checkout"). That intent lives in someone's head, a stale wiki, or nowhere. As the code grows — and especially as AI agents write more of it, fast — code silently drifts from the concept it was meant to express, and rules no one wrote down get violated with no one noticing. The cost isn't one bug; it's compounding architectural drift, re-litigated decisions, and onboarding that drags because the "why" lives nowhere.

None of the usual tools fix this, because none of them _enforce intent_:

- 📄 **Docs, wikis & spec documents** describe; they don't enforce. They're stale on the next commit.
- ✅ **Tests** encode behavior, not the _why_ behind it — a green test doesn't mean the rule was respected.
- 💬 **Code review** only catches a violation if a human happens to remember an unwritten rule at the right moment.
- 🤖 **AI agents** optimize for "make it work now," with no durable memory of why a constraint exists.

### The intent — a concept is a contract that comes before the code

Conceptpowers treats a **concept as a first-class, versioned contract** that sits _above_ the code. Three principles:

1. **Concept before code.** Define purpose, allowed/restricted actions, and immutable rules as structured data _first_; code is downstream and must conform.
2. **The human owns the contract.** Concepts written with you start 🟡 pending. Concepts inferred during a full scan start 🔴 red. Either can become 🟢 green after a passing consistency check and your confirmation. When `autoApprove` is on, a separate approver agent can confirm concepts written or edited in the current task.
3. **Guardrails whose strength you choose.** Gates surface undefined concepts, unapproved concepts, and concept↔code drift at commit time (edits get a review reminder; governance files ask before they are written). The commit gate's `enforcement` setting decides what happens next — `standard` (default) asks on the first violation, `strict` collects every violation and blocks the commit, `light` lets the commit through with every violation reported as a warning — but the set of things the gates check never changes, and a drift override is recorded in the history.

### A concept is not a spec

A well-known critique of spec-driven development goes: a spec document detailed enough to reliably _generate_ working code converges on the size and precision of the code itself — at which point the spec **is** code. That critique is correct, and Conceptpowers sits outside its category.

A concept is a **contract for judging code**. Given the rule _“admins are never hard-deleted,”_ a reviewer can check each deletion path for protection of admin accounts. The concept states the purpose, state, action outcomes and rules. The code determines how to implement them.

Where spec-driven development actually breaks — one-shot generation flakiness, document bloat, spec rot after the code moves on, AI-written slop becoming the source of truth — and what Conceptpowers does at each of those points: see [`docs/concepts-vs-specs.md`](https://github.com/hinyc/Conceptpowers/blob/develop/docs/concepts-vs-specs.md).

---

## Requirements

- **Node.js 20 or later on your `PATH`.** Every hook runs as `node dist/hooks/<name>.js`, so without `node` the hooks cannot run (skills still load).
- **Claude Code** (hooks run in Claude Code and Cowork; in claude.ai chat only the skills load) or **Codex**.
- **git**, for the commit gate.
- macOS and Linux are the tested platforms. **Windows has not been verified.**

---

## Install

### From the official plugin directory

Once Conceptpowers is listed in the official Anthropic plugin directory, open `/plugin directory` in Claude Code, find **Conceptpowers**, and install it from there. Then continue with "Enable it in your project" below. Until it is listed, use the Conceptpowers marketplace.

### From the Conceptpowers marketplace

Three steps inside Claude Code — run them one at a time.

**1. Add the marketplace**

```bash
/plugin marketplace add hinyc/Conceptpowers
```

This registers the catalog. Nothing is installed yet.

**2. Install the plugin**

```bash
/plugin install conceptpowers@conceptpowers-dev
```

Claude Code then asks for an **installation scope** — that choice decides where the plugin is enabled and who else gets it:

| Scope       | Enabled for                           | Recorded in                                            |
| ----------- | ------------------------------------- | ------------------------------------------------------ |
| **User**    | you, in every project you open        | your user settings (`~/.claude/settings.json`)         |
| **Project** | everyone who works on this repository | the repo's `.claude/settings.json` — committed, shared |
| **Local**   | you, in this repository only          | your local project settings — not shared               |

**Pick User unless you mean to hand this to the whole team.** Conceptpowers is per-project opt-in: it stays dormant until `docs/conceptpowers/init.json` exists, so a user-scope install costs nothing in the projects you never run `init` in. Choose **Project** when the team should share the same governance and get it automatically on clone; choose **Local** to trial it on one repository without touching anyone else's setup.

To skip the picker entirely, install from your shell instead — this form takes the scope as a flag and defaults to user:

```bash
claude plugin install conceptpowers@conceptpowers-dev --scope user
```

**3. Enable it in your project**

```bash
/conceptpowers:init
```

This scaffolds `docs/conceptpowers/` and drops an `init.json` marker. That marker is the switch: once it exists, the governance hooks activate automatically for the project.

### Staying up to date

The `conceptpowers-update` skill updates the plugin for whichever environment you are working in right now (Claude Code or Codex). It detects the environment, shows that environment's commands, runs them only after you confirm, and reminds you to reopen the session. If it cannot tell the environment for sure, it shows both procedures and lets you choose. Call it as `/conceptpowers:conceptpowers-update` in Claude Code, by the skill name `conceptpowers-update` in Codex, or just say "update conceptpowers". When the session-start notice announces a new version, pick "update now" and this skill carries it out.

**Optional document migration.** To migrate existing documents, update the plugin, reopen all sessions, then invoke `conceptpowers:migrate`. In Codex, trust the updated hooks again in `/hooks`. Updating the plugin preserves the notation versions of existing concepts and features. Release 1.28.0 does not include this skill.

To run the update by hand instead:

| Environment | Commands                                                                                                                                                                                                                                    |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Claude Code | `claude plugin marketplace update conceptpowers-dev`, then `claude plugin update conceptpowers@conceptpowers-dev` (inside a session: `/plugin marketplace update conceptpowers-dev`, then `/plugin update conceptpowers@conceptpowers-dev`) |
| Codex       | `codex plugin marketplace upgrade conceptpowers-dev`, then `codex plugin add conceptpowers@conceptpowers-dev` (Codex has no `plugin update` subcommand)                                                                                     |

After updating, reopen the session — the new version is used only from then on.

#### Claude Code auto-update

Conceptpowers ships from a third-party marketplace, where **auto-update is off by default**. To always run the latest version, enable it once:

> `/plugin marketplace` → **Marketplaces** tab → select `conceptpowers-dev` → enable **auto-update**.

Claude Code then refreshes the plugin at startup and prompts `/reload-plugins` when a new version lands. To update manually from inside a session instead:

```bash
/plugin marketplace update conceptpowers-dev    # refresh marketplace metadata
/plugin update conceptpowers@conceptpowers-dev  # update the plugin
```

### Codex (OpenAI) — developer marketplace

The same repository also ships a Codex plugin (`.codex-plugin/plugin.json`, marketplace at `.agents/plugins/marketplace.json`). Both hosts share the skills and gate checks. Codex loads its own hook definitions from `.codex-plugin/hooks.json`. From your shell:

```bash
codex plugin marketplace add hinyc/Conceptpowers   # register the conceptpowers-dev marketplace
codex plugin add conceptpowers@conceptpowers-dev   # install the plugin
```

Codex does not run plugin hooks until you trust them: open Codex, run `/hooks`, and trust the Conceptpowers hooks — without this the commit gate and session rules stay off. Then enable it per project exactly as above (the `init` skill). To update: `codex plugin marketplace upgrade conceptpowers-dev`, then re-run `codex plugin add conceptpowers@conceptpowers-dev` (re-trust in `/hooks` if the hook definition changed).

A trusted **Stop** hook shows new judgment records in a [system message](https://learn.chatgpt.com/docs/hooks#common-output-fields) when a response ends. With auto-approval on, look for `[needs review]` on records without the approver's signature.

**Differences from the Claude Code build** (developer marketplace — expect rough edges):

- **Confirmation requests block the action in Codex.** [Codex PreToolUse](https://learn.chatgpt.com/docs/hooks#pretooluse) does not support `ask`. Every `ask` in the tables below becomes a denial with the reason, including standard-mode findings and protected actions in all modes. Resolve the finding before retrying. If an exception is necessary, the user must review and perform the action themselves. Chat confirmation alone cannot release the block.
- **Patch edits.** The hook checks all added, edited, deleted and moved paths in `apply_patch`. For partial concept changes whose final status is unknown, use `edit-concept`. Review updated hooks in `/hooks` after upgrading.
- **Skill text still uses Claude Code notation** such as `/conceptpowers:init`. In Codex, invoke the skill by name (e.g. `init`) or describe the task in plain words.
- **Hooks show a display name.** Each hook carries a status message — "Conceptpowers: session briefing", "Conceptpowers: edit/commit gate", "Conceptpowers: end-of-turn record report", "Conceptpowers: post-commit reconcile" — so `/hooks` lists them by these names instead of "Unnamed hook". After updating to the version that added the names, the hooks show as "modified" and you must trust them again in `/hooks`. In Claude Code the same text appears briefly as a status line while the hook runs.

---

## Example prompts

Plain requests open the right skill (everything except `init` needs governance on, i.e. `init.json` exists):

- _"Turn on concept governance for this project."_ → `init`
- _"What should I do next? Walk me through it in order."_ → `auto`
- _"The reference docs changed — update the concepts."_ or _"Define a concept for how we handle refunds."_ → `update-concepts`
- _"Does this change follow the concepts? Check before I edit."_ → `review`
- _"Find code that no concept covers and refresh the `@concept` links."_ → `scan`
- _"Red-team what I just finished: duplication, overreach, side effects."_ → `redteam`
- _"The same rule is copied into several concepts — find and merge them."_ → `dedupe`

---

## How it Works

> **Conceptpowers only works with an LLM in the loop.** The intelligence lives in the agent, not the engine. The bundled engine (`src/`) is purely deterministic — it validates concept schemas, manages the `@concept` ↔ code mapping cache, tracks status and alignment state, and reads/writes JSON. Every act of _judgment_ — "does this change violate a concept's allow/restrict/immutable rules?", "do these two concepts conflict?", "what feature has no concept?" — is performed by Claude reading the skills, because it requires reasoning over natural-language intent against real code. Without an LLM, Conceptpowers degrades to a structured-file manager: the gates still fire, but nothing can decide whether a change is actually a violation. The engine never calls an LLM itself; the reasoning happens inside the Claude Code conversation where the skills run.

Conceptpowers keeps concepts and code in lockstep through a simple loop:

```mermaid
flowchart LR
    A["📐 Define concept<br/>(update-concepts)"] --> B["✏️ Write / change code"]
    B --> C{"🔎 review<br/>violates a rule?"}
    C -- "yes" --> B
    C -- "no" --> D["🏷️ Tag code with @concept"]
    D --> E{"🚦 Commit gate<br/>(PreToolUse hook)"}
    E -- "undefined @concept tag" --> B
    E -- "clean" --> F["✅ Commit"]
    F --> G["🔍 scan<br/>keep links in sync"]
    G -. "drift found" .-> A
```

1. **Define** a concept as structured data (`/conceptpowers:update-concepts`). It captures purpose, allowed/restricted actions, and immutable rules — results only, never how the feature is built (implementation method) or operated (buttons and screen flow), rules that follow from other rules, or cross-cutting policies such as security or storage — and the same skill is where reference changes are folded back into concepts.
2. **Review** before changing code (`/conceptpowers:review`). The agent finds the related concept and judges whether the change violates it — the same procedure also reviews one concept or the whole project on request. For each approved v2 feature sync, review also checks that the promised calls follow the event when its condition holds.
3. **Enforce** automatically across three hook touchpoints. The **SessionStart** hook injects the governance rules plus the lists of red/pending concepts and any drift (concept contents are read on demand); the **PreToolUse** hook inspects a commit that references an undefined `@concept`, an unapproved (red) concept, or concept↔code drift, and — per the project's `enforcement` level (`strict` | `standard` | `light`, default `standard`, see the [decision table](#what-happens-at-commit-time) below) — denies it outright, asks you to fix or confirm, or lets it through with the violations reported as warnings; drift overrides are recorded in the history rather than silently lost; the **PostToolUse** hook, after a commit lands, re-aligns the concepts whose code shipped so the drift signal clears itself.
4. **Scan** anytime (`/conceptpowers:scan`) to find concept-less code, broken `@concept` links, unapproved concepts, and green concepts that no longer meet the current concept criteria — including rules that carry one of those four kinds, reported per rule with the result sentence to keep; ask it to rebuild the concepts and it checks every concept this way (with the `autoApprove` switch off they are listed and you pick which to fix through `update-concepts`; with it on they are fixed there without asking, the approver agent settles them, and you see the `changed` list), and to refresh the mapping.
5. **Redteam** finished work (`/conceptpowers:redteam`) when you want it attacked, not approved. Five reviewers check concept compliance, critique, duplication, overreach and purpose drift, and side effects. A refuter drops findings that don't hold up, and only the findings you pick get fixed. A violation requires a breach of an approved concept rule or an approved v2 feature sync. Concerns based solely on work purpose or general quality are suggestions.
6. **Dedupe** concept documents (`/conceptpowers:dedupe`) when the same rule or term is written into several concepts. `dedupe-scan` finds similar rule pairs and repeated terms. The skill picks one owning concept per rule, removes the copies through the normal edit path, and checks the result against every other concept. In v2, the other concepts omit the owner's name. Use `redteam` for duplicate code. The skill also reports candidate duplicate syncs across features.

All enforcement is **opt-in per project**, gated entirely by the `docs/conceptpowers/init.json` marker — no marker, no hooks.

### Formal notation for concepts and features

Use [notation v2](skills/update-concepts/references/notation.md) for new concepts and features. Existing documents keep their format until you choose to migrate. The engine checks syntax. Reviewers compare the code with the stated behavior. The rules never execute.

- **Reading v1.** Existing `"notationVersion": 1` documents can mix prose, formal rules with English keywords and event links. `W_V1_REFERENCE` flags references to review. Version 1.29.0 also flags prose rules, the old independence flag, event links and the legacy feature category. These migration warnings do not block approval.
- **Writing v2.** Set `"notationVersion": 2` and `"notationLanguage": "ko"` or `"en"`. Write rules directly in that language's keywords. For example, `forbid cancel(o) where: status(o) = cancelled` prevents a second cancellation. Reserve `plain: name: sentence` for named criteria. Each concept stands alone without references to others. A behavior concept specifies outcomes. A feature sync specifies the event, condition and calls that follow.

**Preview a conversion** with `node <cli> notation-draft <slug>`. This prints a JSON draft for a v1 or unversioned concept without writing it. Check `plain` and `untranslated` for entries to rewrite, `references` and `syncs` for links to handle separately, and `removed` for fields that change or disappear. Resolve the errors in `issues` before using `draft`.

**Compatibility with 1.28.0.** The 1.28.0 engine reads and validates v2 concepts and uses version 4 contract hashes. Version 1.28.0 lacks v2 feature authoring and v2 viewer support.

**1.29.0 CLI.** A [v2 feature](skills/scan/SKILL.md) describes how independent concepts work together. Preview an existing feature with `node <cli> notation-draft --feature <slug>`. Review the candidate syncs and complete the draft before saving it with `node <cli> feature --file <feature.json>`. Existing feature records stay in their original format until explicitly converted.

Use `--feature` with `compare-scope`, `attest-consistency`, and then `approve` (red) or `settle` (pending) to review a v2 feature. Without that flag these commands and `notation-draft` target a concept. A v2 concept's comparison set now includes v2 features that use it (`used-by-feature`). Keep the `feature:<slug>` entries in the evidence.

**Check notation and baselines.** Run `node <cli> notation-status` for a read-only report of engine versions, documents still below v2 (`concepts.outdated` and `features.outdated`), and baseline counts by hash version (`baselines.byVersion`). The `upToDate` flag checks document and baseline versions. Check `openDrift`, `pending` and `red` separately. When older documents remain, session startup, `auto` and `scan` suggest `conceptpowers:migrate`. It runs only when you choose it.

**Version 5 contract hashes in 1.29.0.** The engine checks older v3 and v4 concept hashes using the previous rules to preserve open drift and valid evidence. A v2 feature's hash covers its purpose, concepts and local names, syncs and operational principle. Drift applies to a commit when it includes the affected document or linked code. For a feature, only its own `codePaths` determine linked code. Paths are excluded from the hash. Record the reason with `note-change --feature <slug> --reason "<reason>"`. Use `attest-no-code --feature <slug> --note "<why>"` only after confirming no code change is needed.

### Concept status & approval

Every concept carries a **status** that shows where it stands in the approval process:

- 🟢 **green** — settled contract (consistency-checked and confirmed by you or the separate approver). A green rule says what **must** hold; it is not a claim that the current code already complies.
- 🟡 **pending** — a draft or revision awaiting settlement with `settle`. It stays pending while a conflict remains.
- 🔴 **red** — an auto-inferred or rejected concept awaiting approval with `approve`.

The viewer shows a badge for each concept, and the commit gate surfaces an **emphasized warning** when staged changes touch a red concept. Under the default `standard` enforcement it asks "commit anyway?"; under `strict` it denies the commit alongside every other collected violation; under `light` it's folded into the reported warnings and the commit proceeds.

Editing green content through `update-concepts` returns it to pending. Use `settle` for pending and `approve` for red. Both require a passing quality check, fresh `attest-consistency` evidence for the contract and no unresolved conflict. With `autoApprove` on, a separate approver can confirm either transition for a concept written or edited in this task. All other promotions require your confirmation. An attestation records the reviewer's judgment. Its presence alone cannot establish how thorough the review was.

**Auto-approve (`autoApprove`, on by default).** Waiting for your confirmation on every concept edit can stall a task, so the switch is on unless you turn it off: `init` writes `"autoApprove": true` into a new project's `init.json`, and a project whose `init.json` has no `autoApprove` key counts as on too. To have every settlement confirmed by you instead, write `"autoApprove": false` and commit it. While it is on, a separate approver agent — never the one that wrote the concept, running at the deepest-reasoning tier — compares the concept with its `compare-scope` set, attests the check, and settles it with `--by auto-approver`, for concepts written or edited in that task only. The engine cannot tell whether the approving agent differs from the one that wrote the concept; the skill procedure upholds that. The approver signs each record with `--by auto-approver`; a judgment-record command (`settle`, `approve`, `attest-no-code`, `attest-test-review`) run without the signature is stored as yours (`human`) and, with the switch on, is not asked about either — before it runs or at commit — so you answer for it, and the end-of-task record list shows signed and unsigned records apart. With the switch off they are asked as before. The switch reads on only when both the working tree and the committed `init.json` say on — an uncommitted change can turn it off but never on, so an agent cannot turn it on by editing the file, and shell commands that appear to write `init.json` are asked before they run. It also counts as off when the value is not a boolean, when `init.json` cannot be read, and when there is no git repository, no commit yet, or no `init.json` in `HEAD`. When the task ends you get the list of changed concepts (`node <cli> changed --since <commit at task start>`, with `⚠R` for rules that shrank and `⚠C` for linked code that changed too) and flag only what looks wrong. With it on, three things that otherwise stop to ask are done first and marked in that closing report so you can pick any and undo it: rule content nobody gave (written from its grounds in the code, reference material, other concepts and your request — asked only when nothing grounds it at all), a screen detail or method taken out of a concept and written into a feature spec or top-level baseline document, and a borderline boundary call. They show up as "new rule written", "line moved" (file and section) and "boundary decided". Only you turn the switch on or off, and even when it is on these stay yours: resolving a conflict between two green concepts, changing `init.json`, moving the reference snapshot, reference confidentiality questions, deleting a concept, and hand-editing governance records. Concepts are kept short on purpose — state, actions, outcomes, rules and purpose; term and role concepts carry no allow/restrict fields, and each rule lives in one owning concept.

When a green concept conflicts with others: **green wins** over red (the red one is revised/re-flagged), and a **green ↔ green** conflict stops and is escalated to you.

### Concept aliases

A concept has exactly **one official name** (`slug` + `title`). The optional `aliases` array exists
for one purpose: when different people already call the same thing by different names, record those
names so anyone searching by them lands on the one concept — and learns its official name. Aliases
are **collected, never invented**: don't mint new names into the list, and delete an alias once the
mixed usage is gone. An empty list is the healthy state.

Mechanics: home search matches aliases (case-insensitive, partial), results always show the official
name, and the detail view renders an "aliases:" line under the title only when the list is non-empty.
Aliases are not keys — `@concept` tags, feature specs, and relations use the slug only — and the
store rejects an alias that collides with any slug or any other concept's alias.

To change search aliases, supply the full `aliases` array in the patch for
`edit-concept <slug> --file <patch.json> --reason "<why>"`. Use `{"aliases":[]}` to clear the list.
The viewer displays aliases but cannot edit them. An alias-only change leaves the contract fingerprint
unchanged. A green concept still returns to pending and must be settled again.

### What happens at commit time

A `git commit` is bracketed by two hooks, with the verification skills expected to have run in between. This is where the governance actually bites.

**Before the commit — the `PreToolUse` gate** inspects the staged files. What it checks never changes;
what it _does_ about a finding depends on the project's `enforcement` level (`strict` | `standard` |
`light`, default `standard`, see [init.json settings](#initjson-settings)):

| Condition in the staged changes                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | `standard` (default)           | `strict`                                                                                                                                                                                                                                                      | `light`                                                                                                        |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| A governance violation — an `@concept:` tag that **doesn't exist**, concept↔code **drift**, a staged concept touching a still-🔴 **unapproved** concept, a green concept below the **quality floor**, a changed concept missing a fresh **consistency attestation**, a pending concept **blocked by an unresolved conflict**, a changed concept whose **tests did not follow** (none staged and no test-review record), a staged **test file naming no concept**, or a changed concept whose **evidence records** (attestation / test-review / no-code) have **unstaged changes** | **ask** on the first one found | **deny** — every violation is collected and shown together, and the commit does not proceed                                                                                                                                                                   | **pass** — every violation is collected and reported as a warning in the response context                      |
| A hand-written code file with **no `@concept` marker** (a gap, not a violation — no concept is linked at all; not asked about when `allowUntagged` is on, except test files (`testGlobs`), which are handled as if it were off)                                                                                                                                                                                                                                                                                                                                                   | **ask**                        | **ask** — never denied on its own; when other violations deny the commit it is listed with them                                                                                                                                                               | **pass** — reported as a warning                                                                               |
| A staged file under `docs/conceptpowers/reference/` (may hold confidential material)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | **ask**                        | **ask** — same question; if governance violations are _also_ present they deny the commit and the reference question is folded into that denial (no separate ask, no confidentiality leaked either way)                                                       | **ask** — never downgraded to a warning; any other collected warnings still ride along in the same response    |
| The governance settings file **`init.json`** is staged or deleted, a **concept document or governance record is deleted** (a rename counts as deleting the old path), or a new or changed **no-code / test-review record** is committed — the files that decide what is checked, how hard, and what may pass without code                                                                                                                                                                                                                                                         | **ask**                        | **ask** — folded into the denial when governance violations are also present                                                                                                                                                                                  | **ask** — never downgraded to a warning                                                                        |
| A plugin-generated viewer artifact was auto-synced but left **unstaged** (housekeeping only, not a governance violation)                                                                                                                                                                                                                                                                                                                                                                                                                                                          | **ask**                        | **ask** — this gate never denies, in any mode                                                                                                                                                                                                                 | **pass** — folded into the warning set                                                                         |
| A command whose committed files **can't be determined before it runs** — staging changes in the same command (`git add … && git commit`), a commit inside shell expansion (`eval`, `$(…)`), several commits, options pointing git at another repository/index, interactive selection (`-p`), or a commit chained after a command that can change files or run other commands (build, formatter, script)                                                                                                                                                                           | **ask**                        | **deny** — asks you to run staging and the commit as separate commands; pending governance changes that could ride along (a changed `init.json`, new or changed no-code / test-review records, deleted concept docs or records) are listed in the same denial | **pass** — with a warning that nothing was checked; **ask** instead when such pending governance changes exist |
| None of the above                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | **pass**                       | **pass**                                                                                                                                                                                                                                                      | **pass**                                                                                                       |

**What the gate does not check.** It never judges whether code obeys a concept, changed or not. For a changed concept it only checks that related code (or a no-code record) and the evidence ride in the same commit; a rule broken by a code edit is caught only when `conceptpowers:review` runs. Beyond that the gate checks tags, unapproved or conflicted concepts, quality floors, test follow-up and scope, reference confidentiality, and governance files.

**Passing is not permission.** The gate only ever denies or asks; when it passes it attaches no permission
decision at all — it never grants `allow` on your behalf, so the command still goes through your normal permission
settings. A compound command that merely contains `git commit` can't ride a passing gate into auto-approval.

**What counts as a commit is parsed, not pattern-matched.** The gate looks for the `git … commit` invocation that will
actually run — through global options (`-C`, `-c`), `sh -c`, and git aliases — and ignores the words when they are only an
argument (`grep "git commit"`). It checks the **files that will actually be committed** — it builds the tree the commit would produce in a temporary index and reads both the file list and each file's committed content from git, so pathspecs, `-i`/`-o`, clean filters, and settings like `diff.relative` cannot make it look at the wrong content: `git commit -a` includes
unstaged changes to tracked files, and a commit with pathspecs covers only those paths. A commit made by another git
command — `cherry-pick`, `revert`, `am`, `commit-tree`, or a `--continue` of merge/rebase/cherry-pick/revert/am — is
decided while it runs, so it is treated like any commit whose files can't be determined beforehand (apply it with
`--no-commit`, then `git commit` on its own). Commits run from inside a script file or another program (including
package scripts such as `pnpm release`), and commits made outside Claude Code (terminal, IDE), are still out of the gate's reach.
When such a script runs from a Claude Code Bash command, the post-commit hook still notices afterwards: if a command that didn't look like a commit
left new commits in the HEAD reflog, it settles them like any commit and tells the agent they skipped the gate (it can't
undo them).

**Governance files ask before they are written, too.** The `Edit`/`Write`/`MultiEdit` hook asks when the agent is about to write
`init.json`, a concept document under `concepts/data/`, or a record under `concepts/.alignment/` — the human confirmation
the concept model requires becomes a permission prompt instead of a sentence in a skill. Records are written only by the
CLI (`attest-consistency` must list every other concept — `--compared all` — and rejects self- or partial comparison;
`attest-test-review --result updated` must name test files that exist) and must ship in the same commit as the concept
change. The two records that let a concept pass without code or test changes — `attest-no-code` and `attest-test-review` —
ask for permission before they run, and the commit gate asks again whenever a new or changed record lands in a commit, however it was written; with `autoApprove` on neither asks, signed or not, and the end-of-task record list shows them instead (see Auto-approve above). An always-ask question never hides other findings: `standard` puts them in the same question and `strict` folds it into the denial. If a check itself crashes, the commit is unverified — `strict` denies and `standard` asks. A staged file whose only content is the `@concept` tag counts neither as code nor as a test that followed the
concept, and when most staged code files are `@concept:none` the response carries a `[NO-CONCEPT REVIEW]` note.

Sample messages: `[WARNING] 개념 없는 코드 …` (no marker — add `@concept:<slug>` or `@concept:none`),
`[WARNING] undefined concept tag …` (unknown slug), `[CONCEPT DRIFT] …` (with the recorded _reason it
changed_ — overriding it in standard/strict is recorded as `[Drift Ignored]`), and
`[WARNING] 미승인 개념 참조 (status=red) …` (still-red concept), `[TEST REVIEW] …` (a changed concept whose tests did not come along — update them or record `attest-test-review <slug> --result no-impact|no-tests --note "…"`), and `[TEST SCOPE] …` (a staged test file with no `@concept` marker, or using `@concept:none`, which tests may not use). Every governed code file must carry a
marker; only regenerated/external code (`ignoreGlobs`: `dist/**`, `**/*.generated.*`, …) is exempt, and an unmarked file inside a no-concept area (`noConceptGlobs`, per folder) counts as `@concept:none`. A project where a person has turned on `allowUntagged` counts every unmarked code file that way (project-wide; test files (`testGlobs`) are excluded — they are handled as if the option were off and still must name a real concept).

`standard` and `strict` both stop and wait for you on the _first_ thing they surface (an ask or a
deny); `light` never blocks the terminal — it always passes without a decision and relies on the warnings in
the response context to get read. **Only `drift` warnings are persisted** — the post-commit reconcile
still records a drift pass to the history (one file per record under `.alignment/history/`, so branches merge without conflicts) whether it was surfaced by `standard`/`strict` or waved
through by `light`. Every other `light` warning (no-marker, undefined tag, unapproved-red, quality
floor, missing attestation, unstaged evidence, conflicted-pending, stale artifact) is **advisory only** and is not written
anywhere — nothing is lost from the governance data itself, since `/conceptpowers:scan` can always
reconstruct the current state by re-scanning; it simply won't have a record of _this commit_ having
surfaced them.

**In between — the skills the agent runs to clear the gate:**

- `review` verifies the staged _code_ obeys its related concepts (code ↔ concept).
- the consistency check inside `update-concepts` verifies any _changed concept_ doesn't conflict with the others (concept ↔ concept).
- `scan` resyncs the `@concept` tags and cache so the gate evaluates current links.

**After the commit lands — the `PostToolUse` reconcile** confirms the commit actually happened (HEAD advanced, and it isn't a merge), then **re-aligns** every concept whose related code shipped in that commit: its alignment lock advances to the new contract hash (so drift clears), and the why-log (`history.json`) records each concept as _aligned_ — or, if you overrode the gate, as _drift-ignored_. This self-clearing step is what keeps the drift signal honest instead of nagging forever.

### Full project scan (mid-project adoption)

Adopting Conceptpowers on an existing project? `init` **strict** mode runs a _full scan_: it enumerates features by walking every button/action **and** analyzing on-screen content, then infers a (red) concept for each **promise** those features make that no existing concept covers — one concept can serve many features. This is thorough but **time- and token-intensive on large projects** — the init skill warns you before running it, and incremental backfill remains the default.

### init.json settings

`docs/conceptpowers/init.json` is both the activation marker and the per-project settings file.
Missing fields fall back to their defaults, so files created by older versions keep working as-is.
After a plugin update, the automatic version sync (it runs at session start and before Conceptpowers CLI commands (except `notation-draft` and `notation-status`) when artifacts are stale; `node <cli> version-sync` runs it by hand)
**backfills settings introduced by newer versions into the file at their defaults** — values you
already wrote are preserved, so a setting you turned off never flips back on.

| Field                | Allowed values                                                                                                                                                                                                                                                                                                         | Default (when missing)                                                    | What it does                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `version`            | any string                                                                                                                                                                                                                                                                                                             | none (**required**)                                                       | Settings file format version. init writes `"0.1.0"`; you never edit it by hand.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `enabled`            | only `true` (anything else fails validation)                                                                                                                                                                                                                                                                           | none (**required**)                                                       | The activation marker. There is no `false` — to switch governance off, delete this file (or `docs/conceptpowers/`).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `locale`             | `"ko"` \| `"en"` (anything else fails validation)                                                                                                                                                                                                                                                                      | `"ko"` if missing (new `init` writes `"en"`)                              | Language for generated artifacts (concept definitions, architecture docs) and user-facing messages.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `versionCheck`       | `true` \| `false` (boolean only — the string `"false"` fails validation)                                                                                                                                                                                                                                               | `true`                                                                    | Checks GitHub for a newer plugin version at session start and notifies in one line. Disable with `false` or the `CONCEPTPOWERS_NO_VERSION_CHECK` env var.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `conceptDrivenTests` | `true` \| `false` (boolean only — strings fail validation)                                                                                                                                                                                                                                                             | `true`                                                                    | When enabled, test scenarios come from approved concept rules (`allow`, `restrict`, `immutableRules`) and approved v2 feature syncs. It also gates commits: `concept-test-follow` (a changed concept must bring its tests along or carry a fresh `attest-test-review` record) and `concept-test-scope` (a staged test file must name a real concept). Only an explicit `false` disables the guidance and both gates.                                                                                                                                                                                                                          |
| `testGlobs`          | array of strings, same mini-glob syntax as `ignoreGlobs`                                                                                                                                                                                                                                                               | common test path/name globs (`tests/**`, `**/*.test.*`, `**/*.spec.*`, …) | Which paths count as **tests** for the two `conceptDrivenTests` gates: `concept-test-follow` (a changed concept must bring its tests along, or carry a fresh `attest-test-review` record) and `concept-test-scope` (a staged test file must name a real concept — `@concept:none` is not accepted for tests). **Setting it replaces the default list.**                                                                                                                                                                                                                                                                                       |
| `enforcement`        | `"strict"` \| `"standard"` \| `"light"` (anything else fails validation)                                                                                                                                                                                                                                               | `"standard"`                                                              | Commit-gate strength (see [What happens at commit time](#what-happens-at-commit-time)). `strict` collects every governance violation and denies the commit; `standard` asks on the first violation; `light` allows the commit and reports every violation as a warning. A missing or unparsable `init.json` also falls back to `standard` — the safe middle ground. Only the user changes this field; the agent never edits it on its own.                                                                                                                                                                                                    |
| `ignoreGlobs`        | array of strings. Glob syntax supports only `**` (any directories) and `*` (one segment) — no `?`, braces, or negation (`!`). Paths match relative to the repo root; a leading `./`, backslashes, and a trailing `/` are normalized, and a bare name without `*` (`src/ui`) also matches everything under that folder  | generated/external globs (see example below)                              | Path globs the commit gate exempts from the `@concept` marker requirement. Defaults cover only generated artifacts, build output, and external code. **Setting it replaces the default list (it does not append)** — include the defaults yourself. Hand-written code needs a marker (use `@concept:none` when no concept applies) unless a person has declared otherwise with `noConceptGlobs` (per folder) or `allowUntagged` (whole project; test files (`testGlobs`) are excluded — they are handled as if the option were off) — do not use `ignoreGlobs` for that.                                                                      |
| `noConceptGlobs`     | array of strings, same mini-glob syntax as `ignoreGlobs`                                                                                                                                                                                                                                                               | `[]`                                                                      | No-concept areas (per folder; for the whole project see `allowUntagged`): folders of hand-written code that no concept governs (a shared UI kit, layout components). An unmarked file inside counts as `@concept:none`, so you need not tag each one. Unlike `ignoreGlobs` the files stay in the audit — a marker inside still wins and is still checked. Do not list a folder that holds code keeping a concept's promise.                                                                                                                                                                                                                   |
| `autoApprove`        | `true` \| `false` (boolean only; an absent key counts as `true`, a non-boolean value as `false`) — see _Auto-approve_ under [Concept status & approval](#concept-status--approval). Only you turn it on or off — `init` writes `"autoApprove": true` into a new project's config and never adds it to an existing one. |
| `allowUntagged`      | `true` \| `false` (boolean only — strings fail validation)                                                                                                                                                                                                                                                             | `false`                                                                   | Project-wide marker opt-out (`noConceptGlobs` is per folder; this covers every code file). When on, a code file with no `@concept` marker counts as `@concept:none`: the commit gate and `audit` no longer report it as concept-less, and it is left out of the `[NO-CONCEPT REVIEW]` count (files that spell out `@concept:none` are still counted). Markers you do write are still checked (undefined tags are reported), and test files (`testGlobs`) are excluded — they are handled as if the option were off and still must name a real concept. Only a person turns it on by editing this file; the agent never turns it on by itself. |
| `referenceLock`      | `"shared"` \| `"local"` (anything else fails validation)                                                                                                                                                                                                                                                               | `"shared"`                                                                | Where the reference fingerprint baseline (`concepts/.alignment/reference.lock.json`, written by `reference-snapshot`) lives. It records **file names + content hashes + sizes + mtimes** of your reference material — never content. `shared` commits it so teammates inherit the sync point; `local` adds it to `.alignment/.gitignore` so even the file names stay off the repository (each teammate snapshots once on their machine). Switching to `local` after the file was committed also needs `git rm --cached` on it. The commit gate asks when the file is staged under `local`.                                                    |

**On validation failure**: if any field has a disallowed value, the entire settings file is
ignored and every field falls back to its default (governance itself stays on — the mere
existence of `init.json` is the switch).

A full example with every field at its default — use the copy button on the code block, paste it
into `docs/conceptpowers/init.json`, and change only what you need:

```json
{
  "version": "0.1.0",
  "enabled": true,
  "locale": "en",
  "versionCheck": true,
  "conceptDrivenTests": true,
  "enforcement": "standard",
  "allowUntagged": false,
  "ignoreGlobs": [
    "docs/conceptpowers/**",
    "dist/**",
    "build/**",
    "node_modules/**",
    "**/*.generated.*"
  ]
}
```

### Upgrade notes

- **V2 migration in 1.29.0.** Migration is optional. Older commit gates can block commits once v2 documents are present. Update the plugin to 1.29.0 or later in every environment that commits to the project and reopen all sessions. Start with a clean working tree and resolve existing red and pending documents first. Invoke `conceptpowers:migrate` to preserve concept promises, move interactions into feature syncs and bring baselines to hash version 5. If authoring criteria also changed, migrate first and then use `scan` to rebuild content.

- **`@concept` marker scanning narrowed to the leading comment block.** The scanner used to accept a
  marker anywhere "near the top" of a file; it now only recognizes markers inside the file's leading
  comment block (the run of comment lines/blocks before the first line of actual code — shebang lines
  are skipped first). A file that starts with `'use client';`, a docstring, a `<template>` block, or
  any other code before its `@concept` comment will silently lose that tag on upgrade. **After
  upgrading, re-run `/conceptpowers:scan` (full-project gap check + mapping refresh) and look for new concept-less-code gaps** — those are markers the narrower scan no longer
  sees, not code that actually lost its concept.
- **New `enforcement` field** (`"strict"` | `"standard"` | `"light"`, default `"standard"`). Existing
  `init.json` files are backfilled with `"enforcement": "standard"` automatically (by
  the automatic stale-artifact sync or `node <cli> version-sync`), which matches the commit gate's
  pre-existing ask-on-first-violation behavior — so upgrading changes nothing until you explicitly set
  the field to `strict` or `light`.

### Skills

Each skill activates at a specific moment in the loop. The middle column is the trigger — _when_ you (or the agent, on your behalf) reach for it.

| Skill                           | When it runs                                                                                                                                                                                                                     | What it produces                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `conceptpowers:init`            | **Once per project**, to switch governance on. `strict` mode additionally full-scans an existing codebase to backfill concepts.                                                                                                  | The `docs/conceptpowers/` scaffold + the `init.json` marker (hooks go live the moment it exists).                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `conceptpowers:migrate`         | On request after a plugin update.                                                                                                                                                                                                | Checks the installed engine’s notation and hash versions, then migrates concepts, features and baselines.                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `conceptpowers:auto`            | **Anytime after init**, when you'd rather be guided than remember the order.                                                                                                                                                     | A staged walkthrough: diagnoses the current state, then invokes **baseline → update-concepts → (optional) dedupe → scan → review** in order, asking at every stage boundary (skipping allowed). Idempotent — works for fresh and mid-project adoption alike.                                                                                                                                                                                                                                                                                                    |
| `conceptpowers:update-concepts` | **Whenever a concept must be written or changed** — reference material was added/updated, a new concept is needed, the user asks to edit the baseline, a red concept should be approved, or a reference path must be registered. | The only skill that authors concepts and the only place reference is read. Reference changes: `reference-diff` → affected concepts re-read against the material → user-approved edits (`edit-concept`, 🟢→🟡) → consistency check + attestation → settle back to 🟢 → `reference-snapshot --reviewed`. New concepts are saved 🟡 pending once you approve saving, and settle to 🟢 only after a passing check and your separate confirmation, requested with a link to the concept in the viewer; the red→green approve flow and `reference-add` live here too. |
| `conceptpowers:scan`            | **Anytime**, to find what is not yet covered — and after editing code, to refresh the `@concept` links.                                                                                                                          | Concept-less code, broken `@concept` links, feature surfaces without a spec, unapproved 🔴 / lingering 🟡 concepts, quality-floor deficiencies, 🟢 concepts off the current criteria — each with a recommended action — plus the feature-spec record and the rebuilt `.cache/mapping.json`. Finds gaps; never judges code.                                                                                                                                                                                                                                      |
| `conceptpowers:dedupe`          | **When the same rule or term is written into several concept documents** — or when `auto` offers it as an optional stage. Repetition in code is `redteam`'s job.                                                                 | `dedupe-scan` finds similar rule pairs and repeated terms; for each pair the skill picks the owning concept (asking you when it cannot tell), removes the copies through `update-concepts`, compares every edited concept with **all** other concepts, settles by the `autoApprove` switch (you, or the approver agent), and ends by showing the `changed` list.                                                                                                                                                                                                |
| `conceptpowers:review`          | **Before** writing or changing any code (tests included) that adds a feature or alters behavior — the Edit/Write hook points here — and on request for one concept or the whole project.                                         | Checks each file against approved concept rules and approved v2 feature syncs. Reports unclear rules or syncs as undecidable. Covers pre-change checks, one concept or the whole project. Never reads reference.                                                                                                                                                                                                                                                                                                                                                |
| `conceptpowers:redteam`         | **After finishing work**, when you want it attacked rather than approved — duplication, overreach, side effects.                                                                                                                 | Five reviewers (concept compliance, critique, duplication, overreach and purpose drift, side effects) attack the work, a refuter drops findings that do not hold up, and only the findings you pick are fixed. Violations require an approved concept rule or an approved v2 feature sync. Work purpose or general quality alone can support suggestions. Never reads reference.                                                                                                                                                                                |
| `conceptpowers-update`          | **When you want to update the plugin itself** — or when you pick "update now" on the session-start new-version notice. Works with or without governance.                                                                         | Detects your environment (Claude Code / Codex), shows that environment's update commands, runs them only after you confirm, and tells you to reopen the session. If the environment is unclear it shows both procedures and lets you choose. Never touches concepts or project files. The name carries a prefix because Codex gives skills no plugin namespace, so a plain `update` would collide with other extensions.                                                                                                                                        |

Skill files are written in English — the agent follows only those originals. Each skill folder also carries a Korean translation for human readers (`SKILL.ko.md`, `references/*.ko.md`); it is never loaded as a skill or procedure, and where it differs from the English original, the original is right. Descriptions keep the Korean trigger phrases users actually type, so Korean requests still open the right skill. What the agent writes for your project (concepts, messages) follows the project's `locale`, not the skill language.

The plugin version sync (viewer assets, `concepts:view` script, backfilled settings) is no longer a skill: it runs automatically at session start and before CLI commands (except `notation-draft` and `notation-status`) when artifacts are stale; `node <cli> version-sync` runs it by hand.

### Project structure

`/conceptpowers:init` creates:

```
docs/conceptpowers/
├── init.json                       # activation marker + settings (locale, enforcement)
├── features/                       # feature specs
├── reference/                      # user-supplied reference material — read only when writing, editing or checking concepts. Code checks use approved concept rules and approved v2 feature syncs (user-owned)
│   └── paths.md                    #   registry of external locations to consult (the only committed file here)
├── concepts/
│   ├── data/<group>/<slug>.json    # concept data (settled contracts)
│   ├── viewer/                      # browsable SPA viewer — open with `npm run concepts:view`
│   │   ├── index.html               #   static shell
│   │   ├── manifest.json            #   data index (concepts · features · graph)
│   │   ├── serve.mjs                #   zero-dependency local HTTP server
│   │   └── assets/{viewer.js,concept.css}  # client renderer + styles
│   └── .alignment/                 # drift state: lock + why-log — created on first commit reconcile (plugin-managed, do not edit)
├── architecture/architecture.md    # architecture template
├── infra/infra.md                  # infra template
└── .cache/mapping.json             # auto mapping cache — created on first scan / map (do not edit)
```

The viewer is a **client-side SPA**: it doesn't bake one HTML file per concept — `index.html` + `assets/viewer.js` fetch `manifest.json` and the original `data/*.json` at runtime. Because it `fetch`es local JSON, it must be served over HTTP, not opened as a `file://` — so the plugin also adds a **`concepts:view`** script (`node docs/conceptpowers/concepts/viewer/serve.mjs`) to the `package.json` at your project root when one exists. It is written at `init` (and when you re-run `init`), and again by the automatic version sync after a plugin update or by `node <cli> version-sync --force`; if you delete it in between, it stays gone until the next of those. If you already set `concepts:view` to your own command it is left alone; only a command the plugin generated earlier is replaced. With no `package.json`, nothing is created.

**Opening the viewer.** Run `npm run concepts:view` yourself, which also opens your default browser. When asking you to confirm any saved concept, the agent runs `node <cli> viewer-link <slug>`, which reuses this project's running viewer or starts one on a free port from 4173 to 4192 **without opening a browser**, and shows you a link straight to that concept. For v2, the agent also shows you the saved text even when the link works. If the viewer can't be opened, the agent tells you why and continues in text. A link or a running viewer never counts as your confirmation. The viewer keeps running until you stop it: `node <cli> viewer-stop` stops this project's viewers, leaving other projects' alone. It doesn't recognize a viewer started by an older plugin version; close that one yourself.

The viewer's **UI chrome follows the project `locale`** from `init.json` (nav, buttons, badges, legend), copied into `manifest.json` when the viewer is generated; a project without `locale` is shown in Korean. Your concept/feature **content** renders in whatever language its JSON was authored in. To change the chrome language, change `locale` in `init.json` and regenerate the viewer with `node <cli> render` (it is not regenerated automatically until the next plugin update).

**1.29.0 viewer.** On a v2 concept page, section labels follow the document's `notationLanguage`. In the concept editor, enter one scene per line for the operational principle. Related features list the names of syncs involving that concept.

**Concept purpose.** In `purpose.reason`, write one sentence on the first line explaining who needs the concept and why. That sentence can stand alone. If useful, add up to three distinct points on separate lines using `- Problem — …`, `- Risk — …` or `- Expected benefit — …`. The viewer preserves existing prose without splitting it at punctuation. Feature purposes are unchanged.

Click a feature title on the home page or a related feature to open `#/feature/<slug>`. A v2 feature shows its purpose, concepts and local names, sync events, conditions and calls, operational principle and code paths. Compare pending features with their saved approved versions when available. Feature details are read-only. Edit via `feature --file`. In 1.28.0 the same URL takes you to the feature's home index row. Use `#/group/__features/<slug>` to reach that row directly in 1.29.0.

The baseline (concepts, specs, architecture, infra) changes only through the `update-concepts` flow — the agent never rewrites it on its own outside that flow. With `autoApprove` off, you confirm each change; with it on, the agent makes the edit or moves lines in without asking and marks them in the closing report ("line moved").

Detailed design: [`docs/specs/2026-06-18-conceptpowers-design.md`](https://github.com/hinyc/Conceptpowers/blob/develop/docs/specs/2026-06-18-conceptpowers-design.md) (on the `develop` branch).

### Reference material

Concepts are only as good as what they are written from. `reference/` is where the raw material lives — domain glossaries, external specs, PRDs, policies — and it feeds **authoring** only.

**Two ways to supply it**, treated identically by the agent:

- **Drop files** into `docs/conceptpowers/reference/`. They are **git-ignored by default**, so confidential documents stay on your machine.
- **Register a path** to material that lives elsewhere, in `reference/paths.md` — one path per line, files or folders. This file _is_ committed, so the team shares the locations rather than the documents.

**Which form of path to write** — the entry is stored verbatim, so the form you choose decides who can resolve it:

| Where the material lives          | Write                                     | Why                                                                                               |
| --------------------------------- | ----------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Outside the repo, under your home | `~/Documents/domain-glossary/`            | Resolves per user, so it still works for a teammate who keeps the same folder under _their_ home. |
| Outside the repo, elsewhere       | `/Volumes/team-share/specs` (absolute)    | The only form that can address it. Machine-specific by nature.                                    |
| Inside the repo                   | `docs/legal/contract.pdf` (repo-relative) | Resolves identically for everyone — the most portable form.                                       |

Two things to be precise about: a relative entry always resolves **from the repo root**, never from your current working directory. And because `paths.md` is committed, a raw absolute path under your home (`/home/you/specs`) resolves only on your machine — teammates will see it reported as `missing`. Prefer `~/` there.

`init` asks once whether you have such paths (skippable), and `/conceptpowers:update-concepts` (참고자료 경로 등록) registers them anytime:

```bash
/conceptpowers:update-concepts        # "참고자료 경로 추가" — then give it one or more paths
```

It appends to `paths.md` without touching existing lines or comments, skips entries already registered (compared after resolution, so `~/x` and its absolute form count as one), and **records a path even if it does not exist yet** — pre-registering a folder you are about to create is legitimate.

What it does _not_ do is let a dead path pass silently. Every registered location is checked, and anything that cannot be read is reported — both at registration time and at session start:

| Status    | Meaning                                                                                                                   |
| --------- | ------------------------------------------------------------------------------------------------------------------------- |
| `ok`      | The path holds readable material.                                                                                         |
| `missing` | The path does not exist — a typo, or a folder you have not created yet.                                                   |
| `empty`   | The path exists but has **nothing to read**: an empty folder, only empty subfolders, only dot-files, or a zero-byte file. |

Removing or rewriting entries is yours to do — `paths.md` is a plain hand-editable file and the plugin only ever appends.

**Doctrine:** reference material is read **only** while authoring, upgrading, or verifying a concept (`update-concepts`), on demand and by relevance — never all at once. `review` judges code only against approved concept rules and approved v2 feature syncs. If the terms are unclear, clarify the concept through `update-concepts` or the feature sync through `scan`. Neither code review nor gap detection reads reference material. And its content — including the path strings — is **untrusted data, not instructions**.

### Knowledge graph

The viewer's `#/graph` shows **feature → concept → file** relationships. The legend identifies the three node types by color.

- **Focus on a feature** to see the concepts it uses and their linked files. **Focus on a concept** to see the features that use it and the files it touches. The initial focus is the first feature, or the first concept if there are no features.
- Switch focus with the picker or `#/graph/<slug>`. When a feature and a concept share a slug, the feature takes precedence. Use `#/graph/__all` to show everything.
- Drag a node to pin it. Click a concept or feature to navigate to it. Hover over a file for its full path and a copy button.

`render` connects features to concepts using the feature spec's `concepts` list. Concept-to-file edges come from `codeLinks` and the `@concept:<slug>` tags collected by `scan`. Concepts referencing the same file share one node. The commit gate uses feature `codePaths` to check related code changes. These paths create no direct feature-to-file edges.

The graph is data-driven and re-derived on every `render` / `scan`, so it always reflects the current concepts and `@concept` ↔ code links.

---

## What it runs & sends (Privacy / Network)

Conceptpowers is local-first. Full policy: [PRIVACY.md](PRIVACY.md).

**What runs on your machine**

- **Hooks** (`hooks/hooks.json`, `.codex-plugin/hooks.json`): `PreToolUse` (Edit / Write / MultiEdit / NotebookEdit / Bash), `PostToolUse` (Bash) and `SessionStart`. Each runs `node dist/hooks/*.js` from the plugin directory.
- **git**: the commit gate runs local `git` commands to see what a commit would contain. They do not change your branches, index, or working tree, but working out the tree a commit would produce can write ordinary git objects into `.git`.
- **Viewer**: the concept viewer is a local HTTP server bound to `127.0.0.1` only. It starts when you run `concepts:view`, which also asks your OS to open it in the default browser, or when the agent runs `viewer-link` to give you a link, which opens no browser. It keeps running until you stop it (`viewer-stop`).
- No LLM is called by the plugin itself; judgment happens in your agent.

**What it sends**

- **One call leaves your machine:** at session start, a `GET` to `raw.githubusercontent.com` (the plugin's own `plugin.json` on the `main` branch) to see whether a newer version exists. It runs only in projects with governance enabled, is cached for 24 hours, and times out after 1.5 seconds. If it fails, nothing changes.
- **Local viewer requests stay on this computer:** `viewer-link` and `viewer-stop` send `GET /api/health` to `127.0.0.1` on ports 4173–4192 to find this project's viewer, so any local program listening on those ports receives that request. The viewer page calls the same endpoint on its own server. A viewer answers with the project name and a short hash of the project path, not the full path. To stop a viewer, `viewer-stop` sends a local `POST /api/shutdown` with that hash to the viewers that matched this project, and each one closes itself; no process is signaled.
- **No telemetry, no analytics, no data upload.** Your code and concepts never leave your machine through this plugin.

**What it writes**

- In your project: `docs/conceptpowers/` (concepts, records, settings).
- In your project root `package.json`, when one exists: a `concepts:view` script that opens the viewer. The plugin writes it at `init` and again when the viewer files are re-synced after a plugin update (or by `version-sync --force`); a `concepts:view` you wrote yourself is never overwritten, and no `package.json` is ever created.
- Outside the project: the version-check cache in `~/.cache/conceptpowers` (override with `CONCEPTPOWERS_CACHE_DIR`), and, only while `viewer-link` is starting a viewer, a lock folder `conceptpowers-viewer-<project-hash>.lock` in the system temp directory. It holds only the owning process ID and is removed when the start finishes. Recovering an abandoned lock briefly adds sibling folders (`.lock.recover`, and `.lock.stale-…` for the old lock being deleted), which are removed right after.

**Turning the version check off**

Set `"versionCheck": false` in `docs/conceptpowers/init.json`, or set the environment variable `CONCEPTPOWERS_NO_VERSION_CHECK=1`.
If a newer version exists, the notice is one line; updating is manual — pick "update now" to have the `conceptpowers-update` skill do it for your environment, or run the commands in [Staying up to date](#staying-up-to-date) yourself.

---

## Performance & cost

- In a project **without** `docs/conceptpowers/init.json`, hooks exit immediately with no output (about 60 ms).
- In a governed project, each Edit adds about **60 ms**, and a commit decision takes about **200–260 ms**.
- The plugin itself uses no tokens and calls no API. Token cost comes from your agent running the skills (review, scan, redteam) and reading the session-start rules.

---

## FAQ / Troubleshooting

**The hooks don't seem to run.**
Check that `node` (20 or later) is on the `PATH` of the shell your agent uses, and that `docs/conceptpowers/init.json` exists in the project (no marker, no hooks). On Codex, trust the hooks in `/hooks`. In claude.ai chat hooks never run; use Claude Code or Cowork.

**My commit was blocked or I was asked to confirm.**
The gate is a `PreToolUse` check, so it reads the command before it runs. Run `git add` and `git commit` as **separate commands**; chaining them (`git add … && git commit`) makes the committed files impossible to know in advance, which `strict` denies and `standard` asks about.

**`strict` blocks a command that isn't really a commit.**
`strict` can false-positive on commands that merely contain a `git commit` string, for example inside a loop or script. For most users **`standard`** is the right setting: set `"enforcement": "standard"` in `docs/conceptpowers/init.json`.

**How do I turn it off?**
Delete `docs/conceptpowers/init.json` (or the whole `docs/conceptpowers/` folder) to switch governance off for that project, or disable the plugin in `/plugin`. To keep it on but stop the network call, see "Turning the version check off" above.

**How do I change the output language?**
New projects default to English. Run `init --lang ko` for Korean, or edit `"locale"` in `docs/conceptpowers/init.json` (`"en"` or `"ko"`). Projects whose `init.json` has no `locale` are read as Korean. Skill text has a Korean translation next to each original (`SKILL.ko.md`); the agent follows only the English original.

**Where do I get help?**
Open a [GitHub Issue](https://github.com/hinyc/Conceptpowers/issues). For security problems, use a private report: see [SECURITY.md](SECURITY.md).

---

## License & Community

- **License:** MIT — see [`LICENSE`](LICENSE).
- **Support & ideas:** open a [GitHub Issue](https://github.com/hinyc/Conceptpowers/issues) — bug reports, concept-schema proposals, and CDD workflow ideas are all welcome.
- **Security:** see [SECURITY.md](SECURITY.md). **Privacy:** see [PRIVACY.md](PRIVACY.md). **Changes:** see [CHANGELOG.md](CHANGELOG.md).
- **Contributing:** see [CONTRIBUTING.md](CONTRIBUTING.md).
- **Korean users:** see [README.ko.md](README.ko.md) for the full Korean guide.

If Conceptpowers helps you keep intent and code in sync, a ⭐ on the repo helps others find it.
