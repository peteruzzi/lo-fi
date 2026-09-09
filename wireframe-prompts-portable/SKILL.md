---
name: wireframe-prompts
description: Emit the shared style contract that makes low-fidelity grayscale wireframes look consistent across a team — tokens, typography, components, fidelity tiers, and contrast standards — for a design agent such as Figma Make, v0, or a plugin-API generator. Use when prototyping a screen or flow, converting a design to wireframes, or before pasting a hand-written prompt into such a tool. Governs how wireframes look, not what they say.
---

# Wireframe Prompts

A shared aesthetic standard for low-fidelity wireframes. Its output is a **style contract** the user prepends to their own prompt, so that wireframes from different people on a team look like they came from one system.

## Scope — read this before anything else

**In scope:** tokens, typography, colour, geometry, components, patterns, fidelity tiers, frame presets, contrast standards. Everything that governs how a wireframe *looks*.

**Out of scope:** the product logic of any particular prototype. Specifically, this skill does **not** supply or opine on:

- the data fixture, or whether figures reconcile
- which screens or states to build, or in what order
- whether to produce one concept or several variations
- content and framing decisions, or how to word a status
- which flows belong to which team, or what to treat as out of bounds
- product requirements, user stories, or acceptance criteria

Those are the user's decisions, made at product level, and they differ per project. **Ask the user to supply them alongside the style contract; never invent them, and never carry one project's answers into another's prompt.** A skill that encodes one team's product logic stops being a shared standard.

If a user's request implies product logic the skill doesn't have, say what's missing and let them supply it. Don't fill the gap with defaults.

**Provenance: `@craft`.** Every rule here is portable. Design-system specifics live in `references/tokens.*.md` behind `{{token.name}}` references. Never write a literal colour, font name, radius, URL, or component key into this file — that boundary is what lets the skill be re-bound to a different design system, and it's checkable:

```
grep -EnC0 '#[0-9a-fA-F]{6}|https?://|\b[a-z0-9-]+\.com\b|lk-[0-9a-f]{8}' SKILL.md
```

That must return nothing but this line. Keep the pattern anchored — a loose `\.com` matches token keys like `aesthetic.component.sourcing` and a lint that cries wolf gets ignored.

## Resolve the binding

**Token map** — load the most specific `references/tokens.*.md` present; fall back to `references/tokens.generic.md`. Deleting a specific map is a valid way to unbind; there's no config to edit. To bind to another design system, see `references/BINDING.md`.

**Write capability** — check whether a design-tool MCP with plugin-API write access is configured. This gates the phases below. If absent, say so once and continue. Never fail because a phase is unavailable.

## Choose an aesthetic

Each token map declares an `aesthetic.*` block. **Enumerate the installed maps and ask which the user wants**, quoting each map's own `aesthetic.name` and `aesthetic.intent`. If only one is installed, use it without asking.

| Aesthetic | Produces |
|---|---|
| **Design-system-literal grayscale** | The real system's semantic tokens desaturated. Recognisable to a team that uses that system, re-colourable back to it later, higher fidelity to the eventual product |
| **Generic low-fidelity** | Neutral and portable. Deliberately reads as a wireframe rather than a product; no design system required |

They differ on typography, default frame, how readily placeholder blocks stand in for content, and whether component sourcing applies. Take all of it from the chosen map's `aesthetic.*` block; never mix values across maps.

This is independent of the binding — a system-bound install can still choose generic low-fidelity, which is often right for early structural work or anything shared outside the organisation.

## Choose an output target

| Target | Artifact |
|---|---|
| **`make`** *(recommended)* | Prose style contract for a natural-language design generator |
| **`code`** | The same contract with literal CSS/Tailwind values |
| **`build`** | Plugin-API instructions that construct nodes directly |

Ask once if unstated; offer `make`.

**`make`** resolves `{{token.name}}` to plain-language descriptions plus values — a natural-language generator handles intent better than a token table. It has the best visual accuracy of the three, because it reasons about layout natively while the others construct output blind.

**`code`** resolves every reference to a literal — hex, px, font stack, numeric weight — in the target framework's idiom. State the font fallback mapping explicitly, including weight substitution, or the fallback silently renders at the wrong weight. For a Tailwind/shadcn-style generator (v0 and similar), resolve to inline arbitrary values, not the CSS-variable theme layer such a generator scaffolds by default — see `references/code-target.md`. **Provisional beyond that:** no house standard yet for other framework idioms.

**`build`** binds real variables and instances real published components instead of restating literals. Load the design tool's own plugin-API guidance skill first — mandatory, and skipping it causes hard-to-debug failures. It's *more precise* about property values and *less accurate* about whether the result reads correctly, so for generating wireframes from scratch recommend `make` instead. Its real strengths are the phases.

## The style contract

Emit these sections. This is the whole deliverable — the user supplies everything else.

### Grayscale

No brand colour. No status hues. Severity and success communicate through copy, weight, position, and iconography.

This is a constraint with a purpose. In grayscale hierarchy cannot be faked with hue: if a primary action doesn't read as primary through scale, weight, spacing and position alone, the hierarchy isn't resolved. Say this in the contract — an agent told only "use grey" will reach for a lighter grey where it wants a colour, and lose the hierarchy anyway.

### Colour

Page `{{color.bg.page}}` · surfaces `{{color.bg.surface}}` · primary text `{{color.text.primary}}` · secondary `{{color.text.secondary}}` · hint `{{color.text.hint}}` · icons and meaningful borders `{{color.icon}}` · decorative edges `{{color.border}}` · placeholders `{{color.placeholder}}` · focus `{{color.focus}}` at `{{border.width.focus}}`.

Status uses the `{{status.*}}` ladder — `{{status.neutral}}`, `{{status.subdued}}`, `{{status.emphasis}}`, `{{status.critical}}` — escalating through fill weight and inversion, never hue.

Dark regions fill `{{color.hero.fill}}`; text on them sits at or above `{{color.hero.text.floor}}`. Alpha text on a dark fill is the most common place contrast quietly fails.

### Typography

`{{font.family}}` with `{{font.fallback}}`. Weights `{{font.weight.regular}}` and `{{font.weight.semibold}}`, plus `{{font.weight.optional}}` only where a sub-label needs separation from body without heading weight. **Three weights maximum.**

Ramp: `{{type.heading.xl}}` · `{{type.heading.lg}}` · `{{type.heading.sm}}` · `{{type.body.lg}}` · `{{type.body.md}}` · `{{type.body.sm}}`. Differentiate by step; don't invent sizes between steps.

**Sentence case always. Never all caps, no exceptions.**

**Hint text differentiates by size and weight, not by a lighter grey.** Lightening past the contrast floor is the most common accessibility failure in a grayscale system, and the reason `{{color.text.hint}}` is darker than it looks like it should be.

### Geometry

Buttons: three levels — filled `{{color.button.fill}}` with a `{{color.button.label}}` label, outlined with a `{{color.icon}}`-or-darker border, and text only. Radius `{{radius.button}}`, height `{{size.button.height}}`.

Cards: radius `{{radius.card}}`, `{{color.bg.surface}}` fill, `{{border.width.default}}` `{{color.border}}` stroke, identical across every card on a screen.

Chips and badges: radius `{{radius.chip}}`, neutral fill, dark text, no colour coding. Progress: dark fill on a light track. Icons: monochrome line icons at a consistent stroke weight on the `{{icon.scale}}` ladder. Spacing on `{{space.scale}}`.

### Frames

Use the preset named by `aesthetic.frame.default` unless the work argues otherwise — `{{frame.browser.width}}` browser-framed for acquisition surfaces, `{{frame.mobile.width}}`×`{{frame.mobile.height}}` device-framed for in-product surfaces, `{{frame.desktop.width}}` for desktop. Include the chrome the preset specifies. Don't average two presets.

### Fidelity tiers

Three, and every region is one of them:

- **Full fidelity** — the subject. Built properly.
- **Placeholder** — content that exists but isn't the subject. Neutral blocks at `{{color.placeholder}}`: a thumbnail square plus two or three text bars. Use per `aesthetic.placeholder.bias`.
- **De-emphasised** — present for context but not this artifact's responsibility. `{{opacity.external}}`, desaturated, with a corner label chip. Show an entry point and a return state; stack any interior as an offset shape.

**Which regions are which is the user's call, not the skill's.** The skill supplies the rendering conventions; the user says what to apply them to. Keeping the tiers visually distinct is the difference between "unfinished" and "deliberately out of scope" — the single most common misread of a wireframe.

### Scaffolding versus product UI

Annotation containers take radius `{{radius.scaffold}}` with a `{{border.width.default}}` `{{color.text.primary}}` hairline. A dark hairline reads as meta-layer; a `{{color.border}}` stroke reads as product UI. Never mix them, or reviewers can't tell the commentary from the design.

## Pattern library

Available components with visual specs. **Offer them; don't mandate them** — whether a given prototype needs one is a product decision.

- **Placeholder block** — thumbnail square plus two or three text bars at `{{color.placeholder}}`. Stands in for real-but-not-the-subject content.
- **Section bar** — a labelled bar above a group of frames, so a board stays navigable at zoom-out. Scaffolding treatment.
- **Wayfinding card** — an index for a multi-branch flow: a bold subject with a muted role label, rows grouped under headings, each numbered with a one-line description and a chevron. Selected row takes a `{{status.subdued}}` fill at `{{radius.card}}`. Scaffolding treatment.
- **Persona chip** — a small in-frame pill naming the actor and their state, plus a step counter. Cheaper than making a reviewer hold the persona in their head.
- **Stat tile row** — equal-width tiles, value at `{{type.heading.sm}}` over a label at `{{type.body.sm}}`, on `{{color.bg.surface}}` at `{{radius.card}}`.
- **Dark region** — a full-bleed band at `{{color.hero.fill}}`, not a card, for a high-contrast zone. Not a card, so it contrasts with the cards near it.
- **Contextual sheet** — a partial overlay with the underlying surface still visible behind, rather than a full-screen takeover. Radius `{{radius.card}}` on the top corners only, with a handle.
- **Component sourcing** — where `aesthetic.component.sourcing` is `required`, name the source library for every component and honour the map's exclusions. Several systems publish the same component from more than one library at different currencies, and a deprecated library will often outrank the real one in search.

## Interaction patterns

For a screen with real state rather than a static layout. Offer them; don't mandate them — whether a given prototype needs one is a product decision. Full spec in `references/interaction-patterns.md`.

| Pattern | Use when |
|---|---|
| Progressive disclosure on selection | An option reveals more content in place, without a new screen |
| Checklist-gated continue | A primary action is gated on ≥1 (or N) of a set of independent toggles |
| Correlated-input dramatization | One control's change visibly perturbs siblings, to show inputs are linked |

**Correlated-input dramatization carries one hard requirement:** state explicitly whether the correlation is real (computed) or illustrative (animated for effect). Never let a generator imply working math where the pattern is only motion — that distinction belongs in the user's product-logic layer, not left implicit.

## Contrast

Hold WCAG AA where it doesn't force a restyle. Body text needs 4.5:1 against its actual background; icons, meaningful borders, and large text need 3:1; disabled controls are exempt. **Compute the ratio rather than estimating it**, and state any gap you're accepting rather than leaving it implicit.

Sourcing from a design system's semantic tokens usually satisfies this for free, because the floors are already encoded there. Inventing a grey ramp is where failures come from.

## Phases

Optional steps using a design tool's plugin API. Any phase composes with any target; each is skippable. Offer the relevant ones; don't run them unasked. Full spec in `references/phases.md`.

| Phase | When | Why direct access wins |
|---|---|---|
| `seed` | Before emitting | Reads the file's real token values and available components, so the contract matches what the file contains rather than a map that may have drifted |
| `scaffold` | After generation | Builds the annotation layer — section bars, wayfinding cards, persona chips, label chips. Deterministic geometry |
| `audit` | After generation | Checks style compliance mechanically: tokens, contrast, type steps, component sourcing |
| `tokens` | Setup, once | Authors the grayscale scale as real bound variables |
| `convert` | Standalone | Rebinds an existing full-colour file's styles to grayscale in place |

## Before delivering

1. Every value in the contract traces to the active token map — no invented greys, no sizes between steps.
2. No colour outside the map appears anywhere.
3. Contrast computed, with any accepted gap stated.
4. Sentence case throughout; at most three weights.
5. One aesthetic's values only — nothing mixed across maps.
6. Fidelity tiers are visually distinguishable from each other and from scaffolding.
7. The contract contains **no product logic** — no fixture, no state list, no framing rules, no ownership claims. If the user needs those, they supply them.
8. If a correlated-input pattern is in use, the prompt states whether the correlation is real or illustrative.

## Anti-patterns

- Writing a design-system value inline instead of referencing a token. Breaks portability.
- Reaching for a lighter grey where the design wants a colour. Use weight, size, and position.
- Letting a gradient or hue carry meaning that has to survive grayscale.
- Calling a component canonical when two libraries publish it. Name the library.
- Specifying a component the design system doesn't have. Verify first; an agent given a name and no spec will invent one or grab a deprecated look-alike.
- Silently correcting a deliberate fork back to canonical.
- **Encoding a product decision as a style rule.** The clearest tell is a rule that mentions a domain concept rather than a visual property. It belongs in the user's prompt, not here.
- **Letting a correlated-input dramatization read as real math.** If the relationship is animated for effect rather than computed, say so — otherwise the output reads as a working calculator when it isn't one.
