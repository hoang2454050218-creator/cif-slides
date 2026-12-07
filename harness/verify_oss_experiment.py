#!/usr/bin/env python3
"""Render Condition B (zarazhangrui/frontend-slides native workflow) & capture interactive 3D/ECharts/FLIP playback evidence + WebM video for Condition C (offline file://)."""

import json
import os
import shutil
from pathlib import Path
from playwright.sync_api import sync_playwright
from browser_qa import launch_chromium


def render_condition_b(p, base_dir: Path):
    cond_b = base_dir / "external-frontend-slides"
    shots_dir = cond_b / "qa" / "screenshots"
    shots_dir.mkdir(parents=True, exist_ok=True)
    uri = (cond_b / "index.html").resolve().as_uri()

    b = launch_chromium(p)
    page = b.new_page(viewport={"width": 1600, "height": 900})
    js_errors = []
    page.on("pageerror", lambda e: js_errors.append(str(e)))
    page.goto(uri, wait_until="networkidle")
    page.wait_for_timeout(650)

    count = page.locator("section.slide").count()
    shots = []
    for i in range(count):
        if i > 0:
            page.keyboard.press("ArrowRight")
            page.wait_for_timeout(620)
        fn = f"slide-0{i + 1}.png"
        page.screenshot(path=str(shots_dir / fn))
        shots.append(fn)

    cards = "".join(
        f'<div style="background:#fff;border:1px solid #CBD5E1;padding:10px;">'
        f'<div style="font-size:12px;font-weight:700;color:#475569;margin-bottom:6px;">SLIDE 0{i+1}</div>'
        f'<img src="screenshots/{fn}" style="width:100%;aspect-ratio:16/9;display:block;border:1px solid #E2E8F0;" /></div>'
        for i, fn in enumerate(shots)
    )
    sheet_html = f"""<!DOCTYPE html><html lang="vi"><head><meta charset="UTF-8" />
    <style>body{{margin:0;padding:28px;background:#F1F5F9;font-family:system-ui,sans-serif;}} .grid{{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-top:18px;}}</style></head>
    <body>
      <div style="display:flex;justify-content:space-between;align-items:baseline;border-bottom:2px solid #0F172A;padding-bottom:10px;">
        <div><div style="font-size:12px;font-weight:700;color:#B42318;">CONDITION B · EXTERNAL REPO NATIVE WORKFLOW (zarazhangrui/frontend-slides · MIT @ 9906a34)</div>
        <h1 style="margin:4px 0 0;font-size:22px;">Urban BESS 500 kWh — 8 Slides (1920×1080 Fixed Stage)</h1></div>
        <div style="font-size:13px;font-weight:700;color:#059669;">JS Errors: {len(js_errors)} · Slides: {count}</div>
      </div>
      <div class="grid">{cards}</div>
    </body></html>"""
    sh = cond_b / "qa" / "contact-sheet.html"
    sh.write_text(sheet_html, encoding="utf-8")

    sp = b.new_page(viewport={"width": 1680, "height": 900})
    sp.goto(sh.resolve().as_uri(), wait_until="networkidle")
    sp.wait_for_timeout(250)
    sp.screenshot(path=str(cond_b / "qa" / "contact-sheet.png"), full_page=True)
    (cond_b / "qa" / "summary.json").write_text(
        json.dumps({"condition": "B_FRONTEND_SLIDES_NATIVE", "slides": count, "js_errors": js_errors}, indent=2),
        encoding="utf-8",
    )
    b.close()
    return {"slides": count, "js_errors": js_errors}


def capture_condition_c_interactive_offline(p, base_dir: Path):
    """Run Condition C's standalone offline HTML via file:// with ALL internet aborted, capturing 3D/ECharts/FLIP states + WebM playback video."""
    cond_c = base_dir / "cif-rc3-integrated"
    offline_uri = (cond_c / "dist" / "urban-bess-rc3-offline.html").resolve().as_uri()
    pb_dir = cond_c / "qa" / "playback"
    pb_dir.mkdir(parents=True, exist_ok=True)
    vid_tmp = pb_dir / "video_tmp"
    vid_tmp.mkdir(parents=True, exist_ok=True)

    b = launch_chromium(p)
    ctx = b.new_context(
        viewport={"width": 1600, "height": 900},
        record_video_dir=str(vid_tmp),
        record_video_size={"width": 1280, "height": 720},
    )
    page = ctx.new_page()
    # Strictly prove 100% offline air-gapped execution on file://!
    page.route("http://**", lambda r: r.abort())
    page.route("https://**", lambda r: r.abort())
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))

    page.goto(offline_uri, wait_until="load")
    page.evaluate("() => document.fonts.ready")
    page.wait_for_timeout(500)

    # 1. Trigger WAAPI FLIP Morph Slide 1 -> Slide 2 and capture mid-flight + landed!
    page.keyboard.press("ArrowRight")
    page.wait_for_timeout(260)
    page.screenshot(path=str(pb_dir / "flip-morph-midflight.png"))
    page.wait_for_timeout(700)

    # 2. Advance to Slide 3 (Live 3D Three.js + open-3d-skills Urban BESS 500 kWh)
    page.keyboard.press("ArrowRight")
    page.wait_for_timeout(650)
    page.screenshot(path=str(pb_dir / "3d-state-exploded.png"))

    page.click('[data-scene-id="scn-03-anatomy-3d"] button[data-scenario="preset-cut"]')
    page.wait_for_timeout(450)
    page.screenshot(path=str(pb_dir / "3d-state-section-cut.png"))

    page.click('[data-scene-id="scn-03-anatomy-3d"] button[data-scenario="preset-assembled"]')
    page.wait_for_timeout(350)
    page.click('#bessXrayBtn')
    page.wait_for_timeout(450)
    page.screenshot(path=str(pb_dir / "3d-state-xray.png"))

    # 3. Slide 4 (Anime.js Live Circuit Flow)
    page.keyboard.press("ArrowRight")
    page.wait_for_timeout(500)
    page.click('[data-scene-id="scn-04-grid-flow-anime"] button[data-scenario="night"]')
    page.wait_for_timeout(450)
    page.screenshot(path=str(pb_dir / "anime-flow-night-charge.png"))

    # 4. Slide 5 (Apache ECharts universalTransition 3-View Geometry Morph!)
    page.keyboard.press("ArrowRight")
    page.wait_for_timeout(850)
    page.screenshot(path=str(pb_dir / "echarts-view1-24h.png"))

    page.click('[data-scene-id="scn-05-echarts-morph"] button[data-scenario="districts"]')
    page.wait_for_timeout(900)
    page.screenshot(path=str(pb_dir / "echarts-view2-districts.png"))

    page.click('[data-scene-id="scn-05-echarts-morph"] button[data-scenario="capex"]')
    page.wait_for_timeout(900)
    page.screenshot(path=str(pb_dir / "echarts-view3-capex.png"))

    # 5. Finish walkthrough through Slides 6, 7, 8 for video recording
    for _ in range(3):
        page.keyboard.press("ArrowRight")
        page.wait_for_timeout(800)

    vid_path = page.video.path()
    ctx.close()
    b.close()

    final_vid = pb_dir / "urban-bess-rc3-offline-playback.webm"
    if os.path.exists(vid_path):
        shutil.move(vid_path, final_vid)
    shutil.rmtree(vid_tmp, ignore_errors=True)
    return {"offline_file_uri_errors": errs, "video": str(final_vid), "video_kb": round(final_vid.stat().st_size / 1024, 1) if final_vid.exists() else 0}


def main():
    base = Path("research/benchmarks/oss-integration-comparison")
    with sync_playwright() as p:
        rb = render_condition_b(p, base)
        rc = capture_condition_c_interactive_offline(p, base)
    print("CONDITION B:", rb)
    print("CONDITION C OFFLINE INTERACTIVE + VIDEO:", rc)


if __name__ == "__main__":
    main()
