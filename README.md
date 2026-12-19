# lofi-design-kit

The lo-fi design kit is a skill that makes low-fidelity wireframes look consistent across a team: one style contract of tokens,
type, components and contrast standards, handed to a design agent such as Figma Make, v0 or a plugin-API
generator. It governs how wireframes look, not what they say.

The skill is `wireframe-prompts-portable/`. Start with its `SKILL.md`; `references/BINDING.md` explains how to
bind it to a design system or run it with none.

## Changing a token

1. Edit the Markdown map in `wireframe-prompts-portable/references/` (`tokens.generic.md` or a bound
   `tokens.<system>.md`). Never rename a key.
2. Run `node scripts/check-tokens.mjs --write` to regenerate the JSON twin next to it.
3. Run `node scripts/check-tokens.mjs`. CI runs the same check and also confirms `SKILL.md` holds no
   literal colour, URL or component key.

No dependencies; Node 22 or later.
