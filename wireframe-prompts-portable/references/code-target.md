# Code target — resolving to literals

**Provenance: `@craft`.** The resolution convention is portable; the values it resolves still come from the active token map. Covers Tailwind/shadcn-style generators (v0 and similar) specifically — the only kind observed in practice so far. Treat anything beyond that as unverified.

## What these generators actually ship

A Tailwind/shadcn scaffold generates a `:root` CSS-variable theme block and pulls in a large default set of UI primitives, whether or not the screen uses them. Neither carries the real design: across four such exports, the generated theme block went completely unused, and only a small fraction of the scaffolded primitives were ever imported. Every value that actually renders was an inline Tailwind arbitrary value written directly in the markup.

**Tell the generator to skip the scaffold's theme layer and resolve tokens straight to inline arbitrary values**, not to the CSS-variable convention it defaults to:

- Colour → `bg-[{{value}}]`, `text-[{{value}}]`, `border-[{{value}}]`
- Radius → `rounded-[{{value}}px]`, or the directional variant (`rounded-t-[{{value}}px]`) where only part of the shape is rounded
- Sizing and spacing → arbitrary values on the same scale (`h-[{{value}}px]`, `p-[{{value}}px]`)

State the font fallback substitution explicitly, same rule as the `make` target — a generated font stack silently drops an unavailable weight to 400 or 700 with no warning.

**Don't ask for the scaffold "for completeness."** A generator will produce the default theme block and unused primitives regardless; explicitly instructing it not to wire them into the visible UI keeps the prompt from implying they're the source of truth when they aren't.

## Status

This resolves the convention gap for Tailwind/shadcn output. It is not a full house standard across every possible code target — only what's been directly observed. Extend it, rather than assume it generalizes, the first time a generator with a different idiom (a different CSS framework, a native codebase) needs this target.
