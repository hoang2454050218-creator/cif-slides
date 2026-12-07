---
name: cif-slides-craft
description: >-
  CIF Slides Production Craft (v0.2.0-rc.5 · RC.14): Domain-matched rendering (DOM/SVG/ECharts/
  Canvas2D/WebGL2), Vietnamese diacritic safety, clean non-overlapping transitions, Runtime v1.4
  cues/console, Option B+ interaction, and offline file:/// parity.
license: UNLICENSED (Pending Owner Decision)
metadata:
  version: "0.2.0-rc.5"
---

# CIF Slides Craft — Execution Craft, Runtime v1.4 & Interaction (`v0.2.0-rc.5`)

> **[RC.14 PRODUCTION CONTRACT]** Follow `design-knowledge/typography-vi/vietnamese-typography-rules.md`, `design-knowledge/asset-intelligence/ASSET_PRODUCTION_INTELLIGENCE.md`, `design-knowledge/interaction-spatial/INTERACTION_AND_SPATIAL_CONTRACTS.md`, and `design-knowledge/creative-cinematic/STAGE_CHOREOGRAPHY_AND_CUE_CRAFT.md`.

## 1. Visual Craft, Typography & Transition Hygiene
- **Fit-to-Domain Representation:** Choose the cleanest modality for the argument — sharp editorial typography, precision SVG diagrams, ECharts analytical charts, Canvas2D simulations, WebGL2 shaders, registered photographic twins (`CAP-FUS-042`), or optional Three.js/PBR 3D. Avoid plastic neon glows, generic boxed card grids, and photo-filled/stroked WordArt numerals (`TYP-ORNAMENT-001`); always resolve local media via `CIFAssets.get(key)` for offline `file:///` parity.
- **Clean Non-Overlapping Transitions:** Choose cuts, crisp crossfades, shared-element morphs, or three-phase optical choreography (`CAP-FUS-043`) as appropriate to the narrative — ensuring zero dual-headline ghosting and `0% GPU` stillness once settled (`rafId = null`).
- **Vietnamese Typography Safety (`VI-TYP-001..008`):** Use verified local SIL OFL-1.1 fonts (typically `<= 2` families per deck), `--cif-lh-display >= 1.18`, zero `overflow: hidden` diacritic clipping, zero orphan single-word headline wraps, and consistent locale numerals (`.cif-num`). Quiet `300/400` serif+sans (`Newsreader` + `Be Vietnam Pro`) is one strong option alongside bold grotesque/technical (`Inter`, `IBM Plex Sans`, `Manrope`) and analytical (`Source Serif 4`) pairings.

## 2. Runtime v1.4, Option B+ Interaction & 6 Guardrails
- Register multi-cue scenes via `CIFDeck.registerScene(id, { cues, enterCue, finishReveal, replayCue, onExit, interaction })` with `mandatoryMs` matching transition length so `COMPLETED` holds at `0% GPU`.
- Wire `CIFInteract.createStateController` (see `INTERACTION_AND_SPATIAL_CONTRACTS.md` §10) for interactive controls with idempotent `reset()` (`cancelAnim()`) and `?interactive=0` passive parity.
- **6 Guardrails:** (1) Native `>= 1600×900` hero canvas (`FOR-CANVAS-001`); (2) Zero per-frame `ctx.filter='blur('` (`FOR-PERF-001`); (3) WebGL guard & disposal; (4) Zero unscoped `visibility: visible !important` (`FOR-BLEED-001`); (5) No tight `overflow: hidden` on headings (`FOR-CLIP-001`); (6) Preserve `?chrome=0` clean audience mode & per-project Resume.
