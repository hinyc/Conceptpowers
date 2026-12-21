# Concept notation v1

Use this guide for writing and reviewing a concept. The notation describes observable behavior.
The engine checks syntax. It does not evaluate conditions, run `sync` or generate an implementation.

## Choose the scope first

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

## Write one entry per promise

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
