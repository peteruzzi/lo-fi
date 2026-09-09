# Interaction patterns

**Provenance: `@craft`.** Structural interaction shapes for a generator building a screen with real state, not just a static layout. Portable — every pattern below is stated with content placeholders, never a specific product's options or copy. Offer them; don't mandate them, the same stance as the pattern library in `SKILL.md`: whether a given prototype needs one is a product decision.

Recovered from a set of four v0 prototypes where the interaction shape and the product content varied independently — two of the four differed by a content-only find/replace over an otherwise identical component, which is the evidence these are craft-level, not project-level.

---

## Progressive disclosure on selection

Selecting one option among a set reveals additional content that wasn't previously visible, in place, rather than moving to a new screen or opening a modal.

**Use when** a second decision only makes sense once the first is settled, and the second decision doesn't carry enough weight to earn its own screen.

**Spec:**
- A fixed, short transition (roughly 300ms) before the revealed content appears — every generator should produce the same feel, not each invent its own timing.
- The original selection stays visible and re-selectable; the reveal augments the screen, it doesn't replace the question that triggered it.
- The revealed region takes the same fidelity tier and container treatment (`{{radius.card}}` or the relevant scaffolding radius) as the rest of the screen — it's real content, not a placeholder, unless the user says otherwise.

## Checklist-gated continue

A primary action stays disabled until at least one — or an app-specified N-of-M — of a set of independent toggles is checked.

**Use when** a follow-up step is multi-select and optional in principle, but zero selections is a state the flow shouldn't allow through.

**Spec:**
- The gate condition (≥1 of N, or a specific N) is stated explicitly in the prompt; don't let a generator default to "any selection" or "all selections" on its own.
- The disabled button uses the token map's disabled treatment, not a separate ad hoc style.
- No error toast on a blocked attempt unless the user's product logic calls for one — the disabled state itself is the feedback.

## Correlated-input dramatization

Moving one control visibly perturbs sibling controls, to communicate that the inputs are linked or trade off against each other.

**Use when** a screen wants to establish "these are connected" early, often before any real computed relationship exists between the values.

**Spec:**
- **State explicitly whether the correlation is real (computed from an actual formula) or illustrative (animated/randomized for effect).** This is the one pattern where getting it wrong actively misleads: an agent given a linked-sliders instruction with no such statement will produce something that reads as a working calculator when it isn't one. That statement belongs in the user's product-logic layer, never assumed by invoking this pattern.
- If illustrative, the perturbation's magnitude and direction should look plausible but need not be derived from the primary input.
- If real, supply the actual formula or lookup table alongside the prompt — this pattern only describes the motion, not the math.
