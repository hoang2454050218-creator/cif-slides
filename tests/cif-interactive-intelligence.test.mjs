import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const REPO_ROOT = path.resolve(import.meta.dirname, "..");

function loadCommonJsInVm(relPath) {
  const src = fs.readFileSync(path.join(REPO_ROOT, relPath), "utf8");
  const mod = { exports: {} };
  const sandbox = {
    module: mod,
    exports: mod.exports,
    performance: { now: () => 100 },
    setTimeout,
    clearTimeout,
    Math,
    Date,
    Number,
    Object,
    Array,
    Set,
    Map,
    JSON,
    String,
    Boolean,
    URLSearchParams,
    console
  };
  sandbox.globalThis = sandbox;
  vm.runInNewContext(src, sandbox, { filename: path.basename(relPath) });
  return mod.exports;
}

function createMockElement(tag = "div") {
  const attrs = Object.create(null);
  const listeners = Object.create(null);
  const children = [];
  const el = {
    tagName: tag.toUpperCase(),
    className: "",
    type: "",
    style: {},
    parentNode: null,
    children,
    attributes: attrs,
    get innerHTML() {
      return "";
    },
    set innerHTML(v) {
      if (v === "") {
        children.forEach((c) => { c.parentNode = null; });
        children.length = 0;
      }
    },
    setAttribute(k, v) { attrs[k] = String(v); },
    getAttribute(k) { return k in attrs ? attrs[k] : null; },
    addEventListener(k, fn) {
      if (!listeners[k]) listeners[k] = [];
      listeners[k].push(fn);
    },
    removeEventListener(k, fn) {
      if (!listeners[k]) return;
      listeners[k] = listeners[k].filter((f) => f !== fn);
    },
    dispatchEvent(k, ev) {
      (listeners[k] || []).forEach((fn) => fn(ev));
    },
    appendChild(child) {
      if (child.parentNode && child.parentNode !== el) {
        child.parentNode.removeChild(child);
      }
      child.parentNode = el;
      children.push(child);
      return child;
    },
    removeChild(child) {
      const idx = children.indexOf(child);
      if (idx >= 0) children.splice(idx, 1);
      if (child.parentNode === el) child.parentNode = null;
      return child;
    },
    replaceChild(newChild, oldChild) {
      const idx = children.indexOf(oldChild);
      if (idx >= 0) {
        children[idx] = newChild;
        oldChild.parentNode = null;
        newChild.parentNode = el;
      }
      return oldChild;
    },
    querySelectorAll(sel) {
      if (sel.includes("cif-spatial-a11y-layer")) {
        return children.filter((c) => (c.className || "").split(/\s+/).includes("cif-spatial-a11y-layer"));
      }
      if (sel.includes("cif-spatial-focus-proxy")) {
        const out = [];
        const walk = (node) => {
          node.children.forEach((c) => {
            if ((c.className || "").split(/\s+/).includes("cif-spatial-focus-proxy")) out.push(c);
            walk(c);
          });
        };
        walk(el);
        return out;
      }
      return [];
    },
    cloneNode(deep) {
      const copy = createMockElement(tag);
      copy.className = el.className;
      Object.assign(copy.attributes, attrs);
      if (deep) {
        children.forEach((c) => copy.appendChild(c.cloneNode(true)));
      }
      return copy;
    }
  };
  return el;
}

function loadCIFInteract(search = "", extraSandbox = {}) {
  const src = fs.readFileSync(path.join(REPO_ROOT, "runtime", "cif-interact.js"), "utf8");
  const body = createMockElement("body");
  body.classList = {
    _set: new Set(),
    add(c) { this._set.add(c); },
    remove(c) { this._set.delete(c); },
    contains(c) { return this._set.has(c); }
  };
  const sandbox = {
    window: { location: { search }, addEventListener() {}, removeEventListener() {} },
    document: {
      body,
      hidden: false,
      addEventListener() {},
      removeEventListener() {},
      createElement: (tag) => createMockElement(tag),
      querySelector: () => null
    },
    performance: { now: () => 100 },
    setTimeout,
    clearTimeout,
    Math,
    Date,
    Number,
    Object,
    Array,
    Set,
    Map,
    JSON,
    String,
    Boolean,
    URLSearchParams,
    console,
    ...extraSandbox
  };
  sandbox.globalThis = sandbox;
  sandbox.window.window = sandbox.window;
  vm.runInNewContext(src, sandbox, { filename: "cif-interact.js" });
  return { CIFInteract: sandbox.window.CIFInteract, sandbox };
}

function loadCanvasHelpers() {
  const src = fs.readFileSync(path.join(REPO_ROOT, "runtime", "addons", "cif-canvas-helpers.js"), "utf8");
  const sandbox = {
    window: {},
    Math,
    Number,
    Object,
    Array,
    String,
    Boolean,
    console
  };
  sandbox.globalThis = sandbox;
  vm.runInNewContext(src, sandbox, { filename: "cif-canvas-helpers.js" });
  return sandbox.window.CIFCanvasHelpers;
}

test("API Surface & CommonJS/VM Loading: CIFInteract v0.9.2-fusion is domain-agnostic and decoupled", () => {
  const { CIFInteract } = loadCIFInteract();
  const cjsInteract = loadCommonJsInVm(path.join("runtime", "cif-interact.js"));
  assert.equal(CIFInteract.version, "0.9.2-fusion");
  assert.equal(cjsInteract.version, "0.9.2-fusion");

  const expectedFns = [
    "isEnabled",
    "setEnabled",
    "cancelAllManipulations",
    "clamp",
    "sanitizeValue",
    "mulberry32",
    "stagePoint",
    "pointInPolygon",
    "pointNearPolyline",
    "createSpatialPicker",
    "createOcclusionGuard",
    "bindManipulation",
    "bindDrag",
    "createStateController",
    "createHybridDriver",
    "createSpringBank",
    "createFocusProxyLayer",
    "getTelemetry"
  ];
  expectedFns.forEach((fn) => {
    assert.equal(typeof CIFInteract[fn], "function", `missing CIFInteract.${fn}`);
    assert.equal(typeof cjsInteract[fn], "function", `missing CJS CIFInteract.${fn}`);
  });

  // Decoupling invariant: zero project-specific maritime archive coupling in runtime modules
  const interactSrc = fs.readFileSync(path.join(REPO_ROOT, "runtime", "cif-interact.js"), "utf8");
  const helpersSrc = fs.readFileSync(path.join(REPO_ROOT, "runtime", "addons", "cif-canvas-helpers.js"), "utf8");
  const legacyTerm = new RegExp(["maer" + "sk", "svend" + "borg", "valky" + "rien"].join("|"), "i");
  assert.equal(legacyTerm.test(interactSrc), false);
  assert.equal(legacyTerm.test(helpersSrc), false);
});

test("Option B+ P0-1: clamp is NaN-safe and sanitizeValue strips prototype pollution & circular refs", () => {
  const { CIFInteract } = loadCIFInteract();
  assert.equal(CIFInteract.clamp(NaN, 0.1, 1.0), 0.1);
  assert.equal(CIFInteract.clamp(Infinity, 0.1, 1.0), 0.1);
  assert.equal(CIFInteract.clamp(0.55, 0.1, 1.0), 0.55);

  const evil = JSON.parse('{"a":1,"__proto__":{"polluted":true},"bad":null}');
  const cleaned = CIFInteract.sanitizeValue(evil, 0);
  assert.equal(cleaned.a, 1);
  assert.equal(({}).polluted, undefined);
  assert.equal(Object.prototype.hasOwnProperty.call(cleaned, "__proto__"), false);

  const circ = { ok: 42 };
  circ.self = circ;
  const safeCirc = CIFInteract.sanitizeValue(circ, 0);
  assert.equal(safeCirc.ok, 42);
});

test("Decoupling Fix 1: stagePoint supports default 1600x900 fallback AND custom 1920x1080 stage dimensions", () => {
  const { CIFInteract } = loadCIFInteract();

  // Default 1600x900 fallback (when offsetWidth/offsetHeight absent)
  const defaultStage = {
    getBoundingClientRect() { return { left: 100, top: 50, width: 800, height: 450 }; }
  };
  const pDefault = CIFInteract.stagePoint({ clientX: 500, clientY: 275 }, defaultStage);
  assert.equal(pDefault.x, 800);
  assert.equal(pDefault.y, 450);
  assert.equal(pDefault.scaleX, 0.5);
  assert.equal(pDefault.scaleY, 0.5);
  assert.equal(pDefault.inside, true);
  assert.equal(pDefault.stageWidth, 1600);
  assert.equal(pDefault.stageHeight, 900);

  // Custom 1920x1080 logical stage scaled to 960x540 CSS box
  const fhdStage = {
    offsetWidth: 1920,
    offsetHeight: 1080,
    getBoundingClientRect() { return { left: 40, top: 20, width: 960, height: 540 }; }
  };
  const pCenter = CIFInteract.stagePoint({ clientX: 520, clientY: 290 }, fhdStage);
  assert.equal(pCenter.x, 960);
  assert.equal(pCenter.y, 540);
  assert.equal(pCenter.scaleX, 0.5);
  assert.equal(pCenter.scaleY, 0.5);
  assert.equal(pCenter.inside, true);
  assert.equal(pCenter.stageWidth, 1920);
  assert.equal(pCenter.stageHeight, 1080);

  const pEdge = CIFInteract.stagePoint({ clientX: 1000, clientY: 560 }, fhdStage);
  assert.equal(pEdge.x, 1920);
  assert.equal(pEdge.y, 1080);
  assert.equal(pEdge.inside, true);

  const pOutside = CIFInteract.stagePoint({ clientX: 1010, clientY: 560 }, fhdStage);
  assert.equal(pOutside.inside, false);
});

test("Option B+ P0-1/P0-4: createStateController guarded preconditions, dirty tracking, restore validation & canonicalExit", () => {
  const { CIFInteract } = loadCIFInteract();
  const ctrl = CIFInteract.createStateController({
    initialState: "NOMINAL",
    canonicalState: "STABILIZED",
    states: ["NOMINAL", "FREQ_DIP", "DISPATCH_HIGH", "STABILIZED"],
    initialParams: { freqHz: 50.0, socPct: 64, dispatchMw: 0, armed: true },
    canonicalParams: { freqHz: 50.0, socPct: 58, dispatchMw: 0, armed: true },
    paramBounds: { freqHz: [48.5, 51.5], socPct: [0, 100], dispatchMw: [0, 120] },
    actions: {
      SET_SOC: {
        apply(st, p, payload) {
          return { state: st, params: { socPct: CIFInteract.clamp(payload.socPct, 0, 100) } };
        }
      },
      DISPATCH_HIGH: {
        precondition(st, p) {
          if (p.socPct < 15) {
            return {
              ok: false,
              reasonCode: "SOC_BELOW_SAFETY_FLOOR_15PCT",
              diegeticCue: "interlock-lock",
              presenterHint: "Reserve SOC < 15%: high-power discharge locked to protect battery cells."
            };
          }
          return { ok: true };
        },
        apply(st, p, payload) {
          const mw = CIFInteract.clamp(payload.dispatchMw ?? 100, 0, 120);
          return {
            state: "DISPATCH_HIGH",
            params: { dispatchMw: mw, freqHz: 49.96 },
            presenterHint: "High-power BESS droop injection active."
          };
        }
      }
    }
  });

  // Boots clean even though initialState !== canonicalState
  assert.equal(ctrl.isDirty(), false);
  const rev0 = ctrl.getRevision();
  ctrl.reset();
  assert.equal(ctrl.getRevision(), rev0, "idempotent reset must not bump revision when clean");

  // Unknown & prototype-chain action IDs rejected safely
  assert.equal(ctrl.dispatch("toString", {}).accepted, false);
  assert.equal(ctrl.dispatch("constructor", {}).accepted, false);
  assert.equal(ctrl.dispatch("__proto__", {}).accepted, false);
  assert.equal(ctrl.isDirty(), false);

  // Valid transition PASS
  const okRes = ctrl.dispatch("DISPATCH_HIGH", { dispatchMw: 96 });
  assert.equal(okRes.accepted, true);
  assert.equal(ctrl.getState(), "DISPATCH_HIGH");
  assert.equal(ctrl.getParams().dispatchMw, 96);
  assert.equal(ctrl.isDirty(), true);

  // Violated precondition REFUSED with structured reason
  ctrl.dispatch("SET_SOC", { socPct: 12 }, { continuous: true });
  ctrl.dispatch("SET_SOC", { socPct: 10 }, { continuous: true });
  assert.equal(ctrl.getLog().filter((e) => e.action === "SET_SOC" && e.outcome === "ACCEPTED").length, 1);

  const refused = ctrl.dispatch("DISPATCH_HIGH", { dispatchMw: 100 });
  assert.equal(refused.accepted, false);
  assert.equal(refused.feedback.reasonCode, "SOC_BELOW_SAFETY_FLOOR_15PCT");
  assert.equal(refused.feedback.diegeticCue, "interlock-lock");
  assert.match(refused.feedback.presenterHint, /15%/);

  // Schema validation & bounds clamping on restore()
  assert.equal(ctrl.restore({ state: "UNKNOWN_STATE", params: { socPct: 50 } }), false);
  assert.equal(ctrl.restore([]), false);
  assert.equal(ctrl.restore({ state: "NOMINAL", params: { socPct: "NaN" } }), false);
  assert.equal(ctrl.restore({ state: "NOMINAL", params: { socPct: 999 } }), true);
  assert.equal(ctrl.getParams().socPct, 100);

  // Canonical Exit clears dirty and is idempotent
  ctrl.canonicalExit();
  assert.equal(ctrl.getState(), "STABILIZED");
  assert.equal(ctrl.isDirty(), false);
  const revCanon = ctrl.getRevision();
  ctrl.canonicalExit();
  assert.equal(ctrl.getRevision(), revCanon);
});

test("Promotion 2: createHybridDriver full lifecycle (AUTO_READY -> AUTO_RUNNING -> MANUAL_CONTROL -> HOLD -> resumeAuto -> COMPLETED -> CANONICAL_EXIT)", () => {
  const { CIFInteract } = loadCIFInteract();

  // Virtual deterministic timer queue so tests are instant and 100% deterministic
  let nextTimerId = 1;
  const timers = new Map();
  const virtualSetTimer = (fn, delay) => {
    const id = nextTimerId++;
    timers.set(id, { fn, delay, cleared: false });
    return id;
  };
  const virtualClearTimer = (id) => {
    const entry = timers.get(id);
    if (entry) {
      entry.cleared = true;
      timers.delete(id);
    }
  };
  const fireOldestTimer = () => {
    const firstKey = timers.keys().next().value;
    if (firstKey === undefined) return false;
    const entry = timers.get(firstKey);
    timers.delete(firstKey);
    entry.fn();
    return true;
  };

  const ctrl = CIFInteract.createStateController({
    initialState: "NOMINAL",
    canonicalState: "STABILIZED",
    states: ["NOMINAL", "FREQ_DIP", "DROOP_ACTIVE", "STABILIZED"],
    initialParams: { freqHz: 50.0, dispatchMw: 0 },
    canonicalParams: { freqHz: 50.0, dispatchMw: 0 },
    actions: {
      MANUAL_OVERRIDE: {
        apply(_st, _p, payload) {
          return { state: "DROOP_ACTIVE", params: { dispatchMw: payload.dispatchMw, freqHz: 49.94 } };
        }
      }
    }
  });

  const ownershipLog = [];
  const stepLog = [];
  const driver = CIFInteract.createHybridDriver({
    controller: ctrl,
    canonicalState: "STABILIZED",
    autoStartDelayMs: 100,
    setTimer: virtualSetTimer,
    clearTimer: virtualClearTimer,
    autoSteps: [
      { delayMs: 400, targetState: "FREQ_DIP", payload: { freqHz: 49.72, dispatchMw: 0 }, label: "Tần số tụt 49,72 Hz" },
      { delayMs: 500, targetState: "DROOP_ACTIVE", payload: { freqHz: 49.92, dispatchMw: 68 }, label: "Kích hoạt BESS 68 MW" },
      { delayMs: 600, targetState: "STABILIZED", payload: { freqHz: 50.0, dispatchMw: 12 }, label: "Khôi phục 50,00 Hz" }
    ],
    onOwnershipChange: ({ prev, next, reason }) => ownershipLog.push(`${prev}->${next}:${reason}`),
    onStep: ({ stepIndex, step }) => stepLog.push(`${stepIndex}:${step.targetState}`)
  });

  assert.equal(driver.getOwnership(), "AUTO_READY");
  assert.equal(ctrl.getState(), "NOMINAL");

  // 1. AUTO_READY -> AUTO_RUNNING
  driver.startAuto();
  assert.equal(driver.getOwnership(), "AUTO_RUNNING");
  assert.equal(timers.size, 1);

  // Execute Step 0 (FREQ_DIP)
  assert.equal(fireOldestTimer(), true);
  assert.equal(ctrl.getState(), "FREQ_DIP");
  assert.equal(ctrl.getParams().freqHz, 49.72);
  assert.equal(stepLog.length, 1);
  assert.equal(timers.size, 1, "step 1 should now be scheduled");

  // Capture pending timer callback BEFORE manual takeover to prove stale callback cannot overwrite manual state!
  const staleCallback = timers.values().next().value.fn;

  // 2. AUTO_RUNNING -> MANUAL_CONTROL immediately cancels pending auto timers
  assert.equal(driver.takeManualControl("operator-click"), true);
  assert.equal(driver.getOwnership(), "MANUAL_CONTROL");
  assert.equal(timers.size, 0, "all pending auto timers must be cancelled immediately");

  // Operator issues manual dispatch on the ONE authoritative controller
  ctrl.dispatch("MANUAL_OVERRIDE", { dispatchMw: 84 });
  assert.equal(ctrl.getParams().dispatchMw, 84);

  // Even if a stale timer fires late, it MUST NOT overwrite manual state!
  staleCallback();
  assert.equal(driver.getOwnership(), "MANUAL_CONTROL");
  assert.equal(ctrl.getParams().dispatchMw, 84, "stale auto timer must never overwrite manual state");

  // 3. MANUAL_CONTROL -> HOLD blocks automatic progression
  driver.hold("operator-inspection");
  assert.equal(driver.getOwnership(), "HOLD");
  assert.equal(timers.size, 0);

  // 4. HOLD -> resumeAuto() -> AUTO_RUNNING -> COMPLETED
  driver.resumeAuto();
  assert.equal(driver.getOwnership(), "AUTO_RUNNING");
  assert.equal(timers.size, 1);
  assert.equal(fireOldestTimer(), true); // Step 1 (DROOP_ACTIVE)
  assert.equal(ctrl.getState(), "DROOP_ACTIVE");
  assert.equal(ctrl.getParams().dispatchMw, 68);
  assert.equal(fireOldestTimer(), true); // Step 2 (STABILIZED)
  assert.equal(ctrl.getState(), "STABILIZED");
  assert.equal(driver.getOwnership(), "COMPLETED");
  assert.equal(timers.size, 0);
  assert.equal(stepLog.length, 3);

  // 5. COMPLETED -> CANONICAL_EXIT
  driver.canonicalExit("smart-next");
  assert.equal(driver.getOwnership(), "CANONICAL_EXIT");
  assert.equal(ctrl.getState(), "STABILIZED");
  assert.equal(ctrl.isDirty(), false);

  // 6. reset() returns cleanly to AUTO_READY
  driver.reset();
  assert.equal(driver.getOwnership(), "AUTO_READY");
  assert.equal(ctrl.getState(), "NOMINAL");
  assert.equal(driver.getSnapshot().stepIndex, 0);

  assert.deepEqual(ownershipLog, [
    "AUTO_READY->AUTO_RUNNING:start-auto",
    "AUTO_RUNNING->MANUAL_CONTROL:operator-click",
    "MANUAL_CONTROL->HOLD:operator-inspection",
    "HOLD->AUTO_RUNNING:resume-auto",
    "AUTO_RUNNING->COMPLETED:auto-sequence-complete",
    "COMPLETED->CANONICAL_EXIT:smart-next",
    "CANONICAL_EXIT->AUTO_READY:reset"
  ]);

  driver.dispose();
  assert.equal(driver.getSnapshot().disposed, true);
});

test("Option B+ P0-5: Boot-order ?interactive=0 disables CIFInteract & keeps createHybridDriver cleanly passive", () => {
  const off = loadCIFInteract("?interactive=0");
  assert.equal(off.CIFInteract.isEnabled(), false);
  assert.equal(off.sandbox.document.body.attributes["data-cif-interactive"], "off");

  let timerCalls = 0;
  const ctrl = off.CIFInteract.createStateController({
    initialState: "NOMINAL",
    canonicalState: "STABILIZED",
    states: ["NOMINAL", "FREQ_DIP", "STABILIZED"]
  });
  const driver = off.CIFInteract.createHybridDriver({
    controller: ctrl,
    canonicalState: "STABILIZED",
    setTimer: () => { timerCalls++; return 1; },
    clearTimer: () => {},
    autoSteps: [{ delayMs: 50, targetState: "FREQ_DIP" }]
  });

  const snap = driver.startAuto();
  assert.equal(snap.passive, true);
  assert.equal(snap.interactiveEnabled, false);
  assert.equal(driver.getOwnership(), "AUTO_READY");
  assert.equal(timerCalls, 0, "passive mode must schedule zero interactive timers");
  assert.equal(ctrl.getState(), "STABILIZED", "passive mode settles cleanly to canonical state");
  assert.equal(driver.takeManualControl("click"), false, "takeover must be refused when ?interactive=0");
  assert.notEqual(driver.getOwnership(), "MANUAL_CONTROL");
  driver.dispose();

  // Dynamic setEnabled(false) toggle
  const on = loadCIFInteract("?interactive=1");
  assert.equal(on.CIFInteract.isEnabled(), true);
  on.CIFInteract.setEnabled(false);
  assert.equal(on.CIFInteract.isEnabled(), false);
  assert.equal(on.sandbox.document.body.attributes["data-cif-interactive"], "off");
});

test("Option B+ P0-6: createSpatialPicker & createOcclusionGuard enforce depth-ordered occluders & backface guard", () => {
  const { CIFInteract } = loadCIFInteract();
  const picker = CIFInteract.createSpatialPicker({
    targets: [
      { id: "feeder-line", zIndex: 10, shape: { type: "capsule", radius: 16, points: [{ x: 100, y: 100, visible: true, ndv: 0.6 }, { x: 240, y: 100, visible: true, ndv: 0.6 }] } },
      { id: "backface-arc", zIndex: 10, shape: { type: "capsule", radius: 16, points: [{ x: 100, y: 200, visible: true, ndv: 0.02 }, { x: 240, y: 200, visible: true, ndv: 0.02 }] } },
      { id: "headline", zIndex: 30, occluder: true, shape: { type: "rect", x: 180, y: 80, w: 120, h: 60 } }
    ]
  });
  assert.equal(picker.pick(130, 100).hit.id, "feeder-line");
  assert.equal(picker.pick(200, 100).hit, null);
  assert.equal(picker.pick(200, 100).occludedBy, "headline");
  assert.equal(picker.pick(150, 200).hit, null, "backface ndv<=0.08 segment must not pick");

  const guard = CIFInteract.createOcclusionGuard([
    { id: "editorial-panel", shape: { type: "rect", x: 60, y: 40, w: 420, h: 120 } }
  ]);
  assert.equal(guard.isOccluded(120, 80), true);
  assert.equal(guard.check(120, 80).occludedBy, "editorial-panel");
  assert.equal(guard.isOccluded(900, 400), false);
});

test("Option B+ Reviewer-A P0-1: bindDrag / bindManipulation cancelAllManipulations calls onCancel, NEVER onEnd", () => {
  const { CIFInteract, sandbox } = loadCIFInteract();
  const listeners = Object.create(null);
  const el = {
    style: {},
    offsetWidth: 1600,
    offsetHeight: 900,
    addEventListener(k, fn) { listeners[k] = fn; },
    removeEventListener(k) { delete listeners[k]; },
    getAttribute() { return ""; },
    getBoundingClientRect() { return { left: 0, top: 0, width: 1600, height: 900 }; },
    setPointerCapture() {},
    hasPointerCapture() { return true; },
    releasePointerCapture() {}
  };
  sandbox.document.querySelector = () => el;

  let endCalls = 0, cancelCalls = 0, cancelReason = "";
  const handle = CIFInteract.bindDrag(el, {
    onStart: () => ({ ok: true }),
    onEnd: () => { endCalls++; },
    onCancel: (_st, _ev, r) => { cancelCalls++; cancelReason = r; }
  });
  listeners.pointerdown({ button: 0, pointerType: "mouse", pointerId: 1, clientX: 500, clientY: 500 });
  assert.equal(handle.isDragging(), true);
  // Secondary pointer must be ignored
  listeners.pointerdown({ button: 0, pointerType: "touch", pointerId: 2, clientX: 600, clientY: 600 });
  CIFInteract.cancelAllManipulations("canonical-exit");
  assert.equal(handle.isDragging(), false);
  assert.equal(endCalls, 0);
  assert.equal(cancelCalls, 1);
  assert.equal(cancelReason, "canonical-exit");
  handle.dispose();
});

test("CAP-C05: createSpringBank converges with critical damping, supports mid-flight retargeting & reduced motion", () => {
  const { CIFInteract, sandbox } = loadCIFInteract();
  const bank = CIFInteract.createSpringBank({ freq: 50.0, mw: 0 }, { stiffness: 140 });
  assert.equal(bank.isSettled(), true);

  bank.setTarget("freq", 49.72);
  bank.setTarget("mw", 80);
  assert.equal(bank.isSettled(), false);

  // Mid-flight step and retargeting
  for (let i = 0; i < 12; i++) bank.step(0.016);
  const midMw = bank.get("mw");
  assert.ok(midMw > 10 && midMw < 80, `expected smooth mid-flight rise, got ${midMw}`);

  bank.setTarget("mw", 40);
  let settled = false;
  for (let i = 0; i < 240; i++) {
    settled = bank.step(0.016);
    if (settled) break;
  }
  assert.equal(settled, true);
  assert.equal(bank.isSettled(), true);
  assert.ok(Math.abs(bank.get("mw") - 40) < 0.002);
  assert.ok(Math.abs(bank.get("freq") - 49.72) < 0.002);

  // Reduced motion snaps immediately
  sandbox.document.body.classList.add("cif-reduced-motion");
  bank.setTarget("mw", 100);
  assert.equal(bank.get("mw"), 100);
});

test("CAP-C10: createFocusProxyLayer mounts accessible .cif-spatial-focus-proxy controls and tears down cleanly", () => {
  const { CIFInteract } = loadCIFInteract();
  const sceneEl = createMockElement("section");
  const activated = [];

  const layer = CIFInteract.createFocusProxyLayer(
    sceneEl,
    [
      { id: "bess-nominal", action: "SET_NOMINAL", label: "Chế độ định mức 50,00 Hz", x: 120, y: 520, w: 30, h: 30 },
      { id: "bess-high", action: "DISPATCH_HIGH", label: "Phát công suất cao 100 MW", x: 320, y: 520, w: 120, h: 48, payload: { mw: 100 } }
    ],
    (item) => activated.push(item.id)
  );

  const proxies = sceneEl.querySelectorAll(".cif-spatial-focus-proxy");
  assert.equal(proxies.length, 2);
  assert.equal(proxies[0].getAttribute("aria-label"), "Chế độ định mức 50,00 Hz");
  assert.equal(proxies[0].style.width, "44px", "hit target enforces >= 44px accessibility floor");
  assert.equal(proxies[0].style.height, "44px");
  assert.equal(proxies[1].getAttribute("data-cif-action"), "DISPATCH_HIGH");

  // Keyboard Enter & Space activate cleanly
  let prevented = false;
  proxies[1].dispatchEvent("keydown", {
    key: "Enter",
    preventDefault() { prevented = true; },
    stopPropagation() {}
  });
  assert.equal(prevented, true);
  assert.deepEqual(activated, ["bess-high"]);

  layer.setActive("bess-high");
  assert.equal(proxies[1].getAttribute("aria-pressed"), "true");
  assert.equal(proxies[0].getAttribute("aria-pressed"), "false");

  // Global ?interactive=0 / setEnabled(false) unmounts proxy layer completely
  CIFInteract.setEnabled(false);
  assert.equal(sceneEl.querySelectorAll(".cif-spatial-focus-proxy").length, 0);

  // Re-enabling remounts cleanly; dispose removes permanently
  CIFInteract.setEnabled(true);
  assert.equal(sceneEl.querySelectorAll(".cif-spatial-focus-proxy").length, 2);
  layer.dispose();
  assert.equal(sceneEl.querySelectorAll(".cif-spatial-focus-proxy").length, 0);
});

test("Opt-in Addon: runtime/addons/cif-canvas-helpers.js contracts (bakeStaticLayer, drawFeatheredLabelMist, disposeWebGLCanvas, createDeterministicClock)", () => {
  const vmHelpers = loadCanvasHelpers();
  const cjsHelpers = loadCommonJsInVm(path.join("runtime", "addons", "cif-canvas-helpers.js"));
  assert.equal(vmHelpers.version, "0.9.2-fusion");
  assert.equal(cjsHelpers.version, "0.9.2-fusion");

  // 1. bakeStaticLayer with injected canvas factory
  const drawCalls = [];
  const makeMockCanvas = () => {
    const mockCtx = {
      save() { drawCalls.push("save"); },
      restore() { drawCalls.push("restore"); },
      setTransform(a, b, c, d, e, f) { drawCalls.push(["transform", a, d]); },
      clearRect(x, y, w, h) { drawCalls.push(["clear", w, h]); },
      fillRect(x, y, w, h) { drawCalls.push(["fillRect", w, h]); }
    };
    return { width: 0, height: 0, getContext: () => mockCtx };
  };
  const layer = cjsHelpers.bakeStaticLayer(
    1600,
    900,
    (ctx, w, h) => ctx.fillRect(0, 0, w, h),
    { createCanvas: makeMockCanvas }
  );
  assert.equal(layer.canvas.width, 1600);
  assert.equal(layer.canvas.height, 900);
  assert.ok(drawCalls.some((c) => Array.isArray(c) && c[0] === "fillRect" && c[1] === 1600));

  let blitted = null;
  layer.drawTo({ drawImage(cv, x, y, w, h) { blitted = { cv, x, y, w, h }; } }, 10, 20);
  assert.equal(blitted.cv, layer.canvas);
  assert.equal(blitted.x, 10);
  assert.equal(blitted.y, 20);
  layer.dispose();
  assert.equal(layer.canvas.width, 0);
  assert.equal(layer.canvas.height, 0);

  // 2. drawFeatheredLabelMist uses scaled-circle radial gradient with ZERO shadowBlur / ZERO ctx.filter
  const mistOps = [];
  const stops = [];
  const mistCtx = {
    shadowBlur: 0,
    filter: "none",
    fillStyle: null,
    save() { mistOps.push("save"); },
    translate(x, y) { mistOps.push(["translate", x, y]); },
    scale(rx, ry) { mistOps.push(["scale", rx, ry]); },
    createRadialGradient(x0, y0, r0, x1, y1, r1) {
      mistOps.push(["radial", x0, y0, r0, x1, y1, r1]);
      return { addColorStop(offset, color) { stops.push([offset, color]); } };
    },
    beginPath() { mistOps.push("beginPath"); },
    arc(x, y, r, s, e) { mistOps.push(["arc", x, y, r]); },
    fill() { mistOps.push("fill"); },
    restore() { mistOps.push("restore"); }
  };
  const mistMeta = cjsHelpers.drawFeatheredLabelMist(mistCtx, 420, 260, 180, 64, "#0F172A");
  assert.equal(mistCtx.shadowBlur, 0, "must never set shadowBlur");
  assert.equal(mistCtx.filter, "none", "must never set ctx.filter='blur('");
  assert.equal(stops.length, 4);
  assert.equal(stops[3][0], 1);
  assert.match(stops[3][1], /,\s*0\)$/);
  assert.equal(mistMeta.rx, 180);
  assert.equal(mistMeta.ry, 64);

  // 3. disposeWebGLCanvas calls renderer.dispose(), WEBGL_lose_context.loseContext(), and swaps canvas clone
  const parent = createMockElement("div");
  const oldCanvas = createMockElement("canvas");
  oldCanvas.className = "bess-gl-stage";
  parent.appendChild(oldCanvas);

  let rendererDisposed = false;
  let contextLost = false;
  const fakeRenderer = {
    dispose() { rendererDisposed = true; },
    getContext() {
      return {
        getExtension(name) {
          if (name === "WEBGL_lose_context") {
            return { loseContext() { contextLost = true; } };
          }
          return null;
        }
      };
    }
  };
  const dispRes = cjsHelpers.disposeWebGLCanvas(fakeRenderer, oldCanvas);
  assert.equal(dispRes.rendererDisposed, true);
  assert.equal(dispRes.contextLost, true);
  assert.ok(dispRes.freshCanvas && dispRes.freshCanvas !== oldCanvas);
  assert.equal(parent.children[0], dispRes.freshCanvas, "fresh clone must replace old canvas in DOM");
  assert.equal(oldCanvas.parentNode, null);

  // 4. createDeterministicClock clamps negative dt, uses positive Euclidean modulo, supports seekBeat & safeFinish
  const renders = [];
  const clock = cjsHelpers.createDeterministicClock({
    ambientPeriodSec: 4.0,
    cues: [
      { id: "envelope", durationSec: 2.0 },
      { id: "dispatch", durationSec: 3.0 }
    ],
    onRender: (st) => renders.push(st)
  });

  // Negative & NaN dt clamped cleanly to 0
  const neg = clock.step(-0.75);
  assert.equal(neg.lastDtSec, 0);
  assert.equal(neg.cueTimeSec, 0);
  assert.ok(neg.ambientPhase >= 0 && neg.ambientPhase < 1);
  assert.equal(clock.step(NaN).cueTimeSec, 0);

  // Positive Euclidean modulo helper check on negative values
  assert.equal(cjsHelpers.posMod(-0.5, 4.0), 3.5);
  assert.equal(cjsHelpers.posMod(4.5, 4.0), 0.5);

  // Advance step & safeFinish
  const mid = clock.step(1.0);
  assert.equal(mid.progress, 0.5);
  assert.equal(mid.settled, false);
  const fin = clock.safeFinish();
  assert.equal(fin.progress, 1);
  assert.equal(fin.settled, true);
  assert.equal(fin.finished, true);

  // setCue & deterministic seekBeat
  const c1 = clock.setCue(1);
  assert.equal(c1.cueIndex, 1);
  assert.equal(c1.cueTimeSec, 0);
  assert.equal(c1.settled, false);

  const seekA = clock.seekBeat(1, 1.5);
  clock.step(5.0);
  const seekB = clock.seekBeat(1, 1.5);
  assert.deepEqual(seekA, seekB, "seekBeat must be 100% deterministic regardless of prior history");
  assert.equal(seekA.progress, 0.5);
  assert.equal(seekA.ambientSec, 3.5);
  assert.ok(renders.length >= 6);
});

test("Isolation Guard: CIFInteract and CIFCanvasHelpers have zero /showcase leakage and zero decorative border-left slop", () => {
  const interactSrc = fs.readFileSync(path.join(REPO_ROOT, "runtime", "cif-interact.js"), "utf8");
  const helpersSrc = fs.readFileSync(path.join(REPO_ROOT, "runtime", "addons", "cif-canvas-helpers.js"), "utf8");
  const cifMjs = fs.readFileSync(path.join(REPO_ROOT, "tools", "cif.mjs"), "utf8");
  assert.equal(cifMjs.includes("/showcase"), false);
  assert.equal(/border-left\s*:\s*[2-9]px/i.test(interactSrc), false);
  assert.equal(/border-inline-start/i.test(interactSrc), false);
  assert.equal(/shadowBlur\s*=/i.test(helpersSrc), false);
  assert.equal(/ctx\.filter\s*=/i.test(helpersSrc), false);
});
