# Concept notation

Use this guide for writing and reviewing a concept. The notation describes observable behavior.
The engine checks syntax. It does not evaluate conditions, run `sync` or generate an implementation.

## Write an independent concept in v2

Choose the notation per concept. In v2 set `notationLanguage` to `en` or `ko` and use that
language's keywords throughout. The five rule fields below default to formal notation. Omit
`formal: `. This fragment shows a second cancellation failing after the first one succeeds.

```json
{
  "notationVersion": 2,
  "notationLanguage": "en",
  "category": ["behavior"],
  "typeParameters": ["Order"],
  "state": { "managed": ["status: Order → {open, cancelled}"] },
  "actions": {
    "signatures": ["cancel(order: Order) → done | failure \"Already cancelled\""],
    "allow": ["cancel(order) where: status(order) = open"],
    "restrict": ["cancel(order) where: status(order) = cancelled → failure \"Already cancelled\""]
  },
  "principle": {
    "immutableRules": ["after cancel(order) → done: status(order) = cancelled"],
    "operationalPrinciple": [
      "after cancel(order) → done, cancel(order) → failure \"Already cancelled\""
    ]
  }
}
```

- Give states and actions distinct names. Declare at least one named non-failure result per
  signature. Use `where:`, a result name such as `done`, and `none` in place of v1's `if`,
  `success` and `null`. Both `→` and `->` work. Check argument counts even when `W_ARITY` only warns.
- Write one scene per string in `principle.operationalPrinciple`. A single string also works.
  An event without an outcome matches any non-failure result. Always give the last event a result.
- For a judgment such as `eligible(order)` in a condition, supply exactly one matching line in
  a rule field, e.g. `plain: eligible: The request arrived within 24 hours of purchase.`
  Use these lines only for judgments used in the rules. Declare local states and actions explicitly.
- Omit `atomic` and `sync`, exclude `feature` from `category` and keep `relations.related` empty.
  Formal entries reject `@slug` and dotted names. Keep other concepts' slugs out of descriptions,
  purpose, criterion text and `actions.interaction` too.

## Preview a move to v2

Run `notation-draft <slug> [--root <dir>]` on a v1 or unversioned concept. It prints JSON in
the project language without writing files. Review `draft` alongside `removed` and `syncs`.
The draft drops `atomic` and `sync`, maps `feature` to `behavior` and clears `relations.related`.
Preserve the meaning of cross-concept interactions separately before migrating. Rewrite `plain`
and `untranslated` entries, resolve `references` and check `issues`. Use the normal
`edit-concept` flow with the reviewed fields. To remove existing `atomic` and `sync` fields
in the patch, set them to `null`.

## Keep v1 or unversioned prose

Existing documents can stay on their current version. Omit `notationLanguage` and keep
`principle.operationalPrinciple` a string. `W_V1_REFERENCE` flags otherwise permitted references
that would fail v2 checks. The warning does not block promotion.

### Choose the scope first

- Set `atomic: true` only for a concept with its own purpose and rules that stand alone, even without
  the concept it was split from. Omitted or false means non-atomic.
- Check **five fields** in prose and formal entries alike — `state.managed`, `actions.allow`,
  `actions.restrict`, `principle.immutableRules` and `principle.operationalPrinciple`.
  An atomic owner cannot reference another concept here. A non-atomic owner may reference only
  **atomic** peers here, e.g. `@delete.erase(item)` if `delete` is atomic. Self-reference is fine.
- Use registered slugs in `@slug` or `@slug.name`. Quoted literals and local type parameters are
  not references. Prose can also name a registered slug. Keep purpose, descriptions, judgment
  criteria and role boundaries (`actions.interaction`) in prose. Put event links in top-level
  `sync`. Boundaries and event links can point to either kind of concept.

### Write one entry per promise

Use English keywords and the project's `locale` for names and reasons (default `ko`, Korean).
Use Unicode identifiers without spaces. Keep the original arrays of strings and the single
operational principle string. With `notationVersion: 1`, prefix formal entries in the five fields
with `formal: `. Ordinary text stays prose. Without the version, even those prefixes are literal.
When enabling v1, prepend `plain: ` once to existing prose starting with `formal: ` or `plain: `.
Remove only that first escape when reading. Replace the original entry when converting it.

The optional arrays `typeParameters` (unique names), `actions.signatures` and `sync` require v1
when populated. Omit empty arrays. Their strings take **no prefix**. Example fragment for
`locale: en`, assuming an atomic notification concept:

```json
{
  "notationVersion": 1,
  "typeParameters": ["Order"],
  "state": { "managed": ["formal: status: Order -> {open, shipped, cancelled}"] },
  "actions": {
    "signatures": ["cancel(order: Order) -> success | failure \"Already shipped\""],
    "allow": ["formal: cancel(order) if status(order) = open"],
    "restrict": ["formal: cancel(order) if status(order) = shipped -> failure \"Already shipped\""]
  },
  "principle": {
    "immutableRules": ["formal: after cancel(order) -> success: status(order) = cancelled"],
    "operationalPrinciple": "formal: after cancel(order) -> success: @notification.notify(order)"
  },
  "sync": [
    {
      "name": "notifyCancellation",
      "when": "cancel(order) -> success",
      "then": ["@notification.notify(order)"]
    }
  ]
}
```

- State uses `name: Type`. A `computed name: Type = expression` or `external name: Type` does
  not count as owned state. Types also include `T[]`, `T?` and parenthesized types.
- Declare one success (optionally `success(Type)`) and zero or more failures per domain action.
  Leave out internal steps, code symbols and calling conventions. Events are calls with an optional
  outcome. An event's `success(value)` describes the actual result.
- Allow a call unconditionally or with `if`. Restrictions can also use `forbid call` with an optional
  condition. State how overlapping rules combine. Conditions support comparisons, `in`, `not`,
  `and`, `or`, parentheses and `forall x in items: condition`.
- Use `always: condition` or `after event: condition` for invariants. Show one typical outcome with
  `after event: event` in the operational principle.
- Give each `sync` a unique name, one `when` event, an optional `where` condition and one or more
  `then` calls. Bind variables in `when`. State any required ordering explicitly.
