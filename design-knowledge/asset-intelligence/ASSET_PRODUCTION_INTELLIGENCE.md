# Asset Production, Spatial Media & GPU Craft Intelligence (`AST-PROD-*` · RC.8)

> **Core Principle:** Select the rendering medium after locking narrative purpose and fidelity targets (`EL-012`). Never equate technological complexity (procedural 3D or multi-layer shaders) with visual craft, and never sacrifice provenance honesty for aesthetics (`EL-015`).

## 1. Contextual Medium Selection Matrix

| Asset / Rendering Modality | Optimal Use Case | Guardrails & Anti-Patterns |
| :--- | :--- | :--- |
| **1. Licensed Documentary Photography** | Real places, heritage artifacts, infrastructure, human portraiture | Verified license (`CC0`, `CC BY`, `CC BY-SA`, `Public Domain`, or owner permission) in `assets/provenance.json`. Keep portraits/evidence `STILL_ABSOLUTE`. |
| **2. Custom Publication Vector & 2× SSAA GIS Cartography** | Causal processes, stratified cutaways, clinical/IEC schematics, geographic corridors | Crisp leader lines, physical contact/containment (`GEO-SVG-002`), stationary reference base (`[data-cif-lock-hold]`) with animated flow delta. |
| **3. Machined CAD / Exploded 3D (`three-explode`)** | Opt-in (`FLAGSHIP`) spatial inspection of engineered hardware where cutaway/orbit clarifies internal anatomy | **Avoid procedural 3D primitives for organic landscapes, humans, ships, or weather** (produces plastic "toy block" uncanny valley, `FR-20`). |
| **4. Unified Fine-Art Plate + Packed RGB Spatial Mask Shader** | Atmospheric/historical/environmental cinema where subtle living water, light, or depth serves mood | Generate ONE cohesive zero-text plate + ONE low-res RGB zone mask driven by a single fragment pass; **never** paste 2D transparent cutouts over moving backgrounds (`FR-20`). Tag `AI_CONCEPTUAL_ILLUSTRATION`. |
| **5. Boxless Financial Times / Economist Charts (`echarts` / SVG)** | Quantitative series, trade-off scrubbers, distributions | Direct curve/bar labels (`22–28px`), linear axes (`DAT-AXIS-001`), honest zero-baselines (`NUM-003`). |

## 2. Offline Bundling (`window.CIFAssets`), GPU Budget & Disposal Rules

1. **Declarative JS/WebGL Assets (`window.CIFAssets`, `FR-14`):** Declare script/shader textures in `<script type="application/json" class="cif-scene-assets">{"plate": "assets/..."}</script>` and read `CIFAssets.get("plate")`. `cif build` keeps clean paths in `index.html` and inlines `data:` URIs in `dist/*-offline.html` for `100%` `file:///` WebGL parity (`AST-OFFLINE-001`). Never paste `>64 KB` raw base64 into scene HTML (`AST-005`).
2. **Single-Pass GPU Budget & Stillness Sleep (`FR-19`):** Cap at `<= 1` active WebGL canvas per scene (`1280×720` internal buffer upscaled cleanly), `0` per-frame `createLinearGradient`/object allocations inside `requestAnimationFrame`, and `0` rAF frames once a `settleMode: "still"` beat reaches `COMPLETED` (`TMP-GPU-001`).
3. **Mandatory Context Disposal & Anti-Occlusion (`FR-02, FR-08`):** On `onExit()`, cancel rAF/timers and call `gl.getExtension("WEBGL_lose_context")?.loseContext()`. Hide `[data-cif-canvas-fallback]` (`opacity: 0`) whenever `data-webgl-ready="true"` so fallback `<img>` layers never occlude live `<canvas>`.
4. **Three Non-Negotiable Prohibitions:** No CSS-box-only decks (`AST-PROD-001`), no fake AI empirical/archival evidence (`AST-PROD-002`), and zero rasterized text inside generated images (`AST-PROD-003`).


---

## 5. Material Realism & Pixel-Registered Twin Production (`v0.2.0-rc.4` · `CAP-FUS-042`)

1. **10-Defect Material Diagnosis Before Scaling:** Reject any hero visual showing: (1) synthetic plastic/amber neon glow on biological matter; (2) painted black cartoon crack lines instead of optical light-scattering cleavage; (3) flat 2D Canvas rectangles pasted over perspective industrial photography; (4) mismatched scale or lighting across diptych comparisons; (5) visible bounding boxes on dark-field subjects; (6) embedded AI gibberish text; (7) reversed/impossible physical animations (e.g., cracks "healing" backwards); (8) decorative card frames suffocating photography; (9) count-vs-mass unit conflation (dot tallies over mass-percentage samples); (10) photo-clipped WordArt typography.
2. **Real Optical Photography + Real-Time Shader Synthesis:** When portraying biological or optical phenomena (e.g., rice caryopsis transmitted-light candling), sample real/photorealistic pearlescent stereomicroscope plates inside WebGL2 rather than tinting procedural shapes bright orange. Drive optical transitions via pixel-registered before/after twins (`border MAE < 2.0`) with subtle outside-in cleavage progression settling to pure photography (`0% GPU`).
3. **Pixel-Locked Industrial Mechanical Twins (`0.00 MAE` Static Lock):** For industrial mechanisms (dampers, valves, switches, louvers), generate an edited twin plate from the exact base photograph so every bolt, weld, frame wall, and camera angle stays locked while ONLY the moving mechanical component rotates/actuates — eliminating flat Canvas2D overlays forever.
