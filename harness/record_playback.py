#!/usr/bin/env python3
"""
CIF Slides — Event-Driven Playback Recorder, Keyframe Proof-Strip Extractor & Before/After Video Comparator (v0.9)
Supports:
- Configurable resolution (--resolution 1280x720 | 1920x1080)
- Scene or range scoping (--scene scn-01 | --from scn-01 --to scn-03)
- Event-driven waiting on CIFDeck.getBeatState().canAdvance (never truncating multi-second beats at 320ms!)
- Verified active scene index after every ArrowRight with up to 3 Safe-Finish retries (KB-FP-NK-10)
- Loud non-zero exit failure if any target scene fails to activate or final scene is truncated
- Automated multi-frame temporal proof strip (--proof-strip out.png) via ffmpeg or deterministic Playwright tiling fallback
- Optional start/mid/final verification spot-check strip (--spot-check / extract_verification_strip) via ffmpeg
- Automated side-by-side comparison video (--compare-before old.webm --compare-out compare.webm) when ffmpeg is available
"""

import argparse
import base64
import json
import shutil
import subprocess
import sys
import tempfile
import time
from pathlib import Path
from playwright.sync_api import sync_playwright

sys.path.insert(0, str(Path(__file__).resolve().parent))
from browser_qa import launch_chromium


def wait_until_beat_ready(page, max_wait_s: float = 12.0, fallback_ms: int = 380):
    t_start = time.time()
    while time.time() - t_start < max_wait_s:
        st = page.evaluate(
            """() => {
              if (!window.CIFDeck || typeof window.CIFDeck.getBeatState !== 'function') {
                return { legacy: true, canAdvance: true };
              }
              return window.CIFDeck.getBeatState();
            }"""
        )
        if st.get("legacy"):
            page.wait_for_timeout(fallback_ms)
            return st
        if st.get("canAdvance") or st.get("state") in ("HOLDING", "COMPLETED", "FAILED"):
            return st
        page.wait_for_timeout(50)
    return {"state": "TIMEOUT", "canAdvance": True}


def get_active_scene_info(page) -> dict:
    """Query live active scene index, scene_id, beatState, and settled DOM visibility."""
    return page.evaluate(
        """() => {
          const scenes = Array.from(document.querySelectorAll('.cif-scene'));
          const active = document.querySelector('.cif-scene.is-active');
          const domIndex = active ? scenes.indexOf(active) : -1;
          const domSceneId = active ? active.getAttribute('data-scene-id') : null;
          const cs = active ? getComputedStyle(active) : null;
          const visible = Boolean(
            active &&
            cs &&
            cs.display !== 'none' &&
            cs.visibility !== 'hidden' &&
            parseFloat(cs.opacity || '0') > 0.05
          );
          if (window.CIFDeck && typeof window.CIFDeck.currentIndex === 'function') {
            const idx = window.CIFDeck.currentIndex();
            const sid = typeof window.CIFDeck.currentSceneId === 'function'
              ? window.CIFDeck.currentSceneId()
              : domSceneId;
            const beatState = typeof window.CIFDeck.getBeatState === 'function'
              ? window.CIFDeck.getBeatState()
              : null;
            return {
              index: idx,
              domIndex,
              sceneId: sid,
              domSceneId,
              visible,
              beatState,
              source: 'CIFDeck'
            };
          }
          return {
            index: domIndex,
            domIndex,
            sceneId: domSceneId,
            domSceneId,
            visible,
            beatState: null,
            source: 'DOM'
          };
        }"""
    )


def advance_to_scene_verified(
    page,
    target_idx: int,
    target_scene_id: str = None,
    max_retries: int = 3,
    mode_norm: str = "smoke",
    snap_fn=None,
) -> dict:
    """
    Advance to target_idx via ArrowRight and verify active scene index (KB-FP-NK-10).
    If Safe-Finish absorbs ArrowRight (because a prior animation/cue was still running),
    retry ArrowRight up to `max_retries` times. Raises RuntimeError if target_idx still
    fails to activate so recordings never silently truncate with exit code 0.
    """
    max_attempts = 1 + max(0, int(max_retries))
    last_info = get_active_scene_info(page)

    for attempt in range(1, max_attempts + 1):
        page.keyboard.press("ArrowRight")
        if attempt == 1:
            if mode_norm == "temporal-proof":
                page.wait_for_timeout(80)
                if snap_fn:
                    snap_fn(page, f"{target_scene_id or target_idx} · T+80ms transition")
                page.wait_for_timeout(140)
                if snap_fn:
                    snap_fn(page, f"{target_scene_id or target_idx} · T+220ms midpoint")
                page.wait_for_timeout(360)
            else:
                page.wait_for_timeout(240)
                if snap_fn:
                    snap_fn(page, f"{target_scene_id or target_idx} · transition midpoint")
                page.wait_for_timeout(420)
        else:
            page.wait_for_timeout(260)

        # Poll briefly for async cross-scene transitions / exit choreography to commit
        for _ in range(10):
            last_info = get_active_scene_info(page)
            idx_match = last_info.get("index") == target_idx
            sid_match = (
                not target_scene_id
                or last_info.get("sceneId") in (None, target_scene_id)
            )
            if idx_match and sid_match:
                return {
                    "ok": True,
                    "target_index": target_idx,
                    "target_scene_id": target_scene_id,
                    "active_index": last_info.get("index"),
                    "active_scene_id": last_info.get("sceneId"),
                    "attempts": attempt,
                    "safe_finish_retries": attempt - 1,
                }
            page.wait_for_timeout(60)

        if attempt < max_attempts:
            print(
                f"[record_playback] Safe-Finish retry {attempt}/{max_retries} for scene "
                f"{target_idx} ({target_scene_id}): active is {last_info.get('index')} "
                f"({last_info.get('sceneId')})",
                file=sys.stderr,
            )

    raise RuntimeError(
        f"KB-FP-NK-10 SCENE_ADVANCE_FAILED: expected scene index {target_idx} "
        f"({target_scene_id}) after {max_attempts} ArrowRight attempts "
        f"(1 initial + {max_retries} Safe-Finish retries), but active scene remained "
        f"index {last_info.get('index')} ({last_info.get('sceneId')}). "
        f"Aborting to prevent silent scene truncation."
    )


def build_strip_via_playwright(browser, frame_files, labels, out_png: Path):
    out_png.parent.mkdir(parents=True, exist_ok=True)
    cols = min(4, max(2, len(frame_files)))
    cards = []
    for fp, lbl in zip(frame_files, labels):
        b64 = base64.b64encode(fp.read_bytes()).decode("ascii")
        cards.append(
            f'<div style="background:#0F172A;border:1px solid #334155;padding:6px;">'
            f'<img src="data:image/png;base64,{b64}" style="width:100%;aspect-ratio:16/9;display:block;" />'
            f'<div style="font-family:Consolas,monospace;font-size:11px;color:#E2E8F0;margin-top:4px;">{lbl}</div>'
            f"</div>"
        )
    html = (
        "<!DOCTYPE html><html><body style='margin:0;padding:16px;background:#070B12;'>"
        "<div style='font-family:Consolas,monospace;font-size:12px;color:#38BDF8;margin-bottom:10px;'>"
        f"CIF SLIDES · TEMPORAL KEYFRAME &amp; MIDPOINT PROOF STRIP ({len(frame_files)} FRAMES)</div>"
        f"<div style='display:grid;grid-template-columns:repeat({cols},1fr);gap:10px;'>{''.join(cards)}</div>"
        "</body></html>"
    )
    sctx = browser.new_context(viewport={"width": 1440, "height": 900}, device_scale_factor=1)
    spage = sctx.new_page()
    spage.set_content(html, wait_until="load")
    spage.screenshot(path=str(out_png), full_page=True)
    sctx.close()


def extract_strip_via_ffmpeg(webm_path: Path, out_png: Path, tile_cols: int = 4, target_frames: int = 8) -> bool:
    ffmpeg_bin = shutil.which("ffmpeg")
    ffprobe_bin = shutil.which("ffprobe")
    if not ffmpeg_bin or not webm_path.exists():
        return False
    dur = 4.0
    if ffprobe_bin:
        pr = subprocess.run(
            [ffprobe_bin, "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", str(webm_path)],
            capture_output=True,
            text=True,
        )
        try:
            dur = max(0.5, float(pr.stdout.strip()))
        except Exception:
            dur = 4.0
    fps = max(0.5, target_frames / dur)
    rows = max(1, (target_frames + tile_cols - 1) // tile_cols)
    out_png.parent.mkdir(parents=True, exist_ok=True)
    vf = f"fps={fps:.3f},scale=384:216,tile={tile_cols}x{rows}:padding=6:margin=8:color=0x0B111C"
    res = subprocess.run(
        [ffmpeg_bin, "-y", "-i", str(webm_path), "-frames:v", "1", "-vf", vf, str(out_png)],
        capture_output=True,
        text=True,
    )
    return res.returncode == 0 and out_png.exists() and out_png.stat().st_size > 1000


def extract_verification_strip(webm_path: Path, out_png: Path, final_frame_out: Path = None) -> dict:
    """
    Extract a 3-point (start / midpoint / final-frame via -sseof) visual verification strip
    from a recorded WebM using ffmpeg when available (QA-FP-06 / KB-FP-NK-10).
    """
    webm_path = Path(webm_path)
    out_png = Path(out_png)
    ffmpeg_bin = shutil.which("ffmpeg")
    if not ffmpeg_bin:
        return {"ok": False, "reason": "HOST_CAPABILITY_UNAVAILABLE: ffmpeg"}
    if not webm_path.exists():
        return {"ok": False, "reason": f"MISSING_VIDEO: {webm_path}"}

    dur = probe_duration_sec(webm_path)
    out_png.parent.mkdir(parents=True, exist_ok=True)
    tmp_dir = Path(tempfile.mkdtemp(prefix="cif_spot_"))
    try:
        start_ts = min(0.25, max(0.0, dur * 0.1)) if dur > 0 else 0.0
        mid_ts = max(0.0, dur * 0.5) if dur > 0 else 0.25

        f_start = tmp_dir / "01_start.png"
        f_mid = tmp_dir / "02_mid.png"
        f_end = tmp_dir / "03_final.png"

        subprocess.run(
            [ffmpeg_bin, "-y", "-ss", f"{start_ts:.3f}", "-i", str(webm_path), "-frames:v", "1", "-vf", "scale=480:270", str(f_start)],
            capture_output=True,
            text=True,
        )
        subprocess.run(
            [ffmpeg_bin, "-y", "-ss", f"{mid_ts:.3f}", "-i", str(webm_path), "-frames:v", "1", "-vf", "scale=480:270", str(f_mid)],
            capture_output=True,
            text=True,
        )
        # Prefer -sseof for exact end-of-stream verification; fallback to near-end timestamp for short clips
        subprocess.run(
            [ffmpeg_bin, "-y", "-sseof", "-0.35", "-i", str(webm_path), "-frames:v", "1", "-vf", "scale=480:270", str(f_end)],
            capture_output=True,
            text=True,
        )
        if not f_end.exists() or f_end.stat().st_size == 0:
            end_ts = max(0.0, dur - 0.15) if dur > 0 else 0.0
            subprocess.run(
                [ffmpeg_bin, "-y", "-ss", f"{end_ts:.3f}", "-i", str(webm_path), "-frames:v", "1", "-vf", "scale=480:270", str(f_end)],
                capture_output=True,
                text=True,
            )

        extracted = [p for p in (f_start, f_mid, f_end) if p.exists() and p.stat().st_size > 0]
        if not extracted:
            return {"ok": False, "reason": "FFMPEG_EXTRACTION_EMPTY", "duration_sec": dur}

        if final_frame_out and f_end.exists():
            final_frame_out = Path(final_frame_out)
            final_frame_out.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(str(f_end), str(final_frame_out))

        # Compose 3-tile horizontal verification strip with dark padding
        cmd = [ffmpeg_bin, "-y"]
        for p in extracted:
            cmd.extend(["-i", str(p)])
        n = len(extracted)
        if n > 1:
            fc = (
                "".join(f"[{i}:v]pad=492:282:6:6:color=0x0B111C[v{i}];" for i in range(n))
                + "".join(f"[v{i}]" for i in range(n))
                + f"hstack=inputs={n}[out]"
            )
            cmd.extend(["-filter_complex", fc, "-map", "[out]", "-frames:v", "1", str(out_png)])
        else:
            cmd.extend(["-frames:v", "1", str(out_png)])
        res = subprocess.run(cmd, capture_output=True, text=True)
        ok = res.returncode == 0 and out_png.exists() and out_png.stat().st_size > 500
        return {
            "ok": ok,
            "strip": str(out_png) if ok else None,
            "final_frame": str(final_frame_out) if (final_frame_out and Path(final_frame_out).exists()) else None,
            "frames_extracted": n,
            "duration_sec": dur,
            "timestamps_sec": {
                "start": round(start_ts, 2),
                "mid": round(mid_ts, 2),
                "final_mode": "sseof:-0.35",
            },
        }
    finally:
        shutil.rmtree(tmp_dir, ignore_errors=True)


def build_comparison_video(before_webm: Path, after_webm: Path, out_webm: Path) -> dict:
    ffmpeg_bin = shutil.which("ffmpeg")
    if not ffmpeg_bin:
        return {"ok": False, "reason": "HOST_CAPABILITY_UNAVAILABLE: ffmpeg"}
    out_webm.parent.mkdir(parents=True, exist_ok=True)
    res = subprocess.run(
        [
            ffmpeg_bin,
            "-y",
            "-i",
            str(before_webm),
            "-i",
            str(after_webm),
            "-filter_complex",
            "[0:v]scale=960:540[v0];[1:v]scale=960:540[v1];[v0][v1]hstack=inputs=2[v]",
            "-map",
            "[v]",
            "-c:v",
            "libvpx-vp9",
            "-crf",
            "32",
            "-b:v",
            "0",
            str(out_webm),
        ],
        capture_output=True,
        text=True,
    )
    return {"ok": res.returncode == 0 and out_webm.exists(), "output": str(out_webm)}


def probe_duration_sec(webm_path: Path) -> float:
    ffprobe_bin = shutil.which("ffprobe")
    if not ffprobe_bin or not webm_path.exists():
        return 0.0
    pr = subprocess.run(
        [
            ffprobe_bin,
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(webm_path),
        ],
        capture_output=True,
        text=True,
    )
    try:
        return round(float(pr.stdout.strip()), 2)
    except Exception:
        return 0.0


def record_deck(
    deck_dir: Path,
    out_webm: Path,
    width: int = 1280,
    height: int = 720,
    scene_id: str = None,
    from_scene: str = None,
    to_scene: str = None,
    hold_sec: float = None,
    mode: str = "smoke",
    proof_strip_out: Path = None,
    compare_before: Path = None,
    compare_out: Path = None,
    spot_check: bool = False,
    spot_check_out: Path = None,
    max_advance_retries: int = 3,
) -> dict:
    mode_norm = (mode or "smoke").strip().lower()
    if hold_sec is None:
        if mode_norm == "real-pace":
            hold_sec = 3.2
        elif mode_norm == "temporal-proof":
            hold_sec = 1.4
        else:
            hold_sec = 0.45
    beat_hold_sec = 2.1 if mode_norm == "real-pace" else (1.0 if mode_norm == "temporal-proof" else hold_sec)
    playback_class = (
        "REAL_PACE_WALKTHROUGH"
        if mode_norm == "real-pace"
        else "TEMPORAL_PROOF"
        if mode_norm == "temporal-proof"
        else "SMOKE_PLAYBACK"
    )
    manifest = json.loads((deck_dir / "deck.manifest.json").read_text(encoding="utf-8"))
    slug = manifest.get("slug", "")
    candidates = [
        deck_dir / "dist" / f"{slug}-offline.html",
        deck_dir / "index.html",
        deck_dir / "dist" / "presentation.html",
    ]
    index_html = next((c for c in candidates if c.exists()), None)
    if not index_html:
        offline_glob = sorted((deck_dir / "dist").glob("*-offline.html"))
        if offline_glob:
            index_html = offline_glob[0]
    if not index_html:
        raise FileNotFoundError(f"Missing built HTML in {deck_dir}")

    all_scenes = manifest.get("scenes", [])
    start_idx = 0
    end_idx = len(all_scenes) - 1
    if scene_id:
        matches = [i for i, s in enumerate(all_scenes) if s["scene_id"] == scene_id]
        if not matches:
            raise ValueError(f"Scene '{scene_id}' not found in {deck_dir / 'deck.manifest.json'}")
        start_idx = end_idx = matches[0]
    else:
        if from_scene:
            m = [i for i, s in enumerate(all_scenes) if s["scene_id"] == from_scene]
            if m:
                start_idx = m[0]
        if to_scene:
            m = [i for i, s in enumerate(all_scenes) if s["scene_id"] == to_scene]
            if m:
                end_idx = max(start_idx, m[0])

    out_webm.parent.mkdir(parents=True, exist_ok=True)
    tmp_dir = Path(tempfile.mkdtemp(prefix="cif_rec_"))
    captured_frames = []
    captured_labels = []
    advance_log = []
    total_safe_finish_retries = 0

    def snap_proof(page, label: str):
        if not proof_strip_out:
            return
        fp = tmp_dir / f"proof_{len(captured_frames):02d}.png"
        page.screenshot(path=str(fp))
        captured_frames.append(fp)
        captured_labels.append(label)

    try:
        with sync_playwright() as pw:
            browser = launch_chromium(pw)
            ctx = browser.new_context(
                viewport={"width": width, "height": height},
                record_video_dir=str(tmp_dir),
                record_video_size={"width": width, "height": height},
            )
            page = ctx.new_page()
            errs = []
            page.on("pageerror", lambda e: errs.append(str(e)))
            entry_uri = index_html.resolve().as_uri() + "?chrome=0"
            if start_idx > 0:
                entry_uri += f"#scene={all_scenes[start_idx]['scene_id']}"
            page.goto(entry_uri, wait_until="load")
            page.evaluate("() => document.fonts.ready")
            page.wait_for_timeout(200)

            # Verify initial scene landed on start_idx
            init_info = get_active_scene_info(page)
            if init_info.get("index") != start_idx:
                raise RuntimeError(
                    f"KB-FP-NK-10 INITIAL_SCENE_MISMATCH: expected start_idx={start_idx} "
                    f"({all_scenes[start_idx]['scene_id']}), got {init_info.get('index')} "
                    f"({init_info.get('sceneId')})"
                )

            for idx in range(start_idx, end_idx + 1):
                scn = all_scenes[idx]
                sid = scn["scene_id"]
                if idx > start_idx:
                    adv = advance_to_scene_verified(
                        page,
                        target_idx=idx,
                        target_scene_id=sid,
                        max_retries=max_advance_retries,
                        mode_norm=mode_norm,
                        snap_fn=snap_proof if proof_strip_out else None,
                    )
                    advance_log.append(adv)
                    total_safe_finish_retries += adv.get("safe_finish_retries", 0)

                wait_until_beat_ready(page)
                snap_proof(page, f"{sid} · beat 0 settled")
                page.wait_for_timeout(int(hold_sec * 1000))

                max_step = page.evaluate(
                    """() => window.CIFDeck && typeof window.CIFDeck.maxStep === 'function'
                         ? window.CIFDeck.maxStep()
                         : 0"""
                )
                for step_k in range(1, max_step + 1):
                    page.evaluate("() => window.CIFDeck.stepNext({ force: true })")
                    page.wait_for_timeout(160)
                    if proof_strip_out and step_k == 1:
                        snap_proof(page, f"{sid} · beat {step_k} mid-reveal")
                    wait_until_beat_ready(page)
                    snap_proof(page, f"{sid} · beat {step_k} settled")
                    page.wait_for_timeout(int(beat_hold_sec * 1000))

                # Exercise interactive sliders/buttons according to mode
                if mode_norm in ("real-pace", "temporal-proof"):
                    btn_count = page.evaluate(
                        """() => {
                          const act = document.querySelector('.cif-scene.is-active');
                          if (!act) return 0;
                          return act.querySelectorAll('button[data-scenario], button[data-view], button[data-tab], button[data-harmonic], button[data-tone]').length;
                        }"""
                    )
                    for b_i in range(min(3, btn_count)):
                        page.evaluate(
                            f"""() => {{
                              const act = document.querySelector('.cif-scene.is-active');
                              if (!act) return;
                              const btns = act.querySelectorAll('button[data-scenario], button[data-view], button[data-tab], button[data-harmonic], button[data-tone]');
                              if (btns[{b_i}]) btns[{b_i}].click();
                            }}"""
                        )
                        page.wait_for_timeout(1250 if mode_norm == "real-pace" else 700)
                        if proof_strip_out and b_i == 1:
                            snap_proof(page, f"{sid} · interactive state {b_i + 1}")

                    has_slider = page.evaluate(
                        """() => {
                          const act = document.querySelector('.cif-scene.is-active');
                          return Boolean(act && act.querySelector('input[type="range"]'));
                        }"""
                    )
                    if has_slider:
                        for frac in (0.2, 0.45, 0.72, 0.9, 0.5):
                            page.evaluate(
                                f"""() => {{
                                  const act = document.querySelector('.cif-scene.is-active');
                                  if (!act) return;
                                  act.querySelectorAll('input[type="range"]').forEach((sl) => {{
                                    const mn = parseFloat(sl.min || '0');
                                    const mx = parseFloat(sl.max || '100');
                                    const step = parseFloat(sl.step || '1') || 1;
                                    const raw = mn + (mx - mn) * {frac};
                                    const snapped = Math.round(raw / step) * step;
                                    sl.value = String(Math.max(mn, Math.min(mx, snapped)));
                                    sl.dispatchEvent(new Event('input', {{ bubbles: true }}));
                                    sl.dispatchEvent(new Event('change', {{ bubbles: true }}));
                                  }});
                                }}"""
                            )
                            page.wait_for_timeout(380 if mode_norm == "real-pace" else 240)
                            if proof_strip_out and abs(frac - 0.72) < 0.01:
                                snap_proof(page, f"{sid} · slider 72%")
                else:
                    page.evaluate(
                        """() => {
                          const act = document.querySelector('.cif-scene.is-active');
                          if (!act) return;
                          const sl = act.querySelector('input[type="range"]');
                          if (sl) {
                            const mn = parseFloat(sl.min || '0');
                            const mx = parseFloat(sl.max || '100');
                            sl.value = String(Math.round((mn + mx) * 0.35));
                            sl.dispatchEvent(new Event('input', { bubbles: true }));
                          }
                          const btn = act.querySelector('button[data-scenario], button[data-view], button[data-tab], button[data-harmonic], button[data-tone]');
                          if (btn) btn.click();
                        }"""
                    )
                    page.wait_for_timeout(300)

            # Final-scene settled verification (KB-FP-NK-10)
            final_info = get_active_scene_info(page)
            if final_info.get("index") != end_idx or not final_info.get("visible"):
                raise RuntimeError(
                    f"KB-FP-NK-10 FINAL_SCENE_VERIFICATION_FAILED: expected settled visible "
                    f"scene index {end_idx} ({all_scenes[end_idx]['scene_id']}), got "
                    f"index={final_info.get('index')} ({final_info.get('sceneId')}), "
                    f"visible={final_info.get('visible')}"
                )

            video = page.video
            ctx.close()
            if video:
                rec_path = Path(video.path())
                shutil.move(str(rec_path), str(out_webm))

            strip_method = None
            if proof_strip_out:
                # Build deterministic labeled Playwright strip (includes exact transition midpoints & beat settles)
                if len(captured_frames) >= 2:
                    build_strip_via_playwright(browser, captured_frames, captured_labels, proof_strip_out)
                    strip_method = "playwright_labeled_keyframes"
                elif extract_strip_via_ffmpeg(out_webm, proof_strip_out):
                    strip_method = "ffmpeg_tile"

            browser.close()
            if errs:
                raise RuntimeError(f"Page errors during playback: {errs}")

        cmp_result = None
        if compare_before and compare_before.exists():
            target_cmp = compare_out or out_webm.with_name(out_webm.stem + "-comparison.webm")
            cmp_result = build_comparison_video(compare_before, out_webm, target_cmp)

        spot_check_result = None
        if spot_check or spot_check_out:
            target_spot = spot_check_out or out_webm.with_name(out_webm.stem + "-spot-check.png")
            spot_check_result = extract_verification_strip(out_webm, target_spot)

        dur_sec = probe_duration_sec(out_webm)
        rec_meta = {
            "webm": str(out_webm),
            "bytes": out_webm.stat().st_size,
            "duration_sec": dur_sec,
            "playback_class": playback_class,
            "mode": mode_norm,
            "audio_track_present": False,
            "audio_verification_note": "Playwright headless WebM captures video frames only; Web Audio synthesis must be verified via AudioContext AnalyserNode telemetry.",
            "scene_verification": {
                "start_index": start_idx,
                "end_index": end_idx,
                "scenes_expected": end_idx - start_idx + 1,
                "final_active_index": final_info.get("index"),
                "final_active_scene_id": final_info.get("sceneId"),
                "final_scene_visible": final_info.get("visible"),
                "safe_finish_retries_total": total_safe_finish_retries,
                "transitions": advance_log,
            },
            "proof_strip": str(proof_strip_out) if proof_strip_out and proof_strip_out.exists() else None,
            "strip_method": strip_method,
            "spot_check": spot_check_result,
            "comparison": cmp_result,
        }
        out_webm.with_suffix(".webm.meta.json").write_text(
            json.dumps(rec_meta, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
        )
        print(f"RECORDED [{playback_class}] {out_webm} ({out_webm.stat().st_size} bytes, {dur_sec}s)")
        return rec_meta
    finally:
        shutil.rmtree(tmp_dir, ignore_errors=True)


def main():
    parser = argparse.ArgumentParser(description="Record CIF Slides deck playback to WebM with optional proof strip.")
    parser.add_argument("project_dir", type=Path)
    parser.add_argument("out_webm", type=Path)
    parser.add_argument("--mode", choices=["smoke", "temporal-proof", "real-pace"], default="smoke", help="Playback evidence class")
    parser.add_argument("--resolution", default="1280x720", help="WxH e.g. 1280x720 or 1920x1080")
    parser.add_argument("--scene", default=None, help="Record single scene_id")
    parser.add_argument("--from", dest="from_scene", default=None, help="Start scene_id")
    parser.add_argument("--to", dest="to_scene", default=None, help="End scene_id")
    parser.add_argument("--hold-sec", type=float, default=None, help="Override post-settle hold seconds per scene")
    parser.add_argument("--proof-strip", type=Path, default=None, help="Output PNG timeline proof strip")
    parser.add_argument("--compare-before", type=Path, default=None, help="Previous WebM for side-by-side comparison")
    parser.add_argument("--compare-out", type=Path, default=None, help="Comparison WebM output path")
    parser.add_argument("--spot-check", action="store_true", help="Extract start/mid/final verification PNG strip via ffmpeg")
    parser.add_argument("--spot-check-out", type=Path, default=None, help="Custom output PNG path for verification strip")
    parser.add_argument("--max-advance-retries", type=int, default=3, help="Max ArrowRight retries if Safe-Finish absorbs transition")
    args = parser.parse_args()
    w_str, h_str = args.resolution.lower().split("x")
    record_deck(
        args.project_dir.resolve(),
        args.out_webm.resolve(),
        width=int(w_str),
        height=int(h_str),
        scene_id=args.scene,
        from_scene=args.from_scene,
        to_scene=args.to_scene,
        hold_sec=args.hold_sec,
        mode=args.mode,
        proof_strip_out=args.proof_strip.resolve() if args.proof_strip else None,
        compare_before=args.compare_before.resolve() if args.compare_before else None,
        compare_out=args.compare_out.resolve() if args.compare_out else None,
        spot_check=args.spot_check,
        spot_check_out=args.spot_check_out.resolve() if args.spot_check_out else None,
        max_advance_retries=args.max_advance_retries,
    )


if __name__ == "__main__":
    main()
