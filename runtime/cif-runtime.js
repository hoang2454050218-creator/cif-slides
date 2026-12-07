/* ==========================================================================
   CIF Slides — Portable Web Experience Runtime Engine (v1.3.0-fusion)
   ES2022 Authoritative Orchestrator: Beat Lifecycle State Machine,
   Option B+ Interaction Bridge, Fullscreen Auto-Hide & Bilingual Chrome,
   Persistent World & World-Space Anchor Projection ([data-world-pin]),
   Dual-Window Presenter Console w/ Remote Action Relay, WebGL Lifecycle Guard
   ========================================================================== */

(function () {
  "use strict";

  // 0. Idempotent Frame-Pacing & WebGL Context Telemetry Hooks
  if (!window.__CIF_TELEMETRY__) {
    const glRecords = [];
    const frameDeltas = [];
    let lastRafTs = 0;
    let totalRafFrames = 0;

    if (typeof HTMLCanvasElement !== "undefined" && HTMLCanvasElement.prototype.getContext) {
      const origGetCtx = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type, attrs) {
        const ctx = origGetCtx.call(this, type, attrs);
        if (ctx && (type === "webgl" || type === "webgl2" || type === "experimental-webgl")) {
          if (!glRecords.some((r) => r.gl === ctx)) {
            glRecords.push({ canvas: this, gl: ctx });
          }
        }
        return ctx;
      };
    }

    if (typeof window.requestAnimationFrame === "function") {
      const origRaf = window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame = function (cb) {
        return origRaf(function (ts) {
          totalRafFrames++;
          if (lastRafTs > 0) {
            const dt = ts - lastRafTs;
            if (dt > 0 && dt < 2000) {
              frameDeltas.push(dt);
              if (frameDeltas.length > 240) frameDeltas.shift();
            }
          }
          lastRafTs = ts;
          return cb(ts);
        });
      };
    }

    window.__CIF_TELEMETRY__ = {
      glRecords,
      frameDeltas,
      getTotalFrames: () => totalRafFrames,
      getLastRafTs: () => lastRafTs,
      resetSamples() {
        frameDeltas.length = 0;
        lastRafTs = 0;
      }
    };
  }

  const STAGE_W = 1600;
  const STAGE_H = 900;

  const stage = document.querySelector(".cif-stage");
  const scenes = Array.from(document.querySelectorAll(".cif-scene"));
  if (!stage || scenes.length === 0) return;
  const worldEl = stage.querySelector("[data-cif-world]");
  const worldCam = worldEl ? worldEl.querySelector("[data-cif-world-camera]") : null;
  let currentWorldSnapshot = { worldState: "", sceneId: "", step: 0, camera: { tx: 0, ty: 0, scale: 1 } };

  const manifestEl = document.getElementById("cif-deck-manifest");
  let manifest = { title: document.title, scenes: [] };
  if (manifestEl) {
    try {
      manifest = JSON.parse(manifestEl.textContent || "{}");
    } catch (_) {
      /* ignore malformed inline manifest */
    }
  }

  const params = new URLSearchParams(window.location.search);
  const isPresenterConsoleRole = params.get("role") === "presenter-console";
  const isPreviewEmbed = params.get("previewRole") === "1";
  const isWebProtocol = window.location.protocol === "http:" || window.location.protocol === "https:";
  const forceHiddenChrome = params.get("chrome") === "0" || params.get("audience") === "1";
  const uiLang = String(document.documentElement.lang || manifest.language || "vi").toLowerCase().startsWith("en") ? "en" : "vi";
  const I18N_UI = {
    vi: {
      dockAria: "Điều khiển trình chiếu",
      prev: "Nhịp / Slide trước (←)",
      next: "Tiếp theo (→)",
      replayBeat: "Phát lại nhịp hiện tại (Alt+R)",
      replay: "Phát lại toàn cảnh (Shift+R)",
      pause: "Tạm dừng / Tiếp tục chuyển động (P)",
      motion: "Giảm chuyển động (M)",
      overview: "Toàn cảnh Storyboard (G)",
      notes: "Ghi chú diễn giả & nhịp kế (N)",
      review: "Chế độ Review đạo diễn (V)",
      console: "Mở cửa sổ Diễn giả đồng bộ (W)",
      help: "Hướng dẫn đứng trình bày (?)",
      fullscreen: "Toàn màn hình (F)",
      collapse: "Thu gọn thanh điều khiển",
      hide: "Ẩn về Audience Mode sạch (H)",
      wakeChrome: "▴ Điều khiển",
      resetInteract: "Đặt lại trạng thái (Esc)"
    },
    en: {
      dockAria: "Presentation Controls",
      prev: "Previous Beat / Slide (←)",
      next: "Next (→)",
      replayBeat: "Replay Current Beat (Alt+R)",
      replay: "Replay Scene (Shift+R)",
      pause: "Pause / Resume Motion (P)",
      motion: "Reduced Motion (M)",
      overview: "Storyboard Overview (G)",
      notes: "Speaker Notes & Next Beat (N)",
      review: "Director Review Mode (V)",
      console: "Open Synced Presenter Console (W)",
      help: "Presenter Podium Help (?)",
      fullscreen: "Fullscreen (F)",
      collapse: "Collapse Control Bar",
      hide: "Hide Controls for Clean Audience Mode (H)",
      wakeChrome: "▴ Controls",
      resetInteract: "Reset State (Esc)"
    }
  };
  const uiText = (k) => (I18N_UI[uiLang] && I18N_UI[uiLang][k]) || I18N_UI.vi[k] || k;

  // Decouple ?chrome=0 (clean Audience chrome) from ?allSteps=1 (static contact-sheet reveal)
  const revealAllSteps = params.get("allSteps") === "1";
  let reducedMotion =
    params.get("reducedMotion") === "1" ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let interactiveEnabled = (() => {
    const q = params.get("interactive");
    if (q === "0" || q === "false" || q === "off") return false;
    if (q === "1" || q === "true" || q === "on") return true;
    return manifest.interactive !== false;
  })();

  let experienceMode = "audience"; // audience | presenter | review | autoplay
  if (params.get("mode") === "review") experienceMode = "review";
  else if (params.get("autoplay") === "1" || params.get("mode") === "autoplay") experienceMode = "autoplay";
  else if (params.get("presenter") === "1" || params.get("chrome") === "1" || params.get("mode") === "presenter") {
    experienceMode = "presenter";
  }

  let advancePolicy = params.get("advancePolicy") || "snap"; // snap | snap-all | guard | immediate
  let currentIndex = 0;
  let currentStep = 0;
  let overviewOpen = false;
  let notesOpen = false;
  let readerMode = false;
  let motionPaused = false;
  let dockCollapsed = false;
  let chromeState = experienceMode === "presenter" ? "visible" : "hidden";
  let chromeTimer = null;
  let chromeRaf = null;
  let startTime = Date.now();
  let leaveTimer = null;
  let pendingLeaveCleanup = null;
  let pendingExitCancel = null;
  let navGeneration = 0;
  let lastAddressWarning = null;

  // Beat Lifecycle State Machine variables
  let beatState = "READY"; // READY | PLAYING | HOLDING | COMPLETED | PAUSED | INTERRUPTED | EXITING | FAILED
  let prePauseBeatState = "COMPLETED";
  let beatTimer = null;
  let autoPlayTimer = null;
  let beatStartedAt = 0;
  let beatElapsedPrior = 0;
  let currentBeatSpec = {
    id: "beat-0",
    mandatoryMs: 0,
    hasExplicitMandatory: false,
    settleMode: "still",
    motionClass: "stillness",
    cueLabel: "",
    seekCapability: true
  };

  const sceneHooks = new Map();

  function normalizeSceneHooks(rawHooks) {
    if (!rawHooks || typeof rawHooks !== "object") return rawHooks;
    const h = Object.assign({}, rawHooks);
    let rawCues = null;
    if (typeof h.getCueDefinitions === "function") {
      try {
        const res = h.getCueDefinitions();
        if (Array.isArray(res) && res.length > 0) rawCues = res;
      } catch (_) {}
    }
    if (!rawCues && Array.isArray(h.cues) && h.cues.length > 0) {
      rawCues = h.cues;
    }
    if (rawCues && (!Array.isArray(h.beats) || h.beats.length === 0)) {
      h.beats = rawCues.map((c, idx) => ({
        id: (c && (c.cueId || c.id)) || `cue-${idx}`,
        cueId: (c && (c.cueId || c.id)) || `cue-${idx}`,
        title: (c && (c.title || c.cueLabel)) || `Nhịp ${idx + 1}`,
        cueLabel: (c && (c.title || c.cueLabel)) || "",
        narration: (c && c.narration) || "",
        triggerPhrase: (c && c.triggerPhrase) || "",
        nextTriggerPhrase: (c && c.nextTriggerPhrase) || "",
        mandatoryMs:
          c && typeof c.mandatoryMs === "number"
            ? c.mandatoryMs
            : c && typeof c.requiredRevealMs === "number"
              ? c.requiredRevealMs
              : 0,
        settleMode:
          c && c.settleMode
            ? c.settleMode
            : c && c.ambientPolicy && c.ambientPolicy !== "none"
              ? "ambient"
              : "still",
        seekCapability: Boolean(c && c.seekCapability)
      }));
    }
    if (typeof h.enterCue === "function") {
      const makeCuePayload = (ctx, settledOverride) => {
        const s = typeof ctx.step === "number" ? ctx.step : 0;
        const cueDef = (rawCues && rawCues[s]) || (Array.isArray(h.beats) && h.beats[s]) || {};
        return Object.assign({}, ctx, {
          cueIndex: s,
          cueId: cueDef.cueId || cueDef.id || `cue-${s}`,
          settled: typeof settledOverride === "boolean" ? settledOverride : Boolean(ctx.settled)
        });
      };
      if (typeof h.onEnter !== "function") {
        h.onEnter = (ctx) => h.enterCue(makeCuePayload(ctx));
      }
      if (typeof h.onStep !== "function") {
        h.onStep = (ctx) => h.enterCue(makeCuePayload(ctx));
      }
      if (typeof h.onSnapComplete !== "function") {
        h.onSnapComplete = (ctx) => {
          if (typeof h.finishReveal === "function") return h.finishReveal(makeCuePayload(ctx, true));
          return h.enterCue(makeCuePayload(ctx, true));
        };
      }
      if (typeof h.onReplayBeat !== "function") {
        h.onReplayBeat = (ctx) => {
          if (typeof h.replayCue === "function") return h.replayCue(makeCuePayload(ctx, false));
          return h.enterCue(makeCuePayload(ctx, false));
        };
      }
      if (typeof h.onReplay !== "function") {
        h.onReplay = (ctx) => h.enterCue(makeCuePayload(Object.assign({}, ctx, { step: 0 }), false));
      }
    }
    return h;
  }

  // Per-project scoped keys for Dual-Window Sync (BroadcastChannel + localStorage) & Reopen Resume
  const projectStorageKey = String(manifest.project_id || manifest.slug || window.location.pathname || "default")
    .replace(/[^a-zA-Z0-9_.:/-]/g, "_");
  const channelName = "cif-deck-sync:" + projectStorageKey;
  const storageStateKey = "cif-sync-state:" + projectStorageKey;
  const storageCmdKey = "cif-sync-cmd:" + projectStorageKey;
  const resumeStorageKey = "cif-resume:" + projectStorageKey;
  let syncChannel = null;
  let remoteStageConnected = false;
  let cmdSeq = 0;
  const seenCmdIds = [];
  let resumePromptData = null;
  let hasUserNavigated = false;
  let scriptFontSizePx = 18;
  if (!isPreviewEmbed && typeof BroadcastChannel !== "undefined") {
    try {
      syncChannel = new BroadcastChannel(channelName);
    } catch (_) {
      syncChannel = null;
    }
  }

  if (revealAllSteps) document.body.classList.add("cif-all-steps");
  if (reducedMotion) document.body.classList.add("cif-reduced-motion");
  if (String(manifest.profile || "").toUpperCase() === "FAST") {
    document.body.classList.add("cif-profile-fast");
  }
  document.body.setAttribute("data-cif-mode", experienceMode);
  document.body.setAttribute("data-cif-interactive", interactiveEnabled ? "on" : "off");
  if (window.CIFInteract && typeof window.CIFInteract.setEnabled === "function") {
    window.CIFInteract.setEnabled(interactiveEnabled);
  }
  if (isPreviewEmbed) {
    document.body.setAttribute("data-cif-preview", "1");
  }
  if (isPresenterConsoleRole) {
    document.body.setAttribute("data-cif-role", "presenter-console");
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function cancelPendingExit(notifyCancelled) {
    if (typeof pendingExitCancel === "function") {
      const fn = pendingExitCancel;
      pendingExitCancel = null;
      try { fn(); } catch (_) {}
      if (notifyCancelled) {
        const sid = scenes[currentIndex].getAttribute("data-scene-id") || "";
        window.dispatchEvent(new CustomEvent("cif:exitCancelled", { detail: { sceneId: sid, index: currentIndex } }));
      }
    }
  }

  function clearBeatTimers() {
    if (beatTimer !== null) {
      clearTimeout(beatTimer);
      beatTimer = null;
    }
    if (autoPlayTimer !== null) {
      clearTimeout(autoPlayTimer);
      autoPlayTimer = null;
    }
  }

  // Persistent Cross-Scene Narrative State Bus (window.CIFState)
  const prebootSubs =
    window.CIFState && Array.isArray(window.CIFState.__prebootSubs)
      ? window.CIFState.__prebootSubs.slice()
      : [];
  const stateStore = Object.assign(
    Object.create(null),
    window.CIFState && typeof window.CIFState.snapshot === "function"
      ? window.CIFState.snapshot()
      : {}
  );
  const stateListeners = new Set();
  const keyedListenerMap = new WeakMap();
  function syncDeclarativeStateDom() {
    document.querySelectorAll("[data-cif-state-text]").forEach((el) => {
      const key = el.getAttribute("data-cif-state-text");
      if (key && key in stateStore) {
        el.textContent = String(stateStore[key]);
      }
    });
  }
  const CIFState = {
    get(key, fallbackVal) {
      return key in stateStore ? stateStore[key] : fallbackVal;
    },
    set(key, val) {
      const prev = stateStore[key];
      stateStore[key] = val;
      syncDeclarativeStateDom();
      if (prev !== val) {
        stateListeners.forEach((fn) => {
          try { fn(key, val, { ...stateStore }); } catch (_) {}
        });
        window.dispatchEvent(
          new CustomEvent("cif:stateChanged", { detail: { key, value: val, state: { ...stateStore } } })
        );
        publishSyncState();
      }
      return val;
    },
    patch(obj) {
      if (!obj || typeof obj !== "object") return;
      Object.keys(obj).forEach((k) => CIFState.set(k, obj[k]));
    },
    snapshot() {
      return { ...stateStore };
    },
    reset(nextObj) {
      Object.keys(stateStore).forEach((k) => { delete stateStore[k]; });
      if (nextObj && typeof nextObj === "object") {
        Object.keys(nextObj).forEach((k) => { stateStore[k] = nextObj[k]; });
      }
      syncDeclarativeStateDom();
      stateListeners.forEach((fn) => {
        try { fn("*", null, { ...stateStore }); } catch (_) {}
      });
      window.dispatchEvent(new CustomEvent("cif:stateReset", { detail: { state: { ...stateStore } } }));
      publishSyncState();
    },
    subscribe(arg1, arg2) {
      // Backward-compatible: subscribe(fn) OR subscribe(keyOrKeys, fn) with deduplication (zero listener stacking)
      if (typeof arg1 === "function") {
        stateListeners.add(arg1);
        return () => stateListeners.delete(arg1);
      }
      if ((typeof arg1 === "string" || Array.isArray(arg1)) && typeof arg2 === "function") {
        const keys = (Array.isArray(arg1) ? arg1 : [arg1]).map(String).filter(Boolean);
        const keySet = new Set(keys);
        const sig = [...keySet].sort().join("|");
        let perFn = keyedListenerMap.get(arg2);
        if (!perFn) {
          perFn = new Map();
          keyedListenerMap.set(arg2, perFn);
        }
        let wrapped = perFn.get(sig);
        if (!wrapped) {
          wrapped = (changedKey, val, snap) => {
            if (changedKey === "*" || keySet.has(changedKey)) {
              arg2(changedKey, val, snap);
            }
          };
          perFn.set(sig, wrapped);
        }
        stateListeners.add(wrapped);
        return () => {
          stateListeners.delete(wrapped);
          perFn.delete(sig);
        };
      }
      return () => {};
    },
    listenerCount() {
      return stateListeners.size;
    }
  };
  prebootSubs.forEach(([a, b]) => {
    try { CIFState.subscribe(a, b); } catch (_) {}
  });
  window.CIFState = CIFState;

  // Build accessible live region + runtime UI
  const liveRegion = document.createElement("div");
  liveRegion.setAttribute("aria-live", "polite");
  liveRegion.style.cssText =
    "position:fixed;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0);";
  document.body.appendChild(liveRegion);

  const progressTrack = document.createElement("div");
  progressTrack.className = "cif-progress-track";
  progressTrack.innerHTML = '<div class="cif-progress-bar"></div>';
  document.body.appendChild(progressTrack);
  const progressBar = progressTrack.querySelector(".cif-progress-bar");

  // Compact Presenter Cockpit / Dock (decoupled Pause vs Reduced Motion, truthful Beat Pill, bilingual vi/en)
  const dock = document.createElement("nav");
  dock.className = "cif-dock";
  dock.setAttribute("aria-label", uiText("dockAria"));
  dock.innerHTML = [
    '<button type="button" data-act="prev" title="' + uiText("prev") + '">←</button>',
    '<span class="cif-counter" data-role="counter">1/' + scenes.length + "</span>",
    '<span class="cif-beat-pill" data-role="beat-pill" data-beat-state="COMPLETED">✓ Ready</span>',
    '<button type="button" data-act="next" title="' + uiText("next") + '">→</button>',
    '<button type="button" class="cif-dock-secondary" data-act="replay-beat" title="' + uiText("replayBeat") + '">↺B</button>',
    '<button type="button" class="cif-dock-secondary" data-act="replay" title="' + uiText("replay") + '">↺</button>',
    '<button type="button" class="cif-dock-secondary" data-act="pause" title="' + uiText("pause") + '" aria-pressed="false">⏸</button>',
    '<button type="button" class="cif-dock-secondary" data-act="reduced-motion" title="' + uiText("motion") + '" aria-pressed="false">M</button>',
    '<button type="button" class="cif-dock-secondary" data-act="overview" title="' + uiText("overview") + '">G</button>',
    '<button type="button" class="cif-dock-secondary" data-act="notes" title="' + uiText("notes") + '">N</button>',
    '<button type="button" class="cif-dock-secondary" data-act="review-mode" title="' + uiText("review") + '">Review</button>',
    '<button type="button" class="cif-dock-secondary" data-act="presenter-window" title="' + uiText("console") + '">↗</button>',
    '<button type="button" class="cif-dock-secondary" data-act="fullscreen" title="' + uiText("fullscreen") + '">⛶</button>',
    '<button type="button" class="cif-dock-secondary" data-act="help" title="' + uiText("help") + '" aria-pressed="false">?</button>',
    '<button type="button" data-act="collapse-dock" title="' + uiText("collapse") + '">▾</button>',
    '<button type="button" data-act="hide-chrome" title="' + uiText("hide") + '">⌄</button>'
  ].join("");
  document.body.appendChild(dock);

  // Compact Presenter Up-Next Cue Strip (visible ONLY in presenter mode; hidden in audience & single-beat FAST)
  const upNextStrip = document.createElement("div");
  upNextStrip.className = "cif-upnext-strip";
  upNextStrip.setAttribute("data-role", "upnext-preview");
  upNextStrip.setAttribute("aria-live", "polite");
  upNextStrip.hidden = true;
  upNextStrip.innerHTML =
    '<span class="cif-upnext-badge" data-upnext-badge>Sắp tới (→)</span>' +
    '<span class="cif-upnext-text" data-upnext-title>—</span>' +
    '<span class="cif-upnext-sub" data-upnext-sub></span>';
  document.body.appendChild(upNextStrip);

  // Non-intrusive Reopen Resume / Start-Over Banner (scoped strictly per project_id; NEVER hijacks clean Audience Mode)
  const resumeBanner = document.createElement("aside");
  resumeBanner.className = "cif-resume-banner";
  resumeBanner.setAttribute("aria-label", uiLang === "en" ? "Resume presentation" : "Tiếp tục bài trình chiếu");
  resumeBanner.innerHTML =
    '<span data-resume="text"></span>' +
    '<div style="display:flex;gap:8px;align-items:center;">' +
    '<button type="button" data-resume="go">' + (uiLang === "en" ? "Resume" : "Tiếp tục") + "</button>" +
    '<button type="button" data-resume="fresh">' + (uiLang === "en" ? "Start over" : "Xem từ đầu") + "</button>" +
    "</div>";
  document.body.appendChild(resumeBanner);

  // Fullscreen Auto-Hide & Bilingual Audience Wake Pill (F / F11 wasScreenMatch)
  function matchesScreenBounds() {
    if (!isWebProtocol || !window.screen || window.screen.width < 1200) return false;
    return Math.abs(window.innerWidth - window.screen.width) <= 16 &&
           Math.abs(window.innerHeight - window.screen.height) <= 16;
  }
  let wasScreenMatch = matchesScreenBounds();
  let isF11Fullscreen = false;
  function isFullscreenLike() {
    return Boolean(document.fullscreenElement) || isF11Fullscreen;
  }
  let fsAutoHideTimer = null;
  let pointerInsideDock = false;
  function clearFsAutoHide() {
    if (fsAutoHideTimer !== null) {
      clearTimeout(fsAutoHideTimer);
      fsAutoHideTimer = null;
    }
  }
  function scheduleFsAutoHide() {
    clearFsAutoHide();
    if (!isWebProtocol || isPresenterConsoleRole || isPreviewEmbed || revealAllSteps) return;
    if (!isFullscreenLike() || experienceMode !== "presenter" || chromeState !== "visible") return;
    if (pointerInsideDock || notesOpen || overviewOpen || helpOpen) return;
    fsAutoHideTimer = setTimeout(() => {
      fsAutoHideTimer = null;
      if (isFullscreenLike() && experienceMode === "presenter" && chromeState === "visible" &&
          !pointerInsideDock && !notesOpen && !overviewOpen && !helpOpen) {
        setChromeMode("hidden", false);
      }
    }, 5000);
  }
  dock.addEventListener("pointerenter", () => { pointerInsideDock = true; clearFsAutoHide(); });
  dock.addEventListener("pointerleave", () => { pointerInsideDock = false; scheduleFsAutoHide(); });

  const audienceWake = document.createElement("button");
  audienceWake.type = "button";
  audienceWake.className = "cif-audience-wake";
  audienceWake.setAttribute("aria-label", uiText("dockAria"));
  audienceWake.textContent = uiText("wakeChrome");
  audienceWake.hidden = true;
  document.body.appendChild(audienceWake);
  let wakeTimer = null;
  function hideWakePill() {
    if (wakeTimer !== null) {
      clearTimeout(wakeTimer);
      wakeTimer = null;
    }
    audienceWake.classList.remove("is-awake");
    audienceWake.hidden = true;
  }
  function pingWakePill() {
    if (!isWebProtocol || isPresenterConsoleRole || isPreviewEmbed || revealAllSteps) return;
    if (experienceMode === "review" || chromeState !== "hidden") {
      hideWakePill();
      return;
    }
    audienceWake.textContent = uiText("wakeChrome");
    audienceWake.hidden = false;
    audienceWake.classList.add("is-awake");
    if (wakeTimer !== null) clearTimeout(wakeTimer);
    wakeTimer = setTimeout(() => {
      wakeTimer = null;
      audienceWake.classList.remove("is-awake");
      setTimeout(() => {
        if (!audienceWake.classList.contains("is-awake")) audienceWake.hidden = true;
      }, 180);
    }, 1800);
  }
  audienceWake.addEventListener("click", (ev) => {
    ev.stopPropagation();
    hideWakePill();
    setChromeMode("visible", false);
    scheduleFsAutoHide();
  });
  if (isWebProtocol && !isPresenterConsoleRole && !isPreviewEmbed && !revealAllSteps) {
    let lastWakeMove = 0;
    window.addEventListener("pointermove", (ev) => {
      if (experienceMode === "review") return;
      if (chromeState === "visible") {
        if (isFullscreenLike() && !pointerInsideDock) scheduleFsAutoHide();
        return;
      }
      if (chromeState !== "hidden") return;
      const now = performance.now();
      if (now - lastWakeMove < 160) return;
      lastWakeMove = now;
      if (ev.clientY >= window.innerHeight - 68) pingWakePill();
    }, { passive: true });
    document.addEventListener("click", (ev) => {
      if (chromeState !== "hidden" || experienceMode === "review" || ev.button !== 0) return;
      const tgt = ev.target;
      if (tgt && tgt.closest && tgt.closest("button, a, input, select, textarea, [data-cif-action], [data-cif-target], .cif-dock")) return;
      if (ev.clientY >= window.innerHeight - 36 && Math.abs(ev.clientX - window.innerWidth * 0.5) <= 200) {
        hideWakePill();
        setChromeMode("visible", false);
        scheduleFsAutoHide();
      }
    });
  }

  // Director Review Mode UI (?mode=review or 'V')
  const reviewBar = document.createElement("header");
  reviewBar.className = "cif-review-bar";
  reviewBar.setAttribute("aria-label", "Thanh công cụ Review Đạo diễn");
  reviewBar.innerHTML = [
    '<div><strong>KHÔNG GIAN DUYỆT ĐẠO DIỄN</strong> · <span data-rv-title></span> <span data-rv-warn style="color:#FBBF24;margin-left:8px;"></span></div>',
    '<div style="display:flex;gap:6px;align-items:center;">',
    '<button type="button" data-rv-act="toggle-pin" title="Ghim nhận xét vào đúng cảnh & nhịp hiện tại">📌 Ghim nhận xét</button>',
    '<button type="button" data-rv-act="copy-address" title="Sao chép địa chỉ trạng thái để phản hồi">Sao chép vị trí</button>',
    '<button type="button" data-rv-act="preview-transition" title="Kiểm tra chuyển cảnh sang slide kế">Thử chuyển cảnh →</button>',
    '<button type="button" data-rv-act="exit-review" title="Trở về chế độ trình chiếu (V)">Đóng Review (V)</button>',
    "</div>"
  ].join("");
  document.body.appendChild(reviewBar);

  const reviewPinPanel = document.createElement("aside");
  reviewPinPanel.className = "cif-rv-pin-panel";
  reviewPinPanel.setAttribute("aria-label", "Ghim nhận xét tại cảnh & nhịp hiện tại");
  reviewPinPanel.innerHTML = [
    '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">',
    '<strong style="font-size:14px;">📌 Ghim góp ý cho AI Agent</strong>',
    '<button type="button" data-rv-pin-close style="background:none;border:none;color:#94A3B8;cursor:pointer;font-size:14px;">✕</button>',
    "</div>",
    '<div data-rv-pin-loc style="font-family:var(--cif-font-mono);font-size:11.5px;color:#7DD3FC;margin-bottom:8px;"></div>',
    '<textarea data-rv-pin-text rows="3" placeholder="Mô tả điều cần chỉnh ngay tại cảnh/nhịp này..." style="width:100%;background:#080C14;color:#F8FAFC;border:1px solid #2D3F59;border-radius:6px;padding:8px 10px;font-family:inherit;font-size:13px;margin-bottom:8px;"></textarea>',
    '<div style="display:flex;gap:8px;align-items:center;">',
    '<button type="button" data-rv-pin-copy style="background:#2563EB;border:1px solid #60A5FA;color:#fff;padding:6px 12px;border-radius:5px;font-size:12.5px;font-weight:600;cursor:pointer;">Sao chép gói góp ý</button>',
    '<span data-rv-pin-msg style="font-size:12px;color:#6EE7B7;"></span>',
    "</div>"
  ].join("");
  document.body.appendChild(reviewPinPanel);

  const reviewRail = document.createElement("aside");
  reviewRail.className = "cif-review-rail";
  reviewRail.setAttribute("aria-label", "Danh sách cảnh Review");
  document.body.appendChild(reviewRail);

  const reviewBottom = document.createElement("section");
  reviewBottom.className = "cif-review-bottom";
  reviewBottom.setAttribute("aria-label", "Kiểm soát Beat & Trạng thái trung gian");
  reviewBottom.innerHTML = [
    '<div class="cif-rv-beats-strip" data-rv-beats></div>',
    '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">',
    '<div style="display:flex;gap:6px;align-items:center;">',
    '<button type="button" data-rv-act="state-entry">Đầu nhịp (t=0)</button>',
    '<button type="button" data-rv-act="state-mid">Giữa nhịp (50%)</button>',
    '<button type="button" data-rv-act="state-settled">Ổn định cuối nhịp</button>',
    '<button type="button" data-rv-act="replay-beat">Phát lại nhịp</button>',
    '<button type="button" data-rv-act="pause">Tạm dừng / Tiếp</button>',
    "</div>",
    '<div style="display:flex;gap:8px;align-items:center;min-width:260px;">',
    '<input type="range" data-rv-scrub min="0" max="1000" value="0" style="width:160px;accent-color:#38BDF8;" aria-label="Thanh tua thời gian Beat" />',
    '<span data-rv-scrub-label style="color:#94A3B8;">0ms</span>',
    "</div>",
    '<code data-rv-addr style="color:#7DD3FC;font-size:11px;"></code>',
    "</div>"
  ].join("");
  document.body.appendChild(reviewBottom);

  // Standalone Dual-Window Presenter Console Root (?role=presenter-console) — v1.4 w/ Next-Beat Preview & Teleprompter
  const consoleRoot = document.createElement("main");
  consoleRoot.className = "cif-console-root";
  consoleRoot.setAttribute("aria-label", "Bảng điều khiển Diễn giả độc lập");
  consoleRoot.innerHTML = [
    '<div class="cif-console-topbar">',
    '<div><strong style="font-size:20px;" data-cs-deck></strong> <span style="color:#94A3B8;font-size:13.5px;margin-left:10px;" data-cs-sync-label>BẢNG ĐIỀU KHIỂN DIỄN GIẢ · MÀN HÌNH KHÁN GIẢ SẠCH</span></div>',
    '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">',
    '<button type="button" data-cs-act="open-audience" style="height:30px;padding:0 10px;font-size:12.5px;border-radius:6px;border:1px solid rgba(56,189,248,0.45);background:#0F172A;color:#7DD3FC;cursor:pointer;" title="Mở cửa sổ Sân khấu Khán giả sạch đồng bộ">Mở Sân khấu Khán giả ↗</button>',
    '<span style="font-size:14px;color:#CBD5E1;font-weight:600;" data-cs-pos>Cảnh 1 / 1</span>',
    '<div style="font-family:var(--cif-font-mono);font-size:26px;font-weight:700;color:#38BDF8;letter-spacing:0.03em;" data-cs-timer>00:00</div>',
    "</div>",
    "</div>",
    '<div class="cif-console-previews">',
    '<div class="cif-console-preview-card">',
    '<div class="cif-console-preview-label"><span style="color:#E2E8F0;">ĐANG CHIẾU TRÊN MÀN HÌNH KHÁN GIẢ</span><span data-cs-cur-caption style="color:#7DD3FC;"></span></div>',
    '<div class="cif-console-frame-wrap"><iframe data-cs-current-frame title="Xem trước cảnh đang chiếu"></iframe></div>',
    "</div>",
    '<div class="cif-console-preview-card">',
    '<div class="cif-console-preview-label"><span data-cs-next-heading>NHỊP / CẢNH KẾ TIẾP</span><span data-cs-next-caption style="color:#94A3B8;"></span></div>',
    '<div class="cif-console-frame-wrap"><iframe data-cs-next-frame title="Xem trước nhịp hoặc cảnh kế tiếp"></iframe><div class="cif-console-end-mask" data-cs-end-mask>Đã ở nhịp cuối cùng của bài trình chiếu</div></div>',
    "</div>",
    "</div>",
    '<div class="cif-console-grid">',
    '<div class="cif-console-card">',
    '<h2 style="margin:0 0 12px;font-size:25px;line-height:1.3;" data-cs-title></h2>',
    '<div style="display:flex;gap:10px;align-items:center;margin-bottom:14px;flex-wrap:wrap;">',
    '<span class="cif-beat-pill" style="font-size:13px;padding:4px 11px;" data-cs-pill data-beat-state="COMPLETED">✓ Sẵn sàng</span>',
    '<span style="font-size:14px;color:#CBD5E1;font-weight:600;" data-cs-remaining>Không còn nhịp chờ trong cảnh</span>',
    '<span style="font-size:14px;color:#FCD34D;font-weight:600;" data-cs-next-action></span>',
    "</div>",
    '<div style="padding:12px 15px;background:#090F1A;border-left:4px solid #38BDF8;border-radius:6px;margin-bottom:16px;font-size:15.5px;line-height:1.5;color:#F1F5F9;" data-cs-cue></div>',
    '<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">',
    '<button type="button" data-cs-act="prev">← Lùi lại</button>',
    '<button type="button" data-cs-act="next">Tiếp theo →</button>',
    '<button type="button" data-cs-act="snap" title="Hoàn tất ngay hiệu ứng đang chạy">Hoàn tất nhịp</button>',
    '<button type="button" data-cs-act="pause">⏸ Tạm dừng / Tiếp</button>',
    '<button type="button" data-cs-act="replay-beat">↺ Phát lại nhịp</button>',
    '<button type="button" data-cs-act="replay">↺ Phát lại cảnh</button>',
    '<button type="button" data-cs-act="skip-scene">Bỏ qua cảnh ⏭</button>',
    "</div>",
    '<div class="cif-con-interact-strip" data-cs-interact-strip style="margin-top:12px;"></div>',
    "</div>",
    '<div class="cif-console-card">',
    '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;gap:8px;">',
    '<span style="font-size:13px;font-weight:700;letter-spacing:0.05em;color:#93C5FD;text-transform:uppercase;">Lời diễn giả &amp; Nhịp sắp tới</span>',
    '<span style="display:flex;gap:4px;"><button type="button" data-font-delta="-2" style="padding:2px 8px;font-size:12px;">A−</button><button type="button" data-font-delta="2" style="padding:2px 8px;font-size:12px;">A+</button></span>',
    "</div>",
    '<div class="cif-cs-script-box">',
    '  <div class="cif-cs-now-say"><div class="cif-cs-kicker">Đang nói (Nhịp hiện tại)</div><div data-cs-now-say>—</div></div>',
    '  <div class="cif-cs-trigger-box"><div class="cif-cs-kicker">Điểm bấm → (Trigger)</div><div data-cs-trigger>—</div></div>',
    '  <div class="cif-cs-upnext-box"><div class="cif-cs-kicker">Sắp tới khi bấm →</div><div data-cs-upnext>—</div></div>',
    "</div>",
    '<details data-cs-full-details style="margin-top:8px;"><summary style="cursor:pointer;font-size:12.5px;color:#94A3B8;margin-bottom:6px;">Toàn bộ ghi chú cảnh</summary><div style="font-size:15.5px;line-height:1.62;white-space:pre-line;color:#E2E8F0;" data-cs-notes></div></details>',
    "</div>",
    "</div>"
  ].join("");
  document.body.appendChild(consoleRoot);

  let consolePreviewsBooted = false;
  let lastPreviewKey = "";
  let latestPreviewTargets = { curIdx: 0, curStep: 0, nextIdx: -1, nextStep: 0 };

  function pushPreviewFramePositions() {
    const curFrame = consoleRoot.querySelector("[data-cs-current-frame]");
    const nxtFrame = consoleRoot.querySelector("[data-cs-next-frame]");
    if (curFrame && curFrame.contentWindow) {
      curFrame.contentWindow.postMessage(
        { type: "cif:goToIndex", index: latestPreviewTargets.curIdx, step: latestPreviewTargets.curStep, settled: true },
        "*"
      );
    }
    if (nxtFrame && nxtFrame.contentWindow && latestPreviewTargets.nextIdx >= 0) {
      nxtFrame.contentWindow.postMessage(
        { type: "cif:goToIndex", index: latestPreviewTargets.nextIdx, step: latestPreviewTargets.nextStep, settled: true },
        "*"
      );
    }
  }

  function ensureConsolePreviewFrames() {
    if (!isPresenterConsoleRole || consolePreviewsBooted) return;
    consolePreviewsBooted = true;
    const base = new URL(window.location.href);
    base.searchParams.delete("role");
    base.searchParams.delete("presenter");
    base.searchParams.delete("mode");
    base.searchParams.set("chrome", "0");
    base.searchParams.set("reducedMotion", "1");
    base.searchParams.set("forceStage", "1");
    base.searchParams.set("previewRole", "1");
    base.hash = "";
    const curFrame = consoleRoot.querySelector("[data-cs-current-frame]");
    const nxtFrame = consoleRoot.querySelector("[data-cs-next-frame]");
    if (curFrame) {
      curFrame.addEventListener("load", pushPreviewFramePositions);
      curFrame.src = base.toString();
    }
    if (nxtFrame) {
      nxtFrame.addEventListener("load", pushPreviewFramePositions);
      nxtFrame.src = base.toString();
    }
  }

  function clearChromeTimers() {
    if (chromeTimer !== null) {
      clearTimeout(chromeTimer);
      chromeTimer = null;
    }
    if (chromeRaf !== null) {
      cancelAnimationFrame(chromeRaf);
      chromeRaf = null;
    }
  }

  function commitChromeHidden() {
    clearChromeTimers();
    chromeState = "hidden";
    if (helpOpen) toggleHelp(false);
    document.body.setAttribute("data-chrome-state", "hidden");
    document.body.classList.add("cif-hide-chrome");
    dock.hidden = true;
    dock.inert = true;
    dock.setAttribute("aria-hidden", "true");
    progressTrack.hidden = true;
    progressTrack.setAttribute("aria-hidden", "true");
    upNextStrip.hidden = true;
    resumeBanner.classList.remove("is-open");
    hideWakePill();
    clearFsAutoHide();
    syncAffordancePolicy();
    updateScale();
  }

  function commitChromeVisible() {
    clearChromeTimers();
    chromeState = "visible";
    document.body.classList.remove("cif-hide-chrome");
    dock.hidden = false;
    dock.inert = false;
    dock.removeAttribute("aria-hidden");
    progressTrack.hidden = false;
    progressTrack.removeAttribute("aria-hidden");
    document.body.setAttribute("data-chrome-state", "visible");
    hideWakePill();
    scheduleFsAutoHide();
    if (resumePromptData && experienceMode !== "autoplay" && !forceHiddenChrome && !revealAllSteps) {
      resumeBanner.classList.add("is-open");
    }
    syncAffordancePolicy();
    updateScale();
  }

  function setChromeMode(target, immediate) {
    const wantVisible = target === "visible" || target === true;
    clearChromeTimers();
    if (wantVisible) {
      if (experienceMode === "audience") {
        experienceMode = "presenter";
        document.body.setAttribute("data-cif-mode", "presenter");
      }
      if (chromeState === "visible") return;
      document.body.classList.remove("cif-hide-chrome");
      dock.hidden = false;
      dock.inert = false;
      dock.removeAttribute("aria-hidden");
      progressTrack.hidden = false;
      progressTrack.removeAttribute("aria-hidden");
      if (immediate || reducedMotion) {
        commitChromeVisible();
        return;
      }
      chromeState = "showing";
      document.body.setAttribute("data-chrome-state", "showing");
      void dock.offsetWidth;
      chromeRaf = requestAnimationFrame(() => {
        chromeRaf = null;
        commitChromeVisible();
      });
    } else {
      if (experienceMode === "presenter") {
        experienceMode = "audience";
        document.body.setAttribute("data-cif-mode", "audience");
      }
      if (chromeState === "hidden") return;
      if (document.activeElement && dock.contains(document.activeElement)) {
        try { document.activeElement.blur(); } catch (_) {}
      }
      dock.inert = true;
      dock.setAttribute("aria-hidden", "true");
      progressTrack.setAttribute("aria-hidden", "true");
      if (immediate || reducedMotion) {
        commitChromeHidden();
        return;
      }
      chromeState = "hiding";
      document.body.setAttribute("data-chrome-state", "hiding");
      chromeTimer = setTimeout(() => {
        if (chromeState === "hiding") commitChromeHidden();
      }, 170);
    }
  }

  function toggleChrome() {
    const isVisible = chromeState === "visible" || chromeState === "showing";
    setChromeMode(isVisible ? "hidden" : "visible", false);
  }

  function setMode(nextMode) {
    const allowed = ["audience", "presenter", "review", "autoplay"];
    if (!allowed.includes(nextMode)) return experienceMode;
    clearTimeout(autoPlayTimer);
    autoPlayTimer = null;
    experienceMode = nextMode;
    document.body.setAttribute("data-cif-mode", experienceMode);
    if (experienceMode === "audience") {
      commitChromeHidden();
    } else if (experienceMode === "presenter") {
      commitChromeVisible();
    } else if (experienceMode === "review") {
      commitChromeHidden();
      renderReviewWorkspace();
    } else if (experienceMode === "autoplay") {
      if (window.CIFInteract && typeof window.CIFInteract.cancelAllManipulations === "function") {
        window.CIFInteract.cancelAllManipulations("auto-mode");
      }
      commitChromeHidden();
      scheduleAutoPlayIfReady();
    }
    syncAffordancePolicy();
    updateScale();
    updateControlSurfaces();
    publishSyncState();
    return experienceMode;
  }

  const overview = document.createElement("section");
  overview.className = "cif-overview";
  overview.setAttribute("aria-label", "Tổng quan các cảnh trình chiếu");
  overview.innerHTML =
    '<div class="cif-overview-header">' +
    "<div><strong>" +
    escapeHtml(manifest.title || document.title) +
    '</strong> <span style="color:#94A3B8;margin-left:10px;font-size:13px;">Nhấn ESC hoặc G để đóng</span></div>' +
    '<button type="button" data-close-overview style="background:#334155;color:#fff;border:none;padding:6px 14px;border-radius:4px;cursor:pointer;">Đóng (ESC)</button>' +
    '</div><div class="cif-overview-grid"></div>';
  document.body.appendChild(overview);
  const overviewGrid = overview.querySelector(".cif-overview-grid");

  const notesDrawer = document.createElement("aside");
  notesDrawer.className = "cif-notes-drawer";
  notesDrawer.setAttribute("aria-label", "Ghi chú diễn giả");
  notesDrawer.innerHTML =
    '<div class="cif-notes-header">' +
    '<span data-notes-title>GHI CHÚ DIỄN GIẢ</span>' +
    '<span style="display:flex;gap:6px;align-items:center;">' +
    '<button type="button" data-font-delta="-2" style="padding:1px 6px;font-size:11.5px;border-radius:4px;border:1px solid #334155;background:#1E293B;color:#E2E8F0;cursor:pointer;">A−</button>' +
    '<button type="button" data-font-delta="2" style="padding:1px 6px;font-size:11.5px;border-radius:4px;border:1px solid #334155;background:#1E293B;color:#E2E8F0;cursor:pointer;">A+</button>' +
    '<span data-notes-timer>00:00</span>' +
    "</span>" +
    "</div>" +
    '<div class="cif-notes-next-cue" data-notes-next-cue></div>' +
    '<div class="cif-notes-sync-block" data-notes-sync></div>' +
    '<p class="cif-notes-body" data-notes-body></p>' +
    '<div class="cif-notes-sources" data-notes-sources></div>';
  document.body.appendChild(notesDrawer);

  let helpOpen = false;
  const podiumHelp = document.createElement("aside");
  podiumHelp.className = "cif-podium-help";
  podiumHelp.setAttribute("role", "dialog");
  podiumHelp.setAttribute("aria-label", "Hướng dẫn đứng trình bày");
  podiumHelp.innerHTML = [
    '<div class="cif-podium-help-head">',
    '<strong>Hướng dẫn nhanh khi đứng trình bày</strong>',
    '<button type="button" data-close-help style="background:#1E293B;color:#E2E8F0;border:1px solid #334155;border-radius:4px;padding:3px 9px;cursor:pointer;font-size:12px;">Đóng (ESC)</button>',
    "</div>",
    "<ul>",
    "<li><kbd>→ / Space</kbd><span>Mở nhịp tiếp theo hoặc chuyển cảnh (bấm sớm để hoàn tất ngay)</span></li>",
    "<li><kbd>←</kbd><span>Quay lại nhịp hoặc cảnh trước và khôi phục nhãn cũ</span></li>",
    "<li><kbd>N</kbd><span>Xem lời nói gợi ý của diễn giả và nội dung nhịp sắp tới</span></li>",
    "<li><kbd>M</kbd><span>Tắt/bật chuyển động (giữ đủ thông tin tĩnh dễ đọc)</span></li>",
    "<li><kbd>G / F</kbd><span>Mở bảng chọn nhanh toàn bài (G) hoặc toàn màn hình (F)</span></li>",
    "<li><kbd>H</kbd><span>Ẩn thanh điều khiển để màn chiếu khán giả sạch hoàn toàn</span></li>",
    "</ul>"
  ].join("");
  document.body.appendChild(podiumHelp);
  podiumHelp.querySelector("[data-close-help]").addEventListener("click", () => toggleHelp(false));

  function updateScale() {
    if (isPresenterConsoleRole) return;
    if (window.innerWidth < 760 && !isPreviewEmbed && !params.has("forceStage") && experienceMode !== "review") {
      document.body.classList.add("cif-reader-mode");
      return;
    }
    if (!readerMode) {
      document.body.classList.remove("cif-reader-mode");
    }
    if (experienceMode === "review") {
      const availW = Math.max(280, window.innerWidth - 256 - 24);
      const availH = Math.max(180, window.innerHeight - 46 - 108 - 24);
      const scale = Math.min(availW / STAGE_W, availH / STAGE_H);
      document.documentElement.style.setProperty("--cif-stage-scale", scale.toFixed(5));
      return;
    }
    const pad = isPreviewEmbed || chromeState === "hidden" || params.get("chrome") === "0" ? 0 : 16;
    const availW = Math.max(160, window.innerWidth - pad);
    const availH = Math.max(90, window.innerHeight - pad);
    const scale = Math.min(availW / STAGE_W, availH / STAGE_H);
    document.documentElement.style.setProperty("--cif-stage-scale", scale.toFixed(5));
  }

  function manageSceneMedia(activeScene) {
    scenes.forEach((scn) => {
      const mediaList = scn.querySelectorAll("video, audio");
      mediaList.forEach((m) => {
        if (scn === activeScene && !reducedMotion && !motionPaused) {
          if (m.hasAttribute("data-autoplay")) {
            m.play().catch(() => {});
          }
        } else {
          try { m.pause(); } catch (_) {}
        }
      });
    });
  }

  function getChapters() {
    const seen = new Map();
    const list = [];
    scenes.forEach((scn, idx) => {
      const meta = (manifest.scenes && manifest.scenes[idx]) || {};
      const ch = (meta.chapter || scn.getAttribute("data-chapter") || "").trim();
      if (ch && !seen.has(ch)) {
        const entry = {
          chapterIndex: list.length + 1,
          chapter: ch,
          startIndex: idx,
          sceneId: scn.getAttribute("data-scene-id") || meta.scene_id || "scn-" + (idx + 1)
        };
        seen.set(ch, entry);
        list.push(entry);
      }
    });
    return list;
  }

  function jumpToChapter(chapterNum) {
    const chapters = getChapters();
    const found = chapters.find((c) => c.chapterIndex === Number(chapterNum));
    if (!found) return false;
    goTo(found.startIndex, true, 0);
    return true;
  }

  function getMaxStep(sceneEl) {
    if (!sceneEl) return 0;
    const sid = sceneEl.getAttribute("data-scene-id") || "";
    const hooks = sceneHooks.get(sid);
    let hookMax = 0;
    if (hooks && Array.isArray(hooks.beats) && hooks.beats.length > 0) {
      hookMax = hooks.beats.length - 1;
    } else if (hooks && Array.isArray(hooks.cues) && hooks.cues.length > 0) {
      hookMax = hooks.cues.length - 1;
    }
    const idx = scenes.indexOf(sceneEl);
    const meta = (idx >= 0 && manifest.scenes && manifest.scenes[idx]) || {};
    const manifestCueMax = Array.isArray(meta.cues) && meta.cues.length > 0 ? meta.cues.length - 1 : 0;
    const stepNodes = Array.from(sceneEl.querySelectorAll("[data-step]"));
    const domMax =
      stepNodes.length === 0
        ? 0
        : Math.max(...stepNodes.map((n) => parseInt(n.getAttribute("data-step") || "1", 10)));
    return Math.max(hookMax, manifestCueMax, domMax);
  }

  function parseStructuredNotesByStep(rawNotes) {
    const map = new Map();
    const lines = String(rawNotes || "").split(/\r?\n/);
    let activeStep = -1;
    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line) continue;
      const m = line.match(/^\[(?:→\s*)?(?:Step|Cue|Nhịp|Beat)\s*(\d+)[^\]]*\](?::)?\s*(.*)$/iu);
      if (m) {
        activeStep = parseInt(m[1], 10);
        const rest = (m[2] || "").trim();
        const onMatch = line.match(/(?:on|khi\s+nói|điểm\s+bấm)\s*['"“]([^'"”]+)['"”]/iu);
        map.set(activeStep, {
          title: rest.slice(0, 80),
          narration: rest,
          triggerPhrase: onMatch ? onMatch[1].trim() : ""
        });
      } else if (activeStep >= 0) {
        const cur = map.get(activeStep);
        if (cur) {
          cur.narration = (cur.narration ? cur.narration + " " : "") + line.replace(/^["“]|["”]$/g, "");
        }
      }
    }
    return map;
  }

  function getCueDefinitionsForScene(idx) {
    const clampedIdx = Math.max(0, Math.min(scenes.length - 1, idx));
    const el = scenes[clampedIdx];
    const sid = (el && el.getAttribute("data-scene-id")) || ("slide-" + (clampedIdx + 1));
    const meta = (manifest.scenes && manifest.scenes[clampedIdx]) || {};
    const hooks = sceneHooks.get(sid);
    const maxStep = getMaxStep(el);
    const notesMap = parseStructuredNotesByStep(meta.speaker_notes || (el && el.getAttribute("data-notes")) || "");
    const manifestCues = Array.isArray(meta.cues) ? meta.cues : [];
    const hookBeats = hooks && Array.isArray(hooks.beats) ? hooks.beats : [];

    const defs = [];
    for (let s = 0; s <= maxStep; s++) {
      const hb = hookBeats[s] || null;
      const mc = manifestCues[s] || null;
      const nm = notesMap.get(s) || notesMap.get(s + 1 && maxStep > 0 && !notesMap.has(0) ? s + 1 : -1) || null;
      const stepEl = s > 0 && el ? el.querySelector(`[data-step="${s}"]`) : el;
      const domTitle = stepEl
        ? stepEl.getAttribute("data-cue-title") || stepEl.getAttribute("data-cue-label") || ""
        : "";
      const domNarration = stepEl ? stepEl.getAttribute("data-narration") || "" : "";
      const domTrigger = stepEl ? stepEl.getAttribute("data-trigger-phrase") || "" : "";

      let fallbackTitle = s === 0 ? (meta.title || sid) : `Nhịp ${s}/${maxStep}`;
      if (!domTitle && s > 0 && stepEl) {
        const heading = stepEl.querySelector("h1,h2,h3,strong,p");
        const sample = heading && heading.textContent ? heading.textContent.trim().slice(0, 56) : "";
        if (sample) fallbackTitle = sample;
      }

      defs.push({
        cueId: (hb && (hb.cueId || hb.id)) || (mc && (mc.cueId || mc.id)) || `cue-${s}`,
        sceneId: sid,
        step: s,
        title: (hb && (hb.title || hb.cueLabel)) || (mc && (mc.title || mc.cueLabel)) || domTitle || (nm && nm.title) || fallbackTitle,
        narration:
          (hb && hb.narration) ||
          (mc && mc.narration) ||
          domNarration ||
          (nm && nm.narration) ||
          (s === 0 ? (meta.main_message || "") : ""),
        triggerPhrase:
          (hb && hb.triggerPhrase) ||
          (mc && mc.triggerPhrase) ||
          domTrigger ||
          (nm && nm.triggerPhrase) ||
          "",
        nextTriggerPhrase: (hb && hb.nextTriggerPhrase) || (mc && mc.nextTriggerPhrase) || "",
        mandatoryMs:
          hb && typeof hb.mandatoryMs === "number"
            ? hb.mandatoryMs
            : mc && typeof mc.mandatoryMs === "number"
              ? mc.mandatoryMs
              : 0
      });
    }
    return defs;
  }

  function getUpNextPreview(idx = currentIndex, step = currentStep) {
    const cues = getCueDefinitionsForScene(idx);
    const maxStep = Math.max(0, cues.length - 1);
    if (!revealAllSteps && !reducedMotion && step < maxStep) {
      const nxt = cues[step + 1] || {};
      return {
        isEnd: false,
        isNextScene: false,
        targetIndex: idx,
        targetStep: step + 1,
        tag: (uiLang === "en" ? "Beat " : "Nhịp ") + (step + 1) + "/" + maxStep,
        title: nxt.title || ((uiLang === "en" ? "Beat " : "Nhịp ") + (step + 1)),
        previewSub: nxt.narration || nxt.triggerPhrase || "",
        triggerPhrase: (cues[step] && cues[step].triggerPhrase) || nxt.triggerPhrase || ""
      };
    }
    if (idx + 1 < scenes.length) {
      const nxtMeta = (manifest.scenes && manifest.scenes[idx + 1]) || {};
      const nxtCues = getCueDefinitionsForScene(idx + 1);
      const firstCue = nxtCues[0] || {};
      return {
        isEnd: false,
        isNextScene: true,
        targetIndex: idx + 1,
        targetStep: 0,
        tag: (uiLang === "en" ? "Scene " : "Cảnh ") + (idx + 2) + "/" + scenes.length,
        title: nxtMeta.title || firstCue.title || ((uiLang === "en" ? "Scene " : "Cảnh ") + (idx + 2)),
        previewSub: firstCue.narration || nxtMeta.main_message || "",
        triggerPhrase: (cues[step] && cues[step].triggerPhrase) || ""
      };
    }
    return {
      isEnd: true,
      isNextScene: false,
      targetIndex: -1,
      targetStep: 0,
      tag: uiLang === "en" ? "End" : "Cuối bài",
      title: uiLang === "en" ? "Final cue holding" : "Đã ở nhịp cuối của bài trình chiếu",
      previewSub: "",
      triggerPhrase: ""
    };
  }

  function getCueScriptSnapshot(idx = currentIndex, step = currentStep) {
    const cues = getCueDefinitionsForScene(idx);
    const cur = cues[Math.max(0, Math.min(cues.length - 1, step))] || {};
    const upNext = getUpNextPreview(idx, step);
    const meta = (manifest.scenes && manifest.scenes[idx]) || {};
    const el = scenes[idx];
    return {
      sceneId: cur.sceneId || (el && el.getAttribute("data-scene-id")) || "",
      sceneTitle: meta.title || cur.title || "",
      cueTitle: cur.title || meta.title || "",
      nowSpeaking: cur.narration || meta.main_message || "",
      triggerPhrase: cur.triggerPhrase || "",
      fullNotes: meta.speaker_notes || (el && el.getAttribute("data-notes")) || "",
      sources: Array.isArray(meta.sources) ? meta.sources : [],
      upNext
    };
  }

  function adjustScriptFont(delta) {
    scriptFontSizePx = Math.max(13, Math.min(28, scriptFontSizePx + Number(delta || 0)));
    document.documentElement.style.setProperty("--cif-script-size", scriptFontSizePx + "px");
  }

  function persistResumePosition() {
    if (isPreviewEmbed || isPresenterConsoleRole || revealAllSteps || experienceMode === "autoplay") return;
    if (resumePromptData && currentIndex === 0 && currentStep === 0) return;
    if (resumePromptData && (currentIndex > 0 || currentStep > 0)) {
      resumePromptData = null;
      resumeBanner.classList.remove("is-open");
    }
    try {
      if (currentIndex === 0 && currentStep === 0) {
        if (hasUserNavigated && !forceHiddenChrome) {
          localStorage.removeItem(resumeStorageKey);
        }
        return;
      }
      const cues = getCueDefinitionsForScene(currentIndex);
      const curCue = cues[currentStep] || {};
      const sid = (scenes[currentIndex] && scenes[currentIndex].getAttribute("data-scene-id")) || "";
      localStorage.setItem(
        resumeStorageKey,
        JSON.stringify({
          projectId: projectStorageKey,
          sceneId: sid,
          sceneIndex: currentIndex,
          step: currentStep,
          cueTitle: curCue.title || "",
          updatedAt: Date.now()
        })
      );
    } catch (_) {}
  }

  function clearResumePosition() {
    resumePromptData = null;
    resumeBanner.classList.remove("is-open");
    try {
      localStorage.removeItem(resumeStorageKey);
    } catch (_) {}
  }

  function getResumeState() {
    try {
      const raw = localStorage.getItem(resumeStorageKey);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  function resumeSavedPosition() {
    const saved = resumePromptData || getResumeState();
    resumePromptData = null;
    resumeBanner.classList.remove("is-open");
    if (!saved || !saved.sceneId) return false;
    const foundIdx = scenes.findIndex((s) => s.getAttribute("data-scene-id") === saved.sceneId);
    if (foundIdx < 0) return false;
    const maxS = getMaxStep(scenes[foundIdx]);
    const targetStep = Math.max(0, Math.min(maxS, Number(saved.step) || 0));
    if (isPresenterConsoleRole) {
      dispatchConsoleCommand("goTo", { index: foundIdx, step: targetStep, settled: true });
      return true;
    }
    goTo(foundIdx, true, targetStep, "cut", true);
    return true;
  }

  function checkResumeOnBoot() {
    if (window.location.hash || forceHiddenChrome || revealAllSteps || isPreviewEmbed || experienceMode === "autoplay") {
      return;
    }
    const saved = getResumeState();
    if (!saved || !saved.sceneId || (Number(saved.sceneIndex || 0) === 0 && Number(saved.step || 0) === 0)) {
      return;
    }
    const foundIdx = scenes.findIndex((s) => s.getAttribute("data-scene-id") === saved.sceneId);
    if (foundIdx < 0) return;
    resumePromptData = saved;
    const textEl = resumeBanner.querySelector('[data-resume="text"]');
    if (textEl) {
      const lbl = uiLang === "en"
        ? `Resume from your last position? (Scene ${foundIdx + 1}, Beat ${Number(saved.step) || 0}${saved.cueTitle ? ": " + saved.cueTitle : ""})`
        : `Tiếp tục từ vị trí lần trước? (Cảnh ${foundIdx + 1}, Nhịp ${Number(saved.step) || 0}${saved.cueTitle ? ": " + saved.cueTitle : ""})`;
      textEl.textContent = lbl;
    }
    if (chromeState === "visible" || isPresenterConsoleRole || experienceMode === "review") {
      resumeBanner.classList.add("is-open");
    }
  }

  function parseCameraSpec(raw) {
    if (!raw) return null;
    const parts = String(raw)
      .split(",")
      .map((x) => parseFloat(x.trim()));
    if (parts.length < 3 || parts.some((n) => Number.isNaN(n))) return null;
    return { tx: parts[0], ty: parts[1], scale: parts[2] };
  }

  function projectWorldPoint(wx, wy, cam = currentWorldSnapshot.camera) {
    const c = cam || { tx: 0, ty: 0, scale: 1 };
    const cx = STAGE_W * 0.5;
    const cy = STAGE_H * 0.5;
    return {
      x: Math.round(((wx - cx) * c.scale + cx + c.tx) * 100) / 100,
      y: Math.round(((wy - cy) * c.scale + cy + c.ty) * 100) / 100
    };
  }

  function parseXY(raw) {
    if (!raw) return null;
    const parts = String(raw).split(",").map((x) => parseFloat(x.trim()));
    if (parts.length < 2 || Number.isNaN(parts[0]) || Number.isNaN(parts[1])) return null;
    return { x: parts[0], y: parts[1] };
  }

  function syncWorldPins(sceneEl, camSpec) {
    if (!sceneEl) return;
    const normalizedCam = Array.isArray(camSpec)
      ? { tx: Number(camSpec[0]) || 0, ty: Number(camSpec[1]) || 0, scale: Number(camSpec[2]) || 1 }
      : camSpec;
    sceneEl.querySelectorAll("[data-world-pin]").forEach((el) => {
      const pt = parseXY(el.getAttribute("data-world-pin"));
      if (!pt) return;
      const proj = projectWorldPoint(pt.x, pt.y, normalizedCam);
      const tag = el.tagName.toLowerCase();
      if (tag === "circle" || tag === "ellipse") {
        el.setAttribute("cx", String(proj.x));
        el.setAttribute("cy", String(proj.y));
      } else if (el instanceof SVGElement) {
        el.setAttribute("transform", `translate(${proj.x}, ${proj.y})`);
      } else {
        el.style.position = "absolute";
        el.style.left = `${proj.x}px`;
        el.style.top = `${proj.y}px`;
      }
    });
    sceneEl.querySelectorAll("[data-world-target]").forEach((el) => {
      const pt = parseXY(el.getAttribute("data-world-target"));
      if (!pt) return;
      const proj = projectWorldPoint(pt.x, pt.y, normalizedCam);
      if (el.tagName.toLowerCase() === "line") {
        el.setAttribute("x2", String(proj.x));
        el.setAttribute("y2", String(proj.y));
      }
    });
    sceneEl.querySelectorAll("[data-world-from]").forEach((el) => {
      const pt = parseXY(el.getAttribute("data-world-from"));
      if (!pt) return;
      const proj = projectWorldPoint(pt.x, pt.y, normalizedCam);
      if (el.tagName.toLowerCase() === "line") {
        el.setAttribute("x1", String(proj.x));
        el.setAttribute("y1", String(proj.y));
      }
    });
  }

  function syncWorldStage(sceneEl, stepVal, instant = false) {
    if (!sceneEl) return;
    const localWorld = sceneEl.querySelector("[data-cif-world]");
    const targetWorld = localWorld || worldEl;
    const targetCam = localWorld
      ? localWorld.querySelector(".cif-world-camera")
      : (worldCam || sceneEl.querySelector(".cif-world-camera"));
    const hasPins = Boolean(sceneEl.querySelector("[data-world-pin],[data-world-target],[data-world-from]"));
    if (!targetWorld && !targetCam && !hasPins) return;
    const sid = sceneEl.getAttribute("data-scene-id") || "";
    let wState = sceneEl.getAttribute("data-world-state") || sid;
    let camSpec = parseCameraSpec(sceneEl.getAttribute("data-world-camera")) || { tx: 0, ty: 0, scale: 1 };
    const worldBg = sceneEl.getAttribute("data-world-bg");

    const effStep = revealAllSteps || reducedMotion ? 99 : stepVal;
    let bestReq = -1;
    // Support declarative data-step-camera="1:tx,ty,scale;2:tx,ty,scale" directly on <section>
    const stepCamAttr = sceneEl.getAttribute("data-step-camera");
    if (stepCamAttr) {
      stepCamAttr.split(";").forEach((entry) => {
        const kv = entry.split(":");
        if (kv.length !== 2) return;
        const req = parseInt(kv[0].trim(), 10);
        const parsed = parseCameraSpec(kv[1]);
        if (!Number.isNaN(req) && parsed && req <= effStep && req >= bestReq) {
          bestReq = req;
          camSpec = parsed;
        }
      });
    }

    const stepNodes = Array.from(sceneEl.querySelectorAll("[data-step]"));
    stepNodes.forEach((n) => {
      const req = parseInt(n.getAttribute("data-step") || "1", 10);
      if (req <= effStep && req >= bestReq) {
        const bCam = parseCameraSpec(n.getAttribute("data-beat-camera"));
        const bState = n.getAttribute("data-beat-world-state");
        if (bCam || bState) {
          bestReq = req;
          if (bCam) camSpec = bCam;
          if (bState) wState = bState;
        }
      }
    });

    const forceInstant = Boolean(instant || reducedMotion || revealAllSteps);
    if (targetWorld) {
      if (forceInstant) {
        targetWorld.classList.add("cif-world-instant");
      }
      targetWorld.setAttribute("data-active-world-state", wState);
      targetWorld.setAttribute("data-active-scene", sid);
      targetWorld.setAttribute("data-active-step", String(stepVal));
      if (worldBg) {
        targetWorld.style.backgroundColor = worldBg;
        stage.style.backgroundColor = worldBg;
      }
    }
    if (targetCam) {
      targetCam.style.transformOrigin = "center center";
      targetCam.style.transform =
        `translate3d(${camSpec.tx}px, ${camSpec.ty}px, 0) scale(${camSpec.scale})`;
    }
    syncWorldPins(sceneEl, camSpec);
    if (forceInstant && targetWorld) {
      void targetWorld.offsetWidth;
      requestAnimationFrame(() => targetWorld.classList.remove("cif-world-instant"));
    }

    currentWorldSnapshot = { worldState: wState, sceneId: sid, step: stepVal, camera: camSpec };
    window.dispatchEvent(
      new CustomEvent("cif:worldTransition", {
        detail: {
          sceneId: sid,
          index: currentIndex,
          step: stepVal,
          worldState: wState,
          camera: camSpec,
          instant: forceInstant
        }
      })
    );
  }

  function syncSteps(sceneEl, stepVal) {
    const stepNodes = Array.from(sceneEl.querySelectorAll("[data-step]"));
    const maxStep = getMaxStep(sceneEl);
    const isStaticMode = Boolean(revealAllSteps || reducedMotion);
    sceneEl.setAttribute("data-current-step", String(stepVal));
    stepNodes.forEach((n) => {
      const req = parseInt(n.getAttribute("data-step") || "1", 10);
      n.classList.toggle("is-step-visible", isStaticMode || req <= stepVal);
    });
    const retireNodes = Array.from(sceneEl.querySelectorAll("[data-retire-on-step]"));
    retireNodes.forEach((n) => {
      const retireAt = parseInt(n.getAttribute("data-retire-on-step") || "99", 10);
      const mode = (n.getAttribute("data-retire-mode") || "paced").toLowerCase();
      if (isStaticMode) {
        n.classList.remove("is-step-retired");
        n.classList.toggle("is-step-retired-static", mode === "always");
      } else {
        n.classList.remove("is-step-retired-static");
        n.classList.toggle("is-step-retired", stepVal >= retireAt);
      }
    });
    if (worldEl && sceneEl === scenes[currentIndex]) {
      syncWorldStage(sceneEl, stepVal, false);
    }
    return maxStep;
  }

  function parseCssMaxMs(el) {
    const cs = getComputedStyle(el);
    const parseList = (raw) =>
      String(raw || "0s")
        .split(",")
        .map((t) => {
          const s = t.trim();
          if (s.endsWith("ms")) return parseFloat(s) || 0;
          if (s.endsWith("s")) return (parseFloat(s) || 0) * 1000;
          return 0;
        });
    const tDurs = parseList(cs.transitionDuration);
    const tDels = parseList(cs.transitionDelay);
    const aDurs = parseList(cs.animationDuration);
    const aDels = parseList(cs.animationDelay);
    const tMax = Math.max(0, ...tDurs.map((d, i) => (d > 0 ? d + (tDels[i % tDels.length] || 0) : 0)));
    const aMax = Math.max(0, ...aDurs.map((d, i) => (d > 0 ? d + (aDels[i % aDels.length] || 0) : 0)));
    return Math.round(Math.max(tMax, aMax));
  }

  function resolveBeatSpec(sceneEl, stepIdx) {
    const sid = sceneEl.getAttribute("data-scene-id") || "";
    const hooks = sceneHooks.get(sid);
    const hookBeat = hooks && Array.isArray(hooks.beats) ? hooks.beats[stepIdx] : null;
    const stepNodes = Array.from(sceneEl.querySelectorAll(`[data-step="${stepIdx}"]`));
    const primaryNode = stepNodes[0] || (stepIdx === 0 ? sceneEl : null);

    const attrMs = primaryNode ? parseInt(primaryNode.getAttribute("data-beat-ms") || "0", 10) : 0;
    const attrSettle = primaryNode ? primaryNode.getAttribute("data-settle-mode") : null;
    const attrClass = primaryNode ? primaryNode.getAttribute("data-motion-class") : null;
    const attrCue = primaryNode ? primaryNode.getAttribute("data-cue-label") : null;

    let autoCssMs = 0;
    if (!hookBeat && !attrMs && stepIdx > 0 && stepNodes.length > 0 && !reducedMotion && !revealAllSteps) {
      autoCssMs = Math.max(0, ...stepNodes.map(parseCssMaxMs));
    }

    const hasExplicitMandatory = Boolean((hookBeat && hookBeat.mandatoryMs > 0) || attrMs > 0);
    const mandatoryMs = hookBeat && typeof hookBeat.mandatoryMs === "number"
      ? hookBeat.mandatoryMs
      : attrMs > 0
        ? attrMs
        : autoCssMs;

    const settleMode =
      (hookBeat && hookBeat.settleMode) ||
      attrSettle ||
      "still";

    const motionClass =
      (hookBeat && hookBeat.motionClass) ||
      attrClass ||
      (mandatoryMs === 0 ? (settleMode === "ambient" ? "ambient" : "stillness") : settleMode === "ambient" ? "ambient" : "finite");

    const seekCapability = hooks
      ? Boolean(typeof hooks.onSeek === "function" || hooks.seekCapability === true || (hookBeat && hookBeat.seekCapability === true))
      : true;

    return {
      id: (hookBeat && hookBeat.id) || `beat-${stepIdx}`,
      mandatoryMs: Math.max(0, mandatoryMs),
      hasExplicitMandatory,
      settleMode: settleMode === "ambient" ? "ambient" : "still",
      motionClass,
      cueLabel: (hookBeat && hookBeat.cueLabel) || attrCue || "",
      seekCapability
    };
  }

  function getElapsedBeatMs() {
    if (beatState === "COMPLETED" || beatState === "HOLDING") {
      return currentBeatSpec.mandatoryMs;
    }
    if (beatState === "PAUSED") {
      return Math.min(currentBeatSpec.mandatoryMs, Math.round(beatElapsedPrior));
    }
    if (beatState === "PLAYING") {
      const live = beatElapsedPrior + (performance.now() - beatStartedAt);
      return Math.min(currentBeatSpec.mandatoryMs || Math.round(live), Math.max(0, Math.round(live)));
    }
    return 0;
  }

  function computeNextAction() {
    if (pendingExitCancel || beatState === "EXITING") return "FAST_CUT_EXIT";
    const maxStep = getMaxStep(scenes[currentIndex]);
    if (beatState === "PLAYING") {
      if (advancePolicy === "snap-all" || (advancePolicy === "snap" && currentBeatSpec.hasExplicitMandatory)) {
        return "SNAP_COMPLETE";
      }
      if (advancePolicy === "guard" && currentBeatSpec.hasExplicitMandatory) {
        return "WAIT_GUARD";
      }
    }
    if (!revealAllSteps && !reducedMotion && currentStep < maxStep) return "NEXT_BEAT";
    if (currentIndex + 1 < scenes.length) return "NEXT_SCENE";
    return "END_OF_DECK";
  }

  function getBeatStateSnapshot() {
    const activeScene = scenes[currentIndex];
    const sceneId = activeScene ? activeScene.getAttribute("data-scene-id") || "" : "";
    const maxStep = getMaxStep(activeScene);
    const remainingBeats = revealAllSteps || reducedMotion ? 0 : Math.max(0, maxStep - currentStep);
    const nextAction = computeNextAction();
    const canAdvance =
      beatState === "HOLDING" ||
      beatState === "COMPLETED" ||
      beatState === "READY" ||
      beatState === "PAUSED" ||
      beatState === "FAILED" ||
      nextAction === "NEXT_BEAT" ||
      nextAction === "NEXT_SCENE";
    const tel = window.__CIF_TELEMETRY__;
    const gpuSleeping = tel ? performance.now() - tel.getLastRafTs() > 120 : true;
    return {
      sceneId,
      index: currentIndex,
      totalScenes: scenes.length,
      step: currentStep,
      maxStep,
      remainingBeats,
      beatId: currentBeatSpec.id,
      state: beatState,
      motionClass: currentBeatSpec.motionClass,
      settleMode: currentBeatSpec.settleMode,
      elapsedMs: getElapsedBeatMs(),
      mandatoryMs: currentBeatSpec.mandatoryMs,
      canAdvance: beatState !== "PLAYING" && beatState !== "EXITING" ? true : canAdvance && !currentBeatSpec.hasExplicitMandatory && advancePolicy === "immediate",
      readyForPresenter: beatState === "HOLDING" || beatState === "COMPLETED",
      isAmbient: beatState === "HOLDING" && currentBeatSpec.settleMode === "ambient",
      seekCapability: currentBeatSpec.seekCapability,
      cueLabel: currentBeatSpec.cueLabel,
      nextAction,
      mode: experienceMode,
      advancePolicy,
      gpuSleeping
    };
  }

  // Refine canAdvance strictly: PLAYING is false; HOLDING/COMPLETED/READY/PAUSED/FAILED is true
  function getAuthoritativeBeatState() {
    const snap = getBeatStateSnapshot();
    snap.canAdvance =
      beatState === "HOLDING" ||
      beatState === "COMPLETED" ||
      beatState === "READY" ||
      beatState === "PAUSED" ||
      beatState === "INTERRUPTED" ||
      beatState === "FAILED";
    return snap;
  }

  function scheduleAutoPlayIfReady() {
    clearTimeout(autoPlayTimer);
    autoPlayTimer = null;
    if (experienceMode !== "autoplay" || motionPaused) return;
    if (beatState !== "HOLDING" && beatState !== "COMPLETED") return;
    const gen = navGeneration;
    autoPlayTimer = setTimeout(() => {
      if (gen !== navGeneration || experienceMode !== "autoplay" || motionPaused) return;
      const maxStep = getMaxStep(scenes[currentIndex]);
      if (currentStep < maxStep || currentIndex + 1 < scenes.length) {
        stepNext({ force: true });
      }
    }, 1600);
  }

  function transitionBeatState(nextState, extra = {}) {
    const prevState = beatState;
    beatState = nextState;
    const detail = { ...getAuthoritativeBeatState(), prevState, ...extra };
    updateControlSurfaces();
    window.dispatchEvent(new CustomEvent("cif:beatStateChanged", { detail }));
    if ((nextState === "HOLDING" || nextState === "COMPLETED") && prevState !== nextState) {
      window.dispatchEvent(
        new CustomEvent("cif:beatCompleted", {
          detail: {
            sceneId: detail.sceneId,
            index: detail.index,
            step: detail.step,
            beatId: detail.beatId,
            settleMode: detail.settleMode,
            state: nextState
          }
        })
      );
      scheduleAutoPlayIfReady();
    }
    notifyParentFrame();
    publishSyncState();
  }

  function startBeatLifecycle(sceneEl, stepIdx, opts = {}) {
    clearBeatTimers();
    const gen = navGeneration;
    currentBeatSpec = resolveBeatSpec(sceneEl, stepIdx);
    beatElapsedPrior = 0;
    beatStartedAt = performance.now();

    if (opts.settled || reducedMotion || revealAllSteps || currentBeatSpec.mandatoryMs <= 0) {
      beatElapsedPrior = currentBeatSpec.mandatoryMs;
      transitionBeatState("READY");
      const targetSettled =
        !reducedMotion && currentBeatSpec.settleMode === "ambient" ? "HOLDING" : "COMPLETED";
      transitionBeatState(targetSettled);
      return;
    }

    transitionBeatState("READY");
    if (motionPaused) {
      prePauseBeatState = "PLAYING";
      transitionBeatState("PAUSED");
      return;
    }

    transitionBeatState("PLAYING");

    const settleTarget = currentBeatSpec.settleMode === "ambient" ? "HOLDING" : "COMPLETED";
    const finishIfCurrent = () => {
      if (gen !== navGeneration || beatState !== "PLAYING") return;
      clearBeatTimers();
      beatElapsedPrior = currentBeatSpec.mandatoryMs;
      transitionBeatState(settleTarget);
    };

    // Listen to real CSS transitionend/animationend on declarative [data-step] nodes when applicable
    const sid = sceneEl.getAttribute("data-scene-id") || "";
    if (!sceneHooks.has(sid) && stepIdx > 0) {
      const stepNodes = Array.from(sceneEl.querySelectorAll(`[data-step="${stepIdx}"]`));
      if (stepNodes.length > 0) {
        let remaining = stepNodes.length;
        const onEnd = (ev) => {
          if (!stepNodes.includes(ev.target)) return;
          ev.target.removeEventListener("transitionend", onEnd);
          ev.target.removeEventListener("animationend", onEnd);
          remaining--;
          if (remaining <= 0) finishIfCurrent();
        };
        stepNodes.forEach((n) => {
          n.addEventListener("transitionend", onEnd);
          n.addEventListener("animationend", onEnd);
        });
      }
    }

    beatTimer = setTimeout(finishIfCurrent, currentBeatSpec.mandatoryMs + 25);
  }

  function buildHookContext(sceneEl, stepIdx, extra = {}) {
    const gen = navGeneration;
    const sceneId = sceneEl.getAttribute("data-scene-id") || "";
    return {
      sceneId,
      index: currentIndex,
      sceneEl,
      step: stepIdx,
      state: CIFState.snapshot(),
      reducedMotion,
      completeBeat(settleOverride) {
        if (gen !== navGeneration) return;
        clearBeatTimers();
        const mode = settleOverride || currentBeatSpec.settleMode;
        beatElapsedPrior = currentBeatSpec.mandatoryMs;
        transitionBeatState(mode === "ambient" && !reducedMotion ? "HOLDING" : "COMPLETED");
      },
      reportBeatState(stateName, info) {
        if (gen !== navGeneration) return;
        if (stateName === "HOLDING" || stateName === "COMPLETED") clearBeatTimers();
        transitionBeatState(stateName, info || {});
      },
      ...extra
    };
  }

  function invokeHook(sceneEl, hookName, payload) {
    if (!sceneEl) return undefined;
    const sid = sceneEl.getAttribute("data-scene-id") || "";
    const hooks = sceneHooks.get(sid);
    if (hooks && typeof hooks[hookName] === "function") {
      try {
        const res = hooks[hookName](payload);
        if (res && typeof res.then === "function" && (hookName === "onEnter" || hookName === "onStep")) {
          const gen = navGeneration;
          res.then(
            () => {
              if (gen === navGeneration && beatState === "PLAYING") {
                clearBeatTimers();
                transitionBeatState(currentBeatSpec.settleMode === "ambient" ? "HOLDING" : "COMPLETED");
              }
            },
            (err) => {
              if (gen === navGeneration) {
                clearBeatTimers();
                transitionBeatState("FAILED", { error: String(err && err.message ? err.message : err) });
              }
            }
          );
        }
        return res;
      } catch (err) {
        clearBeatTimers();
        transitionBeatState("FAILED", { error: String(err && err.message ? err.message : err) });
      }
    }
    return undefined;
  }

  function formatBeatPillLabel(snap) {
    if (snap.state === "PLAYING") return "▶ Playing";
    if (snap.state === "HOLDING") return "✦ Ready (Ambient)";
    if (snap.state === "COMPLETED") return "✓ Ready";
    if (snap.state === "PAUSED") return "⏸ Paused";
    if (snap.state === "EXITING") return "⇄ Transition";
    if (snap.state === "FAILED") return "⚠ Degraded (Ready)";
    return "● Ready";
  }

  function getReviewAddress() {
    const activeScene = scenes[currentIndex];
    const sid = activeScene ? activeScene.getAttribute("data-scene-id") || "scn-01" : "scn-01";
    const phase = beatState === "PLAYING" ? "playing" : "settled";
    return `#scene=${encodeURIComponent(sid)}&step=${currentStep}&phase=${phase}`;
  }

  function updateControlSurfaces() {
    const activeScene = scenes[currentIndex];
    if (!activeScene) return;
    const snap = getAuthoritativeBeatState();
    const meta = (manifest.scenes && manifest.scenes[currentIndex]) || {};

    // 1. Dock Counter, Beat Pill, Next Intent & Split Pause / Reduced-Motion buttons
    const counterEl = dock.querySelector('[data-role="counter"]');
    if (counterEl) {
      const beatTag =
        snap.maxStep > 0 && !revealAllSteps
          ? ` <span class="cif-counter-beat" style="color:#94A3B8;">· ${Math.min(snap.step, snap.maxStep)}/${snap.maxStep} (${snap.remainingBeats} left)</span>`
          : "";
      counterEl.innerHTML = `${snap.index + 1}/${snap.totalScenes}${beatTag}`;
    }

    const pillEl = dock.querySelector('[data-role="beat-pill"]');
    if (pillEl) {
      pillEl.setAttribute("data-beat-state", snap.state);
      pillEl.textContent = formatBeatPillLabel(snap);
    }

    const nextBtn = dock.querySelector('[data-act="next"]');
    if (nextBtn) {
      nextBtn.setAttribute("data-next-intent", snap.nextAction);
      nextBtn.title =
        snap.nextAction === "SNAP_COMPLETE"
          ? "Hoàn tất ngay hiệu ứng hiện tại (→)"
          : snap.nextAction === "NEXT_BEAT"
            ? "Chuyển sang Beat tiếp theo (→)"
            : snap.nextAction === "NEXT_SCENE"
              ? "Chuyển sang Cảnh tiếp theo (→)"
              : "Cuối bài trình chiếu";
    }

    const pauseBtn = dock.querySelector('[data-act="pause"]');
    if (pauseBtn) {
      pauseBtn.setAttribute("aria-pressed", String(motionPaused));
      pauseBtn.textContent = motionPaused ? "▶" : "⏸";
    }
    const rmBtn = dock.querySelector('[data-act="reduced-motion"]');
    if (rmBtn) {
      rmBtn.setAttribute("aria-pressed", String(reducedMotion));
    }

    // 1b. Compact Presenter Up-Next Strip (hidden in Audience mode & single-beat FAST)
    const scriptSnap = getCueScriptSnapshot(currentIndex, currentStep);
    const upNext = scriptSnap.upNext;
    const isFastSimple = String(manifest.profile || "").toUpperCase() === "FAST" && snap.maxStep === 0;
    const showUpNext =
      experienceMode === "presenter" &&
      chromeState === "visible" &&
      !dockCollapsed &&
      !isPresenterConsoleRole &&
      !isPreviewEmbed &&
      !revealAllSteps &&
      !isFastSimple;
    upNextStrip.hidden = !showUpNext;
    if (showUpNext) {
      const badgeEl = upNextStrip.querySelector("[data-upnext-badge]");
      const titleEl = upNextStrip.querySelector("[data-upnext-title]");
      const subEl = upNextStrip.querySelector("[data-upnext-sub]");
      if (badgeEl) {
        badgeEl.textContent = upNext.isEnd ? (uiLang === "en" ? "End" : "Cuối bài") : `${uiLang === "en" ? "Up next" : "Sắp tới"} (→) · ${upNext.tag}`;
      }
      if (titleEl) {
        titleEl.textContent = upNext.title || "";
      }
      if (subEl) {
        const hint = scriptSnap.triggerPhrase
          ? `Khi nói: “${scriptSnap.triggerPhrase.slice(0, 56)}”`
          : upNext.previewSub
            ? `— ${upNext.previewSub.slice(0, 68)}`
            : "";
        subEl.textContent = hint;
      }
    }

    persistResumePosition();
    if (notesOpen) updateNotes();

    // 2. Review Workspace updates
    if (experienceMode === "review") {
      reviewBar.querySelector("[data-rv-title]").textContent =
        `${snap.index + 1}/${snap.totalScenes} · ${snap.sceneId} · Beat ${snap.step}/${snap.maxStep} [${snap.state}]`;
      reviewBar.querySelector("[data-rv-warn]").textContent = lastAddressWarning
        ? `⚠ Không tìm thấy '${lastAddressWarning.requested}' — đã chuyển về cảnh hợp lệ`
        : "";
      reviewBottom.querySelector("[data-rv-addr]").textContent = getReviewAddress();

      const midBtn = reviewBottom.querySelector('[data-rv-act="state-mid"]');
      const scrubInput = reviewBottom.querySelector("[data-rv-scrub]");
      const scrubLabel = reviewBottom.querySelector("[data-rv-scrub-label]");
      const canScrub = snap.seekCapability && snap.mandatoryMs > 0;
      if (midBtn) midBtn.disabled = !canScrub;
      if (scrubInput) {
        scrubInput.disabled = !canScrub;
        scrubInput.max = String(Math.max(100, snap.mandatoryMs || 1000));
        scrubInput.value = String(snap.elapsedMs);
      }
      if (scrubLabel) {
        scrubLabel.textContent = snap.seekCapability
          ? snap.mandatoryMs > 0
            ? `${snap.elapsedMs}/${snap.mandatoryMs}ms`
            : "Static (0ms)"
          : "Seek unavailable (discrete states)";
      }

      const beatsWrap = reviewBottom.querySelector("[data-rv-beats]");
      if (beatsWrap) {
        beatsWrap.innerHTML = "";
        for (let b = 0; b <= snap.maxStep; b++) {
          const chip = document.createElement("button");
          chip.type = "button";
          chip.className = "cif-rv-beat-chip" + (b === snap.step ? " is-active" : "");
          const bSpec = resolveBeatSpec(activeScene, b);
          chip.textContent = `Beat ${b}${bSpec.cueLabel ? ": " + bSpec.cueLabel.slice(0, 22) : ""}`;
          chip.addEventListener("click", () => {
            goTo(currentIndex, true, b, "cut", true);
          });
          beatsWrap.appendChild(chip);
        }
      }
      reviewRail.querySelectorAll(".cif-rv-scene-btn").forEach((b, i) => {
        b.classList.toggle("is-active", i === currentIndex);
      });
    }

    // 3. Standalone Presenter Console (if self-hosted in same window)
    if (isPresenterConsoleRole) {
      renderPresenterConsolePayload({
        deckTitle: manifest.title || document.title,
        sceneTitle: meta.title || snap.sceneId,
        speakerNotes: meta.speaker_notes || activeScene.getAttribute("data-notes") || "",
        beat: snap,
        script: scriptSnap,
        upNext,
        interactiveEnabled,
        interaction: getInteractionState()
      });
    }
  }

  function renderReviewWorkspace() {
    reviewRail.innerHTML = "";
    scenes.forEach((scn, idx) => {
      const meta = (manifest.scenes && manifest.scenes[idx]) || {};
      const sid = scn.getAttribute("data-scene-id") || meta.scene_id || "scn-" + (idx + 1);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cif-rv-scene-btn" + (idx === currentIndex ? " is-active" : "");
      btn.innerHTML =
        `<div style="font-family:var(--cif-font-mono);font-size:10.5px;color:#94A3B8;">${idx + 1}. ${escapeHtml(sid)}</div>` +
        `<div style="font-weight:600;margin-top:2px;">${escapeHtml(meta.title || sid)}</div>`;
      btn.addEventListener("click", () => goTo(idx, true, 0, "cut", true));
      reviewRail.appendChild(btn);
    });
    updateControlSurfaces();
  }

  function formatHumanConsoleBeatLabel(snap) {
    if (snap.state === "PLAYING") return "▶ Đang diễn hoạt nhịp";
    if (snap.state === "HOLDING") return "✦ Sẵn sàng · Nền sống động";
    if (snap.state === "COMPLETED") return "✓ Sẵn sàng chuyển tiếp";
    if (snap.state === "PAUSED") return "⏸ Đang tạm dừng";
    if (snap.state === "EXITING") return "⇄ Đang chuyển cảnh";
    if (snap.state === "FAILED") return "⚠ Chế độ dự phòng (Sẵn sàng)";
    return "✓ Sẵn sàng";
  }

  function formatHumanNextAction(action) {
    if (action === "SNAP_COMPLETE") return "Nhấp Tiếp theo → Hoàn tất ngay hiệu ứng hiện tại";
    if (action === "WAIT_GUARD") return "Đang khóa nhịp bắt buộc — chờ hiệu ứng hoàn tất";
    if (action === "NEXT_BEAT") return "Nhấp Tiếp theo → Mở nhịp kế tiếp trong cảnh";
    if (action === "NEXT_SCENE") return "Nhấp Tiếp theo → Chuyển sang cảnh kế tiếp";
    if (action === "FAST_CUT_EXIT") return "Nhấp Tiếp theo → Chuyển nhanh sang cảnh kế";
    return "Đã ở nhịp cuối của bài trình chiếu";
  }

  // =========================================================================
  // OPTION B+ INTERACTION INTELLIGENCE BRIDGE & WEBGL LIFECYCLE GUARD (v1.3.0)
  // =========================================================================
  const EMPTY_INTERACTION_STATE = Object.freeze({
    supported: false,
    level: "L2",
    maturity: null,
    policy: "NONE",
    exitPolicy: null,
    state: "NONE",
    canonicalState: "NONE",
    dirty: false,
    executing: false,
    revision: 0,
    lastFeedback: null,
    actions: Object.freeze([]),
    actionLog: Object.freeze([])
  });
  let continuousInteractTimer = null;

  function syncAffordancePolicy() {
    if (isPresenterConsoleRole || !stage) return;
    let policy = "presenter";
    if (!interactiveEnabled) policy = "disabled";
    else if (experienceMode === "autoplay") policy = "auto";
    else if (experienceMode === "review") policy = "review";
    else if (chromeState === "hidden" || forceHiddenChrome) policy = "audience";
    stage.setAttribute("data-cif-affordance-policy", policy);
  }

  function getCurrentSceneId() {
    const sc = scenes[currentIndex];
    return (sc && sc.getAttribute("data-scene-id")) || "";
  }

  function getActiveInteractionContract(sceneIdOverride) {
    if (!interactiveEnabled) return null;
    const sid = sceneIdOverride || getCurrentSceneId();
    const hooks = sceneHooks.get(sid);
    return hooks && hooks.interaction && typeof hooks.interaction === "object" ? hooks.interaction : null;
  }

  function getInteractionState() {
    const ic = getActiveInteractionContract();
    if (!ic) return EMPTY_INTERACTION_STATE;
    try {
      const snap = typeof ic.getSnapshot === "function" ? ic.getSnapshot() : {};
      const actions = typeof ic.getActions === "function"
        ? ic.getActions(currentStep)
        : (Array.isArray(ic.actions) ? ic.actions : []);
      const log = typeof ic.getLog === "function" ? ic.getLog() : [];
      const guidance = typeof ic.getGuidance === "function" ? (ic.getGuidance(currentStep) || null) : null;
      return {
        supported: ic.policy !== "NON_INTERACTIVE_INTENTIONAL",
        level: ic.level || "L3",
        maturity: ic.maturity || "R4",
        policy: ic.policy || "CONTEXTUAL_OPTIONAL",
        exitPolicy: ic.exitPolicy || "restore-canonical",
        state: snap.state || "IDLE",
        canonicalState: snap.canonicalState || "IDLE",
        params: snap.params || {},
        dirty: Boolean(snap.dirty),
        executing: Boolean(snap.executing),
        revision: Number(snap.revision) || 0,
        lastFeedback: snap.lastFeedback || null,
        guidance,
        actions: Array.isArray(actions) ? actions : [],
        actionLog: Array.isArray(log) ? log.slice(-24) : []
      };
    } catch (err) {
      return {
        supported: false,
        level: ic.level || "L3",
        maturity: ic.maturity || null,
        policy: "ERROR_FALLBACK",
        exitPolicy: ic.exitPolicy || "restore-canonical",
        state: "ERROR",
        canonicalState: "IDLE",
        params: {},
        dirty: false,
        executing: false,
        revision: 0,
        lastFeedback: { accepted: false, reasonCode: "CONTRACT_ERROR", presenterHint: String((err && err.message) || err) },
        actions: [],
        actionLog: []
      };
    }
  }

  function notifyInteractionMutated(opts) {
    const o = opts || {};
    const continuous = Boolean(o.continuous || o.source === "pointer-drag");
    if (continuous) {
      if (continuousInteractTimer === null) {
        continuousInteractTimer = setTimeout(() => {
          continuousInteractTimer = null;
          updateControlSurfaces();
          publishSyncState();
        }, 55);
      }
      return;
    }
    updateControlSurfaces();
    publishSyncState();
  }

  function dispatchInteraction(action, payload, opts) {
    const o = opts || {};
    if (!interactiveEnabled) {
      return { accepted: false, reasonCode: "INTERACTIVE_DISABLED" };
    }
    const ic = getActiveInteractionContract();
    if (!ic || ic.policy === "NON_INTERACTIVE_INTENTIONAL" || typeof ic.dispatch !== "function") {
      return { accepted: false, reasonCode: "NO_INTERACTION_CONTRACT" };
    }
    if (experienceMode === "autoplay" && !o.allowInAuto) {
      return { accepted: false, reasonCode: "AUTO_MODE_BYPASS" };
    }
    const gen = navGeneration;
    const continuous = Boolean(o.continuous || o.source === "pointer-drag");
    try {
      const safePayload = (window.CIFInteract && typeof window.CIFInteract.sanitizeValue === "function")
        ? (window.CIFInteract.sanitizeValue(payload && typeof payload === "object" ? payload : {}, 0) || {})
        : (payload && typeof payload === "object" ? payload : {});
      const res = ic.dispatch(action, safePayload, {
        sceneId: getCurrentSceneId(),
        step: currentStep,
        cueIndex: currentStep,
        generationId: gen,
        isCurrentGeneration: () => gen === navGeneration,
        mode: experienceMode,
        source: o.source || "stage",
        continuous,
        reducedMotion
      });
      notifyInteractionMutated({ continuous, source: o.source });
      if (!continuous) {
        window.dispatchEvent(new CustomEvent("cif:interactionStateChanged", {
          detail: { sceneId: getCurrentSceneId(), step: currentStep, result: res, state: getInteractionState() }
        }));
      }
      return res;
    } catch (err) {
      return { accepted: false, reasonCode: "INTERACTION_ERROR", error: String((err && err.message) || err) };
    }
  }

  function resetInteraction(opts) {
    const o = opts || {};
    if (window.CIFInteract && typeof window.CIFInteract.cancelAllManipulations === "function") {
      window.CIFInteract.cancelAllManipulations(o.reason || "reset");
    }
    const ic = getActiveInteractionContract(o.sceneId);
    if (!ic) return false;
    try {
      if (typeof ic.reset === "function") {
        ic.reset(Object.assign({ sceneId: o.sceneId || getCurrentSceneId(), step: currentStep, generationId: navGeneration }, o));
      } else if (typeof ic.resolveCanonicalExit === "function") {
        ic.resolveCanonicalExit(Object.assign({ reason: "reset", sceneId: o.sceneId || getCurrentSceneId(), step: currentStep, generationId: navGeneration }, o));
      }
      if (!o.silent) {
        updateControlSurfaces();
        publishSyncState();
        window.dispatchEvent(new CustomEvent("cif:interactionStateChanged", {
          detail: { sceneId: getCurrentSceneId(), step: currentStep, reset: true, state: getInteractionState() }
        }));
      }
      return true;
    } catch (_) {
      return false;
    }
  }

  function resolveInteractionCanonicalExit(reason, sceneIdOverride) {
    if (window.CIFInteract && typeof window.CIFInteract.cancelAllManipulations === "function") {
      window.CIFInteract.cancelAllManipulations(reason || "canonical-exit");
    }
    const ic = getActiveInteractionContract(sceneIdOverride);
    if (!ic) return false;
    const snap = typeof ic.getSnapshot === "function" ? ic.getSnapshot() : {};
    if (!snap.dirty && !snap.executing) return false;
    try {
      if (typeof ic.resolveCanonicalExit === "function") {
        ic.resolveCanonicalExit({
          reason: reason || "smartNext",
          sceneId: sceneIdOverride || getCurrentSceneId(),
          step: currentStep,
          generationId: navGeneration
        });
      } else if (typeof ic.reset === "function") {
        ic.reset({ reason: reason || "smartNext", toCanonical: true });
      }
      window.dispatchEvent(new CustomEvent("cif:canonicalExitResolved", {
        detail: { sceneId: sceneIdOverride || getCurrentSceneId(), step: currentStep, reason: reason || "smartNext", state: getInteractionState() }
      }));
      return true;
    } catch (_) {
      return false;
    }
  }

  function cleanupActiveInteraction(mode, opts) {
    const o = opts || {};
    if (continuousInteractTimer !== null) {
      clearTimeout(continuousInteractTimer);
      continuousInteractTimer = null;
    }
    if (window.CIFInteract && typeof window.CIFInteract.cancelAllManipulations === "function") {
      window.CIFInteract.cancelAllManipulations(mode || "transition");
    }
    if (mode === "canonical-exit") {
      return resolveInteractionCanonicalExit(o.reason || "smartNext", o.sceneId);
    }
    return resetInteraction({ reason: mode || "transition", sceneId: o.sceneId, clearLog: Boolean(o.clearLog), silent: true });
  }

  function setInteractiveEnabled(flag) {
    const next = Boolean(flag);
    if (next === interactiveEnabled) return interactiveEnabled;
    if (!next) resolveInteractionCanonicalExit("disable");
    interactiveEnabled = next;
    document.body.setAttribute("data-cif-interactive", interactiveEnabled ? "on" : "off");
    if (window.CIFInteract && typeof window.CIFInteract.setEnabled === "function") {
      window.CIFInteract.setEnabled(interactiveEnabled);
    }
    syncAffordancePolicy();
    updateControlSurfaces();
    publishSyncState();
    return interactiveEnabled;
  }

  function createGlGuard(opts) {
    const o = opts || {};
    let canvasEl = o.canvas || null;
    let glCtx = o.gl || null;
    let disposed = false;
    let still = false;
    let stillTimer = null;
    const stillAtMs = Number(o.stillAtMs) > 0 ? Number(o.stillAtMs) : 0;
    if (stillAtMs > 0) {
      stillTimer = setTimeout(() => {
        still = true;
        if (typeof o.onStill === "function") {
          try { o.onStill(); } catch (_) {}
        }
      }, stillAtMs);
    }
    return {
      isStill: () => still,
      isDisposed: () => disposed,
      markStill() {
        still = true;
        if (stillTimer !== null) { clearTimeout(stillTimer); stillTimer = null; }
      },
      resetCanvas() {
        if (!canvasEl || !canvasEl.parentNode) return canvasEl;
        const fresh = canvasEl.cloneNode(false);
        canvasEl.parentNode.replaceChild(fresh, canvasEl);
        canvasEl = fresh;
        glCtx = null;
        return fresh;
      },
      dispose() {
        if (disposed) return;
        disposed = true;
        if (stillTimer !== null) { clearTimeout(stillTimer); stillTimer = null; }
        if (typeof o.dispose === "function") {
          try { o.dispose(); } catch (_) {}
        }
        try {
          const ctx = glCtx || (canvasEl && typeof canvasEl.getContext === "function" ? (canvasEl.getContext("webgl2") || canvasEl.getContext("webgl")) : null);
          if (ctx && typeof ctx.getExtension === "function") {
            const ext = ctx.getExtension("WEBGL_lose_context");
            if (ext && typeof ext.loseContext === "function") ext.loseContext();
          }
        } catch (_) {}
        if (o.replaceNode !== false && canvasEl && canvasEl.parentNode) {
          const fresh = canvasEl.cloneNode(false);
          canvasEl.parentNode.replaceChild(fresh, canvasEl);
          canvasEl = fresh;
        }
        glCtx = null;
      }
    };
  }

  function renderPresenterConsolePayload(data) {
    if (!data || !data.beat) return;
    ensureConsolePreviewFrames();
    const b = data.beat;
    const script = data.script || getCueScriptSnapshot(b.index, b.step);
    const upNext = data.upNext || script.upNext || getUpNextPreview(b.index, b.step);
    const nextIdx = upNext && !upNext.isEnd ? upNext.targetIndex : -1;
    const nextStep = upNext && !upNext.isEnd ? upNext.targetStep : 0;

    consoleRoot.querySelector("[data-cs-deck]").textContent = data.deckTitle || manifest.title || "";
    const syncLbl = consoleRoot.querySelector("[data-cs-sync-label]");
    if (syncLbl) {
      syncLbl.textContent = remoteStageConnected
        ? "ĐỒNG BỘ TRỰC TIẾP · MÀN HÌNH KHÁN GIẢ SẠCH"
        : "CHẾ ĐỘ DIỄN GIẢ ĐỘC LẬP · BẤM 'MỞ SÂN KHẤU' ĐỂ ĐỒNG BỘ 2 MÀN HÌNH";
    }
    consoleRoot.querySelector("[data-cs-pos]").textContent =
      `Cảnh ${b.index + 1} / ${b.totalScenes} · Nhịp ${b.step} / ${b.maxStep}`;
    consoleRoot.querySelector("[data-cs-title]").textContent =
      (script && script.cueTitle) || data.sceneTitle || b.sceneId;

    const curCap = consoleRoot.querySelector("[data-cs-cur-caption]");
    if (curCap) {
      curCap.textContent = `Cảnh ${b.index + 1}/${b.totalScenes} · Nhịp ${b.step}/${b.maxStep} · ${data.sceneTitle || b.sceneId}`;
    }
    const nxtHead = consoleRoot.querySelector("[data-cs-next-heading]");
    if (nxtHead) {
      nxtHead.textContent = upNext && !upNext.isEnd
        ? (upNext.isNextScene ? "CẢNH KẾ TIẾP" : "NHỊP KẾ TIẾP (TRƯỚC KHI BẤM →)")
        : "KẾT THÚC BÀI";
    }
    const nxtCap = consoleRoot.querySelector("[data-cs-next-caption]");
    if (nxtCap) {
      nxtCap.textContent = upNext && !upNext.isEnd
        ? `${upNext.tag} · ${upNext.title}`
        : "Đã ở nhịp cuối cùng";
    }
    const endMask = consoleRoot.querySelector("[data-cs-end-mask]");
    if (endMask) {
      endMask.style.display = nextIdx < 0 ? "flex" : "none";
    }

    latestPreviewTargets = { curIdx: b.index, curStep: b.step, nextIdx, nextStep };
    const previewKey = `${b.index}:${b.step}:${nextIdx}:${nextStep}:${b.totalScenes}`;
    if (previewKey !== lastPreviewKey) {
      lastPreviewKey = previewKey;
      pushPreviewFramePositions();
      setTimeout(pushPreviewFramePositions, 180);
    }

    const pill = consoleRoot.querySelector("[data-cs-pill]");
    pill.setAttribute("data-beat-state", b.state);
    pill.textContent = formatHumanConsoleBeatLabel(b);
    consoleRoot.querySelector("[data-cs-remaining]").textContent =
      b.remainingBeats > 0 ? `Còn ${b.remainingBeats} nhịp trong cảnh này` : "Đã mở trọn các nhịp trong cảnh";
    consoleRoot.querySelector("[data-cs-next-action]").textContent = formatHumanNextAction(b.nextAction);
    consoleRoot.querySelector("[data-cs-cue]").textContent =
      b.cueLabel ? `Nhịp hiện tại: ${b.cueLabel}` : (script && script.cueTitle ? `Nhịp hiện tại: ${script.cueTitle}` : `Nhịp ${b.step} đang hiển thị ổn định`);

    const nowSayEl = consoleRoot.querySelector("[data-cs-now-say]");
    if (nowSayEl) {
      nowSayEl.textContent = (script && script.nowSpeaking) ? `“${script.nowSpeaking}”` : "—";
    }
    const trigEl = consoleRoot.querySelector("[data-cs-trigger]");
    if (trigEl) {
      trigEl.textContent = (script && script.triggerPhrase)
        ? `Khi nói tới: “${script.triggerPhrase}” → bấm Tiếp theo`
        : upNext && !upNext.isEnd
          ? `Bấm → khi nói xong để sang: ${upNext.tag} · ${upNext.title}`
          : "Đã tới nhịp cuối — giữ sân khấu ổn định";
    }
    const upNextEl = consoleRoot.querySelector("[data-cs-upnext]");
    if (upNextEl) {
      upNextEl.textContent = upNext && !upNext.isEnd
        ? `${upNext.tag} · ${upNext.title}${upNext.previewSub ? " — “" + upNext.previewSub + "”" : ""}`
        : "Kết thúc bài trình chiếu";
    }
    consoleRoot.querySelector("[data-cs-notes]").textContent =
      data.speakerNotes || (script && script.fullNotes) || "Chưa có ghi chú riêng cho cảnh này.";

    const iStrip = consoleRoot.querySelector("[data-cs-interact-strip]");
    if (iStrip) {
      const iSt = data.interaction;
      const allowStrip = data.interactiveEnabled !== false && iSt && iSt.supported && Array.isArray(iSt.actions) && iSt.actions.length > 0;
      if (allowStrip) {
        iStrip.classList.add("has-actions");
        const hintText = (iSt.lastFeedback && iSt.lastFeedback.presenterHint) ? String(iSt.lastFeedback.presenterHint) : "";
        const sig = iSt.actions.map((a) => `${a.action}:${a.label}:${a.active ? 1 : 0}:${a.disabled ? 1 : 0}`).join("|") + "::" + (iSt.dirty ? 1 : 0) + "::" + hintText;
        if (iStrip.getAttribute("data-sig") !== sig) {
          iStrip.setAttribute("data-sig", sig);
          iStrip.innerHTML =
            '<div class="cif-con-interact-meta"><span class="cif-con-interact-badge">Interactive</span><span class="cif-con-interact-status">' +
            escapeHtml(iSt.state || "READY") +
            '</span></div><div class="cif-con-interact-btns">' +
            iSt.actions.map((act) =>
              '<button type="button" class="cif-con-interact-btn' + (act.active ? " is-active" : "") + '"' +
              (act.disabled ? " disabled" : "") +
              ' data-cs-interact="' + escapeHtml(act.action) + '" data-cs-payload="' + escapeHtml(JSON.stringify(act.payload || {})) + '">' +
              escapeHtml(act.label) + "</button>"
            ).join("") +
            (iSt.dirty ? '<button type="button" class="cif-con-interact-btn" data-cs-act="reset-interaction">' + escapeHtml(uiText("resetInteract")) + "</button>" : "") +
            (hintText ? '<span style="font-size:12px;color:#FCD34D;margin-left:6px;">' + escapeHtml(hintText) + "</span>" : "") +
            "</div>";
        }
      } else {
        iStrip.classList.remove("has-actions");
        if (iStrip.getAttribute("data-sig") !== "") {
          iStrip.setAttribute("data-sig", "");
          iStrip.innerHTML = "";
        }
      }
    }
  }

  function publishSyncState() {
    if (isPresenterConsoleRole || isPreviewEmbed) return;
    const activeScene = scenes[currentIndex];
    const meta = (manifest.scenes && manifest.scenes[currentIndex]) || {};
    const script = getCueScriptSnapshot(currentIndex, currentStep);
    const payload = {
      type: "cif:syncState",
      ts: Date.now(),
      projectKey: projectStorageKey,
      deckTitle: manifest.title || document.title,
      sceneTitle: meta.title || "",
      speakerNotes: meta.speaker_notes || (activeScene && activeScene.getAttribute("data-notes")) || "",
      beat: getAuthoritativeBeatState(),
      script,
      upNext: script.upNext,
      interactiveEnabled,
      interaction: getInteractionState()
    };
    try {
      if (syncChannel) syncChannel.postMessage(payload);
    } catch (_) {}
    try {
      localStorage.setItem(storageStateKey, JSON.stringify(payload));
    } catch (_) {}
  }

  function notifyParentFrame() {
    if (window.parent && window.parent !== window) {
      const activeScene = scenes[currentIndex];
      const meta = (manifest.scenes && manifest.scenes[currentIndex]) || {};
      const snap = getAuthoritativeBeatState();
      window.parent.postMessage(
        {
          type: "cif:sceneChanged",
          index: currentIndex,
          total: scenes.length,
          scene_id: snap.sceneId,
          step: currentStep,
          max_step: snap.maxStep,
          remaining_beats: snap.remainingBeats,
          title: meta.title || "",
          beat_state: snap,
          state: CIFState.snapshot()
        },
        "*"
      );
    }
  }

  function renderOverview() {
    overviewGrid.innerHTML = "";
    scenes.forEach((scn, idx) => {
      const meta = (manifest.scenes && manifest.scenes[idx]) || {};
      const sceneId = scn.getAttribute("data-scene-id") || meta.scene_id || "scn-" + (idx + 1);
      const title = meta.title || scn.getAttribute("data-title") || "Slide " + (idx + 1);
      const role = meta.narrative_role || scn.getAttribute("data-role") || "Scene";
      const chapterLabel = meta.chapter ? meta.chapter : "Cảnh " + (idx + 1);
      const card = document.createElement("button");
      card.type = "button";
      card.className = "cif-overview-card" + (idx === currentIndex ? " is-current" : "");
      card.innerHTML =
        '<span class="cif-overview-meta">' +
        escapeHtml(chapterLabel + " · " + role) +
        "</span>" +
        '<strong style="font-size:16px;line-height:1.35;">' +
        escapeHtml(title) +
        "</strong>" +
        '<span style="font-size:13px;color:#CBD5E1;line-height:1.45;">' +
        escapeHtml(meta.main_message || "") +
        "</span>";
      card.addEventListener("click", () => {
        goTo(idx);
        toggleOverview(false);
      });
      overviewGrid.appendChild(card);
    });
  }

  function updateNotes() {
    const meta = (manifest.scenes && manifest.scenes[currentIndex]) || {};
    const scn = scenes[currentIndex];
    const sceneId = scn.getAttribute("data-scene-id") || meta.scene_id || "";
    const notesText =
      meta.speaker_notes ||
      scn.getAttribute("data-notes") ||
      "Chưa có ghi chú riêng cho cảnh này.";
    const sources = Array.isArray(meta.sources) ? meta.sources : [];
    const scriptSnap = getCueScriptSnapshot(currentIndex, currentStep);
    const nextCueEl = notesDrawer.querySelector("[data-notes-next-cue]");
    if (nextCueEl) {
      const snap = getAuthoritativeBeatState();
      const up = scriptSnap.upNext;
      let nextDesc = "Đã ở nhịp cuối của bài trình chiếu";
      if (snap.nextAction === "SNAP_COMPLETE") {
        nextDesc = "Hoàn tất ngay hiệu ứng đang chạy";
      } else if (up && !up.isEnd) {
        nextDesc = `${up.tag}: ${up.title}`;
      }
      nextCueEl.textContent = "Nhịp " + snap.step + "/" + snap.maxStep + " · Bấm → tiếp theo: " + nextDesc;
    }
    const syncBox = notesDrawer.querySelector("[data-notes-sync]");
    if (syncBox) {
      const hasStructured = Boolean(scriptSnap.nowSpeaking || scriptSnap.triggerPhrase);
      syncBox.classList.toggle("is-visible", hasStructured);
      if (hasStructured) {
        const up = scriptSnap.upNext;
        syncBox.innerHTML =
          (scriptSnap.nowSpeaking ? `<div class="cif-notes-now">“${escapeHtml(scriptSnap.nowSpeaking)}”</div>` : "") +
          (scriptSnap.triggerPhrase ? `<div class="cif-notes-trig">Điểm bấm →: “${escapeHtml(scriptSnap.triggerPhrase)}”</div>` : "") +
          (up && !up.isEnd ? `<div style="font-size:12.5px;color:#6EE7B7;">Sắp tới (${escapeHtml(up.tag)}): ${escapeHtml(up.title)}${up.previewSub ? " — " + escapeHtml(up.previewSub.slice(0, 90)) : ""}</div>` : "");
      } else {
        syncBox.innerHTML = "";
      }
    }
    notesDrawer.querySelector("[data-notes-title]").textContent =
      "GHI CHÚ · " + (currentIndex + 1) + "/" + scenes.length + " (" + sceneId + ")";
    notesDrawer.querySelector("[data-notes-body]").textContent = notesText;
    notesDrawer.querySelector("[data-notes-sources]").textContent =
      sources.length > 0 ? "Nguồn & Dữ kiện: " + sources.join(" | ") : "";
  }

  function flushPendingLeaveCleanup() {
    if (pendingLeaveCleanup) {
      const item = pendingLeaveCleanup;
      pendingLeaveCleanup = null;
      invokeHook(item.sceneEl, "onExit", item.payload);
    }
  }

  function clearTransitionClasses() {
    if (leaveTimer) {
      clearTimeout(leaveTimer);
      leaveTimer = null;
    }
    scenes.forEach((s) => {
      s.classList.remove(
        "is-leaving",
        "is-leaving-fade",
        "is-entering-crossfade",
        "is-entering-chapter-wipe",
        "is-entering-depth-zoom",
        "is-entering-cut",
        "cif-beat-settled"
      );
    });
    flushPendingLeaveCleanup();
  }

  function applySceneSwitch(index, updateHash = true, initialStep = null, transitionOverride = null, settleImmediately = false) {
    navGeneration++;
    clearBeatTimers();
    const clamped = Math.max(0, Math.min(scenes.length - 1, index));
    const prevScene = scenes[currentIndex];
    const prevSid = prevScene ? prevScene.getAttribute("data-scene-id") || "" : "";
    const isSceneChange = clamped !== currentIndex;
    if (isSceneChange && prevScene) {
      cleanupActiveInteraction("scene-exit", { sceneId: prevSid });
    } else if (!isSceneChange) {
      cleanupActiveInteraction("same-scene-goTo", { sceneId: prevSid });
    }
    currentIndex = clamped;
    const activeScene = scenes[currentIndex];
    const meta = (manifest.scenes && manifest.scenes[currentIndex]) || {};
    const sceneId = activeScene.getAttribute("data-scene-id") || "slide-" + (currentIndex + 1);

    clearTransitionClasses();

    const trName =
      transitionOverride ||
      activeScene.getAttribute("data-transition") ||
      meta.transition ||
      "crossfade";
    const animateTransition = isSceneChange && !reducedMotion && !revealAllSteps && trName !== "cut";

    const exitPayload =
      isSceneChange && prevScene
        ? {
            sceneId: prevScene.getAttribute("data-scene-id") || "",
            nextSceneId: sceneId
          }
        : null;

    if (exitPayload && prevScene) {
      invokeHook(prevScene, "onLeaveStart", exitPayload);
    }

    const nextBg = getComputedStyle(activeScene).backgroundColor;
    const hasOpaqueSceneBg = nextBg && nextBg !== "rgba(0, 0, 0, 0)" && nextBg !== "transparent";
    if (hasOpaqueSceneBg && !animateTransition) {
      stage.style.backgroundColor = nextBg;
    }

    scenes.forEach((scn, idx) => {
      const active = idx === currentIndex;
      scn.classList.toggle("is-active", active);
      scn.setAttribute("aria-hidden", active ? "false" : "true");
    });

    if (settleImmediately) {
      activeScene.classList.add("cif-beat-settled");
    }

    if (animateTransition && prevScene) {
      prevScene.classList.add("is-leaving");
      if (trName !== "chapter-wipe" || !hasOpaqueSceneBg) {
        prevScene.classList.add("is-leaving-fade");
      }
      const enterCls =
        trName === "chapter-wipe"
          ? "is-entering-chapter-wipe"
          : trName === "depth-zoom"
            ? "is-entering-depth-zoom"
            : "is-entering-crossfade";
      activeScene.classList.add(enterCls);
      if (exitPayload) {
        pendingLeaveCleanup = { sceneEl: prevScene, payload: exitPayload };
      }
      leaveTimer = setTimeout(() => {
        prevScene.classList.remove("is-leaving", "is-leaving-fade");
        activeScene.classList.remove(enterCls);
        if (hasOpaqueSceneBg) {
          stage.style.backgroundColor = nextBg;
        }
        leaveTimer = null;
        flushPendingLeaveCleanup();
      }, 520);
    } else if (exitPayload && prevScene) {
      invokeHook(prevScene, "onExit", exitPayload);
    }

    const maxStep = getMaxStep(activeScene);
    if (revealAllSteps || reducedMotion || maxStep === 0) {
      currentStep = maxStep > 0 ? maxStep : 0;
      syncSteps(activeScene, 99);
    } else {
      currentStep = initialStep !== null ? Math.min(initialStep, maxStep) : 0;
      syncSteps(activeScene, currentStep);
    }
    if (worldEl) {
      syncWorldStage(activeScene, currentStep, !animateTransition || settleImmediately);
    }

    const pct = scenes.length === 1 ? 100 : ((currentIndex + 1) / scenes.length) * 100;
    progressBar.style.width = pct.toFixed(2) + "%";

    liveRegion.textContent =
      "Slide " + (currentIndex + 1) + " trên " + scenes.length + ": " + (meta.title || sceneId);

    if (updateHash) {
      const newHash =
        experienceMode === "review"
          ? getReviewAddress()
          : "#scene=" + encodeURIComponent(sceneId);
      if (window.location.hash !== newHash) {
        history.replaceState(null, "", newHash);
      }
    }

    syncDeclarativeStateDom();
    manageSceneMedia(activeScene);
    updateNotes();
    if (overviewOpen) renderOverview();

    startBeatLifecycle(activeScene, currentStep, { settled: settleImmediately });
    if (window.__CIF_TELEMETRY__ && Array.isArray(window.__CIF_TELEMETRY__.glRecords)) {
      const recs = window.__CIF_TELEMETRY__.glRecords;
      for (let i = recs.length - 1; i >= 0; i--) {
        const r = recs[i];
        if (r.canvas && activeScene.contains(r.canvas) && r.gl && r.gl.isContextLost()) {
          if (r.canvas.parentNode) {
            const fresh = r.canvas.cloneNode(false);
            r.canvas.parentNode.replaceChild(fresh, r.canvas);
          }
          recs.splice(i, 1);
        }
      }
    }
    const ctx = buildHookContext(activeScene, currentStep, { settled: settleImmediately });
    invokeHook(activeScene, "onEnter", ctx);
    if (settleImmediately && currentStep > 0) {
      const sid = activeScene.getAttribute("data-scene-id") || "";
      const hooks = sceneHooks.get(sid);
      if (hooks && typeof hooks.onSeek === "function") {
        invokeHook(activeScene, "onSeek", { ...ctx, timeMs: currentBeatSpec.mandatoryMs, timeSec: currentBeatSpec.mandatoryMs / 1000, settled: true });
      } else if (hooks && typeof hooks.onStep === "function") {
        invokeHook(activeScene, "onStep", { ...ctx, settled: true });
      }
    }

    window.dispatchEvent(
      new CustomEvent("cif:sceneActivated", {
        detail: { sceneId, index: currentIndex, sceneEl: activeScene, step: currentStep }
      })
    );
    updateControlSurfaces();
    notifyParentFrame();
    publishSyncState();
  }

  /* WAAPI Shared-Element FLIP Morph Engine (data-cif-morph) */
  let activeMorphLayer = null;
  let activeMorphAnims = [];
  let morphSafetyTimer = null;

  function cleanupMorph() {
    if (morphSafetyTimer) {
      clearTimeout(morphSafetyTimer);
      morphSafetyTimer = null;
    }
    activeMorphAnims.forEach((a) => {
      try { a.cancel(); } catch (_) {}
    });
    activeMorphAnims = [];
    stage.querySelectorAll(".cif-morph-hidden").forEach((el) => el.classList.remove("cif-morph-hidden"));
    if (activeMorphLayer && activeMorphLayer.parentNode) {
      activeMorphLayer.parentNode.removeChild(activeMorphLayer);
    }
    activeMorphLayer = null;
  }

  function measureStageRect(el) {
    const stRect = stage.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const sx = stRect.width / STAGE_W || 1;
    const sy = stRect.height / STAGE_H || 1;
    return {
      left: (r.left - stRect.left) / sx,
      top: (r.top - stRect.top) / sy,
      width: r.width / sx,
      height: r.height / sy
    };
  }

  function runMorphTransition(fromScene, toScene, commitSwitch) {
    cleanupMorph();
    const fromMap = new Map();
    fromScene.querySelectorAll("[data-cif-morph]").forEach((el) => {
      const id = el.getAttribute("data-cif-morph");
      if (id && !fromMap.has(id)) fromMap.set(id, el);
    });
    if (fromMap.size === 0) {
      commitSwitch();
      return false;
    }

    const pairs = [];
    toScene.querySelectorAll("[data-cif-morph]").forEach((toEl) => {
      const id = toEl.getAttribute("data-cif-morph");
      if (id && fromMap.has(id)) {
        pairs.push({ id, fromEl: fromMap.get(id), toEl });
      }
    });
    if (pairs.length === 0) {
      commitSwitch();
      return false;
    }

    const snapshots = pairs.map((p) => {
      const cs = getComputedStyle(p.fromEl);
      return {
        ...p,
        fromRect: measureStageRect(p.fromEl),
        fromBg: cs.backgroundColor,
        fromColor: cs.color,
        fromRadius: cs.borderRadius
      };
    });

    commitSwitch();

    const layer = document.createElement("div");
    layer.className = "cif-morph-layer";
    stage.appendChild(layer);
    activeMorphLayer = layer;

    let maxDur = 0;
    snapshots.forEach((snap) => {
      const toRect = measureStageRect(snap.toEl);
      if (snap.fromRect.width < 1 || snap.fromRect.height < 1 || toRect.width < 1 || toRect.height < 1) {
        return;
      }
      const toCs = getComputedStyle(snap.toEl);
      let clone;
      if (snap.toEl.namespaceURI === "http://www.w3.org/2000/svg") {
        const wrapSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        const vbW = Math.max(1, Math.round(toRect.width));
        const vbH = Math.max(1, Math.round(toRect.height));
        wrapSvg.setAttribute("viewBox", `0 0 ${vbW} ${vbH}`);
        wrapSvg.setAttribute("width", String(toRect.width));
        wrapSvg.setAttribute("height", String(toRect.height));
        const inner = snap.toEl.cloneNode(true);
        inner.removeAttribute("id");
        wrapSvg.appendChild(inner);
        clone = wrapSvg;
      } else {
        clone = snap.toEl.cloneNode(true);
        clone.removeAttribute("id");
      }
      clone.style.position = "absolute";
      clone.style.margin = "0";
      clone.style.left = toRect.left + "px";
      clone.style.top = toRect.top + "px";
      clone.style.width = toRect.width + "px";
      clone.style.height = toRect.height + "px";
      clone.style.transformOrigin = "top left";
      clone.style.willChange = "transform, opacity";
      layer.appendChild(clone);

      snap.toEl.classList.add("cif-morph-hidden");

      const dx = snap.fromRect.left - toRect.left;
      const dy = snap.fromRect.top - toRect.top;
      const sx = snap.fromRect.width / toRect.width;
      const sy = snap.fromRect.height / toRect.height;
      const dur = parseInt(snap.toEl.getAttribute("data-morph-duration") || "620", 10);
      if (dur > maxDur) maxDur = dur;

      const anim = clone.animate(
        [
          {
            transform: `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`,
            borderRadius: snap.fromRadius,
            backgroundColor: snap.fromBg,
            color: snap.fromColor
          },
          {
            transform: "translate(0px, 0px) scale(1, 1)",
            borderRadius: toCs.borderRadius,
            backgroundColor: toCs.backgroundColor,
            color: toCs.color
          }
        ],
        {
          duration: dur,
          easing: "cubic-bezier(0.23, 1, 0.32, 1)",
          fill: "both"
        }
      );
      activeMorphAnims.push(anim);
    });

    if (activeMorphAnims.length === 0) {
      cleanupMorph();
      return false;
    }

    morphSafetyTimer = setTimeout(() => cleanupMorph(), maxDur + 120);
    Promise.all(activeMorphAnims.map((a) => a.finished.catch(() => {}))).then(() => {
      cleanupMorph();
    });
    return true;
  }

  function goTo(index, updateHash = true, initialStep = null, transitionOverride = null, settleImmediately = false) {
    if (updateHash) hasUserNavigated = true;
    cancelPendingExit(true);
    cleanupMorph();
    const clamped = Math.max(0, Math.min(scenes.length - 1, index));
    if (clamped === currentIndex && !transitionOverride) {
      applySceneSwitch(clamped, updateHash, initialStep, transitionOverride, settleImmediately);
      return;
    }
    const fromScene = scenes[currentIndex];
    const toScene = scenes[clamped];

    if (!reducedMotion && !revealAllSteps && fromScene !== toScene && transitionOverride !== "cut") {
      runMorphTransition(fromScene, toScene, () =>
        applySceneSwitch(clamped, updateHash, initialStep, transitionOverride, settleImmediately)
      );
      return;
    }
    applySceneSwitch(clamped, updateHash, initialStep, transitionOverride, settleImmediately);
  }

  function snapComplete() {
    const activeScene = scenes[currentIndex];
    if (!activeScene) return false;
    clearBeatTimers();
    activeScene.classList.add("cif-beat-settled");
    if (typeof document.getAnimations === "function") {
      try {
        document.getAnimations().forEach((anim) => {
          const target = anim.effect && anim.effect.target;
          if (target && activeScene.contains(target)) anim.finish();
        });
      } catch (_) {}
    }
    const sid = activeScene.getAttribute("data-scene-id") || "";
    const hooks = sceneHooks.get(sid);
    const ctx = buildHookContext(activeScene, currentStep, {
      timeMs: currentBeatSpec.mandatoryMs,
      timeSec: currentBeatSpec.mandatoryMs / 1000,
      settled: true
    });
    if (hooks && typeof hooks.onSnapComplete === "function") {
      invokeHook(activeScene, "onSnapComplete", ctx);
    } else if (hooks && typeof hooks.onSeek === "function") {
      invokeHook(activeScene, "onSeek", ctx);
    }
    beatElapsedPrior = currentBeatSpec.mandatoryMs;
    const targetState = !reducedMotion && currentBeatSpec.settleMode === "ambient" ? "HOLDING" : "COMPLETED";
    transitionBeatState(targetState);
    return true;
  }

  function stepNext(opts = {}) {
    hasUserNavigated = true;
    const force = Boolean(opts && opts.force);
    const activeScene = scenes[currentIndex];
    const maxStep = getMaxStep(activeScene);

    if (pendingExitCancel) {
      cleanupActiveInteraction("canonical-exit", { reason: "fast-commit-exit" });
      cancelPendingExit(false);
      window.dispatchEvent(new CustomEvent("cif:exitCommitted", { detail: { index: currentIndex + 1, fastCut: true } }));
      goTo(currentIndex + 1, true, 0, "cut");
      return false;
    }

    // Smart early-Next handling while mandatory motion is PLAYING
    if (!force && beatState === "PLAYING") {
      if (advancePolicy === "snap-all" || (advancePolicy === "snap" && currentBeatSpec.hasExplicitMandatory)) {
        cleanupActiveInteraction("canonical-exit", { reason: "snap-complete" });
        return snapComplete();
      }
      if (advancePolicy === "guard" && currentBeatSpec.hasExplicitMandatory) {
        updateControlSurfaces();
        return false;
      }
    }

    if (!revealAllSteps && !reducedMotion && maxStep > 0 && currentStep < maxStep) {
      cleanupActiveInteraction("canonical-exit", { reason: "next-beat" });
      navGeneration++;
      activeScene.classList.remove("cif-beat-settled");
      currentStep++;
      syncSteps(activeScene, currentStep);
      startBeatLifecycle(activeScene, currentStep);
      const ctx = buildHookContext(activeScene, currentStep);
      invokeHook(activeScene, "onStep", ctx);
      window.dispatchEvent(
        new CustomEvent("cif:stepChanged", {
          detail: { sceneId: ctx.sceneId, index: currentIndex, sceneEl: activeScene, step: currentStep }
        })
      );
      updateControlSurfaces();
      return true;
    }

    if (currentIndex + 1 < scenes.length && !revealAllSteps && !reducedMotion) {
      const fromId = activeScene.getAttribute("data-scene-id") || "";
      const toId = scenes[currentIndex + 1].getAttribute("data-scene-id") || "";
      const hooks = sceneHooks.get(fromId);
      if (hooks && typeof hooks.onBeforeNextScene === "function") {
        const targetIdx = currentIndex + 1;
        const exitGen = ++navGeneration;
        let committed = false;
        transitionBeatState("EXITING");
        window.dispatchEvent(new CustomEvent("cif:exitStarted", { detail: { fromSceneId: fromId, toSceneId: toId } }));
        const cancelFn = hooks.onBeforeNextScene({
          fromSceneId: fromId,
          toSceneId: toId,
          commit: (trOverride) => {
            if (committed || exitGen !== navGeneration) return;
            committed = true;
            pendingExitCancel = null;
            window.dispatchEvent(new CustomEvent("cif:exitCommitted", { detail: { fromSceneId: fromId, toSceneId: toId } }));
            goTo(targetIdx, true, 0, trOverride || "cut");
          }
        });
        if (typeof cancelFn === "function" && !committed) {
          pendingExitCancel = cancelFn;
          return false;
        }
        if (committed) return false;
      }
    }

    if (currentIndex + 1 < scenes.length) {
      cleanupActiveInteraction("canonical-exit", { reason: "next-scene" });
      goTo(currentIndex + 1, true, 0);
    }
    return false;
  }

  function stepPrev() {
    hasUserNavigated = true;
    cleanupActiveInteraction("stepPrev");
    const activeScene = scenes[currentIndex];
    if (pendingExitCancel) {
      navGeneration++;
      cancelPendingExit(true);
      transitionBeatState("INTERRUPTED");
      transitionBeatState(!reducedMotion && currentBeatSpec.settleMode === "ambient" ? "HOLDING" : "COMPLETED");
      return true;
    }
    const maxStep = getMaxStep(activeScene);
    if (!revealAllSteps && !reducedMotion && maxStep > 0 && currentStep > 0) {
      navGeneration++;
      clearBeatTimers();
      currentStep--;
      activeScene.classList.add("cif-beat-settled");
      syncSteps(activeScene, currentStep);
      startBeatLifecycle(activeScene, currentStep, { settled: true });
      const sid = activeScene.getAttribute("data-scene-id") || "";
      const hooks = sceneHooks.get(sid);
      const ctx = buildHookContext(activeScene, currentStep, {
        timeMs: currentBeatSpec.mandatoryMs,
        timeSec: currentBeatSpec.mandatoryMs / 1000,
        settled: true
      });
      if (hooks && typeof hooks.onSeek === "function") {
        invokeHook(activeScene, "onSeek", ctx);
      } else {
        invokeHook(activeScene, "onStep", ctx);
      }
      window.dispatchEvent(
        new CustomEvent("cif:stepChanged", {
          detail: { sceneId: sid, index: currentIndex, sceneEl: activeScene, step: currentStep, settled: true }
        })
      );
      updateControlSurfaces();
      return true;
    }
    if (currentIndex > 0) {
      const prevMax = getMaxStep(scenes[currentIndex - 1]);
      goTo(currentIndex - 1, true, prevMax, null, true);
    }
    return false;
  }

  function replayBeat() {
    cleanupActiveInteraction("replayBeat");
    cancelPendingExit(true);
    navGeneration++;
    clearBeatTimers();
    const activeScene = scenes[currentIndex];
    const sid = activeScene.getAttribute("data-scene-id") || "";
    activeScene.classList.remove("cif-beat-settled");

    if (currentStep > 0) {
      const stepNodes = Array.from(activeScene.querySelectorAll(`[data-step="${currentStep}"]`));
      stepNodes.forEach((el) => {
        el.style.transition = "none";
        el.classList.remove("is-step-visible");
      });
      void activeScene.offsetWidth;
      stepNodes.forEach((el) => {
        el.style.transition = "";
        el.classList.add("is-step-visible");
      });
    } else {
      const animated = Array.from(activeScene.querySelectorAll("[data-animate]"));
      animated.forEach((el) => {
        el.style.transition = "none";
        el.style.opacity = "0";
        el.style.transform = "translateY(14px)";
      });
      void activeScene.offsetWidth;
      animated.forEach((el) => {
        el.style.transition = "";
        el.style.opacity = "";
        el.style.transform = "";
      });
    }

    startBeatLifecycle(activeScene, currentStep);
    const hooks = sceneHooks.get(sid);
    const ctx = buildHookContext(activeScene, currentStep, { replay: true });
    if (hooks && typeof hooks.onReplayBeat === "function") {
      invokeHook(activeScene, "onReplayBeat", ctx);
    } else if (currentStep === 0 && hooks && typeof hooks.onReplay === "function") {
      invokeHook(activeScene, "onReplay", ctx);
    } else {
      invokeHook(activeScene, "onStep", ctx);
    }
    window.dispatchEvent(new CustomEvent("cif:beatReplayed", { detail: { sceneId: sid, index: currentIndex, step: currentStep } }));
    updateControlSurfaces();
    return true;
  }

  function replayScene() {
    cleanupActiveInteraction("replayScene");
    cancelPendingExit(true);
    cleanupMorph();
    navGeneration++;
    clearBeatTimers();
    const activeScene = scenes[currentIndex];
    const sceneId = activeScene.getAttribute("data-scene-id") || "";
    activeScene.classList.remove("cif-beat-settled");
    const animated = Array.from(activeScene.querySelectorAll("[data-animate]"));
    animated.forEach((el) => {
      el.style.transition = "none";
      el.style.opacity = "0";
      el.style.transform = "translateY(14px)";
    });
    activeScene.classList.remove("is-active");
    void activeScene.offsetWidth;
    animated.forEach((el) => {
      el.style.transition = "";
      el.style.opacity = "";
      el.style.transform = "";
    });
    activeScene.classList.add("is-active");
    currentStep = 0;
    syncSteps(activeScene, 0);
    startBeatLifecycle(activeScene, 0);
    const ctx = buildHookContext(activeScene, 0);
    invokeHook(activeScene, "onReplay", ctx);
    window.dispatchEvent(new CustomEvent("cif:sceneReplayed", { detail: { sceneId, index: currentIndex } }));
    updateControlSurfaces();
  }

  function seekBeat(stepIdx, timeSec) {
    const activeScene = scenes[currentIndex];
    if (!activeScene) return { ok: false, reason: "NO_ACTIVE_SCENE" };
    const maxStep = getMaxStep(activeScene);
    const clampedStep = Math.max(0, Math.min(maxStep, Number(stepIdx) || 0));
    const spec = resolveBeatSpec(activeScene, clampedStep);

    // Capability honesty: never fake continuous scrubbing on imperative scenes without onSeek
    if (!spec.seekCapability) {
      return {
        ok: false,
        reason: "SEEK_UNSUPPORTED_BY_SCENE",
        capability: "discrete-states-only"
      };
    }

    cancelPendingExit(true);
    cleanupActiveInteraction("seekBeat");
    navGeneration++;
    clearBeatTimers();
    currentStep = clampedStep;
    currentBeatSpec = spec;
    const reqMs = Math.max(0, Math.round((Number(timeSec) || 0) * 1000));
    const clampedMs = spec.mandatoryMs > 0 ? Math.min(spec.mandatoryMs, reqMs) : 0;
    const isSettled = spec.mandatoryMs === 0 || clampedMs >= spec.mandatoryMs;

    activeScene.classList.toggle("cif-beat-settled", isSettled);
    syncSteps(activeScene, currentStep);

    const sid = activeScene.getAttribute("data-scene-id") || "";
    const hooks = sceneHooks.get(sid);
    if (!hooks && typeof document.getAnimations === "function") {
      try {
        document.getAnimations().forEach((anim) => {
          const target = anim.effect && anim.effect.target;
          if (target && activeScene.contains(target)) {
            anim.pause();
            anim.currentTime = clampedMs;
          }
        });
      } catch (_) {}
    }

    const ctx = buildHookContext(activeScene, currentStep, {
      timeMs: clampedMs,
      timeSec: clampedMs / 1000,
      settled: isSettled
    });
    if (hooks && typeof hooks.onSeek === "function") {
      invokeHook(activeScene, "onSeek", ctx);
    }

    beatElapsedPrior = clampedMs;
    if (isSettled) {
      transitionBeatState(!reducedMotion && spec.settleMode === "ambient" ? "HOLDING" : "COMPLETED");
    } else {
      motionPaused = true;
      document.body.classList.add("cif-motion-paused");
      prePauseBeatState = "PLAYING";
      transitionBeatState("PAUSED");
    }
    updateControlSurfaces();
    return { ok: true, sceneId: sid, step: currentStep, timeMs: clampedMs, settled: isSettled };
  }

  function pauseMotion(force) {
    const nextPaused = typeof force === "boolean" ? force : !motionPaused;
    if (nextPaused === motionPaused) return motionPaused;
    if (nextPaused && window.CIFInteract && typeof window.CIFInteract.cancelAllManipulations === "function") {
      window.CIFInteract.cancelAllManipulations("pause");
    }
    motionPaused = nextPaused;
    document.body.classList.toggle("cif-motion-paused", motionPaused);
    const activeScene = scenes[currentIndex];

    if (motionPaused) {
      if (beatState === "PLAYING") {
        beatElapsedPrior += performance.now() - beatStartedAt;
        prePauseBeatState = "PLAYING";
      } else {
        prePauseBeatState = beatState;
      }
      clearBeatTimers();
      transitionBeatState("PAUSED");
    } else {
      if (prePauseBeatState === "PLAYING" && !reducedMotion) {
        const remaining = Math.max(20, currentBeatSpec.mandatoryMs - beatElapsedPrior);
        beatStartedAt = performance.now();
        transitionBeatState("PLAYING");
        const gen = navGeneration;
        const settleTarget = currentBeatSpec.settleMode === "ambient" ? "HOLDING" : "COMPLETED";
        beatTimer = setTimeout(() => {
          if (gen !== navGeneration || beatState !== "PLAYING") return;
          beatElapsedPrior = currentBeatSpec.mandatoryMs;
          transitionBeatState(settleTarget);
        }, remaining);
      } else {
        transitionBeatState(
          !reducedMotion && currentBeatSpec.settleMode === "ambient" ? "HOLDING" : "COMPLETED"
        );
      }
    }

    if (typeof document.getAnimations === "function") {
      try {
        document.getAnimations().forEach((anim) => {
          const target = anim.effect && anim.effect.target;
          if (target && activeScene.contains(target)) {
            if (motionPaused) anim.pause();
            else anim.play();
          }
        });
      } catch (_) {}
    }
    manageSceneMedia(activeScene);
    const sid = activeScene.getAttribute("data-scene-id") || "";
    invokeHook(activeScene, motionPaused ? "onPause" : "onResume", { sceneId: sid, paused: motionPaused });
    updateControlSurfaces();
    return motionPaused;
  }

  function toggleMotion(force) {
    reducedMotion = typeof force === "boolean" ? force : !reducedMotion;
    document.body.classList.toggle("cif-reduced-motion", reducedMotion);
    const activeScene = scenes[currentIndex];
    syncSteps(activeScene, currentStep);
    manageSceneMedia(activeScene);
    if (reducedMotion && beatState === "PLAYING") {
      clearBeatTimers();
      beatElapsedPrior = currentBeatSpec.mandatoryMs;
      transitionBeatState("COMPLETED");
    }
    updateControlSurfaces();
    return reducedMotion;
  }

  function resetDeck() {
    cleanupActiveInteraction("resetDeck", { clearLog: true });
    cancelPendingExit(true);
    cleanupMorph();
    clearTransitionClasses();
    navGeneration++;
    clearBeatTimers();
    motionPaused = false;
    document.body.classList.remove("cif-motion-paused");
    startTime = Date.now();
    clearResumePosition();
    CIFState.reset();
    scenes.forEach((scn) => {
      const sid = scn.getAttribute("data-scene-id") || "";
      const h = sceneHooks.get(sid);
      try {
        if (h && h.interaction && typeof h.interaction.reset === "function") {
          h.interaction.reset({ sceneId: sid, clearLog: true, reason: "resetDeck" });
        }
      } catch (_) {}
      invokeHook(scn, "onReset", { sceneId: sid });
    });
    goTo(0, true, 0, "cut");
  }

  function resolveHashTarget() {
    lastAddressWarning = null;
    const raw = (window.location.hash || "").replace(/^#/, "");
    if (!raw) return { index: 0, step: null, settled: false };
    if (raw.includes("scene=") || raw.includes("&")) {
      const hp = new URLSearchParams(raw);
      const targetId = hp.get("scene");
      const reqStep = hp.has("step") ? parseInt(hp.get("step") || "0", 10) : null;
      const settled = hp.get("phase") === "settled";
      if (targetId) {
        const found = scenes.findIndex((s) => s.getAttribute("data-scene-id") === targetId);
        if (found >= 0) {
          return { index: found, step: Number.isNaN(reqStep) ? null : reqStep, settled };
        }
        lastAddressWarning = { requested: targetId, fallbackIndex: 0 };
        return { index: 0, step: 0, settled: false };
      }
    }
    const asNum = parseInt(raw, 10);
    if (!Number.isNaN(asNum) && asNum >= 1 && asNum <= scenes.length) {
      return { index: asNum - 1, step: null, settled: false };
    }
    return { index: 0, step: null, settled: false };
  }

  function toggleOverview(force) {
    overviewOpen = typeof force === "boolean" ? force : !overviewOpen;
    overview.classList.toggle("is-open", overviewOpen);
    const btn = dock.querySelector('[data-act="overview"]');
    if (btn) btn.setAttribute("aria-pressed", String(overviewOpen));
    if (overviewOpen) renderOverview();
  }

  function toggleNotes(force) {
    notesOpen = typeof force === "boolean" ? force : !notesOpen;
    notesDrawer.classList.toggle("is-open", notesOpen);
    const btn = dock.querySelector('[data-act="notes"]');
    if (btn) btn.setAttribute("aria-pressed", String(notesOpen));
    updateNotes();
  }

  function toggleHelp(force) {
    helpOpen = typeof force === "boolean" ? force : !helpOpen;
    podiumHelp.classList.toggle("is-open", helpOpen);
    const btn = dock.querySelector('[data-act="help"]');
    if (btn) btn.setAttribute("aria-pressed", String(helpOpen));
    return helpOpen;
  }

  function toggleReader(force) {
    readerMode = typeof force === "boolean" ? force : !readerMode;
    document.body.classList.toggle("cif-reader-mode", readerMode);
    updateScale();
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      if (experienceMode === "presenter") setChromeMode("hidden", false);
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  }

  function openPresenterConsole() {
    const u = new URL(window.location.href);
    u.searchParams.set("role", "presenter-console");
    u.searchParams.delete("presenter");
    u.searchParams.delete("mode");
    const win = window.open(u.toString(), "cif_presenter_console", "width=1120,height=740");
    // Ensure audience surface stays clean when dual-window console opens
    setChromeMode("hidden", true);
    setTimeout(publishSyncState, 250);
    return Boolean(win);
  }

  function getPerfReport() {
    const tel = window.__CIF_TELEMETRY__;
    const samples = tel ? tel.frameDeltas.slice().sort((a, b) => a - b) : [];
    const n = samples.length;
    const sum = samples.reduce((a, b) => a + b, 0);
    const avg = n > 0 ? Math.round((sum / n) * 100) / 100 : 0;
    const p50 = n > 0 ? Math.round(samples[Math.floor(n * 0.5)] * 100) / 100 : 0;
    const p95 = n > 0 ? Math.round(samples[Math.min(n - 1, Math.floor(n * 0.95))] * 100) / 100 : 0;
    const max = n > 0 ? Math.round(samples[n - 1] * 100) / 100 : 0;
    const spikesOver33ms = samples.filter((d) => d > 33.4).length;
    const activeGl = tel
      ? tel.glRecords.filter(
          (r) => r.gl && typeof r.gl.isContextLost === "function" && !r.gl.isContextLost() && r.canvas && r.canvas.isConnected
        ).length
      : 0;
    const gpuSleeping = tel ? performance.now() - tel.getLastRafTs() > 120 : true;
    return {
      sampleCount: n,
      avgFrameMs: avg,
      p50FrameMs: p50,
      p95FrameMs: p95,
      maxFrameMs: max,
      spikesOver33ms,
      estFps: avg > 0 ? Math.round((1000 / avg) * 10) / 10 : 0,
      totalRafFrames: tel ? tel.getTotalFrames() : 0,
      activeWebGLContexts: activeGl,
      gpuSleeping
    };
  }

  // Dock button handlers
  dock.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-act]");
    if (!btn) return;
    const act = btn.getAttribute("data-act");
    if (act === "prev") stepPrev();
    else if (act === "next") stepNext();
    else if (act === "replay-beat") replayBeat();
    else if (act === "replay") replayScene();
    else if (act === "pause") pauseMotion();
    else if (act === "reduced-motion") toggleMotion();
    else if (act === "overview") toggleOverview();
    else if (act === "notes") toggleNotes();
    else if (act === "help") toggleHelp();
    else if (act === "review-mode") setMode(experienceMode === "review" ? "presenter" : "review");
    else if (act === "presenter-window") openPresenterConsole();
    else if (act === "fullscreen") toggleFullscreen();
    else if (act === "collapse-dock") {
      dockCollapsed = !dockCollapsed;
      dock.classList.toggle("is-collapsed", dockCollapsed);
      btn.textContent = dockCollapsed ? "▴" : "▾";
    } else if (act === "hide-chrome") {
      setChromeMode("hidden", false);
    }
  });

  // Review Workspace handlers
  reviewBar.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-rv-act]");
    if (!btn) return;
    const act = btn.getAttribute("data-rv-act");
    if (act === "toggle-pin") {
      const open = !reviewPinPanel.classList.contains("is-open");
      reviewPinPanel.classList.toggle("is-open", open);
      if (open) {
        reviewPinPanel.querySelector("[data-rv-pin-loc]").textContent = getReviewAddress();
        reviewPinPanel.querySelector("[data-rv-pin-msg]").textContent = "";
      }
    } else if (act === "copy-address") {
      const addr = getReviewAddress();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(addr).catch(() => {});
      }
      btn.textContent = "Đã chép!";
      setTimeout(() => { btn.textContent = "Sao chép vị trí"; }, 1000);
    } else if (act === "preview-transition") {
      if (currentIndex + 1 < scenes.length) {
        goTo(currentIndex + 1, true, 0);
      }
    } else if (act === "exit-review") {
      reviewPinPanel.classList.remove("is-open");
      setMode("presenter");
    }
  });

  reviewPinPanel.querySelector("[data-rv-pin-close]").addEventListener("click", () => {
    reviewPinPanel.classList.remove("is-open");
  });

  reviewPinPanel.querySelector("[data-rv-pin-copy]").addEventListener("click", () => {
    const snap = getAuthoritativeBeatState();
    const note = (reviewPinPanel.querySelector("[data-rv-pin-text]").value || "").trim();
    const pkt = {
      schema_version: "cif-pinned-feedback/rc9",
      created_at: new Date().toISOString(),
      project_id: manifest.project_id || manifest.slug || "deck",
      scene_id: snap.sceneId,
      step: snap.step,
      beat_state: snap.state,
      review_address: getReviewAddress(),
      note: note || "Cần tinh chỉnh trực quan tại nhịp này"
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(JSON.stringify(pkt, null, 2)).catch(() => {});
    }
    reviewPinPanel.querySelector("[data-rv-pin-msg]").textContent = "✓ Đã sao chép gói góp ý JSON";
  });

  reviewBottom.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-rv-act]");
    if (!btn) return;
    const act = btn.getAttribute("data-rv-act");
    if (act === "state-entry") {
      if (currentBeatSpec.seekCapability) seekBeat(currentStep, 0);
      else replayBeat();
    } else if (act === "state-mid") {
      if (currentBeatSpec.seekCapability && currentBeatSpec.mandatoryMs > 0) {
        seekBeat(currentStep, (currentBeatSpec.mandatoryMs * 0.5) / 1000);
      }
    } else if (act === "state-settled") {
      snapComplete();
    } else if (act === "replay-beat") {
      replayBeat();
    } else if (act === "pause") {
      pauseMotion();
    }
  });

  const rvScrub = reviewBottom.querySelector("[data-rv-scrub]");
  if (rvScrub) {
    rvScrub.addEventListener("input", () => {
      if (!currentBeatSpec.seekCapability) return;
      seekBeat(currentStep, parseFloat(rvScrub.value || "0") / 1000);
    });
  }

  function triggerSceneAction(payload = {}) {
    const activeScene = scenes[currentIndex];
    if (!activeScene || !payload || typeof payload !== "object") return false;
    if (payload.kind === "scenario" && payload.value) {
      const target = activeScene.querySelector(`[data-scenario="${payload.value}"], [data-mode="${payload.value}"]`);
      if (target) {
        target.click();
        publishSyncState();
        return true;
      }
    } else if (payload.kind === "range" && payload.id && payload.value !== undefined) {
      const inp = activeScene.querySelector(`#${CSS.escape(payload.id)}`);
      if (inp) {
        inp.value = String(payload.value);
        inp.dispatchEvent(new Event("input", { bubbles: true }));
        publishSyncState();
        return true;
      }
    } else if (payload.kind === "restore") {
      const defBtn = activeScene.querySelector("[data-default-scenario], [data-scenario]");
      if (defBtn) defBtn.click();
      activeScene.querySelectorAll('input[type="range"][value]').forEach((sl) => {
        sl.value = sl.getAttribute("value");
        sl.dispatchEvent(new Event("input", { bubbles: true }));
      });
      goTo(currentIndex, true, 0);
      publishSyncState();
      return true;
    }
    return false;
  }

  // Resume Banner & Font Scaler handlers
  resumeBanner.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-resume]");
    if (!btn) return;
    const act = btn.getAttribute("data-resume");
    if (act === "go") {
      resumeSavedPosition();
    } else {
      clearResumePosition();
      if (currentIndex !== 0 || currentStep !== 0) goTo(0, true, 0, "cut", true);
    }
  });
  notesDrawer.addEventListener("click", (e) => {
    const fBtn = e.target.closest("button[data-font-delta]");
    if (fBtn) adjustScriptFont(parseInt(fBtn.getAttribute("data-font-delta") || "0", 10));
  });

  function dispatchConsoleCommand(cmd, detail) {
    const cmdId = Date.now() + "-" + (++cmdSeq) + "-" + Math.random().toString(36).slice(2, 6);
    const payload = { type: "cif:remoteCmd", cmdId, cmd, detail: detail || {}, ts: Date.now() };
    try { if (syncChannel) syncChannel.postMessage(payload); } catch (_) {}
    try { localStorage.setItem(storageCmdKey, JSON.stringify(payload)); } catch (_) {}
    // Standalone fallback when Console is opened directly without an active audience window
    if (isPresenterConsoleRole && !remoteStageConnected) {
      executeRemoteCommandLocally(cmd, detail || {});
    }
  }

  function executeRemoteCommandLocally(cmd, detail = {}) {
    if (cmd === "prev") stepPrev();
    else if (cmd === "next") stepNext();
    else if (cmd === "snap") snapComplete();
    else if (cmd === "pause") pauseMotion();
    else if (cmd === "replay-beat") replayBeat();
    else if (cmd === "replay") replayScene();
    else if (cmd === "skip-scene") goTo(currentIndex + 1, true, 0);
    else if (cmd === "restore-scene") triggerSceneAction({ kind: "restore" });
    else if (cmd === "goTo" && typeof detail.index === "number") {
      goTo(detail.index, true, typeof detail.step === "number" ? detail.step : 0, "cut", Boolean(detail.settled));
    }
  }

  function handleSyncMessage(msg) {
    if (!msg || typeof msg !== "object") return;
    if (isPresenterConsoleRole) {
      if (msg.type === "cif:syncState") {
        remoteStageConnected = true;
        renderPresenterConsolePayload(msg);
      }
      return;
    }
    if (msg.cmdId) {
      if (seenCmdIds.includes(msg.cmdId)) return;
      seenCmdIds.push(msg.cmdId);
      if (seenCmdIds.length > 64) seenCmdIds.shift();
    }
    if (msg.type === "cif:consoleHello") {
      publishSyncState();
    } else if (msg.type === "cif:remoteCmd") {
      executeRemoteCommandLocally(msg.cmd, msg.detail || {});
    } else if (msg.type === "cif:sceneAction") {
      triggerSceneAction(msg.payload);
    } else if (msg.type === "cif:interact" && typeof msg.action === "string") {
      dispatchInteraction(msg.action, msg.payload || {}, { source: "console" });
    } else if (msg.type === "cif:resetInteraction") {
      resetInteraction({ reason: "console" });
    }
  }

  // Standalone Presenter Console button handlers & Dual-Channel (BroadcastChannel + localStorage) bridge
  consoleRoot.addEventListener("click", (e) => {
    const fBtn = e.target.closest("button[data-font-delta]");
    if (fBtn) {
      adjustScriptFont(parseInt(fBtn.getAttribute("data-font-delta") || "0", 10));
      return;
    }
    const iBtn = e.target.closest("button[data-cs-interact]");
    if (iBtn) {
      let payload = {};
      try { payload = JSON.parse(iBtn.getAttribute("data-cs-payload") || "{}"); } catch (_) {}
      const cmdId = Date.now() + "-" + (++cmdSeq);
      const msg = { type: "cif:interact", cmdId, action: iBtn.getAttribute("data-cs-interact"), payload };
      try { if (syncChannel) syncChannel.postMessage(msg); } catch (_) {}
      try { localStorage.setItem(storageCmdKey, JSON.stringify(msg)); } catch (_) {}
      return;
    }
    const btn = e.target.closest("button[data-cs-act]");
    if (!btn) return;
    const act = btn.getAttribute("data-cs-act");
    if (act === "open-audience") {
      const u = new URL(window.location.href);
      u.searchParams.delete("role");
      u.searchParams.delete("presenter");
      u.searchParams.delete("mode");
      u.searchParams.set("chrome", "0");
      window.open(u.toString(), "cif_audience_stage", "width=1280,height=720");
      setTimeout(() => {
        const hello = { type: "cif:consoleHello", cmdId: Date.now() + "-" + (++cmdSeq) };
        try { if (syncChannel) syncChannel.postMessage(hello); } catch (_) {}
        try { localStorage.setItem(storageCmdKey, JSON.stringify(hello)); } catch (_) {}
      }, 350);
      return;
    }
    if (act === "reset-interaction") {
      const msg = { type: "cif:resetInteraction", cmdId: Date.now() + "-" + (++cmdSeq) };
      try { if (syncChannel) syncChannel.postMessage(msg); } catch (_) {}
      try { localStorage.setItem(storageCmdKey, JSON.stringify(msg)); } catch (_) {}
      return;
    }
    dispatchConsoleCommand(act);
  });

  if (syncChannel) {
    syncChannel.addEventListener("message", (ev) => handleSyncMessage(ev.data));
  }
  if (!isPreviewEmbed) {
    window.addEventListener("storage", (ev) => {
      if (!ev.newValue) return;
      if (isPresenterConsoleRole && ev.key === storageStateKey) {
        try { handleSyncMessage(JSON.parse(ev.newValue)); } catch (_) {}
      } else if (!isPresenterConsoleRole && ev.key === storageCmdKey) {
        try { handleSyncMessage(JSON.parse(ev.newValue)); } catch (_) {}
      }
    });
  }
  if (isPresenterConsoleRole) {
    const hello = { type: "cif:consoleHello", cmdId: Date.now() + "-" + (++cmdSeq) };
    try { if (syncChannel) syncChannel.postMessage(hello); } catch (_) {}
    try { localStorage.setItem(storageCmdKey, JSON.stringify(hello)); } catch (_) {}
  }

  overview.querySelector("[data-close-overview]").addEventListener("click", () => {
    toggleOverview(false);
  });

  // Keyboard navigation (with repeat-key guard, Alt+R replayBeat, Alt+1..9 chapters)
  window.addEventListener("keydown", (e) => {
    if (isPresenterConsoleRole || isPreviewEmbed) return;
    const tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (e.target && e.target.isContentEditable)) {
      if (e.key === "Escape") e.target.blur();
      return;
    }
    if (e.metaKey || e.ctrlKey) return;

    if (e.altKey) {
      if (e.key === "r" || e.key === "R") {
        e.preventDefault();
        replayBeat();
        return;
      }
      if (/^[1-9]$/.test(e.key)) {
        if (jumpToChapter(parseInt(e.key, 10))) {
          e.preventDefault();
        }
      }
      return;
    }

    if (e.shiftKey && e.key === "ArrowRight") {
      e.preventDefault();
      goTo(currentIndex + 1, true, 0);
      return;
    }
    if (e.shiftKey && e.key === "ArrowLeft") {
      e.preventDefault();
      goTo(currentIndex - 1, true, 0);
      return;
    }
    if (e.shiftKey && (e.key === "r" || e.key === "R")) {
      e.preventDefault();
      replayScene();
      return;
    }

    switch (e.key) {
      case "ArrowRight":
      case "PageDown":
      case " ":
        if (!overviewOpen && !readerMode) {
          e.preventDefault();
          if (e.repeat) return; // Prevent held clicker/key burst skipping beats
          stepNext();
        }
        break;
      case "ArrowLeft":
      case "PageUp":
        if (!overviewOpen && !readerMode) {
          e.preventDefault();
          if (e.repeat) return;
          stepPrev();
        }
        break;
      case "]":
        e.preventDefault();
        goTo(currentIndex + 1, true, 0);
        break;
      case "[":
        e.preventDefault();
        goTo(currentIndex - 1, true, 0);
        break;
      case "Home":
        e.preventDefault();
        goTo(0, true, 0);
        break;
      case "End":
        e.preventDefault();
        goTo(scenes.length - 1, true, 0);
        break;
      case "g":
      case "G":
        e.preventDefault();
        toggleOverview();
        break;
      case "n":
      case "N":
        e.preventDefault();
        toggleNotes();
        break;
      case "d":
      case "D":
        e.preventDefault();
        toggleReader();
        break;
      case "m":
      case "M":
        e.preventDefault();
        toggleMotion();
        break;
      case "p":
      case "P":
        e.preventDefault();
        pauseMotion();
        break;
      case "f":
      case "F":
        e.preventDefault();
        toggleFullscreen();
        break;
      case "r":
      case "R":
        e.preventDefault();
        resetDeck();
        break;
      case "h":
      case "H":
        e.preventDefault();
        toggleChrome();
        break;
      case "v":
      case "V":
        e.preventDefault();
        setMode(experienceMode === "review" ? "presenter" : "review");
        break;
      case "w":
      case "W":
        e.preventDefault();
        openPresenterConsole();
        break;
      case "?":
        e.preventDefault();
        toggleHelp();
        break;
      case "Escape":
        if (helpOpen) toggleHelp(false);
        else if (overviewOpen) toggleOverview(false);
        else if (notesOpen) toggleNotes(false);
        else if (experienceMode === "review") setMode("presenter");
        else if (interactiveEnabled && getInteractionState().dirty) resetInteraction({ reason: "escape" });
        break;
    }
  });

  window.addEventListener("hashchange", () => {
    const t = resolveHashTarget();
    goTo(t.index, false, t.step, null, t.settled);
  });

  function syncFullscreenChromeTransition(fromNativeEvent) {
    if (fromNativeEvent) {
      if (document.fullscreenElement && experienceMode === "presenter") {
        setChromeMode("hidden", false);
      } else if (!document.fullscreenElement && !isF11Fullscreen && isWebProtocol && !forceHiddenChrome && !revealAllSteps && experienceMode === "audience") {
        clearFsAutoHide();
      }
      return;
    }
    const nowMatch = matchesScreenBounds();
    if (nowMatch !== wasScreenMatch) {
      wasScreenMatch = nowMatch;
      isF11Fullscreen = nowMatch && !document.fullscreenElement;
      if (nowMatch && experienceMode === "presenter") {
        setChromeMode("hidden", false);
      }
    }
  }
  window.addEventListener("resize", () => { syncFullscreenChromeTransition(false); updateScale(); });
  document.addEventListener("fullscreenchange", () => { syncFullscreenChromeTransition(true); updateScale(); });

  // Studio / Harness postMessage control bridge
  window.addEventListener("message", (ev) => {
    const msg = ev.data;
    if (!msg || typeof msg !== "object") return;
    if (msg.type === "cif:goToIndex" && typeof msg.index === "number") {
      goTo(msg.index, true, typeof msg.step === "number" ? msg.step : null, null, Boolean(msg.settled));
    } else if (msg.type === "cif:goToScene" && typeof msg.scene_id === "string") {
      const idx = scenes.findIndex((s) => s.getAttribute("data-scene-id") === msg.scene_id);
      if (idx >= 0) goTo(idx, true, typeof msg.step === "number" ? msg.step : null, null, Boolean(msg.settled));
    } else if (msg.type === "cif:stepNext") {
      stepNext({ force: Boolean(msg.force) });
    } else if (msg.type === "cif:snapComplete") {
      snapComplete();
    } else if (msg.type === "cif:stepPrev") {
      stepPrev();
    } else if (msg.type === "cif:replayBeat") {
      replayBeat();
    } else if (msg.type === "cif:replayScene") {
      replayScene();
    } else if (msg.type === "cif:seekBeat" && typeof msg.step === "number") {
      seekBeat(msg.step, Number(msg.timeSec) || 0);
    } else if (msg.type === "cif:pauseMotion") {
      pauseMotion(typeof msg.value === "boolean" ? msg.value : undefined);
    } else if (msg.type === "cif:togglePause") {
      pauseMotion();
    } else if (msg.type === "cif:resetDeck") {
      resetDeck();
    } else if (msg.type === "cif:previewTransition" && typeof msg.index === "number") {
      goTo(msg.index, true, 0, msg.transition || "crossfade");
    } else if (msg.type === "cif:setReducedMotion") {
      toggleMotion(Boolean(msg.value));
    } else if (msg.type === "cif:setMode" && typeof msg.mode === "string") {
      setMode(msg.mode);
    } else if (msg.type === "cif:setChromeMode") {
      setChromeMode(msg.value === "visible" || msg.value === true ? "visible" : "hidden", true);
    } else if (msg.type === "cif:setInteractiveEnabled") {
      setInteractiveEnabled(Boolean(msg.value));
    } else if (msg.type === "cif:dispatchInteraction" && typeof msg.action === "string") {
      dispatchInteraction(msg.action, msg.payload || {}, { source: "host", allowInAuto: Boolean(msg.allowInAuto) });
    } else if (msg.type === "cif:resetInteraction") {
      resetInteraction({ reason: "host" });
    }
  });

  // Speaker & Presenter Console timer updater
  setInterval(() => {
    if (!notesOpen && !isPresenterConsoleRole) return;
    const elapsed = Math.floor((Date.now() - startTime) / 1000);
    const mm = String(Math.floor(elapsed / 60)).padStart(2, "0");
    const ss = String(elapsed % 60).padStart(2, "0");
    const timerEl = notesDrawer.querySelector("[data-notes-timer]");
    if (timerEl) timerEl.textContent = mm + ":" + ss;
    const csTimer = consoleRoot.querySelector("[data-cs-timer]");
    if (csTimer) csTimer.textContent = mm + ":" + ss;
  }, 1000);

  // Public Presentation, Review, Interaction & QA Harness API (v1.4.0-stage)
  window.CIFDeck = {
    version: "1.4.0-stage",
    hasWorldStage: () => Boolean(worldEl),
    getWorldState: () => ({ ...currentWorldSnapshot, camera: { ...currentWorldSnapshot.camera } }),
    projectWorldPoint,
    syncWorldPins,
    triggerSceneAction,
    count: () => scenes.length,
    currentIndex: () => currentIndex,
    currentStep: () => currentStep,
    maxStep: () => getMaxStep(scenes[currentIndex]),
    remainingBeats: () => getAuthoritativeBeatState().remainingBeats,
    currentSceneId: () => scenes[currentIndex].getAttribute("data-scene-id"),
    getBeatState: getAuthoritativeBeatState,
    getCueDefinitions: getCueDefinitionsForScene,
    getUpNextPreview,
    getCueScriptSnapshot,
    getResumeState,
    clearResumeState: clearResumePosition,
    resumeSavedPosition,
    getChapters,
    jumpToChapter,
    getPerfReport,
    resetPerfSamples: () => window.__CIF_TELEMETRY__ && window.__CIF_TELEMETRY__.resetSamples(),
    getReviewAddress,
    getLastAddressWarning: () => lastAddressWarning,
    getMode: () => experienceMode,
    setMode,
    getAdvancePolicy: () => advancePolicy,
    setAdvancePolicy(p) {
      if (["snap", "snap-all", "guard", "immediate"].includes(p)) advancePolicy = p;
      updateControlSurfaces();
      return advancePolicy;
    },
    goTo,
    nextScene: () => goTo(currentIndex + 1, true, 0),
    prevScene: () => goTo(currentIndex - 1, true, 0),
    stepNext,
    stepPrev,
    snapComplete,
    replayBeat,
    replayScene,
    seekBeat,
    pauseMotion,
    isMotionPaused: () => motionPaused,
    isReducedMotion: () => reducedMotion,
    resetDeck,
    registerScene(sceneId, hooks) {
      if (sceneId && hooks && typeof hooks === "object") {
        sceneHooks.set(sceneId, normalizeSceneHooks(hooks));
      }
    },
    toggleOverview,
    toggleNotes,
    toggleHelp,
    toggleReader,
    toggleMotion,
    getChromeState: () => chromeState,
    setChromeMode,
    toggleChrome,
    openPresenterConsole,
    getManifest: () => manifest,
    isInteractiveEnabled: () => interactiveEnabled,
    setInteractiveEnabled,
    getInteractionState,
    dispatchInteraction,
    notifyInteractionMutated,
    resetInteraction,
    resolveInteractionCanonicalExit,
    createGlGuard
  };

  if (Array.isArray(window.__CIF_PREBOOT__)) {
    window.__CIF_PREBOOT__.forEach((entry) => {
      if (Array.isArray(entry) && entry[0] && entry[1]) {
        sceneHooks.set(entry[0], normalizeSceneHooks(entry[1]));
      }
    });
  }

  if (experienceMode === "presenter") {
    commitChromeVisible();
  } else {
    commitChromeHidden();
  }
  if (experienceMode === "review") {
    renderReviewWorkspace();
  }

  checkResumeOnBoot();
  const initialTarget = resolveHashTarget();
  goTo(initialTarget.index, false, initialTarget.step, null, initialTarget.settled);
  if (isPresenterConsoleRole) {
    try {
      const cached = localStorage.getItem(storageStateKey);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed && parsed.type === "cif:syncState") renderPresenterConsolePayload(parsed);
      }
    } catch (_) {}
  }
})();
