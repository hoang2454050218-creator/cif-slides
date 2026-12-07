# Interaction & Spatial Intelligence Contracts (CIF Slides · `v0.9.2-fusion`)

> **Maturity Classification:** `STABLE_CORE` (`runtime/cif-interact.js` auto-injected only on interactive decks; `0 KB` overhead on passive `FAST`/`STANDARD` decks) + `OPTIONAL_PRODUCTION_MODULE` (`runtime/addons/cif-canvas-helpers.js`).  
> **Scope:** Domain-agnostic engineering contracts distilled from Interactive Intelligence R&D (`LAB-01`), Project Transcendence (`LAB-02`), and Early-Cinematic Canvas/WebGL recovery. Zero domain-specific visual styling or project templates are embedded here.

---

## 1. Option B+ Layered Architecture

CIF Slides standardizes interactive presentations on **Option B+**:

1. **Thin Shared Utility Layer (`runtime/cif-interact.js`, `v0.9.2-fusion`, 0 external dependencies):**
   - Renderer-independent primitives shared across DOM, SVG, Canvas2D, 2.5D compositing, and WebGL2:
     - Boot-order feature flag & global cancellation (`isEnabled`, `setEnabled`, `cancelAllManipulations`).
     - Dynamic logical stage projection (`stagePoint(ev, stageEl)` reading `stageEl.offsetWidth || 1600` and `stageEl.offsetHeight || 900`).
     - Depth-ordered spatial picking & foreground occlusion (`createSpatialPicker`, `createOcclusionGuard`, `pointInPolygon`, `pointNearPolyline`).
     - Safe W3C Pointer Events manipulation (`bindManipulation` / `bindDrag`).
     - Hardened Harel-style guarded state controller (`createStateController`).
     - Unified Dual-Depth Hybrid Ownership driver (`createHybridDriver`).
     - Interruptible critically-damped springs with 0% idle GPU sleep (`createSpringBank`).
     - Accessible keyboard focus proxy layer (`createFocusProxyLayer`).
2. **Lightweight Optional Runtime Bridge (`adapter.interaction` in `cif-runtime.js`):**
   - Scenes remain free to author native DOM, SVG, Canvas2D, or WebGL2 visuals while exposing a minimal semantic contract (`getState`, `dispatch`, `getGuidance`, `resolveCanonicalExit`, `dispose`) to the deck runtime.
3. **Zero-Cost Passive Isolation (`0 KB` / `0.0 ms`):**
   - Passive `STANDARD` and `FAST` decks never load `cif-interact.js` or `runtime/addons/cif-canvas-helpers.js`.

**Why Option B+ beat alternatives:** Option A (pure scene-local listeners) leaked dirty state on slide transitions and broke Dual-Screen Presenter Console mirrors (`<script>` stripping). Option C (rigid declarative JSON interaction DSL) could not express custom kinematics, analytical picking, or physical interlocks without rebuilding a monolithic engine.

---

## 2. `adapter.interaction` 10-Path Lifecycle & Canonical Exit

A presenter must be able to press `→`, `←`, `R`, scrub cues, or jump via Overview at any instant — even mid-drag — without trapped pointers, dangling timers, or corrupted narrative state.

The runtime invokes centralized interaction cleanup (`cleanupActiveInteraction(reason)` + `resolveCanonicalExit()`) uniformly across **all 10 navigation and seek paths**:

| # | Runtime Command / Path | Required Interaction Behavior |
|---|---|---|
| 1 | `smartNext` | Cancel active drag (`onCancel`, never `onEnd`), cancel auto-driver timers, run Canonical Exit (`restore-canonical` or `commit-valid`), advance cleanly. |
| 2 | `smartPrev` | Cancel active drag & timers, run Canonical Exit, navigate cleanly to previous cue/scene. |
| 3 | `goTo` (direct index / Overview jump) | Cancel active drag & timers, run Canonical Exit, unmount focus proxies of leaving scene. |
| 4 | `goToCue` | Cancel active drag & timers, synchronize controller rest state for target cue without dirtying `isDirty()`. |
| 5 | `stepNext` | Advance cue deterministically; if interactive exploration is dirty, resolve Canonical Exit cleanly. |
| 6 | `replayCue` | Cancel timers, reset controller & hybrid driver cleanly to current cue initial rest state. |
| 7 | `replayScene` | Full idempotent reset (`stepIndex = 0`, `ownership = "AUTO_READY"`, `isDirty() === false`). |
| 8 | `resetDeck` | Clear dirty exploration flags across scenes, restore initial canonical state, clear action log if requested. |
| 9 | `seekBeat(cueIdx, tSec)` | Deterministic scrubbing for QA/capture; suspend non-deterministic timers, clamp `tSec >= 0`, render exact beat state. |
| 10 | `finishReveal` (`Safe Finish`) | Snap springs (`snapAll()`), jump deterministic clock to `settled === true`, settle active interaction cleanly without leaving clipped headlines. |

**Narrative Continuity Invariants:**
- **Unlimited Hold:** Once a cue or auto sequence reaches `COMPLETED`, it holds peacefully indefinitely until the presenter chooses to navigate — never auto-advancing the slide deck behind the speaker's back.
- **Ambient Independence:** Subtle ambient loops use positive Euclidean modulo phase (`posMod`) independent of narrative completion and respect `cif-reduced-motion`.
- **Clean Boot Dirtiness (`P0-1`):** A scene whose `initialState !== canonicalState` MUST boot with `controller.isDirty() === false`; dirtiness tracks explicit `userMutated` or `executing` state, not naive string inequality.

---

## 3. Dual-Depth Hybrid Ownership (`CIFInteract.createHybridDriver`)

Every operational or workflow interactive scene must serve **two presenters seamlessly on ONE authoritative `createStateController`**:
- **Path A (Hands-Off Automatic Walkthrough):** Entering the scene demonstrates the core mechanism automatically so a speaker on a strict timer never stalls on a frozen stage.
- **Path B (Instant Manual Takeover + Guarded Preconditions):** Clicking, dragging, or triggering any control immediately seizes ownership with zero teleporting, zero state reset, and real domain safety/business interlocks.

### Canonical 6-State Ownership Protocol

```text
AUTO_READY ──startAuto()──▶ AUTO_RUNNING ◀──resumeAuto()──┐
                                │  ▲                      │
          takeManualControl()   │  │ resumeAuto()         │
                                ▼  │                      │
                           MANUAL_CONTROL ──hold()──▶ HOLD
                                │                         │
                                └──────────┬──────────────┘
                                           ▼
         AUTO_RUNNING (steps done) ──▶ COMPLETED ──canonicalExit()──▶ CANONICAL_EXIT
```

### Non-Negotiable Hybrid Driver Invariants
1. **Single Authoritative Controller:** Auto-driver steps and manual controls mutate the *exact same* `createStateController` instance. Never maintain parallel passive and interactive timelines.
2. **Immediate Timer Cancellation + Monotonic `runToken`:** Calling `takeManualControl(reason)`, `hold(reason)`, `canonicalExit(reason)`, `reset()`, or `dispose()` immediately clears all pending timers and increments `runToken`. Every timer callback re-checks `token === runToken && ownership === "AUTO_RUNNING" && isEnabled()` so a late callback can **never** overwrite manual state.
3. **Precondition-Blocked Auto-Step Safety:** If an automated step dispatches an action whose precondition returns `{ ok: false }`, the driver halts safely into `HOLD` instead of corrupting state.
4. **Passive Parity (`?interactive=0`):** When `CIFInteract.isEnabled() === false`, `startAuto()` schedules `0` timers and settles cleanly in passive canonical state; `takeManualControl()` returns `false` and never enters `MANUAL_CONTROL`.

---

## 4. Class-C Direct Manipulation vs. Dual-Depth Quick Controls

Interactive capability must earn its presence at Gate 1–2 (Capability Selection Gate):

| Interaction Class | When to Use | Restraint Rules |
|---|---|---|
| **`NON_INTERACTIVE_INTENTIONAL` (Quiet Beat)** | Narrative thesis, opening tension, decisive takeaway, commercial ask. Mandatory on at least one scene in every deck `>= 5` scenes. | Zero interactive controls, zero `cif-interact.js` activity, `0%` idle GPU stillness after settle. |
| **Dual-Depth Quick Controls (Semantic Statechart)** | Business workflows, rate/policy validation, operational dispatch modes, scenario comparisons (e.g., BESS droop levels, RFQ rate-gate exceptions). | Crisp semantic controls backed by `createStateController` preconditions + `createHybridDriver` hands-off demo. Never clutter the audience stage with raw enum strings or dashboard chrome. |
| **Class-C Direct Spatial Manipulation** | Physical mechanisms, continuous scrubbers, map/corridor picking, cutaway planes, adjustable setpoints where spatial geometry carries the meaning. | Requires `createSpatialPicker` / `createOcclusionGuard` so editorial headlines and foreground structures never leak clicks, plus `.cif-spatial-focus-proxy` keyboard equivalents. |

---

## 5. Zero-Pointer-Fight Law & Coordinate Accuracy

1. **Freeze Auto/Spring Ownership While Dragging:** The moment `bindManipulation` / `bindDrag` enters `onStart`, suspend auto-driver (`driver.takeManualControl('pointer-drag')`) and stop writing external targets into any dragged spring channel. Never fight the presenter's cursor with rubber-band camera interpolation.
2. **Dynamic Logical Stage Projection (`stagePoint`):** Always map viewport `clientX`/`clientY` via `CIFInteract.stagePoint(ev, stageEl)`, which reads `(stageEl && stageEl.offsetWidth) || 1600` and `(stageEl && stageEl.offsetHeight) || 900` against `stageEl.getBoundingClientRect()`. Never hardcode `1600`/`900` inside scene pointer math.
3. **Strict `onCancel` vs. `onEnd` Separation:** Navigating away, losing window focus (`blur`), `visibilitychange`, `pointercancel`, `lostpointercapture`, or `?interactive=0` calls `cancelAllManipulations(reason)`, which invokes **`onCancel(dragState, ev, reason)`** and **NEVER** `onEnd` commit handlers.
4. **Native Ghost-Drag & Capture Hygiene:** `bindManipulation` suppresses native `dragstart` during active drags, ignores secondary mouse buttons and secondary touch pointers while a pointer is captured, and releases pointer capture cleanly inside `release()` and `dispose()`.

---

## 6. Boot-Order `?interactive=0` Passive Parity

Presenters at locked-down venues, automated static capture harnesses, or speakers wanting pure slide-by-slide pacing must have a guaranteed passive fallback:

- **Boot-Order Resolution:** `CIFInteract` parses `?interactive=0|false|off` (and `window.__CIF_INTERACTIVE_DEFAULT__ === false`) synchronously before scene scripts execute, stamping `document.body.setAttribute("data-cif-interactive", "off")`.
- **Runtime Kill-Switch (`CIFInteract.setEnabled(false)`):** Cancels every active manipulation (`cancelAllManipulations("disabled")`), resets cursors, unmounts all `.cif-spatial-a11y-layer` DOM nodes (`0` focus proxies remaining), and settles every registered `createHybridDriver` cleanly out of `AUTO_RUNNING`/`MANUAL_CONTROL`.
- **Scene Responsibility:** Every interactive scene must read cleanly and communicate its full message visually even when `?interactive=0` is set — zero broken empty containers, zero console errors, zero orphaned overlays.

---

## 7. Dual-Screen Presenter Console (`?role=presenter-console`)

When presenting on two screens, the presenter controls interactive scenes privately without dragging a mouse cursor across the audience display:

- **Semantic Command Forwarding:** Console buttons emit `sceneId`/`cueId`-stamped `interact` commands over `BroadcastChannel` (with `cmdId` deduplication) rather than attempting fragile DOM clicks inside `<script>`-stripped stage mirrors.
- **Coalesced Sync & Throttle Discipline:**
  - Stage canvas mirrors throttle refresh to `120ms` single-pending-rAF.
  - Continuous manipulations (`{ continuous: true }`) coalesce `actionLog` entries and throttle outbound snapshot broadcasts to `50ms` trailing edge so `60–240Hz` drags never flood the channel.
  - Console interactive button panels use **DOM diff-patching** (never destructive `innerHTML = ...` rebuilds mid-click).
- **Private Guidance & `&istate=` Inspection:** Operational hints, precondition explanations, and recommended next clicks live in private `getGuidance()` rows on the Console — not floating over the audience slide. URL `&istate=` snapshots pass through prototype-safe `sanitizeValue` (`FORBIDDEN_KEYS`: `__proto__`, `constructor`, `prototype`) and `controller.restore()` schema + `paramBounds` validation (`<= 2048` chars).

---

## 8. Fullscreen Auto-Hide & Podium Chrome Policy

- **Windowed `http:`/`https:` Mode:** Full Presenter Cockpit visible (Speaker Notes, Dual-Screen Console, Overview, Fullscreen) with `vi`/`en` labels keyed to `manifest.language`.
- **Fullscreen Immersion (`F` / `F11`):**
  - Entering Fullscreen immediately hides the bottom dock (`chromeState: "hidden"`).
  - `F11` detection uses edge-triggered `wasScreenMatch` (`false -> true` resize transition only) so maximized or headless `1920x1080` browser windows never prematurely hide the cockpit.
  - Clicking the subtle bottom-center reveal pill (`▴ Điều khiển` / `▴ Controls`) expands the dock (`"visible"`); clicking `⌄` collapses it back (`"hidden"`). Exiting Fullscreen restores the windowed cockpit.
- **Dock Clearance (`RUN-DOCK-001`):** Interactive controls, sliders, buttons, and `.cif-spatial-focus-proxy` targets must maintain clean vertical separation above the presenter dock safe zone (`y <= 780px` on a `1600x900` stage).

---

## 9. Opt-In Canvas & WebGL Lifecycle Helpers (`runtime/addons/cif-canvas-helpers.js`)

Strictly opt-in (`0 KB` on passive decks), providing four verified primitives:

1. **`bakeStaticLayer(width, height, drawFn, opts?)`:** Pre-renders static engineering grids, maps, or architectural plates once onto an offscreen canvas (`drawTo`, `rebake`, `dispose`), replacing repeated per-frame vector paths with a single `drawImage` blit.
2. **`drawFeatheredLabelMist(ctx, x, y, rx, ry, color, opts?)`:** Renders soft isotropic readability mist behind canvas labels using a `translate(x, y) -> scale(rx, ry)` unit-circle `createRadialGradient(..., 1)` fading to `alpha = 0` at `r = 1`. Eliminates clipped-ellipse seams and completely avoids `shadowBlur` and `ctx.filter = 'blur()'`.
3. **`disposeWebGLCanvas(renderer, canvas)`:** Calls `renderer.dispose()`, invokes `WEBGL_lose_context.loseContext()`, and swaps `canvas` with `canvas.cloneNode(false)` in its parent node — preventing both Chromium's 16-context exhaustion limit and `P0-7` dead WebGL contexts on scene revisit.
4. **`createDeterministicClock({ cues, onRender, ambientPeriodSec? })`:** Clamps `dt = Math.max(0, dt)` against system clock jitter, computes continuous non-negative ambient phase via positive Euclidean modulo `((t % P) + P) % P`, and exposes `step(dtSec)`, `setCue(idx)`, `seekBeat(cueIdx, tSec)`, `safeFinish()`, and `getState()`.

---

## 10. Minimal Executable Example — `CIFInteract.createStateController` + Runtime Adapter

Copy-pasteable, test-verified wiring connecting `CIFInteract.createStateController` to `CIFDeck.registerScene(sceneId, { interaction })` with guarded preconditions, dirty tracking, snapshot/restore, and idempotent canonical exit reset:

<!-- cif-executable-example: createStateController -->
```js
(function () {
  const ctrl = CIFInteract.createStateController({
    initialState: "BASELINE",
    canonicalState: "BASELINE",
    states: ["BASELINE", "STRESS_TEST"],
    initialParams: { loadPct: 60 },
    canonicalParams: { loadPct: 60 },
    paramBounds: { loadPct: [0, 100] },
    actions: {
      SET_REGIME: {
        precondition(state, params, payload) {
          const pct = Number(payload && payload.loadPct);
          if (!Number.isFinite(pct) || pct < 0 || pct > 100) {
            return {
              ok: false,
              reasonCode: "OUT_OF_RANGE",
              presenterHint: "Tải trọng phải nằm trong khoảng 0–100%."
            };
          }
          return { ok: true };
        },
        apply(state, params, payload) {
          const nextRegime = payload.regime === "STRESS_TEST" ? "STRESS_TEST" : "BASELINE";
          return {
            state: nextRegime,
            params: { loadPct: Number(payload.loadPct) },
            presenterHint: nextRegime === "STRESS_TEST" ? "Đang kiểm thử quá tải" : "Đang ở trạng thái chuẩn"
          };
        }
      }
    }
  });

  // Wire into the CIF Deck Runtime scene adapter (preserves ?interactive=0 parity & canonical exit reset)
  const interactionAdapter = {
    getState: () => ctrl.snapshot(),
    isDirty: () => ctrl.isDirty(),
    dispatch: (actionId, payload, meta) => ctrl.dispatch(actionId, payload, meta),
    reset: () => ctrl.reset({ toCanonical: true, isCanonicalExit: true }),
    restore: (snap) => ctrl.restore(snap)
  };

  if (typeof CIFDeck !== "undefined" && typeof CIFDeck.registerScene === "function") {
    CIFDeck.registerScene("scn-02-interactive", { interaction: interactionAdapter });
  }
  return { ctrl, interactionAdapter };
})();
```

