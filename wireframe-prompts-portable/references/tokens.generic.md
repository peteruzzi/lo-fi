# Token map — Generic low-fidelity

**Provenance: `@craft`.** Neutral values with no proprietary origin. The default map, the one that ships standalone, and the fallback that guarantees the skill runs unbound. Every contrast ratio below is computed, not estimated.

To bind the skill to a real design system, copy this file, replace the values with that system's semantic tokens, and keep the key names identical. Never rename a key — `SKILL.md` references keys, so a rename breaks the skill rather than restyling it.

## Aesthetic

| Key | Value |
|---|---|
| `aesthetic.name` | Generic low-fidelity |
| `aesthetic.intent` | Structure-first wireframes that read as wireframes, not as product. Portable, no design system required, nothing to strip before sharing outside the organisation |
| `aesthetic.frame.default` | `mobile` — device-framed, bezel on |
| `aesthetic.placeholder.bias` | **high** — abstract anything that isn't the subject to placeholder blocks readily |
| `aesthetic.component.sourcing` | **none** — no library to source from; assemble from primitives and describe intent |
| `aesthetic.ink` | high-contrast near-black, denser type steps |

**Character.** This is the deliberately-unfinished look: device-framed, darker ink, tighter type, generous use of placeholder blocks. It should be obvious at a glance that the artifact is thinking rather than a proposal. Where the design-system-literal aesthetic asks "does this look like our product," this one asks "is the structure right" — and being visibly unpolished is a feature, because it stops reviewers from critiquing spacing when the question is hierarchy.

**Corrections retained.** This aesthetic descends from an earlier hand-rolled wireframe system, but does not restore three of its defects: an all-caps section-header convention, a four-weight type stack, and a ten-step grey ramp in which five text values failed contrast. Sentence case, three weights, and computed contrast apply here as everywhere.

## Colour

| Key | Value | Contrast (page / surface) |
|---|---|---|
| `color.bg.page` | `#f5f5f5` | — |
| `color.bg.surface` | `#ffffff` | — |
| `color.text.primary` | `#1f2124` | 14.80 / 16.14 |
| `color.text.secondary` | `#4a4d52` | 7.78 / 8.49 |
| `color.text.hint` | `#5f6369` | 5.54 / 6.04 |
| `color.icon` | `#6b6e73` | 4.69 / 5.12 — clears 3:1 |
| `color.border` | `#e2e4e7` | 1.17 / 1.27 — **decorative only** |
| `color.placeholder` | `#c4c7cb` | 1.56 / 1.70 — non-text by definition |
| `color.button.fill` | `#1f2124` | white label at 16.14 |
| `color.button.label` | `#ffffff` | — |
| `color.focus` | `#3a3d42` | 10.90 on surface |
| `color.hero.fill` | `#1f2124` | white label at 16.14 |
| `color.hero.text.floor` | `white/46` | lowest alpha clearing 4.5:1 on the hero fill |

**`color.text.hint` is deliberately dark.** Hint text differentiates by size and weight, not by lightening — that's the rule in `SKILL.md`, and this value is what enforces it. Anything lighter drops below 4.5:1.

**`color.border` and `color.placeholder` cannot carry meaning.** Both sit under 3:1, so they may not be the sole signal for a state, a selection, or an error boundary. Use `color.icon` or darker for any border that distinguishes something.

## Status ladder, grayscale

Severity reads through fill weight, icon, and position — never hue.

| Role | Fill | Text | Ratio |
|---|---|---|---|
| `status.neutral` | `#eef0f2` | `#1f2124` | 14.13 |
| `status.subdued` | `#f2f2f2` | `#4a4d52` | 7.77 |
| `status.emphasis` | `#e4e6e9` | `#1f2124` | 13.6 |
| `status.critical` | `#1f2124` | `#ffffff` | 16.14 |

## Type

| Key | Value |
|---|---|
| `font.family` | `system-ui, -apple-system, "Segoe UI", Roboto, sans-serif` |
| `font.fallback` | `sans-serif` |
| `font.weight.regular` | `400` |
| `font.weight.semibold` | `600` |
| `font.weight.optional` | `500` — third weight, sub-labels only |

Ramp — role, size/line-height. Sentence case throughout.

| Key | Size / line-height |
|---|---|
| `type.heading.xl` | 24 / 32 |
| `type.heading.lg` | 20 / 28 |
| `type.heading.sm` | 16 / 22 |
| `type.body.lg` | 16 / 21 |
| `type.body.md` | 14 / 19 |
| `type.body.sm` | 12 / 16 |

## Geometry

| Key | Value |
|---|---|
| `radius.button` | `9999` (pill) |
| `radius.card` | `16` |
| `radius.input` | `12` |
| `radius.banner` | `12` |
| `radius.badge` | `8` |
| `radius.modal` | `20` |
| `radius.chip` | `9999` |
| `radius.scaffold` | `17` — annotation containers |
| `size.button.height` | `48` |
| `border.width.default` | `1` |
| `border.width.focus` | `3` |
| `opacity.external` | `40%` |
| `space.scale` | `0, 2, 4, 8, 12, 16, 20, 24` (4px base) |
| `icon.scale` | `12, 16, 20, 24, 32, 48` |

`radius.button` defaults to pill because that's the house style the skill was written around. It is a style choice, not a craft rule — change it here and every button follows.

## Frame presets

| Key | Value |
|---|---|
| `frame.mobile.width` | `375` |
| `frame.mobile.height` | `812` |
| `frame.mobile.chrome` | device bezel, status bar, URL chip |
| `frame.browser.width` | `360` |
| `frame.browser.height` | `800` |
| `frame.browser.chrome` | flat rect, URL chip, no bezel |
| `frame.desktop.width` | `1440` |

`aesthetic.frame.default` sets which preset applies unless the domain argues otherwise — browser-framed for acquisition and partner flows, device-framed for in-product and account surfaces. Don't average them.
