# Review — ② One concept · ③ Whole project (references/whole.md)

This file is loaded by `conceptpowers:review` for modes ② and ③ only. Mode ① (pre-change check) never
reads it. The judgment rules, the approved contracts and the prohibitions stay in the skill's `SKILL.md`.

## ② Concept → files

- `slug → files` in `docs/conceptpowers/.cache/mapping.json` + the `codePaths` of features that point to that concept
  (`docs/conceptpowers/features/**`). Skip paths that are not on disk.
- For [formal entries](../../update-concepts/references/notation.md), trace event producers and
  consumers across files. For each green v2 feature using the concept, follow the relevant `syncs` from
  `when` through any `where` to every `then` call. Cite the feature slug and sync name. Report unverified
  outcomes, including missing implementation paths.
- If there are many files, look first at the files that touch the rules (files handling the managed state that the
  allowed/restricted actions change), and tell the user the rest are sample-checked.

## ③ Whole project

- First check mapping integrity with `node "<cli>" audit --root .` (`unknownTags`, and `duplicateSlugs` — two or more
  concept files with the same slug), then run ② for every green concept. If there are `duplicateSlugs`, it cannot be
  decided which file is authoritative for that concept: postpone its judgment and report it, so the user can confirm
  merging it into a single file via `update-concepts`.
  Check each green v2 feature's syncs once across the project, including features missed by the concept pass.
  List red and pending concepts and features separately without judging their code.

## Report (②/③)

Per concept: number of files checked / violations (file, rule, grounds) / undecidables (which rule is vague) / files
left to sample checking. Write the recommended action as one of (a)/(b)/upgrade from the judgment section of
`SKILL.md`. The baseline is read-only, so concepts are created or edited only in `update-concepts` after the user's
confirmation.
