#!/usr/bin/env python3
"""
CIF Slides — Independent Temporal, Motion Continuity, Beat Lifecycle & GPU QA (RC.8)
Inspects real browser execution over time, rather than static screenshots only:
- TMP-STEP-001: Progressive [data-step] beat reveals mutate visibly and leave 0 hidden beats at final step
- TMP-STEP-002: Anti-spoofing viewport/stage pixel-delta check defeating 0x0 dummy [data-step] spans
- TMP-BEAT-001: Beat Lifecycle settles cleanly to HOLDING or COMPLETED (never stuck in PLAYING or FAILED)
- TMP-LOCK-001: Elements marked [data-cif-lock-hold] remain stationary during holds while overlays move
- TMP-GPU-001: Stillness COMPLETED holds sleep at 0 rAF frames (rc8) & exited scenes dispose WebGL contexts
- TMP-TRN-001: Forward/backward/rapid navigation, replayScene(), and data-cif-morph leave 0 orphaned overlays
- TMP-A11Y-001: ?reducedMotion=1 reveals all [data-step] and [data-animate] nodes at opacity 1 without blocking
- INT-STATE-001: Sliders, tabs/scenarios/reveals mutate state cleanly and emit zero NaN/undefined
"""

import json
import shutil
import sys
import time
from pathlib import Path
from playwright.sync_api import sync_playwright
from browser_qa import launch_chromium


def wait_for_beat_settle(page, max_wait_ms: int = 2600):
    t_start = time.time()
    deadline = t_start + (max_wait_ms / 1000.0)
    extended_once = False
    while time.time() < deadline:
        st = page.evaluate(
            """() => {
              if (!window.CIFDeck || typeof window.CIFDeck.getBeatState !== 'function') {
                return { legacy: true, canAdvance: true, state: 'COMPLETED', mandatoryMs: 0 };
              }
              return window.CIFDeck.getBeatState();
            }"""
        )
        if st.get("legacy"):
            page.wait_for_timeout(420)
            return st
        if not extended_once and 0 < st.get("mandatoryMs", 0) <= 6000 and st.get("mandatoryMs", 0) > max_wait_ms - 400:
            deadline = t_start + (st["mandatoryMs"] / 1000.0) + 0.6
            extended_once = True
        if st.get("canAdvance") or st.get("state") in ("HOLDING", "COMPLETED", "FAILED", "PAUSED"):
            page.wait_for_timeout(60)
            return st
        page.wait_for_timeout(45)
    return page.evaluate(
        "() => (window.CIFDeck && window.CIFDeck.getBeatState ? window.CIFDeck.getBeatState() : { state: 'TIMEOUT', canAdvance: false })"
    )


def run_temporal_qa(project_dir: Path):
    t0 = time.time()
    manifest = json.loads((project_dir / "deck.manifest.json").read_text(encoding="utf-8"))
    is_rc8 = manifest.get("quality_contract") in ("rc8", "rc9", "rc10", "rc11", "rc12", "rc13", "rc14")
    index_path = project_dir / "index.html"
    qa_dir = project_dir / "qa"
    qa_dir.mkdir(parents=True, exist_ok=True)

    issues = []
    scene_temporal = []
    console_errors = []
    page_errors = []
    perf_summary = {}

    def add_issue(rule_id, sub_type, scene_id, detail=None):
        item = {"rule_id": rule_id, "type": sub_type, "scene_id": scene_id}
        if detail:
            item.update(detail)
        issues.append(item)

    with sync_playwright() as pw:
        browser = launch_chromium(pw)

        # 1. Live Motion, Step Pixel-Delta, Beat Lifecycle, Reference Lock & GPU Audit (1600x900)
        ctx = browser.new_context(viewport={"width": 1600, "height": 900}, device_scale_factor=1)
        page = ctx.new_page()
        page.on("console", lambda m: console_errors.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: page_errors.append(str(e)))
        page.goto(index_path.resolve().as_uri(), wait_until="load")
        page.evaluate("() => document.fonts.ready")
        page.wait_for_timeout(160)

        stage_loc = page.locator(".cif-stage")

        for idx, scn in enumerate(manifest["scenes"]):
            sid = scn["scene_id"]
            page.evaluate(f"() => window.CIFDeck.goTo({idx}, true, 0)")
            page.wait_for_timeout(180)

            b0 = wait_for_beat_settle(page, 2800)
            if not b0.get("legacy") and b0.get("state") in ("PLAYING", "FAILED", "TIMEOUT"):
                add_issue("TMP-BEAT-001", "BEAT_NEVER_SETTLED", sid, {"step": 0, "state": b0.get("state")})

            step_info = page.evaluate(
                r"""
                () => {
                  const act = document.querySelector('.cif-scene.is-active');
                  if (!act) return { maxStep: 0, vis0: 0, totalSteps: 0 };
                  const nodes = Array.from(act.querySelectorAll('[data-step]'));
                  const maxStep = window.CIFDeck.maxStep();
                  const vis0 = nodes.filter((n) => parseFloat(getComputedStyle(n).opacity) > 0.85).length;
                  return { maxStep, vis0, totalSteps: nodes.length };
                }
                """
            )
            step_progress_ok = True
            zero_visual_delta_steps = []
            if step_info["maxStep"] > 0:
                vis_counts = [step_info["vis0"]]
                prev_shot = stage_loc.screenshot()
                for step_k in range(1, step_info["maxStep"] + 1):
                    page.evaluate("() => window.CIFDeck.stepNext({ force: true })")
                    bst = wait_for_beat_settle(page, 2800)
                    if not bst.get("legacy") and bst.get("state") in ("PLAYING", "FAILED", "TIMEOUT"):
                        step_progress_ok = False
                        add_issue("TMP-BEAT-001", "BEAT_NEVER_SETTLED", sid, {"step": step_k, "state": bst.get("state")})
                    cur_shot = stage_loc.screenshot()
                    if cur_shot == prev_shot:
                        step_progress_ok = False
                        zero_visual_delta_steps.append(step_k)
                        add_issue(
                            "TMP-STEP-002",
                            "ZERO_VISUAL_MUTATION_ON_STEP",
                            sid,
                            {"step": step_k, "reason": "Stage pixels were 100% identical before and after stepNext()"},
                        )
                    prev_shot = cur_shot

                    if step_info["totalSteps"] > 0:
                        vc = page.evaluate(
                            """() => {
                              const act = document.querySelector('.cif-scene.is-active');
                              const nodes = Array.from(act.querySelectorAll('[data-step]'));
                              return {
                                visible: nodes.filter((n) => parseFloat(getComputedStyle(n).opacity) > 0.85).length
                              };
                            }"""
                        )
                        vis_counts.append(vc["visible"])

                if step_info["totalSteps"] > 0:
                    final_hidden = page.evaluate(
                        """() => {
                          const act = document.querySelector('.cif-scene.is-active');
                          const curStep = window.CIFDeck && window.CIFDeck.currentStep ? window.CIFDeck.currentStep() : 999;
                          return Array.from(act.querySelectorAll('[data-step]')).filter((n) => {
                            const retireAt = n.getAttribute('data-retire-on-step');
                            if (retireAt !== null && parseInt(retireAt, 10) <= curStep) return false;
                            return parseFloat(getComputedStyle(n).opacity) < 0.85;
                          }).length;
                        }"""
                    )
                    if final_hidden > 0 or (max(vis_counts) <= vis_counts[0] and vis_counts[0] == 0):
                        step_progress_ok = False
                        add_issue(
                            "TMP-STEP-001",
                            "BROKEN_PROGRESSIVE_STEP",
                            sid,
                            {"vis_counts": vis_counts, "final_hidden": final_hidden},
                        )

            # Locked reference frame stability during hold ([data-cif-lock-hold] / TMP-LOCK-001)
            has_locks = page.evaluate("() => document.querySelectorAll('.cif-scene.is-active [data-cif-lock-hold]').length")
            if has_locks > 0:
                snap_a = page.evaluate(
                    """() => Array.from(document.querySelectorAll('.cif-scene.is-active [data-cif-lock-hold]')).map((el) => {
                      const r = el.getBoundingClientRect();
                      return { id: el.getAttribute('data-cif-lock-hold') || el.tagName, x: r.left, y: r.top, w: r.width, h: r.height, tr: getComputedStyle(el).transform };
                    })"""
                )
                page.wait_for_timeout(280)
                snap_b = page.evaluate(
                    """() => Array.from(document.querySelectorAll('.cif-scene.is-active [data-cif-lock-hold]')).map((el) => {
                      const r = el.getBoundingClientRect();
                      return { id: el.getAttribute('data-cif-lock-hold') || el.tagName, x: r.left, y: r.top, w: r.width, h: r.height, tr: getComputedStyle(el).transform };
                    })"""
                )
                for a, b in zip(snap_a, snap_b):
                    drift = max(abs(a["x"] - b["x"]), abs(a["y"] - b["y"]), abs(a["w"] - b["w"]), abs(a["h"] - b["h"]))
                    if drift > 0.6 or a["tr"] != b["tr"]:
                        add_issue(
                            "TMP-LOCK-001",
                            "LOCKED_REFERENCE_DRIFT_DURING_HOLD",
                            sid,
                            {"anchor": a["id"], "max_px_drift": round(drift, 2), "tr_before": a["tr"], "tr_after": b["tr"]},
                        )

            # Stillness GPU sleep check on rc8 COMPLETED beats (TMP-GPU-001)
            if is_rc8:
                hold_st = page.evaluate(
                    "() => window.CIFDeck && window.CIFDeck.getBeatState ? window.CIFDeck.getBeatState() : null"
                )
                if hold_st and hold_st.get("state") == "COMPLETED" and hold_st.get("settleMode") == "still":
                    f_start = page.evaluate("() => window.CIFDeck.getPerfReport().totalRafFrames")
                    page.wait_for_timeout(220)
                    f_end = page.evaluate("() => window.CIFDeck.getPerfReport().totalRafFrames")
                    if f_end - f_start > 2:
                        add_issue(
                            "TMP-GPU-001",
                            "STILLNESS_HOLD_RAF_SPIN",
                            sid,
                            {"raf_frames_in_220ms": f_end - f_start},
                        )

            # Check replayScene() restores step 0 cleanly
            if step_info["maxStep"] > 0:
                page.evaluate("() => window.CIFDeck.replayScene()")
                page.wait_for_timeout(100)
                cur_after_replay = page.evaluate("() => window.CIFDeck.currentStep()")
                if cur_after_replay != 0:
                    add_issue("TMP-STEP-001", "REPLAY_DID_NOT_RESET_STEP", sid, {"step": cur_after_replay})
                for _ in range(step_info["maxStep"]):
                    page.evaluate("() => window.CIFDeck.stepNext({ force: true })")
                    page.wait_for_timeout(80)

            # Interactive state matrix (sliders min/max, tabs/scenarios/reveals, NaN/undefined guard)
            inter_check = page.evaluate(
                r"""
                () => {
                  const act = document.querySelector('.cif-scene.is-active');
                  if (!act) return { controls: 0, failures: [] };
                  const failures = [];
                  let controls = 0;

                  const checkNan = (label) => {
                    const txt = (act.innerText || '');
                    const m = txt.match(/\b(NaN|undefined|Infinity)\b/g);
                    if (m) failures.push({ control: label, reason: 'INVALID_RUNTIME_STRING', found: m });
                  };

                  act.querySelectorAll('input[type="range"]').forEach((sl) => {
                    controls++;
                    const orig = sl.value;
                    const min = sl.min || '0';
                    const max = sl.max || '100';
                    const before = act.innerText + '|' + (act.querySelector('svg') ? act.querySelector('svg').innerHTML.length : 0);
                    const nextVal = orig === max ? min : max;
                    sl.value = nextVal;
                    sl.dispatchEvent(new Event('input', { bubbles: true }));
                    sl.dispatchEvent(new Event('change', { bubbles: true }));
                    checkNan(sl.id || 'range');
                    const after = act.innerText + '|' + (act.querySelector('svg') ? act.querySelector('svg').innerHTML.length : 0);
                    if (before === after) {
                      failures.push({ control: sl.id || 'range', reason: 'DEAD_SLIDER' });
                    }
                    sl.value = orig;
                    sl.dispatchEvent(new Event('input', { bubbles: true }));
                    sl.dispatchEvent(new Event('change', { bubbles: true }));
                  });

                  const btns = Array.from(act.querySelectorAll('button[data-scenario], button[data-tab], button[data-view], button[data-reveal], button[data-q]'));
                  if (btns.length >= 2) {
                    controls++;
                    const targetBtn = btns.find((b) => !b.classList.contains('is-active') && !b.classList.contains('active')) || btns[1];
                    const restoreBtn = btns.find((b) => b.classList.contains('is-active') || b.classList.contains('active')) || btns[0];
                    const snap = (el) => el.innerText + '|' + Array.from(el.querySelectorAll('svg')).map((s) => s.innerHTML.length).join(',');
                    const before = snap(act);
                    targetBtn.click();
                    checkNan(targetBtn.getAttribute('data-scenario') || targetBtn.getAttribute('data-view') || targetBtn.getAttribute('data-tab') || 'btn');
                    const after = snap(act);
                    if (before === after) {
                      failures.push({ control: targetBtn.textContent.trim().slice(0, 32), reason: 'DEAD_SCENARIO_BUTTON' });
                    }
                    restoreBtn.click();
                  }
                  checkNan('static-state');
                  return { controls, failures };
                }
                """
            )
            for fl in inter_check["failures"]:
                add_issue("INT-STATE-001", fl["reason"], sid, fl)

            # Optional CIF Interactive Intelligence Contract Audit (auto-detected; 0 burden on non-interactive scenes)
            ic_audit = page.evaluate(
                r"""
                () => {
                  if (!window.CIFDeck || typeof window.CIFDeck.getInteractionState !== 'function') {
                    return { opted_in: false, failures: [], actions_tested: 0 };
                  }
                  let st0 = window.CIFDeck.getInteractionState();
                  if (!st0 || st0.policy === 'NONE') {
                    return { opted_in: false, failures: [], actions_tested: 0 };
                  }
                  const failures = [];
                  const actEl = document.querySelector('.cif-scene.is-active');
                  const checkNoNan = (phase) => {
                    const m = ((actEl && actEl.innerText) || '').match(/\b(NaN|undefined|Infinity)\b/g);
                    if (m) failures.push({ reason: 'INTERACTION_NAN_STRING', phase, found: m });
                  };

                  if (st0.policy === 'NON_INTERACTIVE_INTENTIONAL') {
                    const attempt = window.CIFDeck.dispatchInteraction('__QA_PROBE__', {});
                    if (attempt && attempt.accepted) {
                      failures.push({ reason: 'NON_INTERACTIVE_SCENE_ACCEPTED_DISPATCH' });
                    }
                    return { opted_in: true, policy: st0.policy, actions_tested: 0, failures };
                  }

                  const rest = window.CIFDeck.getInteractionState();
                  const unk = window.CIFDeck.dispatchInteraction('__CIF_UNKNOWN_ACTION__', { bad: NaN });
                  const afterUnk = window.CIFDeck.getInteractionState();
                  if ((unk && unk.accepted) || afterUnk.state !== rest.state) {
                    failures.push({ reason: 'UNKNOWN_ACTION_MUTATED_STATE', after: afterUnk.state });
                  }

                  const actions = Array.isArray(rest.actions) ? rest.actions : [];
                  let tested = 0;
                  for (const a of actions.slice(0, 3)) {
                    tested++;
                    window.CIFDeck.dispatchInteraction(a.action, a.payload || {});
                    checkNoNan('after:' + a.action);
                  }

                  if (actions.length > 0 && actEl) {
                    const proxies = actEl.querySelectorAll('.cif-spatial-focus-proxy');
                    if (proxies.length === 0) {
                      failures.push({ reason: 'MISSING_ACCESSIBLE_FOCUS_PROXIES' });
                    }
                  }

                  window.CIFDeck.resetInteraction({ reason: 'temporal-qa' });
                  const r1 = window.CIFDeck.getInteractionState();
                  window.CIFDeck.resetInteraction({ reason: 'temporal-qa' });
                  const r2 = window.CIFDeck.getInteractionState();
                  if (r1.executing || r1.dirty || r1.state !== r2.state) {
                    failures.push({ reason: 'NON_IDEMPOTENT_OR_STUCK_RESET', r1: r1.state, r2: r2.state, dirty: r1.dirty });
                  }

                  const acceptAct = actions.find((a) => {
                    const out = window.CIFDeck.dispatchInteraction(a.action, a.payload || {});
                    return out && out.accepted;
                  });
                  if (acceptAct) {
                    window.CIFDeck.resolveInteractionCanonicalExit('temporal-qa');
                    const postExit = window.CIFDeck.getInteractionState();
                    if (postExit.executing || postExit.state === 'ERROR') {
                      failures.push({ reason: 'CANONICAL_EXIT_FAILED', state: postExit.state });
                    }
                    checkNoNan('after:canonicalExit');
                  }
                  window.CIFDeck.resetInteraction({ reason: 'temporal-qa-cleanup' });
                  return { opted_in: true, policy: st0.policy, actions_tested: tested, failures };
                }
                """
            )
            for fl in ic_audit.get("failures", []):
                add_issue("INT-STATE-001", fl["reason"], sid, fl)

            # Check WebGL disposal on scene exit (TMP-GPU-001)
            has_gl_on_scene = page.evaluate(
                """() => {
                  const act = document.querySelector('.cif-scene.is-active');
                  if (!act || act.getAttribute('data-cif-persistent-gl') === 'true') return false;
                  const tel = window.__CIF_TELEMETRY__;
                  if (!tel) return false;
                  return tel.glRecords.some((r) => act.contains(r.canvas) && r.gl && !r.gl.isContextLost());
                }"""
            )
            if has_gl_on_scene and len(manifest["scenes"]) > 1:
                other_idx = (idx + 1) % len(manifest["scenes"])
                page.evaluate(f"() => window.CIFDeck.goTo({other_idx}, true, 0)")
                # Wait past 520ms transition window so post-transition onExit disposes WebGL safely without mid-transition white flash
                page.wait_for_timeout(600)
                leaked_gl = page.evaluate(
                    f"""() => {{
                      const exited = document.querySelectorAll('.cif-scene')[{idx}];
                      const tel = window.__CIF_TELEMETRY__;
                      if (!exited || !tel) return 0;
                      return tel.glRecords.filter((r) => exited.contains(r.canvas) && r.gl && !r.gl.isContextLost()).length;
                    }}"""
                )
                if leaked_gl > 0:
                    add_issue("TMP-GPU-001", "UNDISPOSED_WEBGL_CONTEXT_ON_EXIT", sid, {"leaked_contexts": leaked_gl})

            scene_temporal.append({
                "scene_id": sid,
                "max_step": step_info["maxStep"],
                "step_progression_ok": step_progress_ok,
                "zero_visual_delta_steps": zero_visual_delta_steps,
                "interactive_controls": inter_check["controls"] + (ic_audit.get("actions_tested", 0) if ic_audit.get("opted_in") else 0),
                "interaction_opted_in": bool(ic_audit.get("opted_in")),
                "interaction_failures": len(inter_check["failures"]) + len(ic_audit.get("failures", [])),
            })

        # 2. Morph & Mid-Transition Visual/WebGL Integrity + Reverse/Pause/Replay Stability
        for idx in range(len(manifest["scenes"]) - 1):
            page.evaluate(f"() => window.CIFDeck.goTo({idx}, true, 0)")
            page.wait_for_timeout(600)
            morph_check = page.evaluate(
                r"""
                () => {
                  const scenes = document.querySelectorAll('.cif-scene');
                  const a = scenes[window.CIFDeck.currentIndex()];
                  const b = scenes[window.CIFDeck.currentIndex() + 1];
                  if (!a || !b) return { pairs: 0, broken: [] };
                  const aIds = Array.from(a.querySelectorAll('[data-cif-morph]')).map((e) => ({ id: e.getAttribute('data-cif-morph'), r: e.getBoundingClientRect() }));
                  const broken = [];
                  aIds.forEach((item) => {
                    const match = b.querySelector(`[data-cif-morph="${item.id}"]`);
                    if (match && (item.r.width < 1 || item.r.height < 1)) {
                      broken.push({ id: item.id, reason: 'ZERO_AREA_MORPH_SOURCE' });
                    }
                  });
                  return { pairs: aIds.length, broken };
                }
                """
            )
            for bk in morph_check["broken"]:
                add_issue("TMP-TRN-001", bk["reason"], manifest["scenes"][idx]["scene_id"], bk)

            # Trigger real animated transition idx -> idx + 1 and inspect mid-transition frames (T+45ms & T+180ms)
            page.evaluate(f"() => window.CIFDeck.goTo({idx + 1}, true, 0)")
            for wait_ms in (45, 135):
                page.wait_for_timeout(wait_ms)
                mid_check = page.evaluate(
                    r"""
                    () => {
                      const tel = window.__CIF_TELEMETRY__;
                      const scenes = Array.from(document.querySelectorAll('.cif-scene'));
                      const visibleLostGl = [];
                      const wipeBleeds = [];
                      scenes.forEach((scn) => {
                        const cs = getComputedStyle(scn);
                        const op = parseFloat(cs.opacity || '0');
                        const isVis = cs.visibility !== 'hidden' && cs.display !== 'none' && op > 0.05;
                        if (isVis && tel && Array.isArray(tel.glRecords)) {
                          tel.glRecords.forEach((rec) => {
                            if (scn.contains(rec.canvas) && rec.gl && rec.gl.isContextLost()) {
                              const cr = rec.canvas.getBoundingClientRect();
                              if (cr.width > 10 && cr.height > 10) {
                                visibleLostGl.push({
                                  scene_id: scn.getAttribute('data-scene-id') || '',
                                  opacity: op,
                                  canvas_w: Math.round(cr.width),
                                  canvas_h: Math.round(cr.height)
                                });
                              }
                            }
                          });
                        }
                        if (scn.classList.contains('is-entering-chapter-wipe')) {
                          const leaving = document.querySelector('.cif-scene.is-leaving');
                          const bgStr = cs.backgroundColor || '';
                          const isTransparentBg = bgStr === 'transparent' || bgStr === 'rgba(0, 0, 0, 0)';
                          const leavingOp = leaving ? parseFloat(getComputedStyle(leaving).opacity || '0') : 0;
                          if (leaving && (op < 0.96 || (isTransparentBg && leavingOp > 0.85 && !leaving.classList.contains('is-leaving-fade')))) {
                            wipeBleeds.push({
                              entering_scene: scn.getAttribute('data-scene-id') || '',
                              leaving_scene: leaving.getAttribute('data-scene-id') || '',
                              entering_opacity: Math.round(op * 1000) / 1000,
                              transparent_entering_bg: isTransparentBg
                            });
                          }
                        }
                      });
                      return { visibleLostGl, wipeBleeds };
                    }
                    """
                )
                for lg in mid_check["visibleLostGl"]:
                    if not any(i["rule_id"] == "TMP-TRN-002" and i["scene_id"] == lg["scene_id"] for i in issues):
                        add_issue("TMP-TRN-002", "VISIBLE_LOST_WEBGL_DURING_TRANSITION", lg["scene_id"], lg)
                for wb in mid_check["wipeBleeds"]:
                    if not any(i["rule_id"] == "TMP-TRN-003" and i["scene_id"] == wb["entering_scene"] for i in issues):
                        add_issue("TMP-TRN-003", "SEMI_TRANSPARENT_WIPE_BLEED", wb["entering_scene"], wb)
            page.wait_for_timeout(420)

        if len(manifest["scenes"]) >= 2:
            # Verify Pause / Resume / Replay & Rapid Reverse Navigation
            ctl_check = page.evaluate(
                """() => {
                  if (!window.CIFDeck) return { ok: true };
                  if (typeof window.CIFDeck.pauseMotion === 'function') {
                    window.CIFDeck.pauseMotion(true);
                    const pausedOk = window.CIFDeck.isMotionPaused() === true;
                    window.CIFDeck.pauseMotion(false);
                    const resumedOk = window.CIFDeck.isMotionPaused() === false;
                    if (!pausedOk || !resumedOk) return { ok: false, reason: 'PAUSE_RESUME_DESYNC' };
                  }
                  if (typeof window.CIFDeck.replayScene === 'function') {
                    window.CIFDeck.replayScene();
                  }
                  return { ok: true };
                }"""
            )
            if not ctl_check.get("ok", True):
                add_issue("TMP-CTL-001", ctl_check["reason"], manifest["scenes"][0]["scene_id"], ctl_check)
            page.keyboard.press("ArrowRight")
            page.wait_for_timeout(45)
            page.keyboard.press("ArrowLeft")
            page.wait_for_timeout(45)
            page.keyboard.press("r")
            page.wait_for_timeout(600)
            stuck_morph = page.evaluate(
                """() => ({
                  hiddenCount: document.querySelectorAll('.cif-morph-hidden').length,
                  layerCount: document.querySelectorAll('.cif-morph-layer').length,
                  leavingCount: document.querySelectorAll('.cif-scene.is-leaving').length,
                  indexAfterReset: window.CIFDeck.currentIndex()
                })"""
            )
            if stuck_morph["hiddenCount"] > 0 or stuck_morph["layerCount"] > 0:
                add_issue("TMP-TRN-001", "ORPHANED_MORPH_OVERLAY", manifest["scenes"][0]["scene_id"], stuck_morph)
            if stuck_morph["indexAfterReset"] != 0:
                add_issue("TMP-TRN-001", "RESET_FAILED", manifest["scenes"][0]["scene_id"], stuck_morph)

        perf_summary = page.evaluate(
            "() => (window.CIFDeck && window.CIFDeck.getPerfReport ? window.CIFDeck.getPerfReport() : {})"
        )
        ctx.close()

        # 3. Reduced Motion Accessibility Verification (?reducedMotion=1)
        rctx = browser.new_context(viewport={"width": 1366, "height": 768})
        rpage = rctx.new_page()
        rpage.goto(index_path.resolve().as_uri() + "?reducedMotion=1", wait_until="load")
        rpage.evaluate("() => document.fonts.ready")
        for idx, scn in enumerate(manifest["scenes"]):
            rpage.evaluate(f"() => window.CIFDeck.goTo({idx})")
            rpage.wait_for_timeout(60)
            hidden_in_rm = rpage.evaluate(
                """() => {
                  const act = document.querySelector('.cif-scene.is-active');
                  if (!act) return 0;
                  const targets = Array.from(act.querySelectorAll('[data-step], [data-animate]'));
                  return targets.filter((el) => parseFloat(getComputedStyle(el).opacity) < 0.9).length;
                }"""
            )
            if hidden_in_rm > 0:
                add_issue("TMP-A11Y-001", "REDUCED_MOTION_IGNORED_HIDDEN_CONTENT", scn["scene_id"], {"hidden_nodes": hidden_in_rm})
        rctx.close()

        # 4. Feature-Disabled Compatibility Verification (?interactive=0) when any scene opts into adapter.interaction
        if any(s.get("interaction_opted_in") for s in scene_temporal):
            dctx = browser.new_context(viewport={"width": 1600, "height": 900})
            dpage = dctx.new_page()
            dpage.goto(index_path.resolve().as_uri() + "?interactive=0", wait_until="load")
            dpage.evaluate("() => document.fonts.ready")
            dpage.wait_for_timeout(140)
            for idx, scn in enumerate(manifest["scenes"]):
                if not scene_temporal[idx].get("interaction_opted_in"):
                    continue
                dpage.evaluate(f"() => window.CIFDeck.goTo({idx}, false, 0, 'cut', true)")
                dpage.wait_for_timeout(80)
                dis_chk = dpage.evaluate(
                    """() => ({
                      enabled: window.CIFDeck.isInteractiveEnabled ? window.CIFDeck.isInteractiveEnabled() : true,
                      state: window.CIFDeck.getInteractionState ? window.CIFDeck.getInteractionState() : null,
                      proxies: document.querySelectorAll('.cif-scene.is-active .cif-spatial-focus-proxy').length,
                      disp: window.CIFDeck.dispatchInteraction ? window.CIFDeck.dispatchInteraction('__PROBE__', {}) : null
                    })"""
                )
                if dis_chk["enabled"] or (dis_chk["state"] and dis_chk["state"].get("supported")) or dis_chk["proxies"] > 0 or (dis_chk["disp"] and dis_chk["disp"].get("accepted")):
                    add_issue("INT-STATE-001", "FEATURE_DISABLED_FALLBACK_LEAK", scn["scene_id"], dis_chk)
            dctx.close()
        browser.close()

    if len(console_errors) > 0 or len(page_errors) > 0:
        add_issue("TMP-TRN-001", "RUNTIME_JS_ERRORS_DURING_PLAYBACK", "deck", {"console_errors": console_errors, "page_errors": page_errors})

    passed = len(issues) == 0
    exp_report = {
        "schema_version": "cif-experience-qa/v0.3",
        "project_id": manifest["project_id"],
        "inspected_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "duration_sec": round(time.time() - t0, 2),
        "hard_gates_passed": passed,
        "issues_count": len(issues),
        "issues": issues,
        "performance_telemetry": perf_summary,
        "host_capabilities": {
            "playwright_chromium": True,
            "ffmpeg_available": bool(shutil.which("ffmpeg")),
            "physical_projector_5m": False
        },
        "scenes": scene_temporal,
        "quality_layers_v2": {
            "layer_a_functional": "PASS" if (len(console_errors) == 0 and len(page_errors) == 0) else "FAIL",
            "layer_b_readability": "SEE_TECHNICAL_REPORT",
            "layer_c_visual_craft": "PENDING_INDEPENDENT_CRITIC",
            "layer_d_temporal_craft": "PASS" if not any(i["rule_id"].startswith("TMP-") for i in issues) else "FAIL",
            "layer_e_web_native_experience": "PASS" if not any(i["rule_id"] == "INT-STATE-001" for i in issues) else "FAIL",
            "layer_f_human_acceptance": manifest.get("status", "AWAITING_OWNER_ACCEPTANCE"),
            "ai_review_tag": "AI_ESTIMATED_REVIEW",
            "human_validation": "UNVALIDATED_BY_HUMANS",
            "physical_5m_verified": False
        }
    }
    (qa_dir / "experience-report.json").write_text(
        json.dumps(exp_report, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
    )
    return exp_report


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python harness/temporal_qa.py <project-dir>", file=sys.stderr)
        sys.exit(2)
    rep = run_temporal_qa(Path(sys.argv[1]).resolve())
    print(f"Temporal QA {rep['project_id']}: passed={rep['hard_gates_passed']} | issues={rep['issues_count']}")
    if not rep["hard_gates_passed"]:
        sys.exit(1)
