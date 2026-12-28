# Concept and feature notation

Write observable promises. The engine checks declarations and syntax. It does not execute the rules.
Set `notationVersion` to `2` and `notationLanguage` to `en` or `ko` per document. Use that language's
keywords, even if the viewer uses another language. Use the project language for names and reasons.

## English keywords

| Use                            | Spelling                                                                                |
| ------------------------------ | --------------------------------------------------------------------------------------- |
| Concept headings in the viewer | `concept`, `purpose`, `state`, `actions`, `allow`, `restrict`, `immutable`, `principle` |
| Feature headings               | `feature`, `purpose`, `uses`, `sync`, `when`, `where`, `then`, `principle`              |
| Derived and supplied state     | `computed`, `external`                                                                  |
| Rules and events               | `where:`, `forbid`, `always:`, `after`, `failure`                                       |
| Conditions and values          | `not`, `and`, `or`, `forall`, `in` (or `∈`), `true`, `false`, `none`                    |

Keep the JSON keys below in both languages. Headings are for display. Use identifiers without spaces.
Keep reserved words out of identifiers. Both `→` and `->` work.

## One independent concept

```json
{
  "slug": "order",
  "title": "Order",
  "category": ["behavior"],
  "notationVersion": 2,
  "notationLanguage": "en",
  "description": { "definition": "An order can be cancelled before it closes." },
  "purpose": {
    "reason": "Buyers need to cancel orders they placed by mistake.\n- Problem — Buyers may notice a duplicate order only after checkout.\n- Expected benefit — Fewer unnecessary returns."
  },
  "state": { "managed": ["status: Order → {open, cancelled}"] },
  "actions": {
    "signatures": ["cancel(order: Order) → done | failure \"Already cancelled\""],
    "allow": [
      "cancel(o) where: status(o) = open and eligible(o)",
      "plain: eligible: The buyer requested cancellation within 24 hours of purchase."
    ],
    "restrict": ["cancel(o) where: status(o) = cancelled → failure \"Already cancelled\""]
  },
  "principle": {
    "immutableRules": ["after cancel(o) → done: status(o) = cancelled"],
    "operationalPrinciple": [
      "cancel(o) → done",
      "after cancel(o) → done, cancel(o) → failure \"Already cancelled\""
    ]
  },
  "sources": [{ "kind": "decision", "supports": "Example cancellation policy" }]
}
```

- Give each state and action a distinct local name. Only owned state counts towards the quality minimum.
  List unique type parameters in `typeParameters` if needed. In `actions.signatures` give at least one named
  non-failure result per action. Separate alternatives with `|`. Use `found(Item)` for a typed result,
  `found(x)` for its actual value and `failure "reason"` for a failure. Never repeat a result or reason.
- Write formal entries directly in `state.managed`, `actions.allow`, `actions.restrict`,
  `principle.immutableRules` and `principle.operationalPrinciple`. A restriction may also read
  `forbid cancel(o) where: status(o) = cancelled`. Use `always: condition` for an unconditional invariant.
  For a quantified condition use `forall x in items: condition`.
- A call with no local declaration or a free name used as a condition is a judgment. Supply exactly
  one `plain: name: criterion sentence` in any of the five fields, preferably after the first use.
  Criteria are the only prose in those fields. An unused or repeated criterion fails validation.
  A criterion counts as neither a rule nor a scene. Fix syntax first, then recheck criteria.
- Put one scene per string, the purpose scene first. A single string is accepted too. Write earlier
  events in order as `after event,`. Omitting their outcomes matches any non-failure. Give the last
  event a result. Check argument counts even when `W_ARITY` only warns.
- Keep purpose, descriptions and boundaries in prose. Omit the `feature` category, leave `relations.related`
  empty and exclude other slugs even in `actions.interaction` and criterion text. Avoid `@slug` and dotted
  calls in concepts. When a rule needs an outside value, take it as an input.
- Check ordinary words in prose too. If another concept has the slug `user`, “The user can cancel”
  triggers `E_CONCEPT_REFERENCE` even without an explicit link. Name the actual actor where known,
  for example “The buyer can cancel”. Move a genuine dependency into a feature.

## Link concepts in a feature

Suppose `order` declares `cancel` above and `receipt` declares `voidReceipt(Order) → done`.
This feature fragment records what follows cancellation.

```json
{
  "notationVersion": 2,
  "notationLanguage": "en",
  "purpose": "A cancelled order has no valid receipt.",
  "concepts": ["order", "receipt"],
  "conceptNames": { "Order": "order", "Receipt": "receipt" },
  "syncs": [
    {
      "name": "Void receipt on cancellation",
      "when": "Order.cancel(o) → done",
      "then": ["Receipt.voidReceipt(o)"]
    }
  ],
  "operationalPrinciple": ["after Order.cancel(o), Receipt.voidReceipt(o) → done"]
}
```

Map every alias to a slug in `concepts`. Qualify each call with an alias and match the declared arity.
Give each synchronization a unique name, one `when` action event, an optional `where` condition on
state and at least one `then` action call. Bind inputs in `when` or `where`. Each matching assignment
triggers the calls once. Record promised order in the scenes. Features have no criterion lines.
Include real `sources` for synchronizations and follow `conceptpowers:scan` for writing and approval.

## Read v1 and migrate

Unversioned documents treat all five fields as prose. In v1, `formal: ` starts a formal entry and
`plain: ` escapes prose. Read a single scene string, the old `atomic` flag and event links in `sync`.
Quality warnings identify references to review. Rewrite descriptions in local terms, clear related
links when migrating and move event connections into features. For explicit v1 documents, also
review prose rules, the original independence flag, event links and the legacy feature category.
These migration warnings do not block approval. Keep existing versions during routine edits.

After updating the plugin and reopening the session, use `conceptpowers:migrate` for a version change.
`node "<cli>" notation-draft <slug> --root .` previews JSON without writing. Inspect `draft`, `removed`,
`plain`, `untranslated`, `references`, `syncs` and `issues` together. Replace legacy `if` with `where:`,
`null` with `none` and `success` with a result name. Drop `formal: `. Preserve links for the feature
before removing them. Apply the reviewed changes through [trigger C](edit.md).
