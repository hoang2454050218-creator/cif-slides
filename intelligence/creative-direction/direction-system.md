# Creative Direction Intelligence & Whole-Deck Art Direction

## 1. Divergent Candidate Requirement (`DIR-001` — HARD_RULE)

When a brief does not lock an existing brand system, `cif-slides-director` must propose **2 to 3 genuinely distinct Creative Directions** (`directions/candidates.json`) before full production.

### What Counts as Genuinely Distinct?
Three candidates that merely swap `--cif-accent` from blue to green to purple while keeping identical fonts and centered 3-column cards **violate `DIR-001`**.

Candidates must diverge across at least **four** structural axes:
1. **Conceptual Metaphor & Emotional Register** (e.g., *Swiss Laboratory Precision* vs. *Fieldwork Documentary Editorial* vs. *High-Contrast Executive Briefing*).
2. **Typography Pairing** (e.g., Neo-Grotesk Sans + Tabular Mono vs. Expressive Vietnamese Serif + Clean Sans).
3. **Canvas Polarity & Chromatic Logic** (e.g., Warm Paper Daylight `#F6F5F0` vs. Deep Mineral Slate `#0F1419` vs. Ivory & Vermilion Lacquer).
4. **Composition & Grid Philosophy** (e.g., Asymmetric 5:7 editorial spread with hairline rules vs. Monumental full-bleed focal anchors vs. Dense analytical briefing grid).
5. **Motion & Interaction Philosophy** (e.g., Crisp zero-bounce 220ms analytical cuts vs. Deliberate 480ms narrative reveals + live sensitivity controls).

### Required Candidate Specification Fields
Each candidate in `directions/candidates.json` must include:
- `direction_id` & `name`
- `central_idea` & `emotional_tone`
- `audience_fit`
- `narrative_approach`
- `tokens` (complete semantic token map)
- `typography` (`display`, `body`, `serif`, `mono` + scale rationale)
- `composition_philosophy`
- `visual_and_data_direction`
- `motion_and_interaction`
- `complexity_profile` (`FAST` | `STANDARD` | `FLAGSHIP`)
- `accessibility_notes` (projector behavior, contrast floor)
- `strengths`, `limitations`, and `is_recommended` + `recommendation_rationale`

---

## 2. Gate 3 Prototype Verification (`DIR-002` — STRONG_DEFAULT)

Never generate 15–30 slides before confirming visual direction (unless the user explicitly grants autonomous delegation). Build **2–3 representative prototype scenes** (typically the Opening Scene + 1 Core Data/Evidence Scene) so the human can feel the real typography, spacing, and mood in browser/Studio before scaling to Gate 4 Production.

---

## 3. Whole-Deck Art Direction & Pacing (`WDA-001`..`WDA-004`)

A great deck breathes like a well-edited magazine or film—not a monotonous repeater:

- **`WDA-001` Layout Cadence Rule**: Never repeat the exact same structural grid pattern (`pattern`) on 3 consecutive slides. Alternate visual weight:
  - *High-breath focal slide* (`Full-bleed opening`, `Statement`, `Chapter divider`)
  - *Analytical structured slide* (`Evidence-led`, `Comparison`, `Interactive simulation`)
  - *Synthesizing asymmetric slide* (`Split narrative`, `Timeline`, `Conclusion`)
- **`WDA-002` Chromatic Restraint**: At least 75% of slide surface area must use neutral canvas/surface tokens (`--cif-canvas`, `--cif-surface`, `--cif-surface-elevated`). `--cif-accent` is reserved for primary attention anchors, active data series, and key thresholds—never splashed across every heading, border, and icon simultaneously.
- **`WDA-003` Consistent Structural Grid**: While layouts vary across scenes, outer safe margins (`--cif-safe-x: 84px`, `--cif-safe-y: 68px`), header eyebrow baseline, and footer source bar position remain rock-steady so slide transitions feel anchored rather than jumpy.
- **`WDA-004` Ending with Conviction**: Never end a deck with a blank *"Cảm ơn đã lắng nghe! Q&A"* throwaway slide. End on a **Summary Decision / Action / Synthesis Scene** that leaves the core evidence, roadmap, or decision prompt visible on screen during Q&A!
