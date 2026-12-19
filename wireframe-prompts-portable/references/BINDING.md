# Binding contract

**Provenance: `@craft`.** How to bind this skill to a design system, or run it with none.

The skill has no built-in design system. `SKILL.md` never names a colour, font, radius, component, library, or URL — it references keys, which a token map resolves. Everything system-specific lives in swappable reference files, so binding and unbinding are file operations, not edits.

## Resolution order

At load, the skill resolves each slot to the most specific file present:

| Slot | Pattern | Fallback |
|---|---|---|
| Token map | `references/tokens.*.md` | `tokens.generic.md` |

That is the only slot. If more than one map is installed, the skill asks which aesthetic the user wants. **`tokens.generic.md` must always remain present** — it is the floor that guarantees the skill runs unbound.

## To unbind

Delete every `tokens.*.md` except `tokens.generic.md`, and the `tokens.*.json` twin of each one you delete. Nothing else changes. The skill runs standalone on neutral defaults with no residue of the previous binding.

Verify with:

```
grep -rEl '#[0-9a-fA-F]{6}|\.com|lk-[0-9a-f]' . --include=*.md
```

Only `tokens.generic.md` should appear, and only for its own neutral hex values. A hit in `SKILL.md` is a bug.

## To bind to your design system

Copy `tokens.generic.md` to `tokens.<system>.md` and replace the values. Then generate the machine-readable twin (see below). Three rules:

1. **Never rename a key.** `SKILL.md` references keys by name; a rename breaks the skill rather than restyling it.
2. **Provide every key.** Both maps must stay at full parity. A missing key resolves to nothing and the failure surfaces as a silently unstyled element.
3. **Prefer your system's semantic tokens over raw values.** Semantic tokens usually encode accessibility floors already, so contrast compliance comes free. Hand-rolled grey ramps are where contrast failures come from — one built for this exact purpose failed five of ten text tokens.

### The JSON twin

Each map has a `tokens.<system>.json` next to it, so tools can read the values without parsing
Markdown: the Figma variables importer in `hifi-prototype-workflow` and the lofi-prototype-harness
checks both do. The skill never loads it. The Markdown is the only file anyone edits; the JSON is
generated from it:

```
node scripts/check-tokens.mjs --write              # regenerate every twin
node scripts/check-tokens.mjs                      # fail if a twin differs from its Markdown
node scripts/check-tokens.mjs --file path/to/tokens.<system>.md [--write]   # one map, e.g. a bound system's
```

Tokens keep their key as the name and carry `$value` and, where useful, `$type`, `$description` and
`$contrast`, in the W3C design-token shape. CI runs the check, so a map and its twin cannot drift.

### Required keys

Aesthetic — `aesthetic.name` · `aesthetic.intent` · `aesthetic.frame.default` · `aesthetic.placeholder.bias` · `aesthetic.component.sourcing` · `aesthetic.ink`

The skill quotes `name` and `intent` verbatim when asking the user which aesthetic they want, so write them for a reader choosing between options, not as internal labels. A map with no `aesthetic` block can't be offered as a choice — it will load only as a silent fallback.

Colour — `bg.page` · `bg.surface` · `text.primary` · `text.secondary` · `text.hint` · `icon` · `border` · `placeholder` · `button.fill` · `button.label` · `focus` · `hero.fill` · `hero.text.floor`

Status ladder — `status.neutral` · `status.subdued` · `status.emphasis` · `status.critical`, each a fill plus a text colour

Type — `font.family` · `font.fallback` · `font.weight.regular` · `font.weight.semibold` · `font.weight.optional`, plus the `type.*` ramp

Geometry — `radius.button` · `radius.card` · `radius.chip` · `radius.scaffold` · `size.button.height` · `border.width.default` · `border.width.focus` · `opacity.external` · `space.scale` · `icon.scale`

Frames — `frame.mobile.*` · `frame.browser.*` · `frame.desktop.width`

### Optional additions

A **component-sourcing table** naming which library publishes each component, and which libraries to avoid. Worth adding whenever a system publishes the same component from more than one place, or keeps a deprecated library that outranks the real one in search.

A **contrast column** with computed ratios. Compute them rather than estimating; note any accepted gap rather than leaving it implicit.

## Product context is not a binding

The skill holds no product context and should never acquire any. Fixtures, state lists, framing rules, ownership tables, and requirements are per-project decisions the user supplies alongside the style contract.

**Resist the pull to add a context file.** It looks convenient and it quietly converts a shared aesthetic standard into one team's product opinion, which then travels to everyone who installs the skill. Product context is also the layer most likely to be confidential — real metrics, live experiments, internal team and partner names, internal domains — so keeping it out of the skill entirely removes the largest disclosure risk rather than managing it.

If a project wants its product instructions reusable, they belong in that project's own files, versioned with the project.

## Provenance tags

Every file declares one:

| Tag | Meaning | On release |
|---|---|---|
| `@craft` | Portable method. No system or organisation specifics | Ships |
| `@ds` | Design-system values, token names, component and library identifiers | Swapped |
| `@org` | Business context: real metrics, experiments, team and partner names, internal domains | Stripped or fictionalised |

`@org` is usually the higher disclosure risk, not `@ds`. A hex value is a house style; conversion rates and live experiment designs are not.

## Capability degradation

The skill assumes nothing about available tooling.

| Available | Targets | Phases |
|---|---|---|
| Nothing but the skill | `make`, `code` | none |
| Design-tool MCP, read only | `make`, `code` | `seed` (partial) |
| Design-tool MCP with plugin-API write | all three | all |

State missing capability once, then continue with what's available. Never fail because a phase can't run — a prompt is the baseline artifact and needs no tooling at all.
