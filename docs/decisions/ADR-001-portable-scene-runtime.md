# ADR-001: Portable Modular Scene Architecture & Zero-Dependency Web Runtime

- **Status:** Accepted (2026-11-25)
- **Context:** CIF Slides must serve non-technical beginners (who need zero-install offline viewing and simple natural-language edits) alongside professionals and creators (who need bespoke editorial layouts, interactive SVG calculators, strict scene locking, and automated browser QA).

## Decision

1. **Authoring Format (`deck.manifest.json` + `tokens.css` + `scenes/scn-*.html`)**:
   - Each presentation is stored as a clean, human- and agent-readable directory with a versioned JSON manifest (`cif-deck/v0.1`), semantic CSS custom properties (`tokens.css`), and one HTML fragment file per scene (`scenes/<scene_id>.html`).
2. **Runtime Engine (`runtime/cif-runtime.css` & `runtime/cif-runtime.js`)**:
   - Implemented in modern, dependency-free Vanilla ES2022 and CSS.
   - Uses a `1600 × 900` logical coordinate stage scaled uniformly via `--cif-stage-scale` on desktop/projectors, switching smoothly to vertical `Reader Mode` on narrow viewports (`<760px`) or user toggle, and native `@media print` landscape pages for PDF export.
3. **Single-File Offline Bundler (`node tools/cif.mjs build`)**:
   - Compiles the manifest, tokens, runtime, scenes, and active SIL OFL-1.1 `.woff2` Vietnamese/Latin font subsets (base64 data URIs) into `dist/<slug>-offline.html` alongside standard `index.html`.
4. **Cryptographic Scene Locking**:
   - `deck.manifest.json` records `locked: true` and `sha256` per scene. `cif build` and `cif verify-locks` verify locked scene files byte-for-byte before compiling, preventing collateral damage during scoped edits.

## Consequences

- **Positive:** Beginners can open `dist/<slug>-offline.html` on any computer without Node, internet, or terminal; coding agents can edit `scenes/scn-04.html` with zero risk of breaking Slides 1–3; headless Playwright QA can deep-link `#scene=scn-04` deterministically.
- **Trade-off:** Interactive scenes write lightweight declarative `data-cif-*` bindings or vanilla JS scene controllers rather than heavy React/Vue component trees. Complex SPA ecosystems remain optional extensions for `FLAGSHIP` custom builds.
