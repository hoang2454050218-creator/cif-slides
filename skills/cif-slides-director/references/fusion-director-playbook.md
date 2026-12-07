# Fusion Director Playbook — Gates 0–3 Actionable Checklist (`v0.2.0-rc.3` · `Phase 1 Stage`)

> **Companion References:** [`STAGE_CHOREOGRAPHY_AND_CUE_CRAFT.md`](../../../design-knowledge/creative-cinematic/STAGE_CHOREOGRAPHY_AND_CUE_CRAFT.md) · [`CREATIVE_STRATEGY_AND_MODALITY_SELECTION.md`](../../../design-knowledge/creative-cinematic/CREATIVE_STRATEGY_AND_MODALITY_SELECTION.md) · [`COMPONENT_LEVEL_SYNTHESIS_PROTOCOL.md`](../../../design-knowledge/creative-cinematic/COMPONENT_LEVEL_SYNTHESIS_PROTOCOL.md) · [`COMPUTATIONAL_TYPOGRAPHY_PATTERNS.md`](../../../design-knowledge/creative-cinematic/COMPUTATIONAL_TYPOGRAPHY_PATTERNS.md) · [`creative-negatives.json`](../../../design-knowledge/negative-knowledge/creative-negatives.json)

Use this checklist before scaling Scenes `02..N`. Keep `FAST` lightweight; for `FLAGSHIP` / creative pitch decks, treat the viewport as a **live speaker-controlled stage** (`1 cue = 1 focal object + 1 visible transformation`, NEVER a crowded Beat-0 poster infographic) and inspect `>= 2` real mechanism studies before building the seamless final sequence.

---

## Gate 0 — Source Constraints vs. Replaceable Staging (`brief.json`)
- [ ] **Read all source documents / plain-language prompt first (`DISC-001`)** before proposing layout or tech.
- [ ] **Lock `source_constraints` (immutable from user):** decision goal, audience, core question to answer, duration, verified facts & missing inputs (`BUSINESS_PENDING` / `missing_inputs_detected`), and ONLY user-stated brand mandates. **Never invent unbriefed numbers (even inside exploratory `directions/*` studies).**
- [ ] **Keep `staging_suggestions` open & replaceable:** palette, scene count, layout, and rendering tech suggested during `cif init` are starting scaffolds — replace them freely whenever the story demands a clearer visual world.
- [ ] **Extract Event → Actor → Choice → Visible Consequence** and plan a **Stage Cue Progression** (see `STAGE_CHOREOGRAPHY_AND_CUE_CRAFT.md`): deceptive surface calm → optical cutaway revealing internal opposing forces → operator's threshold choice → diverging physical outcome. Move long prose into per-cue `narration` & `triggerPhrase`; reveal source numbers ONLY at the cue where they act.
  - *Positive example (non-logistics):* For a rural clinic facing a 6-hour storm power outage, instead of a static SOP poster, stage Cue 0 at the calm exterior vaccine fridge at hour 4, Cue 1 cutting inside the chamber to show cold mass rising toward 8°C if opened vs. holding steady if sealed, Cue 2 at the duty nurse locking the handle, and Cue 3 showing the preserved morning immunization batch.

---

## Gate 1 — Equal-Footing Modality Choice (Zero Bias Toward Boxes or Complexity)
Choose the visual form that makes the audience **see** what changes and why — not merely read labels:
1. **Static / Typographic Frame (`0% GPU`)** — Wins whenever one readable composition carries the full argument or decision cleanly (zero video or animation required).
2. **Authentic Footage / Real Product Capture** — Frames real evidence cleanly without cluttering or edge-slicing critical states.
3. **Choreographed Motion / 2.5D Cutaway** — Reveals thresholds, losses, or causal mechanisms over time at speaking pace (must record a real-pace `.webm` clip).
4. **Interactive Semantic State (`CIFInteract` Hybrid)** — Lets presenter or audience test branching choices live (`AUTO_READY ↔ MANUAL_CONTROL → CANONICAL_EXIT`, with `?interactive=0` fallback).
5. **Computational / Sculptural Art (`AETHER`) or Optional Authored 3D** — Used when spatial/multi-lens structure communicates better than flat diagrams (`CAP-FUS-027`, `CAP-FUS-031` surfaced across `STANDARD`/`INTERACTIVE`/`CINEMATIC`).
- [ ] Avoid defaulting to bordered software-dashboard card grids (`KB-FP-CP-03` / `KB-FP-CP-07`).

---

## Gate 2 — Pre-Deck Key-Scene Decision Point (`creative-search.json` `rc14`)
*Required for pitch, transfer, or high-creativity decks (`STANDARD` / `INTERACTIVE` / `CINEMATIC` / `FLAGSHIP`); skipped on `FAST`.*

- [ ] Select **ONE pivotal scene** (`decision_point`: fixed `target_scene_id`, `shared_core_meaning`, `shared_event_and_actors`, `shared_duration_sec`, `shared_budget_and_viewport`).
- [ ] Build **`>= 2` genuinely distinct runnable HTML options** (`directions/opt-a/`, `directions/opt-b/`, and `opt-c/` for `FLAGSHIP`) that differ in *how the audience understands the story* AND declare distinct `primary_representation_method` architectures (`SEARCH-REP-001` — e.g., real-time WebGL2 optical shader vs. industrial hardware study vs. warm daylight editorial monograph; NEVER blank HTMLs, renamed copies, CSS color swaps, or the same flat Canvas2D schematic reused across options).
- [ ] Apply **Component-Level Creative Synthesis (`CAP-FUS-020`)** when combining winning elements: carry **ONE continuous hero physical object** across causal beats rather than cutting from photographic plates to flat cartoon diagrams.
- [ ] Capture `1600×900` (and `1024×576`) PNG stills for every option, record `states_or_beats`, and record a real-pace `.webm` `playback_clip` for any `motion` or `interactive` option (`null` allowed for `static`/`typographic` options).
- [ ] **Inspect captures/clips directly (`direct_inspection_verified: true`)** before choosing or synthesizing compatible strengths.
- [ ] **Honest Direction Governance (`SEARCH-OWN-001`):**
  - Default interactive/Owner workflow: stop at `selection_mode: "AWAITING_OWNER_DIRECTION"` (`owner_direction_approved: false`) so Owner opens both options directly (in Studio `Direction` tab or standalone URLs) and chooses.
  - Autonomous delegated runs: Builder may pick provisionally with `selection_mode: "PROVISIONAL_AUTONOMOUS_SELECTION"` (`owner_direction_approved: false`) and concrete rationale.
  - `selection_mode: "OWNER_SELECTED"` (`owner_direction_approved: true`) is legal **ONLY** when backed by a real human `owner-direction-choice.json`.

---

## Gate 3 — Scale Only After Reference Verification
- [ ] Confirm `node tools/cif.mjs gate <dir> --gate B` passes (`0` blank/duplicate/color-swap/missing-clip/unapproved-scale findings).
- [ ] Vary surface polarity, composition axis, and motion register across subsequent scenes (`EC-CRP-005`, `COMP-CLONE-002`) while keeping `source_constraints` intact.
