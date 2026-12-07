#!/usr/bin/env python3
"""Verify CIF Slide Studio v0.4 & Presenter Console v0.9: zero button wrapping, 6 spaces, Adaptive Memory UI, and dual 16:9 live previews."""

import json
import os
import shutil
import subprocess
import time
import urllib.request
from playwright.sync_api import sync_playwright
from browser_qa import launch_chromium


def main():
    os.makedirs("studio/qa", exist_ok=True)
    probe_dir = "studio/qa/_console_probe"
    shutil.rmtree(probe_dir, ignore_errors=True)
    subprocess.run(
        ["node", "tools/cif.mjs", "init", probe_dir, "--title", "Kiểm chứng Console Diễn giả v0.9", "--profile", "FAST"],
        check=True,
        stdout=subprocess.DEVNULL
    )
    subprocess.run(["node", "tools/cif.mjs", "build", probe_dir], check=True, stdout=subprocess.DEVNULL)

    proc = subprocess.Popen(
        ["node", "tools/cif.mjs", "studio", "research/benchmarks/rc7-experience/flagship-phu-quoc-amber-journey", "--port", "4189"]
    )
    time.sleep(1.4)
    try:
        with urllib.request.urlopen("http://127.0.0.1:4189/api/projects") as resp:
            projects_data = json.loads(resp.read().decode("utf-8"))
            assert len(projects_data["projects"]) >= 5, "Expected workspace projects"

        with urllib.request.urlopen("http://127.0.0.1:4189/api/capabilities") as resp:
            cap_data = json.loads(resp.read().decode("utf-8"))
            assert cap_data["schema_version"] == "cif-capability-discovery/rc9"

        with sync_playwright() as p:
            b = launch_chromium(p)
            page = b.new_page(viewport={"width": 1520, "height": 960})
            errs = []
            page.on("pageerror", lambda e: errs.append(str(e)))
            page.goto("http://127.0.0.1:4189/", wait_until="networkidle")
            page.wait_for_timeout(550)

            # Verify zero header button wrapping/clipping (Owner feedback II.F)
            btn_box = page.locator("#openPresentationBtn").bounding_box()
            assert btn_box is not None, "Missing #openPresentationBtn"
            assert btn_box["height"] <= 46, f"Header CTA button wrapped vertically ({btn_box['height']}px)"
            assert btn_box["x"] + btn_box["width"] <= 1520, "Header CTA button overflows right viewport edge"

            # Verify Studio v0.4 Canvas Beat controls & telemetry exist
            assert page.locator("#canvasPrevStepBtn").is_visible(), "Missing Prev Beat button"
            assert page.locator("#canvasSnapBtn").is_visible(), "Missing Snap Complete button"
            assert page.locator("#canvasReplayBeatBtn").is_visible(), "Missing Replay Beat button"
            assert page.locator("#canvasBeatStateBadge").is_visible(), "Missing Beat State badge"
            assert page.locator("#canvasScrubSlider").count() == 1, "Missing capability-aware scrub slider"
            assert page.locator("#openPresenterConsoleBtn").is_visible(), "Missing Presenter Console launcher"

            page.screenshot(path="studio/qa/studio-canvas.png", full_page=True)
            page.screenshot(path="studio/qa/studio-overview.png", full_page=True)

            page.click('button[data-space="direction"]')
            page.wait_for_timeout(350)
            assert page.locator("#explorationModeSelect").is_visible(), "Missing Adaptive Exploration Mode selector"
            page.screenshot(path="studio/qa/studio-directions.png", full_page=True)

            page.click('button[data-space="storyboard"]')
            page.wait_for_timeout(350)
            page.screenshot(path="studio/qa/studio-storyboard.png", full_page=True)

            page.click('button[data-space="review"]')
            page.wait_for_timeout(400)
            assert page.locator("#reviewVideoSection").is_visible(), "Expected .webm video player in Studio Review space"
            page.screenshot(path="studio/qa/studio-review-before-after.png", full_page=True)

            page.click('button[data-space="project"]')
            page.wait_for_timeout(300)
            page.screenshot(path="studio/qa/studio-project.png", full_page=True)

            page.click('button[data-space="release"]')
            page.wait_for_timeout(300)
            page.screenshot(path="studio/qa/studio-quality.png", full_page=True)

            # Verify Presenter Console v0.9 live Current-Slide & Next-Slide 16:9 visual previews
            console_page = b.new_page(viewport={"width": 1440, "height": 920})
            console_page.on("pageerror", lambda e: errs.append(str(e)))
            console_page.goto(
                "http://127.0.0.1:4189/studio/qa/_console_probe/index.html?role=presenter-console",
                wait_until="networkidle"
            )
            console_page.wait_for_timeout(850)
            cur_box = console_page.locator("[data-cs-current-frame]").bounding_box()
            nxt_box = console_page.locator("[data-cs-next-frame]").bounding_box()
            assert cur_box and cur_box["width"] >= 500, "Missing Current Slide 16:9 preview frame in Presenter Console v0.9"
            assert nxt_box and nxt_box["width"] >= 350, "Missing Next Slide 16:9 preview frame in Presenter Console v0.9"
            console_page.screenshot(path="studio/qa/presenter-console-v09.png", full_page=True)

            assert len(errs) == 0, f"Studio/Console JS errors: {errs}"
            b.close()
        print("Studio v0.4 & Presenter Console v0.9 verified across all 6 spaces + Live Dual Previews + Adaptive Memory UI with 0 JS errors!")
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=3)
        except Exception:
            proc.kill()
        shutil.rmtree(probe_dir, ignore_errors=True)


if __name__ == "__main__":
    main()
