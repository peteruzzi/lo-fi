# Phases — direct node access

**Provenance: `@craft`.** Optional steps that use a design tool's plugin API through an MCP bridge. Any phase composes with any output target; each is independently skippable.

**All phases require a design-tool MCP with plugin-API write access** (except `seed`, which degrades to read-only). Without it, say so once and continue prompt-only. A prompt is the baseline artifact and needs no tooling.

**Load the design tool's own plugin-API guidance skill before any phase.** Mandatory prerequisite; skipping it causes hard-to-debug failures.

## Why phases rather than a fourth target

Direct node access is *more precise* about property values and *less accurate* about whether a design reads correctly, because it constructs nodes with no visual feedback loop. That makes it a poor substitute for a natural-language generator and an excellent complement to one. Each phase below is work where the output is either deterministic geometry or a mechanical transformation — cases where precision is the whole requirement and design judgement isn't involved.

---

## `seed` — ground the prompt in the real file

**Before** writing the prompt. Read the target file's actual state and reconcile it against the token map.

Collect: variable collections and their resolved values · subscribed libraries and available components · the selected frame's dimensions and existing structure · page inventory.

Then reconcile. Report any drift between the token map and the file, and ask which wins before continuing — the map may be stale, or the file may be off-system. Don't silently prefer either.

**Why direct access matters here:** REST-backed metadata calls are unreliable on large files in ways that are easy to miss. Page listings have under-reported badly (one page returned where the plugin API found roughly forty), variable-definition calls fail intermittently, and at least one file has had a page whose ID couldn't be recovered at all. Reading `figma.root.children` and the variable collections directly avoids all of that. If a page count looks implausibly low, that's the signature of this failure — cross-check before trusting it.

**Degrades to read-only:** without write access, gather what the read tools allow and flag the reliability caveat explicitly.

---

## `scaffold` — build the annotation layer

**After** generation. Construct the meta-layer directly rather than asking a generator to draw it.

In scope: canvas section bars · wayfinding/pathways cards · persona chips · `EXTERNAL — [team] owns` chips at `{{opacity.external}}` · block diagrams · requirement-tag labels.

All of it is fixed geometry with variable text, at `{{radius.scaffold}}` with a 1px `{{color.text.primary}}` hairline. A generator asked to produce this spends its design reasoning on something that has no design content, and tends to restyle it inconsistently across a board. Building it directly makes it identical every time — which matters, because the scaffolding is what tells a reviewer which regions are deliberately out of scope rather than unfinished.

Keep scaffolding visually distinct from product UI. The black hairline is the signal; a light `{{color.border}}` stroke reads as a real card. Never mix them.

---

## `audit` — verify style compliance mechanically

**After** generation. Read nodes back and check the **style contract** instead of eyeballing it. This audits appearance, not product logic — whether the numbers on a screen make sense is the user's concern, not the skill's.

Checkable without judgement:

- Every fill, stroke, and text colour resolves to a value in the active token map — no invented greys
- No colour outside the map appears anywhere
- Text contrast against actual resolved backgrounds meets the floor
- Type sizes land on ramp steps, with no sizes invented between them
- At most three font weights in use, and no all-caps text
- Radii, spacing, and icon sizes come from the map's scales
- Components resolve to the named source library where sourcing is required
- Fidelity tiers are visually distinguishable, and scaffolding is distinguishable from product UI

Report failures with node IDs and the offending value. Don't fix silently.

**Constraint worth knowing:** some generators write to a file type most read tools don't support. Where that's true, `audit` can't run against native output, only against a copy in a standard design file. Check support before promising this phase.

**Constraint worth knowing:** some generators write to a file type that most read tools don't support. Where that's true, `audit` can't run against the generator's native output, only against a copy in a standard design file. Check support before promising this phase.

---

## `tokens` — author the variable collection

**Setup, once per file or library.** Create the grayscale scale as real bound variables from the active token map, rather than leaving values hardcoded per node.

Worth doing because it makes every later phase cheaper: `convert` becomes a rebind instead of a per-node edit, and `audit` can compare against bound variables instead of inferring intent from raw fills.

Create one collection with the map's keys as variable names, so the file's variables and the token map stay legible against each other. Don't invent intermediate steps that the map doesn't define.

---

## `convert` — grayscale an existing file

**Standalone**, no generation involved. Rebind an existing full-colour file's styles to the grayscale map in place.

This is the phase with the strongest case for direct access: it's a bulk mechanical transformation across hundreds of nodes, exactly where imperative execution beats any prompt, and there's no design judgement in it.

Order of operations:

1. Run `seed` first. You cannot rebind what you haven't inventoried.
2. Map source colours to the grayscale equivalents, collapsing status hues to the `{{status.*}}` ladder — severity carries through fill weight and inversion, never hue.
3. Rebind variables where they exist; replace raw fills where they don't. Report the ratio, since a high proportion of raw fills means the file was off-system to begin with, which is useful to know.
4. Preserve geometry, type, and layout. This converts colour only.
5. Re-check contrast against the new backgrounds and report anything that fell below the floor. Removing hue changes contrast relationships in ways that aren't intuitive.

**Two things it must not do.** Don't silently correct a deliberate fork back to canonical — flag it and ask. And don't convert anything whose meaning is carried by hue or gradient; a gradient where the gradient *is* the content doesn't survive grayscale, so flag it for a design decision rather than flattening it.

Work on a copy, or confirm the user has one. This mutates a real file.
