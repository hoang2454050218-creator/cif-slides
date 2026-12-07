/* ==========================================================================
   CIF Slides — Opt-In Canvas & WebGL Lifecycle Helpers (v0.9.2-fusion)
   Strictly opt-in addon (0 KB loaded on passive STANDARD/FAST decks).
   Exposes window.CIFCanvasHelpers (and CommonJS module.exports in Node):
     1. bakeStaticLayer(width, height, drawFn, opts?)
     2. drawFeatheredLabelMist(ctx, x, y, rx, ry, color, opts?)
     3. disposeWebGLCanvas(renderer, canvas)
     4. createDeterministicClock({ cues, onRender, ambientPeriodSec?, initialCue? })
   ========================================================================== */

(function (global) {
  "use strict";

  const VERSION = "0.9.2-fusion";

  function clamp(v, lo, hi) {
    const n = Number(v);
    if (!Number.isFinite(n)) return lo;
    return n < lo ? lo : (n > hi ? hi : n);
  }

  function posMod(value, period) {
    const v = Number(value);
    const p = Number(period);
    if (!Number.isFinite(v) || !Number.isFinite(p) || p <= 0) return 0;
    return ((v % p) + p) % p;
  }

  function parseRgbaColor(colorStr) {
    const fallback = { r: 15, g: 23, b: 42, a: 0.72 };
    if (typeof colorStr !== "string") return fallback;
    const s = colorStr.trim();
    if (!s) return fallback;

    const hex3 = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/i.exec(s);
    if (hex3) {
      return {
        r: parseInt(hex3[1] + hex3[1], 16),
        g: parseInt(hex3[2] + hex3[2], 16),
        b: parseInt(hex3[3] + hex3[3], 16),
        a: 0.78
      };
    }

    const hex6 = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})?$/i.exec(s);
    if (hex6) {
      return {
        r: parseInt(hex6[1], 16),
        g: parseInt(hex6[2], 16),
        b: parseInt(hex6[3], 16),
        a: hex6[4] ? parseInt(hex6[4], 16) / 255 : 0.78
      };
    }

    const rgb = /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*[,/]\s*([\d.]+))?\s*\)$/i.exec(s);
    if (rgb) {
      return {
        r: clamp(Math.round(parseFloat(rgb[1])), 0, 255),
        g: clamp(Math.round(parseFloat(rgb[2])), 0, 255),
        b: clamp(Math.round(parseFloat(rgb[3])), 0, 255),
        a: rgb[4] !== undefined ? clamp(parseFloat(rgb[4]), 0, 1) : 0.78
      };
    }

    return fallback;
  }

  function rgbaString(r, g, b, a) {
    const alpha = Math.round(clamp(a, 0, 1) * 1000) / 1000;
    return "rgba(" + r + ", " + g + ", " + b + ", " + alpha + ")";
  }

  // 1. Offscreen Static Layer Baker (1-time backdrop render -> single drawImage blit)
  function bakeStaticLayer(width, height, drawFn, opts) {
    const o = opts || {};
    const w = Math.max(1, Math.round(Number(width) || 1));
    const h = Math.max(1, Math.round(Number(height) || 1));
    const dpr = Math.max(1, Number(o.dpr) || 1);

    let canvas = null;
    if (typeof o.createCanvas === "function") {
      canvas = o.createCanvas(Math.round(w * dpr), Math.round(h * dpr));
    } else if (typeof document !== "undefined" && typeof document.createElement === "function") {
      canvas = document.createElement("canvas");
    }
    if (!canvas) {
      throw new Error("CIFCanvasHelpers.bakeStaticLayer requires document.createElement or opts.createCanvas");
    }

    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const ctx = typeof canvas.getContext === "function" ? canvas.getContext("2d") : null;

    function renderWith(fn) {
      if (!ctx || typeof fn !== "function") return;
      if (typeof ctx.save === "function") ctx.save();
      if (typeof ctx.setTransform === "function") ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      else if (dpr !== 1 && typeof ctx.scale === "function") ctx.scale(dpr, dpr);
      if (typeof ctx.clearRect === "function") ctx.clearRect(0, 0, w, h);
      fn(ctx, w, h, canvas);
      if (typeof ctx.restore === "function") ctx.restore();
    }

    renderWith(drawFn);

    return {
      canvas,
      ctx,
      width: w,
      height: h,
      dpr,
      drawTo(targetCtx, dx, dy, dw, dh) {
        if (!targetCtx || typeof targetCtx.drawImage !== "function") return;
        const x = Number.isFinite(dx) ? dx : 0;
        const y = Number.isFinite(dy) ? dy : 0;
        const tw = Number.isFinite(dw) ? dw : w;
        const th = Number.isFinite(dh) ? dh : h;
        targetCtx.drawImage(canvas, x, y, tw, th);
      },
      rebake(nextDrawFn) {
        renderWith(typeof nextDrawFn === "function" ? nextDrawFn : drawFn);
        return canvas;
      },
      dispose() {
        try {
          canvas.width = 0;
          canvas.height = 0;
        } catch (_) {}
      }
    };
  }

  // 2. Feathered Label Mist via Scaled-Circle Radial Gradient (ZERO shadowBlur / ZERO ctx.filter)
  function drawFeatheredLabelMist(ctx, x, y, rx, ry, color, opts) {
    if (!ctx) return null;
    const cx = Number(x) || 0;
    const cy = Number(y) || 0;
    const radX = Math.max(1, Number(rx) || 1);
    const radY = Math.max(1, Number(ry) || 1);
    const o = opts || {};
    const innerRatio = clamp(o.innerRadiusRatio !== undefined ? o.innerRadiusRatio : 0.16, 0, 0.85);
    const parsed = parseRgbaColor(color);
    const baseAlpha = o.alpha !== undefined ? clamp(o.alpha, 0, 1) : parsed.a;

    if (typeof ctx.save === "function") ctx.save();
    if (typeof ctx.translate === "function") ctx.translate(cx, cy);
    if (typeof ctx.scale === "function") ctx.scale(radX, radY);

    const grad = ctx.createRadialGradient(0, 0, innerRatio, 0, 0, 1);
    grad.addColorStop(0, rgbaString(parsed.r, parsed.g, parsed.b, baseAlpha));
    grad.addColorStop(0.45, rgbaString(parsed.r, parsed.g, parsed.b, baseAlpha * 0.65));
    grad.addColorStop(0.78, rgbaString(parsed.r, parsed.g, parsed.b, baseAlpha * 0.2));
    grad.addColorStop(1, rgbaString(parsed.r, parsed.g, parsed.b, 0));

    ctx.fillStyle = grad;
    if (typeof ctx.beginPath === "function") ctx.beginPath();
    if (typeof ctx.arc === "function") ctx.arc(0, 0, 1, 0, Math.PI * 2);
    if (typeof ctx.fill === "function") ctx.fill();
    if (typeof ctx.restore === "function") ctx.restore();

    return {
      x: cx,
      y: cy,
      rx: radX,
      ry: radY,
      color: rgbaString(parsed.r, parsed.g, parsed.b, baseAlpha),
      innerRadiusRatio: innerRatio
    };
  }

  // 3. Safe WebGL Context Teardown & Fresh Canvas Node Swap (prevents P0-7 dead revisits)
  function disposeWebGLCanvas(renderer, canvas) {
    let rendererDisposed = false;
    let contextLost = false;
    let gl = null;

    if (renderer && typeof renderer.getContext === "function") {
      try { gl = renderer.getContext(); } catch (_) {}
    }

    if (renderer && typeof renderer.dispose === "function") {
      try {
        renderer.dispose();
        rendererDisposed = true;
      } catch (_) {}
    }

    if (!gl && canvas && typeof canvas.getContext === "function") {
      try {
        gl = canvas.getContext("webgl2") || canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
      } catch (_) {}
    }

    if (gl && typeof gl.getExtension === "function") {
      try {
        const loseExt = gl.getExtension("WEBGL_lose_context");
        if (loseExt && typeof loseExt.loseContext === "function") {
          loseExt.loseContext();
          contextLost = true;
        }
      } catch (_) {}
    }

    if (!contextLost && renderer && typeof renderer.forceContextLoss === "function") {
      try {
        renderer.forceContextLoss();
        contextLost = true;
      } catch (_) {}
    }

    let freshCanvas = null;
    if (canvas && typeof canvas.cloneNode === "function") {
      freshCanvas = canvas.cloneNode(false);
      if (canvas.parentNode && typeof canvas.parentNode.replaceChild === "function") {
        canvas.parentNode.replaceChild(freshCanvas, canvas);
      }
    }

    return {
      disposed: true,
      rendererDisposed,
      contextLost,
      freshCanvas
    };
  }

  // 4. Deterministic Cue & Ambient Clock (clamps dt >= 0, positive Euclidean modulo ambient phase)
  function createDeterministicClock(opts) {
    const o = opts || {};
    const onRender = typeof o.onRender === "function" ? o.onRender : null;
    const defaultPeriod = Number(o.ambientPeriodSec) > 0 ? Number(o.ambientPeriodSec) : 6.0;

    const rawCues = Array.isArray(o.cues) && o.cues.length > 0 ? o.cues : [{ id: "cue-0", durationSec: 3.0 }];
    const cues = rawCues.map((c, idx) => {
      if (typeof c === "number") {
        return { id: "cue-" + idx, durationSec: Math.max(0.001, Number.isFinite(c) ? c : 3.0), ambientPeriodSec: defaultPeriod };
      }
      const item = c && typeof c === "object" ? c : {};
      const dur = Number(item.durationSec);
      const period = Number(item.ambientPeriodSec);
      return {
        id: typeof item.id === "string" && item.id ? item.id : ("cue-" + idx),
        durationSec: Number.isFinite(dur) && dur > 0 ? dur : (Number(item.requiredRevealMs) > 0 ? Number(item.requiredRevealMs) / 1000 : 3.0),
        ambientPeriodSec: Number.isFinite(period) && period > 0 ? period : defaultPeriod
      };
    });

    const cueOffsets = [];
    let acc = 0;
    for (let i = 0; i < cues.length; i++) {
      cueOffsets.push(acc);
      acc += cues[i].durationSec;
    }

    let cueIndex = clamp(Math.floor(Number(o.initialCue) || 0), 0, cues.length - 1);
    let cueTimeSec = 0;
    let totalTimeSec = cueOffsets[cueIndex];
    let lastDtSec = 0;
    let finished = false;

    function buildState() {
      const cue = cues[cueIndex];
      const period = cue.ambientPeriodSec || defaultPeriod;
      const ambientSec = posMod(totalTimeSec, period);
      const ambientPhase = ambientSec / period;
      const progress = clamp(cueTimeSec / cue.durationSec, 0, 1);
      const settled = cueTimeSec >= cue.durationSec;
      return {
        cueIndex,
        cueId: cue.id,
        cueCount: cues.length,
        cueTimeSec,
        durationSec: cue.durationSec,
        totalTimeSec,
        ambientSec,
        ambientPhase,
        ambientPeriodSec: period,
        progress,
        settled,
        finished: finished || settled,
        lastDtSec
      };
    }

    function emit() {
      const st = buildState();
      if (onRender) onRender(st);
      return st;
    }

    function step(dtSec) {
      const raw = Number(dtSec);
      let dt = Number.isFinite(raw) ? Math.max(0, raw) : 0;
      if (Number(o.maxStepSec) > 0) {
        dt = Math.min(Number(o.maxStepSec), dt);
      }
      lastDtSec = dt;
      cueTimeSec += dt;
      totalTimeSec += dt;
      if (cueTimeSec >= cues[cueIndex].durationSec) {
        finished = true;
      }
      return emit();
    }

    function setCue(idx) {
      const n = Number(idx);
      cueIndex = clamp(Number.isFinite(n) ? Math.floor(n) : 0, 0, cues.length - 1);
      cueTimeSec = 0;
      totalTimeSec = cueOffsets[cueIndex];
      lastDtSec = 0;
      finished = false;
      return emit();
    }

    function seekBeat(cueIdx, tSec) {
      const n = Number(cueIdx);
      cueIndex = clamp(Number.isFinite(n) ? Math.floor(n) : 0, 0, cues.length - 1);
      const t = Number(tSec);
      const clampedT = Number.isFinite(t) ? Math.max(0, t) : 0;
      cueTimeSec = clampedT;
      totalTimeSec = cueOffsets[cueIndex] + clampedT;
      lastDtSec = 0;
      finished = cueTimeSec >= cues[cueIndex].durationSec;
      return emit();
    }

    function safeFinish() {
      const dur = cues[cueIndex].durationSec;
      if (cueTimeSec < dur) {
        const delta = dur - cueTimeSec;
        cueTimeSec = dur;
        totalTimeSec += delta;
      }
      lastDtSec = 0;
      finished = true;
      return emit();
    }

    return {
      step,
      setCue,
      seekBeat,
      safeFinish,
      getState: buildState
    };
  }

  const CIFCanvasHelpersAPI = {
    version: VERSION,
    posMod,
    bakeStaticLayer,
    drawFeatheredLabelMist,
    disposeWebGLCanvas,
    createDeterministicClock
  };

  global.CIFCanvasHelpers = CIFCanvasHelpersAPI;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = CIFCanvasHelpersAPI;
  }
})(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this));
