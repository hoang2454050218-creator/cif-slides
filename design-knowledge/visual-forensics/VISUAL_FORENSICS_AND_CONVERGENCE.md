# Visual Forensics & Controlled Multi-Branch Convergence (`v0.2.0-rc.1`)

> **Epistemic Contract:** Automated visual forensics verifies structural, pixel-scale, bleed, stillness, overlap, asset, and cryptographic lineage invariants. **Zero automated defects (`automated_defect_count === 0`) NEVER equals aesthetic excellence, physical plausibility, or human acceptance.** Every automated output MUST carry `AUTOMATED_FORENSICS`, `REQUIRES_VISUAL_REVIEW`, and `UNVALIDATED_BY_HUMANS`.

---

## 1. Five Automated Defect Families (`§25`)

Executable detection lives in [`harness/visual_forensics.py`](../../harness/visual_forensics.py). Every defect family maps directly to real production regressions encountered across flagship multi-scene builds:

| # | Defect Family | Automated Codes | What It Catches | Primary Root Cause Prevented |
|---|---|---|---|---|
| 1 | **`CANVAS_CLIPPING_BOUNDING_BOX`** | `SUB_1600_HERO_CANVAS`, `CANVAS_CSS_RASTER_UPSCALE`, `CLIPPED_HEADING_BOX` | Hero `<canvas>` native backing store `< 1600×900` (e.g. `1280×720`); CSS transform/raster upscaling `> 1.15×`; headings with `overflow: hidden\|clip` where `scrollHeight > clientHeight + 2` or `scrollWidth > clientWidth + 2`. | Soft upscaled 1080p bitmaps (`DEF-04`, `DEF-06`) and vertically truncated Vietnamese/display titles (`VI-TYP-002`). |
| 2 | **`LABEL_BLEED_COLLISION`** | `STAGE_BOUNDARY_LABEL_BLEED`, `INACTIVE_SCENE_VISIBILITY_LEAK` | Visible text/labels overflowing the logical `1600×900` stage boundary (`x < -2`, `y < -2`, `x2 > 1602`, `y2 > 902`); unscoped `visibility: visible !important` rules or live DOM nodes inside inactive `.cif-scene:not(.is-active)` painting through onto active slides. | Off-stage cropped captions and cross-slide static fallback bleed (`DEF-10` / `NEG-C10`). |
| 3 | **`SHADER_PERFORMANCE_STILLNESS_REGRESSION`** | `PER_FRAME_CANVAS_BLUR_FILTER`, `PER_FRAME_SHADOW_BLUR`, `STILL_SCENE_CONTINUOUS_REPAINT` | Canvas2D `ctx.filter = 'blur(...)'` or `shadowBlur > 0` (static script scan + live setter hook); `data-still-scene="true"` scenes continuing to run high-frequency `requestAnimationFrame` loops or mutating canvas pixels after settle. | SwiftShader dirty-tile ghost trails (`DEF-07`), CPU stalls (`EC-NEG-010`), and battery/GPU drain on static narrative beats. |
| 4 | **`SPATIAL_COMPOSITION_OVERLAPS`** | `SIBLING_CALLOUT_OVERLAP` | Non-ancestor sibling text, callout, card, or label bounding boxes colliding in `1600×900` stage space (`ix >= 6 && iy >= 6` and `IoU >= 0.05` or `overlap_ratio >= 0.12`), explicitly excluding `.cif-spatial-focus-proxy` and `.cif-spatial-a11y-layer`. | Crowded callout cards and overlapping text annotations while preserving interactive accessibility proxies (`P0-6`). |
| 5 | **`UNGROUNDED_OR_ORPHANED_ASSETS`** | `BROKEN_IMAGE_ELEMENT`, `MISSING_LOCAL_ASSET_FILE`, `HTTP_ASSET_LOAD_FAILED` | Live DOM `<img>` with `complete && naturalWidth === 0`; local asset references in scene HTML missing on disk; live HTTP responses `>= 400` or failed network fetches attributed back to the owning scene. | Missing local assets, stale paths after branch convergence, and broken Review Mode/offline media. |

---

## 2. Micro-Strips (`0.1s` / `0.25s`) & 1:1 Native Hero Crops (`§26`)

Settled end-of-cue thumbnails conceal transient choreography failures and sub-pixel compositing defects:
- **Micro-Strips (`--micro-strip`):** Captures a 4-frame `0.25s` sequence (`0.00s`, `0.25s`, `0.50s`, `0.75s`) per scene (`qa/forensics/micro-strip-<scene>.png`) — and `0.10s` targeted strips for fast mechanical/typographic transitions — BEFORE committing to expensive 1080p video encodes.
- **Non-Overlapping Header Rule (`D-14`):** Diagnostic titles and timestamps MUST be padded strictly outside the frame tiles (e.g., a dedicated top banner bar + below-tile timestamp bar via Pillow `Image.new`). Zero banner pixels may ever occlude rendered stage frames.
- **1:1 Native Hero Crops (`--crops`):** Extracts an unscaled `1.0×` native pixel window (`qa/forensics/crop-<scene>.png`) directly from the `1600×900` stage capture (priority order: `[data-hero-crop]` → `canvas[data-hero-canvas]` → `canvas` → `img` → `svg` → `h1, h2`). Downscaled contact sheets hide 2–4px clip scars, alpha cutout fringes, sky inpainting smudges, and raster upscale softness that become immediately obvious at 1:1 native scale.

---

## 3. Source-to-Evidence Cryptographic Lineage (`§27`)

Multi-worktree workflows create silent staleness hazards (serving an outdated build, recycling an old video, or Windows PowerShell UTF-8 string-encoding hash distortion). `visual_forensics.py` enforces:
1. **Disk Hashes:** Raw-byte SHA-256 of `deck.manifest.json`, built `index.html`, and every declared scene HTML file.
2. **Live HTTP Parity:** Serves on an OS-assigned ephemeral free port (`--port 0`, avoiding collisions with `:4185`/`:4186`), fetches raw HTTP bytes via `urllib.request.urlopen()`, and asserts `served_index_sha256 === disk_index_sha256` (`preview_matches_disk_exact: true`).
3. **Single-Lineage Proof Law:** Every video, micro-strip, and crop used for release sign-off MUST be generated *after* the final build commit — never recycled across edits.

---

## 4. Dual-Mode Hardware GPU vs. Software SwiftShader Honesty (`KB-FP-TC-10`, `KB-FP-NK-11`)

Headless Chromium frequently falls back to CPU SwiftShader Vulkan rendering, creating an `8×–30×` performance gap versus even modest integrated laptop GPUs:
- **Mandatory Renderer Telemetry:** Every forensic and performance report MUST query `WEBGL_debug_renderer_info` (`UNMASKED_RENDERER_WEBGL`) and classify the session as `HARDWARE_GPU`, `SWIFTSHADER_SOFTWARE`, or `UNKNOWN`.
- **Never Downgrade Craft From SwiftShader Alone:** Scenes running at `2.4–22.5 FPS` under forced SwiftShader ran at `54.5–240.0 FPS` (`0` frames `> 50ms`) on real Intel UHD Graphics Direct3D11 hardware. Fix objective DOM/Canvas anti-patterns (`ctx.filter = 'blur('`, per-frame `shadowBlur`, SVG `<feGaussianBlur>`, unguarded `innerHTML` thrash) immediately, but require hardware GPU evidence before sacrificing artistic fidelity.
- **Integrated GPU Bottleneck Honesty (AETHER H1 Refutation):** Empirical Intel UHD 720p ablations refuted the assumption that shadow draw-call pruning alone solves integrated-GPU stalls (eliminating idle shadow passes cut GPU time only `-8.9%` from `38.9ms` to `35.5ms`, still `26.6 FPS < 30 FPS`), whereas resolution scale + shadow/practical-light reduction (`SAFE_FALLBACK`) cut GPU time `-60.3%` (`32.1ms -> 12.8ms`, `59.9 FPS`). Profile real GPU fragment/fillrate cost rather than guessing from draw counts alone.

---

## 5. Seven-Step Controlled Multi-Branch Convergence (`WF-FP-04`, `§29`)

When multiple specialist agents build chapters or modules in parallel worktrees, naive 3-way `git merge` clobbers frozen scenes and creates unmergeable conflicts in generated `index.html` / `dist/`. Follow the 7-step protocol:

1. **Topology & Readiness Audit:** Inspect every worktree's exact `HEAD` commit and `git status --short`; never merge uncommitted WIP.
2. **Checkpoint Specialist Branches:** Commit and tag each specialist branch immutably before integration.
3. **Isolated Integration Worktree:** Create a dedicated integration worktree branched from the newest authoritative shared base.
4. **Surgical Overlay + Ownership Map Audit + Semantic JSON Merge:**
   - Overlay ONLY owned scenes and disjoint asset paths from each branch.
   - Verify disjoint ownership via `python harness/visual_forensics.py <project-dir> --ownership-map <map.json>` (asserting zero duplicate owner collisions, zero missing paths, and valid git commits).
   - Semantically merge `deck.manifest.json` and `provenance.json`; NEVER hand-merge generated `index.html` or `dist/*-offline.html`.
5. **Fresh Build & Layered Verification:** Regenerate `index.html` and offline bundle via `node tools/cif.mjs build`, run `visual_forensics.py --micro-strip --crops`, verify playback with `harness/record_playback.py --spot-check` (Safe-Finish retry guard `KB-FP-NK-10` + `-sseof` final-frame check), and run independent blind visual review.
6. **R&D Isolation & `--ff-only` Promotion:** Verify zero unintended R&D ancestry/symbols (`git merge-base --is-ancestor`), match canonical tracking boundaries, promote cleanly via `--ff-only`, and tag immutably without deleting specialist branches.
7. **Post-Promotion Rebuild & Live Parity Check:** Rebuild on canonical branch, refresh Review Mode thumbnails if needed, and verify byte-exact SHA-256 `disk === live HTTP` parity with `0` HTTP `>= 400` responses.

---

## 6. Representation Taxonomy & Operational Logic Contract (`QA-FP-04`)

To prevent misleading claims about realism vs. schematic abstraction across ANY domain (industrial, maritime, B2B SaaS, scientific, financial), every visual/operational scene MUST declare its exact representation class:

| Representation Class | Honest Definition | Example Transfer (Industrial / B2B SaaS) |
|---|---|---|
| **1. Actual Product / Documentary Capture** | Real unmodified product UI screenshot/recording or authentic archival/documentary photograph. | Verified live application screen capture; archival photograph. |
| **2. Physically Simulated** | Governed by real numerical physics/ODEs or true 3D PBR lighting/collision solvers. | Damped 2nd-order pendulum ODE; Three.js PBR lighting & occlusion. |
| **3. Kinematically Represented** | Deterministic geometric/mathematical motion expressing true mechanism without full physics solver. | Non-slip wheel rotation (`θ = Δx / r`); deterministic multi-step state machine. |
| **4. Image-Based Compositing (2.5D)** | Perspective-matched photographic plates + alpha-matted moving components + foreground occlusion masks. | Clean-plated photography with dynamic z-depth occlusion switching. |
| **5. Conceptual / Synthetic Illustration** | Abstract schematic diagram or explicitly labeled synthetic scenario illustrating logic rather than live telemetry. | Architecture flow diagram; labeled deterministic synthetic RFQ scenario. |

Pair every operational or interactive scene with an **Operational Logic Acceptance Matrix**:
`Precondition → Action → Expected Outcome → Observed Frame/Video Evidence → PASS/FAIL`.

---

## 7. Playback Capture Integrity (`KB-FP-NK-10`)

Automated video capture scripts that count keypresses (`ArrowRight`) silently truncate presentations when Safe-Finish absorbs a keypress during a long animation — exiting with code `0` while missing trailing scenes.
- `harness/record_playback.py` MUST verify active scene index after every `ArrowRight` (retrying up to 3 times if Safe-Finish absorbed it, and raising a loud non-zero error if the target scene still fails to activate).
- Assert final scene index and settled DOM visibility before closing the video context.
- Extract and visually inspect a 3-point start / midpoint / final (`-sseof -0.35`) verification strip (`--spot-check` / `extract_verification_strip`) via `read_file` before any handoff.
