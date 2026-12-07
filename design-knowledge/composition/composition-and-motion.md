# Composition, Motion & Spatial Design Rules (`CMP-*` & `MOT-*`)

## 1. Composition Intelligence (`CMP-001`..`CMP-006`)

- **`CMP-001` Safe Canvas Geometry (`HARD_RULE`)**: Keep primary text and chart axes inside the `84px` horizontal and `68px` vertical safe margins of the `1600 × 900` stage (unless executing a deliberate full-bleed background). Zero unintended horizontal or vertical DOM overflow (`scrollHeight <= clientHeight + 2`).
- **`CMP-002` Optical Alignment & Clear Reading Order (`STRONG_DEFAULT`)**: Align left edges along 2–3 strong vertical plumb lines (`12-column` or asymmetric `5:7` / `7:5` grid). Avoid centering body paragraphs or multi-item lists (`text-align: center` on prose > 2 lines destroys left-edge return sweep).
- **`CMP-003` Intentional Negative Space (`STRONG_DEFAULT`)**: Leave at least **30–40%** of the slide surface unencumbered by boxes or text. White space is active visual grouping—do not stuff filler callout boxes into empty corners.
- **`CMP-004` Cognitive Density Ceiling (`STRONG_DEFAULT`)**: Maximum **1 governing claim**, **≤ 75–95 words of body prose**, and **≤ 4 distinct visual groups** per live presentation slide. Move supporting tables and caveats to `speaker_notes` or an `Appendix` scene.

---

## 2. Motion, Cinematic & Spatial Lifecycle (`MOT-001`..`MOT-005`)

- **`MOT-001` Purposeful Choreography Over Decoration (`STRONG_DEFAULT`)**:
  - Motion must guide eye sequence (`Header [40ms] → Core Evidence [110ms] → Takeaway Footer [180ms]`) using crisp decelerating curves (`cubic-bezier(0.22, 1, 0.36, 1)`, duration `240–450ms`).
  - Avoid slow `>900ms` fades, elastic bounces on financial data, or perpetual floating/pulsing animations that compete with the human speaker.
- **`MOT-002` First-Class Reduced Motion (`HARD_RULE`)**:
  - Both OS `prefers-reduced-motion: reduce` and the runtime `M` toggle (`body.cif-reduced-motion`) must immediately disable non-essential transitions and render every element at final `opacity: 1; transform: none`.
- **`MOT-003` Media & Spatial Fallback Contract (`HARD_RULE` when video/3D used)**:
  - Pause `<video>`/`<audio>` automatically when navigating away from a scene (`cif-runtime.js -> manageSceneMedia`).
  - Provide deterministic static SVG/poster fallbacks for WebGL context loss or offline classroom machines (`FLAGSHIP` profile).
