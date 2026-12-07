# Interaction, Stage Cue & Lifecycle Production Reference (Gate 4 Craft · `v1.4.0-stage`)

> **Use This Guide When:** Authoring a `FLAGSHIP` stage cue sequence, an `INTERACTIVE` scene, or an `ADVANCED VISUALISATION` scene in Gate 4. Passive `STANDARD` / `FAST` decks do **not** load `runtime/cif-interact.js` or `runtime/addons/cif-canvas-helpers.js` (`0 KB` overhead).  
> **Companion Contracts:** See [`STAGE_CHOREOGRAPHY_AND_CUE_CRAFT.md`](../../../design-knowledge/creative-cinematic/STAGE_CHOREOGRAPHY_AND_CUE_CRAFT.md), `design-knowledge/interaction-spatial/INTERACTION_AND_SPATIAL_CONTRACTS.md`, and `design-knowledge/negative-knowledge/interaction-negatives.json`.

## 0. Speaker-Controlled Stage Cues (`Runtime v1.4.0-stage`)
- For `FLAGSHIP` / multi-beat stage scenes, register structured `cues: [{ cueId, title, narration, triggerPhrase, mandatoryMs, settleMode }]` with `enterCue(ctx)`, `finishReveal(ctx)`, and `replayCue(ctx)` via `CIFDeck.registerScene(sceneId, spec)`.
- Keep stage typography crisp and minimal; place spoken explanation in `narration` + `triggerPhrase` so Presenter Stage (`?mode=presenter`), Notes Drawer (`N`), and Dual-Screen Console (`?role=presenter-console`) preview the upcoming line/beat before the speaker clicks `→`, while per-project Reopen Resume (`cif-resume:<projectId>`) restores exact `(scene, cue)` cleanly.
- Store macro / constructed studio plates in `assets/` (`<img src="assets/...">` or `cif-scene-assets` -> `window.CIFAssets`) so `cif build` inlines them cleanly into offline HTML without triggering `AST-005` (`>64 KB` inline base64), and explicitly disclose any constructed/generated visual (`Hình dựng minh họa cơ chế`).

---

## 1. Option B+ Production Pattern (Quick Blueprint)

1. **Model Domain Rules First (`CIFInteract.createStateController`):**
   - Declare finite `states`, clean `initialState`, `canonicalState`, bounded `paramBounds`, and guarded `actions` whose `precondition(state, params, payload)` returns `{ ok: false, reasonCode, diegeticCue, presenterHint }` whenever a physical or business interlock forbids an action.
   - Keep `initialState` clean at boot (`ctrl.isDirty() === false`).
2. **Unify Auto + Manual on ONE Controller (`CIFInteract.createHybridDriver`):**
   - Pass `{ controller, autoSteps, canonicalState, onOwnershipChange, onStep }` so entering the scene runs Path A (hands-off automatic walkthrough) while any click, drag, or keyboard activation immediately calls `driver.takeManualControl(reason)` — canceling pending auto timers cleanly without teleporting or state loss.
   - Never run a second parallel animation timeline alongside `controller`.
3. **Bind Spatial Geometry & Keyboard Parity:**
   - Map all pointer coordinates with `CIFInteract.stagePoint(ev, stageEl)` (auto-reads `stageEl.offsetWidth || 1600` and `stageEl.offsetHeight || 900`).
   - Protect headlines and foreground structures with `CIFInteract.createSpatialPicker` / `CIFInteract.createOcclusionGuard`.
   - Bind drags with `CIFInteract.bindDrag` (`bindManipulation`), handling `onCancel` separately from `onEnd` and freezing external spring targets during drag (**Zero-Pointer-Fight Law**).
   - Provide keyboard parity for Canvas/WebGL targets with `CIFInteract.createFocusProxyLayer(sceneEl, items, onActivate)` positioned cleanly above the presenter dock (`y <= 780px`).
4. **Smooth Motion & 0% Idle GPU (`CIFInteract.createSpringBank` + `CIFCanvasHelpers`):**
   - Drive numeric transitions (needles, waveforms, gauges, camera pans) via `createSpringBank` and pause `requestAnimationFrame` as soon as `bank.isSettled()` is `true` and ambient motion is idle.
   - For Canvas2D / WebGL scenes, opt in to `runtime/addons/cif-canvas-helpers.js` for `bakeStaticLayer`, `drawFeatheredLabelMist`, `disposeWebGLCanvas`, and `createDeterministicClock`.

---

## 2. The 6 Non-Negotiable Technical Guardrails (Gate 4 Hard Laws)

Every interactive or animated CIF scene MUST satisfy all six guardrails before advancing to Gate 5 Critic:

1. **Native Resolution & Zero CSS Bitmap Zoom:**
   - Never ship `<canvas width="1280" height="720">` hero elements; author hero canvases at `>= 1600x900` logical resolution (or DPR-scaled native backing buffers) and fold zoom/pan into the canvas transform matrix rather than CSS `transform: scale()` on a rasterized bitmap.
2. **Zero Per-Frame `ctx.filter = 'blur()'` or `shadowBlur` in Animation Loops:**
   - Software/SwiftShader backends retain ghost trails and drop frames on stateful Canvas2D blur filters. Use `CIFCanvasHelpers.drawFeatheredLabelMist(ctx, x, y, rx, ry, color)` (scaled-circle radial gradient) or multi-pass soft alpha shapes instead.
3. **`file://`-Safe WebGL Textures & Fresh-Canvas Context Teardown:**
   - Wrap `gl.texImage2D(..., img)` in `try/catch` with procedural `CanvasTexture` fallback so local `file://` QA never renders a black tile.
   - Always tear down WebGL contexts via `CIFCanvasHelpers.disposeWebGLCanvas(renderer, canvas)` (`renderer.dispose()` + `WEBGL_lose_context.loseContext()` + `canvas.cloneNode(false)` DOM swap) so scene revisits never hit dead contexts (`P0-7`).
4. **Zero Unscoped `visibility: visible` Inside `.cif-scene`:**
   - Inactive scenes hide via `visibility: hidden`; an unscoped `visibility: visible !important` on any descendant bleeds across every later slide. Always scope static fallbacks to `.cif-scene.is-active` and use `visibility: inherit`.
5. **Unclipped Display Typography & Pre-Settle Headline Completion:**
   - Pad any `background-clip: text` display numeral/heading (`>= 24px` right/vertical) and ensure every headline `clip-path`/opacity reveal reaches `opacity >= 0.99` and `clipPath === 'none'` strictly *before* `requiredRevealMs` (and snaps cleanly on `safeFinish()` / `cif-reduced-motion`).
6. **Unified Hybrid Ownership + `?interactive=0` Passive Parity:**
   - Every operational interactive scene MUST unify Path A (hands-off auto walkthrough) and Path B (manual takeover + guarded preconditions) on **one** `createStateController` via `createHybridDriver`.
   - When `CIFInteract.isEnabled() === false` (`?interactive=0`), schedule zero interactive timers, mount zero `.cif-spatial-focus-proxy` nodes, refuse manual takeover, and render a calm, self-explanatory passive canonical view with `0` console errors.

---

## 3. Lifecycle Teardown Checklist (`onEnter` / `onLeaveStart` / `onExit` / `dispose`)

- **`onEnter`:** Mount focus proxies (if `CIFInteract.isEnabled()`), synchronize controller rest state cleanly (`isDirty() === false`), and call `driver.startAuto()` (unless reduced-motion/passive static QA mode is active).
- **`onLeaveStart` / `onExit`:** Call `driver.canonicalExit("scene-exit")`, cancel any active drags via `CIFInteract.cancelAllManipulations("scene-exit")`, cancel pending `requestAnimationFrame` IDs, hide/detach focus proxies, and dispose WebGL canvases via `CIFCanvasHelpers.disposeWebGLCanvas` if applicable.
- **`dispose`:** Call `dragHandle.dispose()`, `proxyLayer.dispose()`, `driver.dispose()`, and release offscreen baked layers (`staticLayer.dispose()`).
- **Button & Dock Compliance (`INT-001`, `TYP-WRAP-001`, `RUN-DOCK-001`):** Every `<button>` carries an explicit `id` or `data-scenario`/`data-act`/`data-step` attribute, stays single-line (`white-space: nowrap`), and sits cleanly above `y <= 780px` on a `1600x900` stage.
