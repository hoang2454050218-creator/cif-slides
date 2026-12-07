# Known Limitations, Remaining Trade-offs & v0.2 Backlog (`v0.1.0-rc.2`)

> **Release Honesty Policy (Creative Recovery Mandate §1, §5, §12, §14):** Every technical trade-off, asset constraint, and statistical boundary in `v0.1.0-rc.2` is stated transparently below.

## 1. Current Limitations of `v0.1.0-rc.2`

1. **Human Owner Acceptance & Live Classroom Cohort Still Pending (`AWAITING_OWNER_ACCEPTANCE`)**:
   - No deck or release in this repository self-claims `ACCEPTED` or `Human Gold`. While the beginner workflow (`Test F`) is technically verified end-to-end in an isolated clean workspace, timed classroom trials with 20–30 non-technical students remain scheduled for post-acceptance validation.
2. **Offline Bundle Size Trade-Off With High-Resolution Imagery (`~2,2–3,9 MB` for Photo-Rich `STANDARD` Decks)**:
   - Inlining SIL OFL-1.1 Vietnamese `.woff2` fonts (`~650 KB`) **plus** high-resolution `1600px+` photographs and architectural illustrations as base64 data URIs inside `dist/<slug>-offline.html` guarantees 100% air-gapped reliability (zero broken image links on classroom USB sticks), at the cost of larger single-file HTML sizes (`~2,2–3,9 MB` vs `~760 KB` for vector-only `FAST` decks).
3. **Conceptual / Architectural Illustrations vs. Empirical Field Photography**:
   - Real Wikimedia Commons photographs (`CC0`, `CC BY 2.0`, `CC BY-SA 4.0`) are used for real-world documentary context (e.g., Kênh Tàu Hủ in TP.HCM, Cù Lao Chàm bay, *Acropora* coral), whereas bespoke architectural cross-sections, cold-chain cutaways, industrial product renders, and lacquerware studies are generated/authored illustrations explicitly labeled in `assets/provenance.json` and slide captions—never misrepresented as empirical survey photographs.
4. **Holdout Benchmark Sample Size & Single-Model Authoring (`n = 2` unseen briefs total)**:
   - `research/benchmarks/holdout-recovery/` compares 4 conditions (`Baseline A`, `Baseline B`, `Candidate C`, `Candidate D`) fairly on a frozen brief without baseline sabotage. However, all 4 conditions were generated within the same model environment without an external blinded human jury (`n >= 30` briefs across independent human raters remains `v0.2` research work).
5. **PPTX Export Remains Visual-Frame + Editable Speaker Notes (`export-pptx`)**:
   - `node tools/cif.mjs export-pptx` preserves 100% Vietnamese serif/sans typography, full-bleed scrims, and bespoke SVG diagrams via `1600×900` slide captures paired with natively editable PowerPoint Speaker Notes, rather than converting interactive DOM sliders or CSS Grid layouts into native OOXML shapes.
6. **Cross-Platform Execution Scope**:
   - Verified on **Windows 11 (`Node v24.14.0`, `Python 3.11.9`, Google Chrome)**. Native macOS and Linux CI runners have not yet been executed in this local workspace.

---

## 2. Prioritized Backlog for `v0.2` & `v0.3`

- **`v0.2` — Per-Deck Image/Font Compression & Blinded Human Evaluation**:
  - Automatic AVIF/WebP quantization + per-deck `.woff2` glyph subsetting during `cif build` to reduce photo-rich offline bundles from `~3,5 MB` to `< 900 KB`.
  - Blinded multi-rater human designer study (`n >= 30` briefs) comparing `Baseline B` (Strong Prompt) vs. `CIF Slides` across Vietnamese and bilingual decks.
  - Timed 45-minute live student workshop cohort validation.
- **`v0.3` — `FLAGSHIP` Spatial & Pre-Rendered 3D Pack**:
  - Optional lazy-loaded Three.js / WebGL product & architectural cutaway module with deterministic poster fallback and frame-stepped Playwright motion QA.
