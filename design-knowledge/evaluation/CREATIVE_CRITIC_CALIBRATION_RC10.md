# CIF SLIDES RC.10 — 6-AXIS REFERENCE-ANCHORED & BLIND EVALUATION PROTOCOL

## 1. Six Non-Compensatory Quality Axes (`Section XII`)

Technical `50/50` QA is strictly the **floor** (`Axis A`), never a substitute for communication, visual craft, choreography, creative amplification, or presenter ergonomics. Overall candidate band cannot exceed the **lowest** axis band (`validateCalibratedReview6Axis`).

| Axis | Focus | Disqualifiers (Caps at `MEDIOCRE` / `ACCEPTABLE`) |
|---|---|---|
| **A. Technical Integrity** | `50/50` Browser QA, `0` `rc10` QC issues, `0` Temporal QA issues, canonical data math, offline bundle parity | Any console/network error, diacritic clipping, `GEO-SVG-001/002`, `TYP-ROLE-001` (`<17px` annotations), mid-transition WebGL loss (`TMP-TRN-002`), or wipe bleed (`TMP-TRN-003`). |
| **B. Communication Quality** | Clear thesis, domain accuracy, phrase-intact Vietnamese headlines, color-coded text-to-figure binding, zero meta-leaks | Report-style generic labels, mismatched headline counts, split 2-syllable Vietnamese compounds, or leaked framework terms (`HYG-CONTENT-002`). |
| **C. Visual Craft** | Typeface personality & weight contrast, intentional composition, real material/depth in hero assets, bespoke unboxed charts | Formulaic `[eyebrow + 1px rule] + [2-col] + [footer]` repetition, primitive clip-art hero objects, photo-mask seams, `1px` ANGLE-clamped WebGL wireframes, boxed default charts. |
| **D. Experience Choreography** | Spatial continuity (`[data-cif-world]` or `[data-cif-morph]`), causal motion, horizon alignment, deliberate stillness | Six disconnected web pages with generic fades, uncoordinated camera vs SVG callout drift, vertical string/axis jumps across paired scenes. |
| **E. Creative Amplification** | Concept elevates human intent beyond surface bullet formatting; modality chosen for genuine cognitive gain | Decoration masquerading as simulation; forced dark museum styling on unrelated domains; zero advantage over static slides. |
| **F. Presenter Usability** | Clear beat cues, remaining beats, pause/replay, keyboard agency, clean overview (`G`), zero Audience dock collisions | Auto-running video behavior that races the speaker, Audience-stage hotkey clutter, raw slug IDs in Overview, or dock collisions (`RUN-DOCK-001`). |

---

## 2. Mandatory Reference-Anchored Critique (`Section 12.1`)

Every Critic review must cite concrete pixel/DOM regions (`x, y` or `scene_id`) and answer:
1. Is the concept memorable and authentic to this specific domain (not cloned from a prior benchmark)?
2. Does typography have genuine sculptural weight, contrast, and clean Vietnamese phrasing?
3. Are hero objects and diagrams worthy of close inspection (material, lighting, anatomical/engineering accuracy)?
4. Could unnecessary borders, boxes, or boilerplate headers/footers be subtracted?
5. Does every interactive control or animation deepen causal understanding?

Empty praise (`"Premium typography"`, `"Exceptional visual hierarchy"`, `"Cinematic experience"`) without region-specific evidence is prohibited (`CRIT-003`).

---

## 3. Blind Visual Review Protocol (`Section 12.2`)

When comparing competing conditions (e.g., `Strong Prompt Baseline` vs `CIF RC.9` vs `CIF RC.10`):
1. Stage rendered full-size `1600×900` scene PNGs and contact strips under shuffled neutral labels (`Candidate Alpha`, `Candidate Beta`, `Candidate Gamma`) with **all version strings, generator meta tags, project IDs, and QA scores stripped**.
2. Invoke a fresh read-only `research` subagent that has zero access to the mapping key or Builder conclusions.
3. Require the blind reviewer to rank each candidate per dimension (`Narrative`, `Typography`, `Visual Craft`, `Asset Quality`, `Interaction/Motion`, `Cohesion`), identify where any baseline beats CIF, and state magnitude of difference before unblinding.
4. Disclose honestly that an AI blind reviewer still shares model family biases (`AI_ESTIMATED_REVIEW` · `UNVALIDATED_BY_HUMANS`).

---

## 4. Human Acceptance Boundary (`Section 12.3`)

- Prohibited claims without documented human sign-off: `WORLD-CLASS`, `MASTERPIECE`, `EXCEPTIONAL`, `PROFESSIONAL-VALIDATED`, `HUMAN-VALIDATED`, `OWNER_ACCEPTED`.
- Mandatory tags on all AI evaluations: `AI_ESTIMATED_REVIEW`, `UNVALIDATED_BY_HUMANS`, `UNVALIDATED_PHYSICAL_5M` (`physical_5m_verified: false`).
