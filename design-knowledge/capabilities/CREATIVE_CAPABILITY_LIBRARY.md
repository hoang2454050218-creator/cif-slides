# CIF SLIDES RC.10 — CREATIVE CAPABILITY LIBRARY

- **Version**: `0.1.0-rc.10-frontier`
- **Core Shift (`Section XV`)**: Replace rigid slide layout templates (`2-column box`, `3-card row`, `top-rule + bottom-rule cage`) with **composable creative capabilities** selected from communicative intent, domain semantics, and profile budget (`FAST` / `STANDARD` / `FLAGSHIP`).
- **Anti-Cloning Mandate (`Section XIV & 7.5`)**: Capabilities are **structural mechanisms**, NEVER a default dark-museum aesthetic. A classroom science brief, an industrial logistics brief, an oceanographic brief, and a cultural artifact brief MUST derive distinct palettes, typographic voices, and spatial structures from their own subject matter.

---

## Capability 1 — `CAP-TYPOGRAPHY-AS-ARCHITECTURE`
- **When to use**: Every profile (`FAST`, `STANDARD`, `FLAGSHIP`) — opening hooks, chapter pivots, synthesis statements, and editorial splits.
- **When NOT to use**: Dense tabular appendices where uniform compact scanability is primary.
- **Communicative value**: Turns headlines from detached top-bar labels into expressive design structures with weight contrast, rhythm, and memorable Vietnamese phrasing.
- **Execution contract**:
  1. Pair extreme weight/style contrast within verified SIL OFL-1.1 families (e.g., `Newsreader 300 + 400i`, `Source Serif 4 300 + 600`, `Be Vietnam Pro 300 + 800`, `Space Grotesk 700 + IBM Plex Sans 300`).
  2. Keep `--cif-lh-display >= 1.18`, never set `overflow: hidden` on Vietnamese headings, and break lines deliberately by semantic Vietnamese compound phrases (`chia nhau`, `tiếng lòng`, `điểm nút`) + `&nbsp;` between numbers and units (`96,0&nbsp;cm`).
  3. Eliminate reflexive `[small eyebrow + 1432px 1px horizontal line]` headers and identical bottom footers across consecutive slides.
- **Cost**: `0 KB` runtime overhead.
- **Failure modes**: Using `42px` weight-`700` sans uniformly on every slide; splitting two-syllable Vietnamese compounds across lines; shrinking body text below `24px` or annotations below `17px`.
- **Fallback**: Pure typographic scale + vertical/marginalia coordinate spines (`FAST`-ready).
- **Verification**: `TYP-ROLE-001`, `TYP-SCALE-001`, `VI-TYP-001/002`, and visual phrase inspection on `1600×900` PNGs.

---

## Capability 2 — `CAP-PERSISTENT-WORLD` (`[data-cif-world]`)
- **When to use**: `FLAGSHIP` (and selective `STANDARD`) experiences exploring one continuous physical object, architectural site, geographic basin, or multi-stage mechanism across `3–6` acts.
- **When NOT to use**: Multi-topic `FAST` workplace/classroom briefings where clean discrete chapters communicate faster.
- **Communicative value**: Audience explores a coherent spatial world instead of flipping disconnected HTML pages.
- **Execution contract**:
  1. Declare `"world_file": "scenes/world.html"` in `deck.manifest.json` hosting `<div class="cif-world" data-cif-world><div class="cif-world-camera" data-cif-world-camera>...</div></div>`.
  2. Author spatial acts with `.cif-scene.cif-scene--frameless` (`data-world-state`, `data-world-camera="tx,ty,scale"`, `data-world-bg`).
  3. **Curtain Rule**: If a closing/chapter scene uses `data-transition="chapter-wipe"`, give that `.cif-scene` an opaque surface (`is-bleed` + opaque background) so `.is-leaving` never shows through a transparent act.
  4. Feather raster layer boundaries (`mask-image`) so image edges reach `0` alpha well inside the `1600×900` frame.
- **Cost**: `0 KB` extra JS (built into `cif-runtime.js v1.0`).
- **Failure modes**: Moving `[data-cif-world-camera]` while drawing static `1600×900` SVG callout dots in scene space (causes caliper drift!).
- **Fallback**: Shared-element `[data-cif-morph]` or horizon-locked `crossfade`.
- **Verification**: `TMP-TRN-002/003` + `temporal-proof` keyframe strip.

---

## Capability 3 — `CAP-HYBRID-DISSECTION`
- **When to use**: Explaining real hardware, biological/medical anatomy, heritage artifacts, architecture, or engineering cutaways.
- **When NOT to use**: Pure conceptual/philosophical arguments with no physical anatomy.
- **Communicative value**: Combines authentic material lighting/texture with razor-sharp vector precision ("The Figure IS the Argument").
- **Execution contract**:
  1. Produce or source a zero-text studio/cutaway plate (`image-generator` or verified archival/CAD plate, converted to WebP via `cif-scene-assets`) OR a high-precision multi-layer technical SVG diagram.
  2. Measure exact `1600×900` pixel coordinates of physical landmarks and lock camera registration (`0,0,1` or co-transformed SVG group) so orthographic leader lines land dead-center on each part.
  3. Match headline part counts (`Bốn cấu trúc...`) 1-to-1 with numbered callouts (`01..04`).
- **Cost**: `25–95 KB` WebP + `<2 KB` inline SVG.
- **Failure modes**: Hallucinated subject anatomy (e.g., 3 strings on a monochord), embedded fake text inside raster images, or floating callout dots in empty space.
- **Fallback**: Multi-layer technical cutaway SVG with explicit part shading and directional callouts.
- **Verification**: `GEO-SVG-001/002` + visual pixel landmark check (`read_file`).

---

## Capability 4 — `CAP-PHYSICAL-TO-ABSTRACT`
- **When to use**: Bridging a tangible object/phenomenon to its invisible mathematical, physical, thermodynamic, or economic law.
- **When NOT to use**: Simple descriptive overviews without a governing causal mechanism.
- **Communicative value**: Lets viewers *see* the equation or wave/flow law emerge directly out of the physical subject's geometry.
- **Execution contract**:
  1. Lock a shared spatial coordinate axis (e.g., `y = 490px`, `x = 400..1460px`) between the physical subject and the mathematical overlay across consecutive scenes.
  2. Color-code prose tokens (`.tok-gold`, `.tok-jade`) to match exact visual vectors/curves.
- **Cost**: Native SVG / HiDPI 2D Canvas (`0 KB` addon).
- **Failure modes**: Jumping the coordinate axis by `100px+` between the diagram scene and the interactive scene.
- **Verification**: Side-by-side frame alignment check across consecutive scenes.

---

## Capability 5 — `CAP-COUPLED-SIMULATION`
- **When to use**: `STANDARD` / `FLAGSHIP` interactive mechanism labs where changing an input parameter reveals cause-and-effect.
- **When NOT to use**: Decorative background motion (`particles`, random loops) with no governing model.
- **Communicative value**: Turns passive watching into active hypothesis testing while preserving presenter control.
- **Execution contract**:
  1. Drive visual geometry, `.cif-num` tabular readouts, `window.CIFState`, and optional Web Audio from **one deterministic mathematical model** (with visible scope disclosure).
  2. **ANGLE/Windows WebGL Rule**: Never rely on `gl.lineWidth(>1)` (clamped to `1px` on ANGLE/DirectX); extrude `TRIANGLE_STRIP` normal-offset ribbons (`3–4px` core + soft halo) or use HiDPI 2D Canvas (`ctx.lineWidth`).
  3. **Clean WebGL Lifecycle**: Stop `rAF` in `onLeaveStart` (keeping the last frame frozen during transition), and call `WEBGL_lose_context.loseContext()` + clear the mount container in `onExit` (mounting a fresh `<canvas>` on `onEnter` so reverse navigation works cleanly).
  4. Bind stage keyboard shortcuts (`1–6`, etc.) WITHOUT printing developer hotkey clutter inside Audience-stage headlines.
- **Cost**: Native Canvas/WebGL/Web Audio (`0 KB` addon).
- **Verification**: `TMP-GPU-001`, `TMP-TRN-002`, `INT-STATE-001`, and `real-pace` interaction walkthrough.

---

## Capability 6 — `CAP-EDITORIAL-DATA-CANVAS`
- **When to use**: Quantitative evidence, multi-scenario trajectories, comparative benchmarks, or distribution shifts (`FAST` SVG, `STANDARD`/`FLAGSHIP` ECharts or custom SVG).
- **When NOT to use**: Single-number callouts that don't need axes.
- **Communicative value**: Elevates charts from generic boxed dashboard widgets into cohesive editorial data storytelling (*Science "Relativity's Reach"* principle).
- **Execution contract**:
  1. Integrate charts directly onto the canvas (`backgroundColor: 'transparent'`, zero cramped rounded white card inside dark scenes).
  2. Use domain-meaningful axis intervals (e.g., exact `±100c` semitones including `0c`, exact `°C` safety thresholds, exact `m` depth contours), `>=17px` axis/end labels (`TYP-ROLE-001`), `labelLayout: { moveOverlap: 'shiftY' }`, and direct `markPoint` / SVG threshold callouts.
  3. Keep `data-cif-state-text` elements outside mutable filter caption nodes so interactive filtering never clobbers cross-scene state.
- **Cost**: `0 KB` (proportional SVG in `FAST`) or bundled `echarts` addon (`STANDARD`/`FLAGSHIP`).
- **Verification**: `TYP-ROLE-001`, `GEO-SVG-001/002`, `verifyCanonicalData`.

---

## Capability 7 — `CAP-DELIBERATE-TONAL-CONTRAST`
- **When to use**: Pacing `5–8` scene presentations so visual energy breathes (hook -> mechanism -> peak -> contemplative stillness / synthesis).
- **Communicative value**: Prevents monotone visual fatigue (`6` identical dark slides or `6` identical light 2-column slides).
- **Execution contract**: Shift composition density and tonal polarity at narrative turning points (e.g., dark analytical chamber resolving into warm archival paper diptych, or crisp daylight field study focusing into a deep cross-section).

---

## Capability 8 — `CAP-SAFE-SCOPED-REFINEMENT`
- **When to use**: All user follow-up edits (`FAST`, `STANDARD`, `FLAGSHIP`).
- **Communicative value**: Lets users refine one slide without breaking locked approved slides (`cif lock <dir> <scene-id>`).
- **Execution contract**: Check `deck.manifest.json` `locked: true` + `visual_lock_png` (`0.05%` pixel drift guard in `browser_qa.py`) before editing any project.
