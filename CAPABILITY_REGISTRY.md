# CIF Slides — Capability Registry (`v0.2.0-rc.5`)

> Generated directly from [`intelligence/capability-registry.json`](./intelligence/capability-registry.json) · **43 verified capabilities** across **6 maturity classes** (`quality_contract: rc14`).
> Query programmatically at any time: `node tools/cif.mjs registry [--maturity STABLE_CORE] [--profile INTERACTIVE] [--json]`.

## Maturity Class Definitions

- **`STABLE_CORE`**: Shipped in canonical CIF Slides core runtime/CLI/harness/skills, covered by automated regression tests, zero external install required.
- **`OPTIONAL_PRODUCTION_MODULE`**: Opt-in runtime addon or optional offline production tool/module carrying 0 KB cost when unused by FAST/STANDARD decks.
- **`EXPERIMENTAL_CAPABILITY`**: Proven in isolated laboratory programmes with measurable trade-offs (e.g., iGPU limits or high authoring cost); requires explicit justification.
- **`RESEARCH_ONLY`**: Isolated laboratory frontier technology (native C++/UE5, WebGPU compute, heavy SimCore) excluded from canonical CIF Slides Core.
- **`PROJECT_SPECIFIC_IMPLEMENTATION`**: Domain- or brand-specific visual identity, narrative facts, or bespoke scene assets belonging strictly inside a project folder (never CIF Core).
- **`REJECTED_OR_SUPERSEDED`**: Empirically falsified hypotheses, broken architectural approaches, or anti-patterns preserved in Negative Knowledge to block regression.

## Registered Capabilities

| ID | Name | Maturity | Profiles | Zero-Cost Unused | Dependencies |
| :--- | :--- | :---: | :--- | :---: | :--- |
| `CAP-FUS-001` | RC12.1 Source-Grounded Newcomer Pipeline (DATA-GROUND-001) | `STABLE_CORE` | FAST, STANDARD, CINEMATIC, INTERACTIVE, ADVANCED_VISUALISATION | Yes | Node.js >= 20 |
| `CAP-FUS-002` | Vietnamese Typography & Projection Safety Guardrails (VI-TYP) | `STABLE_CORE` | FAST, STANDARD, CINEMATIC, INTERACTIVE, ADVANCED_VISUALISATION | Yes | Local SIL OFL-1.1 fonts in runtime/fonts/ |
| `CAP-FUS-003` | Cross-Scene Reactive Persistence (CIFState & CIFState.subscribe) | `STABLE_CORE` | STANDARD, CINEMATIC, INTERACTIVE, ADVANCED_VISUALISATION | Yes | None |
| `CAP-FUS-004` | Scene Lock & Scoped Repair Preservation Protocol | `STABLE_CORE` | FAST, STANDARD, CINEMATIC, INTERACTIVE, ADVANCED_VISUALISATION | Yes | Node.js >= 20 |
| `CAP-FUS-005` | Air-Gap Self-Contained Offline Bundle Packaging (cif build + CIFAssets) | `STABLE_CORE` | FAST, STANDARD, CINEMATIC, INTERACTIVE, ADVANCED_VISUALISATION | Yes | Node.js >= 20 |
| `CAP-FUS-006` | Option B+ Layered Interaction Runtime (runtime/cif-interact.js v0.9.2-fusion) | `STABLE_CORE` | INTERACTIVE, ADVANCED_VISUALISATION | Yes | Zero external dependencies |
| `CAP-FUS-007` | Unified Dual-Depth Hybrid Ownership Driver (CIFInteract.createHybridDriver) | `STABLE_CORE` | INTERACTIVE, ADVANCED_VISUALISATION | Yes | runtime/cif-interact.js |
| `CAP-FUS-008` | Authoritative Statechart with Guarded Preconditions & Canonical Exit | `STABLE_CORE` | INTERACTIVE, ADVANCED_VISUALISATION | Yes | runtime/cif-interact.js |
| `CAP-FUS-009` | Fullscreen Auto-Hide Presenter UX & Bilingual Cockpit Chrome (vi/en) | `STABLE_CORE` | FAST, STANDARD, CINEMATIC, INTERACTIVE, ADVANCED_VISUALISATION | Yes | None |
| `CAP-FUS-010` | Boot-Order ?interactive=0 Passive Parity Kill-Switch | `STABLE_CORE` | INTERACTIVE, ADVANCED_VISUALISATION | Yes | None |
| `CAP-FUS-011` | Spatial Accessibility Focus Proxy Layer (.cif-spatial-focus-proxy) | `STABLE_CORE` | INTERACTIVE, ADVANCED_VISUALISATION | Yes | runtime/cif-interact.js |
| `CAP-FUS-012` | WebGL Lifecycle Guard & Clean Canvas Reset (CIFDeck.createGlGuard) | `STABLE_CORE` | CINEMATIC, INTERACTIVE, ADVANCED_VISUALISATION | Yes | None |
| `CAP-FUS-013` | Token-Derived Cold-Start Canvas Background (Zero Dark-Flash Coupling) | `STABLE_CORE` | FAST, STANDARD, CINEMATIC, INTERACTIVE, ADVANCED_VISUALISATION | Yes | Node.js >= 20 |
| `CAP-FUS-014` | Visual Forensics Harness (5 Defect Families, Lineage SHA-256, GPU Tagging) | `STABLE_CORE` | STANDARD, CINEMATIC, INTERACTIVE, ADVANCED_VISUALISATION | Yes | Python 3.11+, Playwright, Pillow |
| `CAP-FUS-015` | Safe-Finish-Aware Playback Recorder (Fixing Silent Scene-Skip Bug KB-FP-NK-10) | `STABLE_CORE` | STANDARD, CINEMATIC, INTERACTIVE, ADVANCED_VISUALISATION | Yes | Python 3.11+, Playwright, FFmpeg |
| `CAP-FUS-016` | Forensics Static Lint Rules (FOR-CANVAS-001, FOR-PERF-001, FOR-BLEED-001, FOR-CLIP-001) | `STABLE_CORE` | FAST, STANDARD, CINEMATIC, INTERACTIVE, ADVANCED_VISUALISATION | Yes | Node.js >= 20 |
| `CAP-FUS-017` | Machine-Readable Capability Registry & CLI Discovery (cif registry) | `STABLE_CORE` | FAST, STANDARD, CINEMATIC, INTERACTIVE, ADVANCED_VISUALISATION, RESEARCH | Yes | Node.js >= 20 |
| `CAP-FUS-018` | Knowledge Flywheel CLI Proposal & Verification Loop (cif flywheel) | `STABLE_CORE` | STANDARD, CINEMATIC, INTERACTIVE, ADVANCED_VISUALISATION | Yes | Node.js >= 20 |
| `CAP-FUS-019` | Capability Selection & Modality Decision Tree (Zero Unjustified 3D/Interaction) | `STABLE_CORE` | FAST, STANDARD, CINEMATIC, INTERACTIVE, ADVANCED_VISUALISATION | Yes | None |
| `CAP-FUS-020` | 12-Dimension Component-Level Creative Synthesis (Anti-Winner-Takes-All) | `STABLE_CORE` | CINEMATIC, INTERACTIVE, ADVANCED_VISUALISATION | Yes | None |
| `CAP-FUS-021` | Intentional 0% GPU Stillness & Motion-Register Rhythm Map | `STABLE_CORE` | STANDARD, CINEMATIC, INTERACTIVE, ADVANCED_VISUALISATION | Yes | None |
| `CAP-FUS-022` | Zero-Motion Beauty Gate, Anti-Ambition-Retreat & 3-Second Causality Laws | `STABLE_CORE` | STANDARD, CINEMATIC, INTERACTIVE, ADVANCED_VISUALISATION | Yes | None |
| `CAP-FUS-023` | Consolidated Negative Knowledge Library (Creative + Forensics + Interaction) | `STABLE_CORE` | FAST, STANDARD, CINEMATIC, INTERACTIVE, ADVANCED_VISUALISATION, RESEARCH | Yes | None |
| `CAP-FUS-024` | Explicit Representation Taxonomy & Epistemic Honesty Stamping | `STABLE_CORE` | FAST, STANDARD, CINEMATIC, INTERACTIVE, ADVANCED_VISUALISATION, RESEARCH | Yes | None |
| `CAP-FUS-025` | Compact Byte-Identical Progressive-Disclosure Skill Architecture (<= 60 lines) | `STABLE_CORE` | FAST, STANDARD, CINEMATIC, INTERACTIVE, ADVANCED_VISUALISATION | Yes | None |
| `CAP-FUS-026` | Opt-In Canvas2D & Deterministic Clock Helper Addon (cif-canvas-helpers.js) | `OPTIONAL_PRODUCTION_MODULE` | CINEMATIC, INTERACTIVE, ADVANCED_VISUALISATION | Yes | None |
| `CAP-FUS-027` | Optical Bézier Glyph Path Extractor (tools/optional/extract_glyphs.py) | `OPTIONAL_PRODUCTION_MODULE` | STANDARD, CINEMATIC, INTERACTIVE, ADVANCED_VISUALISATION | Yes | Python 3.11+, Optional fontTools (falls back cleanly with actionable message if absent) |
| `CAP-FUS-028` | Multi-Branch Ownership Convergence & Seam Matrix Verifier | `OPTIONAL_PRODUCTION_MODULE` | CINEMATIC, INTERACTIVE, ADVANCED_VISUALISATION | Yes | Python 3.11+, Git |
| `CAP-FUS-029` | Optional Owner Creative Profile (Advisory Taste Separation) | `OPTIONAL_PRODUCTION_MODULE` | STANDARD, CINEMATIC, INTERACTIVE, ADVANCED_VISUALISATION | Yes | None |
| `CAP-FUS-030` | Method C Offline-Baked Blender/Cycles + Real-Time WebGL2 GLB Hybrid Pipeline | `OPTIONAL_PRODUCTION_MODULE` | ADVANCED_VISUALISATION, RESEARCH | Yes | Blender 4.5+ LTS, Cycles OptiX/GPU, Three.js opt-in |
| `CAP-FUS-031` | Computational Art & Sculptural Metamorphosis Pattern (Project AETHER) | `EXPERIMENTAL_CAPABILITY` | STANDARD, CINEMATIC, INTERACTIVE, ADVANCED_VISUALISATION, RESEARCH | Yes | WebGL2 (optional) |
| `CAP-FUS-032` | Dual-GPU Tiering & PMREM Context-Loss Recovery (Track R / TITAN) | `EXPERIMENTAL_CAPABILITY` | ADVANCED_VISUALISATION, RESEARCH | Yes | WebGL2, Retained float HDR ArrayBuffer |
| `CAP-FUS-033` | Multi-Agent Authoritative World Simulation & Headless Invariant Sweeps | `EXPERIMENTAL_CAPABILITY` | ADVANCED_VISUALISATION, RESEARCH | Yes | Node.js >= 20 |
| `CAP-FUS-034` | Provenance-Backed Decision Explainability & Single-Controller Authority (APEX) | `RESEARCH_ONLY` | RESEARCH | Yes | Isolated LAB-07 branch |
| `CAP-FUS-035` | Native Engine Bridge (UE5 / Win64 MSVC C++20 / WebGPU WGSL Compute) | `RESEARCH_ONLY` | RESEARCH | Yes | MSVC C++20, Windows SDK, External NVMe >= 180 GB for UE5, WebGPU GPU |
| `CAP-FUS-036` | Maersk Star Identity, Palette, 7-Pointed Star Geometry & Historical Narrative | `PROJECT_SPECIFIC_IMPLEMENTATION` | NONE | Yes | None |
| `CAP-FUS-037` | Option C Universal Declarative Interaction DSL & Ad-Hoc Option A Listeners | `REJECTED_OR_SUPERSEDED` | NONE | Yes | None |
| `CAP-FUS-038` | AETHER Hypothesis H1 (Idle-Shadow-Bound Intel UHD Assumption) | `REJECTED_OR_SUPERSEDED` | NONE | Yes | None |
| `CAP-FUS-039` | APEX Strategy B (Full Native C++20 Simulation Port) & Thin-Wall AO(inside=True) | `REJECTED_OR_SUPERSEDED` | NONE | Yes | None |
| `CAP-FUS-040` | Sub-1600x900 CSS-Scaled Hero Canvases, Full-Frame AI Upscale & Plastic 3D Primitives | `REJECTED_OR_SUPERSEDED` | NONE | Yes | None |
| `CAP-FUS-041` | 3-Specimen Vietnamese Diacritic & Quiet 300/400 Hierarchy System (TYP-MONO-001 / TYP-ORNAMENT-001) | `STABLE_CORE` | STANDARD, CINEMATIC, INTERACTIVE, FLAGSHIP | Yes | Local SIL OFL-1.1 woff2 fonts in runtime/fonts/ |
| `CAP-FUS-042` | Pixel-Registered Photographic Twins & Real-Plate WebGL2 Optical Candling | `OPTIONAL_PRODUCTION_MODULE` | CINEMATIC, INTERACTIVE, FLAGSHIP | Yes | WebGL2 browser context (with static img fallback), CIFAssets data-URI offline bundling |
| `CAP-FUS-043` | Three-Phase Non-Overlapping Temporal Sequencer & Diverging-History Causality | `STABLE_CORE` | STANDARD, CINEMATIC, INTERACTIVE, FLAGSHIP | Yes | runtime/cif-runtime.js |
