/* ==========================================================================
   CIF Slides — Shared Interaction Intelligence Layer (v0.9.2-fusion · Option B+)
   Zero-dependency, renderer-independent primitives for direct cinematic
   interaction across DOM, SVG, Canvas2D, 2.5D compositing, and WebGL2:
     1. Boot-Order-Safe Feature Flag (?interactive=0 / setEnabled) & Global Cancel
     2. Dynamic Stage-Space Coordinate Conversion & Safe Pointer Capture Manipulation
     3. Depth-Aware Spatial Hit Testing & Occlusion Guard with Foreground Occluders
     4. Hardened Guarded State Controller (userMutated isDirty, Schema Validation,
        Prototype-Safe Sanitizer, Continuous Action Coalescing, Idempotent Reset)
     5. Dual-Depth Hybrid Ownership Driver (AUTO_READY -> AUTO_RUNNING <-> MANUAL_CONTROL
        -> HOLD | COMPLETED -> CANONICAL_EXIT) over ONE Authoritative Controller
     6. Interruptible Critically-Damped Spring Bank (Single-Owner Retargeting)
     7. Deduplicated Keyboard Focus Proxy Layer (Payload-Aware, Zero-DOM When Off)
   ========================================================================== */

(function (global) {
  "use strict";

  const STAGE_W = 1600;
  const STAGE_H = 900;
  const VERSION = "0.9.2-fusion";
  const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);

  function nowMs() {
    if (typeof performance !== "undefined" && typeof performance.now === "function") {
      return performance.now();
    }
    return Date.now();
  }

  function resolveInitialEnabled() {
    try {
      const qs = new URLSearchParams((global.location && global.location.search) || "");
      const q = qs.get("interactive");
      if (q === "0" || q === "false" || q === "off") return false;
      if (q === "1" || q === "true" || q === "on") return true;
    } catch (_) {}
    if (global.__CIF_INTERACTIVE_DEFAULT__ === false) return false;
    return true;
  }

  let enabled = resolveInitialEnabled();
  const manipRegistry = new Set();
  const proxyRegistry = new Set();
  const driverRegistry = new Set();

  const telemetry = {
    inputSamples: [],
    maxSamples: 120,
    totalDispatches: 0,
    rejectedPreconditions: 0,
    canonicalExits: 0
  };

  function syncBodyFlag() {
    if (typeof document !== "undefined" && document.body) {
      document.body.setAttribute("data-cif-interactive", enabled ? "on" : "off");
    }
  }

  if (typeof document !== "undefined") {
    if (document.body) syncBodyFlag();
    else document.addEventListener("DOMContentLoaded", syncBodyFlag, { once: true });
  }

  function isEnabled() {
    return enabled;
  }

  function cancelAllManipulations(reason) {
    manipRegistry.forEach((inst) => {
      try { inst.cancelActive(reason || "global-cancel"); } catch (_) {}
    });
  }

  function setEnabled(flag) {
    const next = Boolean(flag);
    if (next === enabled) {
      syncBodyFlag();
      return enabled;
    }
    enabled = next;
    syncBodyFlag();
    if (!enabled) {
      cancelAllManipulations("disabled");
      manipRegistry.forEach((inst) => {
        try { if (inst._resetCursor) inst._resetCursor(); } catch (_) {}
      });
    }
    proxyRegistry.forEach((layerApi) => {
      try { if (layerApi._syncEnabled) layerApi._syncEnabled(enabled); } catch (_) {}
    });
    driverRegistry.forEach((driverApi) => {
      try { if (driverApi._syncEnabled) driverApi._syncEnabled(enabled); } catch (_) {}
    });
    return enabled;
  }

  function recordLatencySample(entry) {
    telemetry.inputSamples.push(entry);
    if (telemetry.inputSamples.length > telemetry.maxSamples) {
      telemetry.inputSamples.shift();
    }
  }

  function clamp(v, lo, hi) {
    const n = Number(v);
    if (!Number.isFinite(n)) return lo;
    return n < lo ? lo : (n > hi ? hi : n);
  }

  function isPlainObject(v) {
    if (!v || typeof v !== "object" || Array.isArray(v)) return false;
    if (Object.prototype.toString.call(v) !== "[object Object]") return false;
    const proto = Object.getPrototypeOf(v);
    return proto === null || proto === Object.prototype || Object.getPrototypeOf(proto) === null;
  }

  function sanitizeValue(val, depth) {
    const d = depth || 0;
    if (d > 4) return null;
    if (val === null || val === undefined) return null;
    const t = typeof val;
    if (t === "boolean") return val;
    if (t === "number") return Number.isFinite(val) ? val : null;
    if (t === "string") return val.length > 512 ? val.slice(0, 512) : val;
    if (Array.isArray(val)) {
      const arr = [];
      const len = Math.min(val.length, 64);
      for (let i = 0; i < len; i++) arr.push(sanitizeValue(val[i], d + 1));
      return arr;
    }
    if (isPlainObject(val)) {
      const out = {};
      const keys = Object.keys(val);
      const len = Math.min(keys.length, 64);
      for (let i = 0; i < len; i++) {
        const k = keys[i];
        if (FORBIDDEN_KEYS.has(k)) continue;
        const sv = sanitizeValue(val[k], d + 1);
        if (sv !== undefined) out[k] = sv;
      }
      return out;
    }
    return null;
  }

  function cloneParams(p) {
    const res = sanitizeValue(isPlainObject(p) ? p : {}, 0);
    return isPlainObject(res) ? res : {};
  }

  function paramsEqual(a, b) {
    const ka = Object.keys(a || {});
    const kb = Object.keys(b || {});
    const all = new Set([...ka, ...kb]);
    for (const k of all) {
      const va = a ? a[k] : undefined;
      const vb = b ? b[k] : undefined;
      if (typeof va === "number" && typeof vb === "number") {
        if (Math.abs(va - vb) > 0.004) return false;
      } else if (va !== vb) {
        return false;
      }
    }
    return true;
  }

  // Deterministic Seeded PRNG (Mulberry32)
  function mulberry32(seed) {
    let a = (seed >>> 0) || 1;
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Exact Viewport -> Logical Stage Coordinate Conversion (1600x900 fallback)
  function stagePoint(ev, stageEl) {
    const st = stageEl || (typeof document !== "undefined" ? document.querySelector(".cif-stage") : null);
    if (!st || !ev) {
      return { x: 0, y: 0, inside: false, scaleX: 1, scaleY: 1, stageWidth: STAGE_W, stageHeight: STAGE_H };
    }
    const logicalW = (st && Number.isFinite(st.offsetWidth) && st.offsetWidth > 0) ? st.offsetWidth : STAGE_W;
    const logicalH = (st && Number.isFinite(st.offsetHeight) && st.offsetHeight > 0) ? st.offsetHeight : STAGE_H;
    const r = st.getBoundingClientRect();
    const w = r.width > 1 ? r.width : logicalW;
    const h = r.height > 1 ? r.height : logicalH;
    const x = ((ev.clientX - r.left) / w) * logicalW;
    const y = ((ev.clientY - r.top) / h) * logicalH;
    return {
      x,
      y,
      inside: x >= 0 && x <= logicalW && y >= 0 && y <= logicalH,
      scaleX: w / logicalW,
      scaleY: h / logicalH,
      stageWidth: logicalW,
      stageHeight: logicalH
    };
  }

  function pointInPolygon(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      const intersect = ((yi > py) !== (yj > py)) &&
        (px < ((xj - xi) * (py - yi)) / ((yj - yi) || 1e-9) + xi);
      if (intersect) inside = !inside;
    }
    return inside;
  }

  function distToSegmentSq(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const l2 = dx * dx + dy * dy;
    if (l2 <= 1e-9) return (px - x1) * (px - x1) + (py - y1) * (py - y1);
    const t = clamp(((px - x1) * dx + (py - y1) * dy) / l2, 0, 1);
    const projX = x1 + t * dx;
    const projY = y1 + t * dy;
    return (px - projX) * (px - projX) + (py - projY) * (py - projY);
  }

  function pointNearPolyline(px, py, pts, radius) {
    const r2 = radius * radius;
    let bestD2 = Infinity;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1];
      const b = pts[i];
      if (a.visible === false || b.visible === false) continue;
      if (typeof a.ndv === "number" && a.ndv <= 0.08) continue;
      if (typeof b.ndv === "number" && b.ndv <= 0.08) continue;
      const ax = Array.isArray(a) ? a[0] : a.x;
      const ay = Array.isArray(a) ? a[1] : a.y;
      const bx = Array.isArray(b) ? b[0] : b.x;
      const by = Array.isArray(b) ? b[1] : b.y;
      const d2 = distToSegmentSq(px, py, ax, ay, bx, by);
      if (d2 < bestD2) bestD2 = d2;
    }
    return bestD2 <= r2 ? { hit: true, dist: Math.sqrt(bestD2) } : { hit: false, dist: Infinity };
  }

  // Depth-Aware Spatial Hit Testing with Explicit Foreground Occluders
  function createSpatialPicker(opts) {
    const o = opts || {};
    let targets = Array.isArray(o.targets) ? o.targets.slice() : [];
    let scratchCtx = null;

    function getScratchCtx() {
      if (!scratchCtx && typeof document !== "undefined") {
        const c = document.createElement("canvas");
        c.width = 4;
        c.height = 4;
        scratchCtx = c.getContext("2d");
      }
      return scratchCtx;
    }

    function testShape(t, x, y, rawEv) {
      if (typeof t.enabledWhen === "function" && !t.enabledWhen()) return null;
      const sh = typeof t.getShape === "function" ? t.getShape() : t.shape;
      if (!sh) return null;

      if (sh.type === "custom" && typeof sh.hitTest === "function") {
        const res = sh.hitTest(x, y, rawEv);
        if (!res || !res.hit) return null;
        return { depth: typeof res.depth === "number" ? res.depth : 0, meta: res.meta || null };
      }
      if (sh.type === "circle") {
        const d = Math.hypot(x - sh.cx, y - sh.cy);
        if (d <= sh.r) return { depth: d / Math.max(1, sh.r), meta: { dist: d } };
        return null;
      }
      if (sh.type === "rect") {
        if (x >= sh.x && x <= sh.x + sh.w && y >= sh.y && y <= sh.y + sh.h) {
          return { depth: 0, meta: null };
        }
        return null;
      }
      if (sh.type === "poly" && Array.isArray(sh.points) && sh.points.length >= 3) {
        if (pointInPolygon(x, y, sh.points)) return { depth: 0, meta: null };
        return null;
      }
      if (sh.type === "capsule" && Array.isArray(sh.points) && sh.points.length >= 2) {
        const res = pointNearPolyline(x, y, sh.points, sh.radius || 18);
        if (res.hit) return { depth: res.dist, meta: { dist: res.dist } };
        return null;
      }
      if (sh.type === "path2d" && sh.path) {
        const ctx = getScratchCtx();
        if (!ctx) return null;
        if (sh.strokeWidth && ctx.isPointInStroke) {
          ctx.lineWidth = sh.strokeWidth;
          if (ctx.isPointInStroke(sh.path, x, y)) return { depth: 0, meta: null };
        }
        if (ctx.isPointInPath && ctx.isPointInPath(sh.path, x, y)) return { depth: 0, meta: null };
        return null;
      }
      if (sh.type === "svg" && sh.element && typeof sh.element.getScreenCTM === "function" && rawEv) {
        try {
          const ctm = sh.element.getScreenCTM();
          if (!ctm) return null;
          const pt = new DOMPoint(rawEv.clientX, rawEv.clientY).matrixTransform(ctm.inverse());
          const inFill = typeof sh.element.isPointInFill === "function" && sh.element.isPointInFill(pt);
          const inStroke = sh.hitStroke && typeof sh.element.isPointInStroke === "function" && sh.element.isPointInStroke(pt);
          if (inFill || inStroke) return { depth: 0, meta: { svgPoint: { x: pt.x, y: pt.y } } };
        } catch (_) {}
        return null;
      }
      return null;
    }

    function pick(x, y, rawEv) {
      const hits = [];
      for (let i = 0; i < targets.length; i++) {
        const t = targets[i];
        const res = testShape(t, x, y, rawEv);
        if (res) {
          hits.push({
            target: t,
            zIndex: typeof t.zIndex === "number" ? t.zIndex : 0,
            depth: res.depth,
            meta: res.meta
          });
        }
      }
      if (hits.length === 0) return { hit: null, occludedBy: null };
      hits.sort((a, b) => {
        if (b.zIndex !== a.zIndex) return b.zIndex - a.zIndex;
        return a.depth - b.depth;
      });
      const top = hits[0];
      if (top.target.occluder) {
        return { hit: null, occludedBy: top.target.id || "occluder" };
      }
      return { hit: top.target, meta: top.meta, occludedBy: null, allHits: hits.map((h) => h.target.id) };
    }

    return {
      setTargets(next) { targets = Array.isArray(next) ? next.slice() : []; },
      getTargets() { return targets.slice(); },
      pick
    };
  }

  // Dedicated Foreground Occlusion Guard (wraps createSpatialPicker for fast editorial/mask checks)
  function createOcclusionGuard(occluders) {
    function normalize(list) {
      return (Array.isArray(list) ? list : []).map((o, idx) => Object.assign(
        { id: "occluder-" + idx, zIndex: 100 },
        o,
        { occluder: true }
      ));
    }
    const picker = createSpatialPicker({ targets: normalize(occluders) });
    function check(x, y, rawEv) {
      const res = picker.pick(x, y, rawEv);
      return {
        occluded: Boolean(res.occludedBy),
        occludedBy: res.occludedBy || null
      };
    }
    return {
      setOccluders(next) { picker.setTargets(normalize(next)); },
      getOccluders() { return picker.getTargets(); },
      isOccluded(x, y, rawEv) { return check(x, y, rawEv).occluded; },
      check
    };
  }

  // Safe Pointer Capture Drag & Click Manipulation Binding
  function bindManipulation(el, opts) {
    if (!el) return { isDragging() { return false; }, cancelActive() {}, dispose() {} };
    const o = opts || {};
    let activePointerId = null;
    let dragState = null;

    function getStageEl() {
      return typeof o.getStage === "function" ? o.getStage() : document.querySelector(".cif-stage");
    }

    function isInteractiveAllowed() {
      if (!enabled) return false;
      const st = getStageEl();
      if (st && st.getAttribute("data-cif-affordance-policy") === "auto") return false;
      if (typeof o.isActive === "function" && !o.isActive()) return false;
      return true;
    }

    function release(reason, ev) {
      if (activePointerId === null) return;
      const pid = activePointerId;
      const st = dragState;
      activePointerId = null;
      dragState = null;
      try {
        if (el.hasPointerCapture && el.hasPointerCapture(pid)) {
          el.releasePointerCapture(pid);
        }
      } catch (_) {}
      if (reason !== "end") {
        if (typeof o.onCancel === "function") o.onCancel(st, ev, reason);
      } else if (typeof o.onEnd === "function") {
        const pt = ev ? stagePoint(ev, getStageEl()) : (st ? st.lastPt : { x: 0, y: 0 });
        o.onEnd(pt, st, ev);
      }
    }

    function onPointerDown(ev) {
      if (ev.button !== undefined && ev.button !== 0 && ev.pointerType === "mouse") return;
      if (activePointerId !== null) return;
      if (!isInteractiveAllowed()) return;
      const pt = stagePoint(ev, getStageEl());
      const startRes = typeof o.onStart === "function" ? o.onStart(pt, ev) : true;
      if (!startRes) return;
      activePointerId = ev.pointerId;
      dragState = { startPt: pt, lastPt: pt, startedAt: nowMs(), data: startRes === true ? {} : startRes, moved: false };
      if (ev.cancelable) {
        try { ev.preventDefault(); } catch (_) {}
      }
      try {
        if (el.setPointerCapture) el.setPointerCapture(ev.pointerId);
      } catch (_) {}
    }

    function onDragStart(ev) {
      if (activePointerId !== null && ev.cancelable) {
        try { ev.preventDefault(); } catch (_) {}
      }
    }

    function onPointerMove(ev) {
      if (!enabled) {
        if (activePointerId !== null) release("disabled", ev);
        return;
      }
      if (!isInteractiveAllowed()) {
        if (activePointerId !== null) release("cancel", ev);
        return;
      }
      const pt = stagePoint(ev, getStageEl());
      if (activePointerId !== null && ev.pointerId === activePointerId && dragState) {
        const dist = Math.hypot(pt.x - dragState.startPt.x, pt.y - dragState.startPt.y);
        if (dist > 4) dragState.moved = true;
        dragState.lastPt = pt;
        if (typeof o.onDrag === "function") o.onDrag(pt, dragState, ev);
        return;
      }
      if (typeof o.onHover === "function") o.onHover(pt, ev);
    }

    function onPointerUp(ev) {
      if (activePointerId !== null && ev.pointerId === activePointerId) {
        if (!isInteractiveAllowed()) {
          release("cancel", ev);
          return;
        }
        release("end", ev);
      }
    }

    function onPointerCancel(ev) {
      if (activePointerId !== null && ev.pointerId === activePointerId) {
        release("cancel", ev);
      }
    }

    function onLostPointerCapture(ev) {
      if (activePointerId !== null && ev.pointerId === activePointerId) {
        release("lostpointercapture", ev);
      }
    }

    function onPointerLeave(ev) {
      if (activePointerId === null && typeof o.onLeave === "function") {
        o.onLeave(ev);
      }
    }

    function onBlur() {
      if (activePointerId !== null) release("cancel", null);
    }

    function onVisibility() {
      if (typeof document !== "undefined" && document.hidden && activePointerId !== null) release("cancel", null);
    }

    el.addEventListener("pointerdown", onPointerDown);
    el.addEventListener("pointermove", onPointerMove);
    el.addEventListener("pointerup", onPointerUp);
    el.addEventListener("pointercancel", onPointerCancel);
    el.addEventListener("lostpointercapture", onLostPointerCapture);
    el.addEventListener("pointerleave", onPointerLeave);
    el.addEventListener("dragstart", onDragStart);
    if (typeof global.addEventListener === "function") global.addEventListener("blur", onBlur);
    if (typeof document !== "undefined" && typeof document.addEventListener === "function") {
      document.addEventListener("visibilitychange", onVisibility);
    }

    const api = {
      isDragging() { return activePointerId !== null; },
      cancelActive(reason) { release(reason || "cancel", null); },
      _resetCursor() { try { el.style.cursor = ""; } catch (_) {} },
      dispose() {
        release("cancel", null);
        manipRegistry.delete(api);
        el.removeEventListener("pointerdown", onPointerDown);
        el.removeEventListener("pointermove", onPointerMove);
        el.removeEventListener("pointerup", onPointerUp);
        el.removeEventListener("pointercancel", onPointerCancel);
        el.removeEventListener("lostpointercapture", onLostPointerCapture);
        el.removeEventListener("pointerleave", onPointerLeave);
        el.removeEventListener("dragstart", onDragStart);
        if (typeof global.removeEventListener === "function") global.removeEventListener("blur", onBlur);
        if (typeof document !== "undefined" && typeof document.removeEventListener === "function") {
          document.removeEventListener("visibilitychange", onVisibility);
        }
      }
    };
    manipRegistry.add(api);
    return api;
  }

  // Hardened Guarded State Controller
  function createStateController(spec) {
    const s = spec || {};
    const initialState = s.initialState || "IDLE";
    const canonicalState = s.canonicalState !== undefined ? s.canonicalState : initialState;
    const initialParams = cloneParams(s.initialParams || {});
    const canonicalParams = cloneParams(s.canonicalParams || initialParams);
    const paramBounds = isPlainObject(s.paramBounds) ? s.paramBounds : {};
    const actions = s.actions || {};
    const maxLog = s.maxLog || 80;

    const validStates = new Set([initialState, canonicalState]);
    if (Array.isArray(s.states)) {
      s.states.forEach((st) => { if (typeof st === "string" && st) validStates.add(st); });
    }

    let state = initialState;
    let params = cloneParams(initialParams);
    let revision = 0;
    let lastFeedback = null;
    let executing = false;
    let userMutated = false;
    const actionLog = [];
    const listeners = new Set();

    function isDirty() {
      if (typeof s.isDirty === "function") return Boolean(s.isDirty(state, params, userMutated, executing));
      return Boolean(userMutated || executing);
    }

    function notify(eventObj) {
      listeners.forEach((fn) => {
        try { fn(eventObj); } catch (_) {}
      });
    }

    function dispatch(actionId, rawPayload, meta) {
      const tStart = nowMs();
      const m = isPlainObject(meta) ? meta : {};
      const payload = isPlainObject(rawPayload) ? cloneParams(rawPayload) : {};
      telemetry.totalDispatches++;
      const handler = (
        typeof actionId === "string" &&
        !FORBIDDEN_KEYS.has(actionId) &&
        Object.prototype.hasOwnProperty.call(actions, actionId) &&
        isPlainObject(actions[actionId])
      ) ? actions[actionId] : null;
      if (!handler) {
        const res = {
          accepted: false,
          revision,
          action: String(actionId || ""),
          prevState: state,
          nextState: state,
          params: cloneParams(params),
          feedback: { accepted: false, reasonCode: "UNKNOWN_ACTION", presenterHint: "Unknown action: " + String(actionId || "") }
        };
        lastFeedback = res.feedback;
        return res;
      }

      if (typeof handler.precondition === "function") {
        const check = handler.precondition(state, cloneParams(params), payload, m);
        if (!check || check.ok !== true) {
          telemetry.rejectedPreconditions++;
          const fb = {
            accepted: false,
            reasonCode: (check && check.reasonCode) || "PRECONDITION_FAILED",
            targetId: (check && check.targetId) || null,
            diegeticCue: (check && check.diegeticCue) || "subtle-resist",
            presenterHint: (check && check.presenterHint) || "Action unavailable in current physical state.",
            ts: Date.now()
          };
          lastFeedback = fb;
          const logEntry = {
            seq: actionLog.length + 1,
            revision,
            ts: Date.now(),
            action: actionId,
            payload,
            outcome: "REJECTED",
            reasonCode: fb.reasonCode,
            prevState: state,
            nextState: state
          };
          actionLog.push(logEntry);
          if (actionLog.length > maxLog) actionLog.shift();
          const ackMs = nowMs() - tStart;
          recordLatencySample({ action: actionId, accepted: false, ackMs: Math.round(ackMs * 100) / 100 });
          const out = { accepted: false, revision, action: actionId, prevState: state, nextState: state, params: cloneParams(params), feedback: fb, logEntry };
          notify(out);
          return out;
        }
      }

      const prevState = state;
      const next = typeof handler.apply === "function"
        ? handler.apply(state, cloneParams(params), payload, m)
        : {};
      if (next && typeof next.state === "string" && next.state) {
        state = next.state;
        validStates.add(state);
      }
      if (next && isPlainObject(next.params)) {
        const cleanNext = cloneParams(next.params);
        Object.keys(cleanNext).forEach((k) => {
          if (FORBIDDEN_KEYS.has(k)) return;
          params[k] = cleanNext[k];
        });
      }
      if (typeof next.userMutated === "boolean") {
        userMutated = next.userMutated;
      } else if (!m.isSystemSync) {
        userMutated = !(state === initialState && paramsEqual(params, initialParams)) ||
          Boolean(m.markDirty);
      }
      revision++;
      lastFeedback = {
        accepted: true,
        reasonCode: "OK",
        presenterHint: (next && next.presenterHint) || "",
        ts: Date.now()
      };

      const prevLog = actionLog.length ? actionLog[actionLog.length - 1] : null;
      let logEntry;
      if (m.continuous && prevLog && prevLog.action === actionId && prevLog.outcome === "ACCEPTED") {
        prevLog.revision = revision;
        prevLog.ts = Date.now();
        prevLog.payload = payload;
        prevLog.nextState = state;
        logEntry = prevLog;
      } else {
        logEntry = {
          seq: actionLog.length + 1,
          revision,
          ts: Date.now(),
          action: actionId,
          payload,
          outcome: "ACCEPTED",
          prevState,
          nextState: state
        };
        actionLog.push(logEntry);
        if (actionLog.length > maxLog) actionLog.shift();
      }

      const ackMs = nowMs() - tStart;
      const sample = { action: actionId, accepted: true, ackMs: Math.round(ackMs * 100) / 100, paintMs: null };
      recordLatencySample(sample);
      if (typeof requestAnimationFrame === "function") {
        requestAnimationFrame(() => {
          sample.paintMs = Math.round((nowMs() - tStart) * 100) / 100;
        });
      }

      const out = {
        accepted: true,
        revision,
        action: actionId,
        prevState,
        nextState: state,
        params: cloneParams(params),
        feedback: lastFeedback,
        logEntry
      };
      notify(out);
      return out;
    }

    function syncRestState(nextState, nextParams) {
      if (typeof nextState === "string" && nextState) {
        state = nextState;
        validStates.add(state);
      }
      if (isPlainObject(nextParams)) {
        params = Object.assign(cloneParams(initialParams), cloneParams(nextParams));
      }
      executing = false;
      userMutated = false;
      lastFeedback = null;
      return snapshot();
    }

    function reset(opts) {
      const o = opts || {};
      const targetState = o.toCanonical ? canonicalState : (typeof o.state === "string" ? o.state : initialState);
      const targetParams = cloneParams(o.toCanonical ? canonicalParams : (isPlainObject(o.params) ? o.params : initialParams));
      const alreadyClean = !userMutated && !executing && state === targetState && paramsEqual(params, targetParams);
      if (o.clearLog) actionLog.length = 0;
      if (alreadyClean && !o.force) {
        lastFeedback = null;
        return snapshot();
      }
      const prevState = state;
      state = targetState;
      params = targetParams;
      executing = false;
      userMutated = false;
      revision++;
      lastFeedback = null;
      if (o.isCanonicalExit) telemetry.canonicalExits++;
      notify({ accepted: true, revision, action: "RESET", prevState, nextState: state, params: cloneParams(params), feedback: null });
      return snapshot();
    }

    function snapshot() {
      return {
        state,
        canonicalState,
        params: cloneParams(params),
        revision,
        dirty: isDirty(),
        executing,
        lastFeedback
      };
    }

    function restore(snap) {
      if (!isPlainObject(snap)) return false;
      if (typeof snap.state !== "string" || (validStates.size > 0 && !validStates.has(snap.state))) {
        return false;
      }
      const nextParams = cloneParams(initialParams);
      if (snap.params !== undefined) {
        if (!isPlainObject(snap.params)) return false;
        const allowedKeys = Object.keys(initialParams);
        for (let i = 0; i < allowedKeys.length; i++) {
          const k = allowedKeys[i];
          if (!(k in snap.params) || FORBIDDEN_KEYS.has(k)) continue;
          const expected = initialParams[k];
          const incoming = snap.params[k];
          if (typeof expected === "number") {
            if (typeof incoming !== "number" || !Number.isFinite(incoming)) return false;
            const b = paramBounds[k];
            nextParams[k] = Array.isArray(b) && b.length === 2 ? clamp(incoming, b[0], b[1]) : incoming;
          } else if (typeof expected === "boolean") {
            if (typeof incoming !== "boolean") return false;
            nextParams[k] = incoming;
          } else if (typeof expected === "string") {
            if (typeof incoming !== "string" || incoming.length > 256) return false;
            nextParams[k] = incoming;
          } else if (expected === null) {
            if (typeof incoming === "number") {
              if (!Number.isFinite(incoming)) return false;
            } else if (typeof incoming === "string") {
              if (incoming.length > 256) return false;
            } else if (incoming !== null && typeof incoming !== "boolean") {
              return false;
            }
            nextParams[k] = incoming;
          }
        }
      }
      if (typeof s.validateSnapshot === "function" && !s.validateSnapshot(snap.state, nextParams)) {
        return false;
      }
      const prevState = state;
      state = snap.state;
      params = nextParams;
      executing = false;
      userMutated = !(state === initialState && paramsEqual(params, initialParams));
      revision++;
      lastFeedback = null;
      notify({ accepted: true, revision, action: "RESTORE", prevState, nextState: state, params: cloneParams(params), feedback: null });
      return true;
    }

    function replayLog(entries) {
      reset({ clearLog: true, force: true });
      const results = [];
      (entries || []).forEach((e) => {
        if (e && typeof e.action === "string") {
          results.push(dispatch(e.action, e.payload || {}, { isReplay: true }));
        }
      });
      return results;
    }

    function hasAction(actionId) {
      return Boolean(
        typeof actionId === "string" &&
        !FORBIDDEN_KEYS.has(actionId) &&
        Object.prototype.hasOwnProperty.call(actions, actionId) &&
        isPlainObject(actions[actionId])
      );
    }

    function applyAutoStep(nextState, rawPayload, label) {
      const prevState = state;
      if (typeof nextState === "string" && nextState) {
        state = nextState;
        validStates.add(state);
      }
      if (isPlainObject(rawPayload)) {
        const cleanNext = cloneParams(rawPayload);
        Object.keys(cleanNext).forEach((k) => {
          if (FORBIDDEN_KEYS.has(k)) return;
          const b = paramBounds[k];
          params[k] = (typeof cleanNext[k] === "number" && Array.isArray(b) && b.length === 2)
            ? clamp(cleanNext[k], b[0], b[1])
            : cleanNext[k];
        });
      }
      revision++;
      lastFeedback = {
        accepted: true,
        reasonCode: "OK",
        presenterHint: label || "",
        ts: Date.now()
      };
      const logEntry = {
        seq: actionLog.length + 1,
        revision,
        ts: Date.now(),
        action: "AUTO_STEP",
        payload: cloneParams(rawPayload || {}),
        outcome: "ACCEPTED",
        prevState,
        nextState: state
      };
      actionLog.push(logEntry);
      if (actionLog.length > maxLog) actionLog.shift();
      const out = {
        accepted: true,
        revision,
        action: "AUTO_STEP",
        prevState,
        nextState: state,
        params: cloneParams(params),
        feedback: lastFeedback,
        logEntry
      };
      notify(out);
      return out;
    }

    function canonicalExitFn() {
      return reset({ toCanonical: true, isCanonicalExit: true });
    }

    return {
      getState: () => state,
      getParams: () => cloneParams(params),
      getRevision: () => revision,
      getLastFeedback: () => lastFeedback,
      getLog: () => actionLog.slice(),
      hasAction,
      setExecuting: (flag) => { executing = Boolean(flag); },
      isExecuting: () => executing,
      isDirty,
      dispatch,
      syncRestState,
      reset,
      restoreCanonical: canonicalExitFn,
      canonicalExit: canonicalExitFn,
      snapshot,
      restore,
      replayLog,
      _applyAutoStep: applyAutoStep,
      subscribe(fn) {
        if (typeof fn === "function") listeners.add(fn);
        return () => listeners.delete(fn);
      }
    };
  }

  // Dual-Depth Hybrid Ownership Driver over ONE Authoritative Controller
  // Lifecycle: AUTO_READY -> AUTO_RUNNING <-> MANUAL_CONTROL -> HOLD | COMPLETED -> CANONICAL_EXIT
  function createHybridDriver(opts) {
    const o = opts || {};
    const controller = o.controller || null;
    const autoSteps = Array.isArray(o.autoSteps) ? o.autoSteps.slice() : [];
    const onOwnershipChange = typeof o.onOwnershipChange === "function" ? o.onOwnershipChange : null;
    const onStep = typeof o.onStep === "function" ? o.onStep : null;
    const canonicalState = typeof o.canonicalState === "string" && o.canonicalState ? o.canonicalState : null;
    const autoStartDelayMs = Math.max(0, Number(o.autoStartDelayMs) || 0);
    const setTimerFn = typeof o.setTimer === "function" ? o.setTimer : setTimeout;
    const clearTimerFn = typeof o.clearTimer === "function" ? o.clearTimer : clearTimeout;

    let ownership = "AUTO_READY";
    let stepIndex = 0;
    let completedSteps = 0;
    let runToken = 0;
    let disposed = false;
    let lastReason = "init";
    const activeTimers = new Set();

    function clearTimers() {
      runToken++;
      activeTimers.forEach((id) => {
        try { clearTimerFn(id); } catch (_) {}
      });
      activeTimers.clear();
    }

    function setOwnership(next, reason) {
      const prev = ownership;
      lastReason = reason || lastReason;
      if (prev === next) return false;
      ownership = next;
      if (onOwnershipChange) {
        try {
          onOwnershipChange({ prev, next, reason: lastReason, snapshot: getSnapshot() });
        } catch (_) {}
      }
      return true;
    }

    function applyPassiveCanonical() {
      if (!controller) return;
      if (canonicalState) {
        const snap = typeof controller.snapshot === "function" ? controller.snapshot() : null;
        if (snap && snap.canonicalState === canonicalState && typeof controller.canonicalExit === "function") {
          controller.canonicalExit();
        } else if (typeof controller.reset === "function") {
          controller.reset({ state: canonicalState, isCanonicalExit: true });
        } else if (typeof controller.syncRestState === "function") {
          controller.syncRestState(canonicalState);
        }
        return;
      }
      if (typeof controller.canonicalExit === "function") {
        controller.canonicalExit();
      } else if (typeof controller.restoreCanonical === "function") {
        controller.restoreCanonical();
      } else if (typeof controller.reset === "function") {
        controller.reset({ toCanonical: true, isCanonicalExit: true });
      }
    }

    function executeStep(idx) {
      const step = autoSteps[idx];
      if (!step) return { accepted: false, reasonCode: "MISSING_STEP" };
      if (!controller) return { accepted: true, nextState: step.targetState || null };

      const payload = isPlainObject(step.payload) ? cloneParams(step.payload) : {};
      const meta = { source: "hybrid-auto", isAutoDriver: true, stepIndex: idx, label: step.label || "" };

      if (typeof step.action === "string" && step.action) {
        return controller.dispatch(step.action, payload, meta);
      }
      if (typeof step.targetState === "string" && step.targetState) {
        if (typeof controller.hasAction === "function" && controller.hasAction(step.targetState)) {
          return controller.dispatch(step.targetState, payload, meta);
        }
        if (typeof controller._applyAutoStep === "function") {
          return controller._applyAutoStep(step.targetState, payload, step.label || "");
        }
        if (typeof controller.restore === "function") {
          const curParams = typeof controller.getParams === "function" ? controller.getParams() : {};
          const ok = controller.restore({ state: step.targetState, params: Object.assign(curParams, payload) });
          return { accepted: ok, nextState: typeof controller.getState === "function" ? controller.getState() : step.targetState };
        }
        if (typeof controller.dispatch === "function") {
          return controller.dispatch(step.targetState, payload, meta);
        }
      }
      return { accepted: true };
    }

    function scheduleCurrentStep(extraDelayMs) {
      if (disposed || !isEnabled() || ownership !== "AUTO_RUNNING") return;
      if (stepIndex >= autoSteps.length) {
        clearTimers();
        setOwnership("COMPLETED", "auto-sequence-complete");
        return;
      }
      const step = autoSteps[stepIndex];
      const delayMs = Math.max(0, Number(step.delayMs) || 0) + Math.max(0, Number(extraDelayMs) || 0);
      const token = runToken;
      const timerId = setTimerFn(() => {
        activeTimers.delete(timerId);
        // Hard invariant: never allow stale auto timers to overwrite MANUAL_CONTROL, HOLD, or CANONICAL_EXIT
        if (token !== runToken || disposed || ownership !== "AUTO_RUNNING" || !isEnabled()) return;
        const idx = stepIndex;
        const result = executeStep(idx);
        if (token !== runToken || disposed || ownership !== "AUTO_RUNNING" || !isEnabled()) return;
        const accepted = !result || result.accepted !== false;
        if (accepted) {
          stepIndex = idx + 1;
          completedSteps++;
        }
        if (onStep) {
          try {
            onStep({
              stepIndex: idx,
              step,
              result,
              ownership,
              snapshot: getSnapshot()
            });
          } catch (_) {}
        }
        if (token !== runToken || disposed || ownership !== "AUTO_RUNNING" || !isEnabled()) return;
        if (!accepted) {
          clearTimers();
          setOwnership("HOLD", (result && result.feedback && result.feedback.reasonCode) || "auto-step-blocked");
          return;
        }
        if (stepIndex >= autoSteps.length) {
          clearTimers();
          setOwnership("COMPLETED", "auto-sequence-complete");
        } else {
          scheduleCurrentStep(0);
        }
      }, delayMs);
      activeTimers.add(timerId);
    }

    function getSnapshot() {
      return {
        ownership,
        stepIndex,
        totalSteps: autoSteps.length,
        completedSteps,
        pendingTimers: activeTimers.size,
        lastReason,
        interactiveEnabled: isEnabled(),
        passive: !isEnabled(),
        disposed,
        controller: controller && typeof controller.snapshot === "function" ? controller.snapshot() : null
      };
    }

    function startAuto() {
      if (disposed) return getSnapshot();
      clearTimers();
      if (!isEnabled()) {
        // Passive parity under ?interactive=0: settle cleanly without interactive takeover
        if (canonicalState && controller && typeof controller.syncRestState === "function") {
          controller.syncRestState(canonicalState);
        }
        lastReason = "passive-mode";
        return getSnapshot();
      }
      if (autoSteps.length === 0) {
        setOwnership("COMPLETED", "no-auto-steps");
        return getSnapshot();
      }
      if (ownership === "CANONICAL_EXIT") {
        stepIndex = 0;
        completedSteps = 0;
      }
      if (stepIndex >= autoSteps.length) {
        setOwnership("COMPLETED", "already-complete");
        return getSnapshot();
      }
      setOwnership("AUTO_RUNNING", "start-auto");
      scheduleCurrentStep(stepIndex === 0 ? autoStartDelayMs : 0);
      return getSnapshot();
    }

    function takeManualControl(reason) {
      if (disposed || !isEnabled()) {
        clearTimers();
        return false;
      }
      clearTimers();
      setOwnership("MANUAL_CONTROL", reason || "manual-takeover");
      return true;
    }

    function hold(reason) {
      if (disposed) return getSnapshot();
      clearTimers();
      setOwnership("HOLD", reason || "manual-hold");
      return getSnapshot();
    }

    function resumeAuto() {
      if (disposed) return getSnapshot();
      clearTimers();
      if (!isEnabled()) {
        lastReason = "passive-mode";
        return getSnapshot();
      }
      if (ownership === "CANONICAL_EXIT") return getSnapshot();
      if (stepIndex >= autoSteps.length) {
        setOwnership("COMPLETED", "auto-sequence-complete");
        return getSnapshot();
      }
      setOwnership("AUTO_RUNNING", "resume-auto");
      scheduleCurrentStep(0);
      return getSnapshot();
    }

    function canonicalExit(reason) {
      if (disposed) return getSnapshot();
      clearTimers();
      setOwnership("CANONICAL_EXIT", reason || "canonical-exit");
      applyPassiveCanonical();
      return getSnapshot();
    }

    function reset(resetOpts) {
      if (disposed) return getSnapshot();
      const ro = resetOpts || {};
      clearTimers();
      stepIndex = 0;
      completedSteps = 0;
      if (controller && typeof controller.reset === "function" && !ro.keepControllerState) {
        controller.reset({ clearLog: Boolean(ro.clearLog) });
      }
      setOwnership("AUTO_READY", ro.reason || "reset");
      return getSnapshot();
    }

    function dispose() {
      if (disposed) return;
      clearTimers();
      disposed = true;
      driverRegistry.delete(api);
    }

    const api = {
      startAuto,
      takeManualControl,
      hold,
      resumeAuto,
      canonicalExit,
      reset,
      getOwnership: () => ownership,
      getSnapshot,
      dispose,
      _syncEnabled(isOn) {
        if (!isOn && !disposed) {
          clearTimers();
          if (ownership === "AUTO_RUNNING" || ownership === "MANUAL_CONTROL") {
            setOwnership("AUTO_READY", "interactive-disabled");
          }
          if (canonicalState && controller && typeof controller.syncRestState === "function") {
            controller.syncRestState(canonicalState);
          }
        }
      }
    };

    driverRegistry.add(api);
    return api;
  }

  // Critically Damped Spring Bank (Single-Owner Interruptible Motion Retargeting)
  function createSpringBank(initialValues, opts) {
    const o = opts || {};
    const stiffness = o.stiffness || 110;
    const damping = o.damping || (2 * Math.sqrt(stiffness));
    const channels = Object.create(null);

    Object.keys(initialValues || {}).forEach((k) => {
      const v = Number(initialValues[k]) || 0;
      channels[k] = { value: v, target: v, velocity: 0 };
    });

    function isReduced() {
      return typeof document !== "undefined" && document.body && document.body.classList.contains("cif-reduced-motion");
    }

    function setTarget(key, val) {
      const n = Number(val);
      if (!Number.isFinite(n)) return;
      if (!channels[key]) channels[key] = { value: n, target: n, velocity: 0 };
      channels[key].target = n;
      if (isReduced()) {
        channels[key].value = n;
        channels[key].velocity = 0;
      }
    }

    function snap(key, val) {
      const n = Number(val);
      if (!Number.isFinite(n)) return;
      channels[key] = { value: n, target: n, velocity: 0 };
    }

    function snapAll() {
      Object.keys(channels).forEach((k) => {
        channels[k].value = channels[k].target;
        channels[k].velocity = 0;
      });
    }

    function step(dtSec) {
      const dt = Math.min(0.05, Math.max(0.001, dtSec || 0.016));
      let settled = true;
      Object.keys(channels).forEach((k) => {
        const ch = channels[k];
        if (isReduced()) {
          ch.value = ch.target;
          ch.velocity = 0;
          return;
        }
        const disp = ch.value - ch.target;
        const accel = -stiffness * disp - damping * ch.velocity;
        ch.velocity += accel * dt;
        ch.value += ch.velocity * dt;
        if (Math.abs(ch.value - ch.target) < 0.0008 && Math.abs(ch.velocity) < 0.002) {
          ch.value = ch.target;
          ch.velocity = 0;
        } else {
          settled = false;
        }
      });
      return settled;
    }

    function get(key) {
      return channels[key] ? channels[key].value : 0;
    }

    function getTarget(key) {
      return channels[key] ? channels[key].target : 0;
    }

    function isSettled() {
      return Object.keys(channels).every((k) => {
        const ch = channels[k];
        return Math.abs(ch.value - ch.target) < 0.001 && Math.abs(ch.velocity) < 0.003;
      });
    }

    return { setTarget, snap, snapAll, step, get, getTarget, isSettled };
  }

  // Deduplicated Keyboard Focus Proxy Layer (Zero DOM Injection When Disabled)
  function createFocusProxyLayer(sceneEl, items, onActivate) {
    if (!sceneEl) return { update() {}, setActive() {}, setDisabled() {}, dispose() {} };
    // Deduplicate any prior proxy layer in this scene
    Array.from(sceneEl.querySelectorAll(":scope > .cif-spatial-a11y-layer")).forEach((old) => {
      if (old.parentNode) old.parentNode.removeChild(old);
    });

    const layer = document.createElement("div");
    layer.className = "cif-spatial-a11y-layer";
    layer.setAttribute("role", "group");
    layer.setAttribute("aria-label", "Interactive scene elements");
    const buttons = new Map();
    let currentItems = Array.isArray(items) ? items.slice() : [];
    let activeIdMemo = null;
    let manualDisabled = false;

    function build(list) {
      currentItems = Array.isArray(list) ? list.slice() : [];
      layer.innerHTML = "";
      buttons.clear();
      currentItems.forEach((it) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "cif-spatial-focus-proxy";
        btn.setAttribute("data-cif-target", it.id);
        btn.setAttribute("data-cif-action", it.action || it.id);
        if (it.payload !== undefined) {
          try { btn.setAttribute("data-cif-payload", JSON.stringify(sanitizeValue(it.payload, 0))); } catch (_) {}
        }
        btn.setAttribute("aria-label", it.label || it.id);
        btn.setAttribute("aria-pressed", String(it.id === activeIdMemo));
        btn.style.left = Math.round(it.x) + "px";
        btn.style.top = Math.round(it.y) + "px";
        btn.style.width = Math.max(44, Math.round(it.w || 64)) + "px";
        btn.style.height = Math.max(44, Math.round(it.h || 64)) + "px";
        btn.addEventListener("click", (ev) => {
          ev.stopPropagation();
          if (!enabled) return;
          if (typeof onActivate === "function") onActivate(it, ev);
        });
        btn.addEventListener("keydown", (ev) => {
          if (!enabled) return;
          if (it.onKeyDown && it.onKeyDown(ev) === true) return;
          if (ev.key === "Enter" || ev.key === " ") {
            ev.preventDefault();
            ev.stopPropagation();
            if (typeof onActivate === "function") onActivate(it, ev);
          }
        });
        layer.appendChild(btn);
        buttons.set(it.id, btn);
      });
    }

    function syncMount(isOn) {
      if (isOn && !manualDisabled) {
        if (!layer.parentNode) sceneEl.appendChild(layer);
        layer.style.display = "";
      } else {
        if (layer.parentNode) layer.parentNode.removeChild(layer);
      }
    }

    build(currentItems);
    syncMount(enabled);

    const api = {
      update(nextItems) {
        build(nextItems);
        syncMount(enabled);
      },
      setActive(activeId) {
        activeIdMemo = activeId;
        buttons.forEach((btn, id) => {
          btn.setAttribute("aria-pressed", String(id === activeId));
        });
      },
      setDisabled(disabled) {
        manualDisabled = Boolean(disabled);
        syncMount(enabled);
      },
      _syncEnabled(isOn) { syncMount(isOn); },
      dispose() {
        proxyRegistry.delete(api);
        if (layer.parentNode) layer.parentNode.removeChild(layer);
        buttons.clear();
      }
    };
    proxyRegistry.add(api);
    return api;
  }

  function getTelemetry() {
    const samples = telemetry.inputSamples.slice();
    const acks = samples.map((s) => s.ackMs).filter((n) => typeof n === "number").sort((a, b) => a - b);
    const paints = samples.map((s) => s.paintMs).filter((n) => typeof n === "number").sort((a, b) => a - b);
    const pct = (arr, p) => (arr.length ? arr[Math.min(arr.length - 1, Math.floor(arr.length * p))] : null);
    return {
      version: VERSION,
      enabled,
      totalDispatches: telemetry.totalDispatches,
      rejectedPreconditions: telemetry.rejectedPreconditions,
      canonicalExits: telemetry.canonicalExits,
      sampleCount: samples.length,
      ackLatencyMs: { median: pct(acks, 0.5), p95: pct(acks, 0.95), max: acks.length ? acks[acks.length - 1] : null },
      paintLatencyMs: { median: pct(paints, 0.5), p95: pct(paints, 0.95), max: paints.length ? paints[paints.length - 1] : null }
    };
  }

  const CIFInteractAPI = {
    version: VERSION,
    STAGE_W,
    STAGE_H,
    isEnabled,
    setEnabled,
    cancelAllManipulations,
    clamp,
    sanitizeValue,
    mulberry32,
    stagePoint,
    pointInPolygon,
    pointNearPolyline,
    createSpatialPicker,
    createOcclusionGuard,
    bindManipulation,
    bindDrag: bindManipulation,
    createStateController,
    createHybridDriver,
    createSpringBank,
    createFocusProxyLayer,
    getTelemetry
  };

  global.CIFInteract = CIFInteractAPI;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = CIFInteractAPI;
  }
})(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this));
