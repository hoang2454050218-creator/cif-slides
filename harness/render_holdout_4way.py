#!/usr/bin/env python3
"""Render full-size 1600x900 screenshots and 2x3 contact sheets for Baseline A and Baseline B in the Fair 4-Way Holdout Benchmark."""

import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
from browser_qa import launch_chromium


def render_html_deck(p, deck_dir: Path, title: str, condition_label: str):
    shots_dir = deck_dir / "qa" / "screenshots"
    shots_dir.mkdir(parents=True, exist_ok=True)
    index_uri = (deck_dir / "index.html").resolve().as_uri()

    b = launch_chromium(p)
    page = b.new_page(viewport={"width": 1600, "height": 900})
    js_errors = []
    page.on("pageerror", lambda e: js_errors.append(str(e)))
    page.goto(index_uri, wait_until="networkidle")
    page.wait_for_timeout(350)

    count = page.locator("section.slide").count()
    shot_files = []
    overflow_defects = 0

    for i in range(count):
        if i > 0:
            page.keyboard.press("ArrowRight")
            page.wait_for_timeout(160)
        fname = f"slide-0{i + 1}.png"
        fpath = shots_dir / fname
        page.screenshot(path=str(fpath))
        shot_files.append(fname)

        # Verify we did NOT sabotage the baseline with clipping/overflow
        has_overflow = page.evaluate(
            """() => {
              const active = document.querySelector('section.slide.active');
              if (!active) return false;
              const r = active.getBoundingClientRect();
              return active.scrollHeight > active.clientHeight + 4 || r.height > 904;
            }"""
        )
        if has_overflow:
            overflow_defects += 1

    # Render clean 2x3 contact sheet
    cards = []
    for idx, fn in enumerate(shot_files):
        cards.append(
            f"""
            <div style="background:#fff;border:1px solid #CBD5E1;padding:12px;border-radius:6px;">
              <div style="font-size:12px;font-weight:700;color:#475569;margin-bottom:8px;">SLIDE 0{idx + 1}</div>
              <img src="screenshots/{fn}" style="width:100%;aspect-ratio:16/9;display:block;border:1px solid #E2E8F0;" />
            </div>
            """
        )

    sheet_html = f"""<!DOCTYPE html>
<html lang="vi"><head><meta charset="UTF-8" />
<style>
  body {{ margin:0; padding:32px; background:#F1F5F9; font-family: system-ui, -apple-system, sans-serif; color:#0F172A; }}
  .grid {{ display:grid; grid-template-columns:repeat(3, 1fr); gap:18px; margin-top:20px; }}
</style></head>
<body>
  <div style="display:flex;justify-content:space-between;align-items:baseline;border-bottom:2px solid #0F172A;padding-bottom:12px;">
    <div>
      <div style="font-size:12px;font-weight:700;letter-spacing:0.08em;color:#0369A1;">FAIR 4-WAY HOLDOUT BENCHMARK · {condition_label}</div>
      <h1 style="margin:4px 0 0;font-size:24px;">{title}</h1>
    </div>
    <div style="font-size:13px;font-weight:700;color:#059669;">JS Errors: {len(js_errors)} · Overflow Defects: {overflow_defects}</div>
  </div>
  <div class="grid">{''.join(cards)}</div>
</body></html>"""

    sheet_html_path = deck_dir / "qa" / "contact-sheet.html"
    sheet_html_path.write_text(sheet_html, encoding="utf-8")

    sp = b.new_page(viewport={"width": 1680, "height": 980})
    sp.goto(sheet_html_path.resolve().as_uri(), wait_until="networkidle")
    sp.wait_for_timeout(250)
    sp.screenshot(path=str(deck_dir / "qa" / "contact-sheet.png"), full_page=True)

    summary = {
        "condition": condition_label,
        "slides": count,
        "js_errors": js_errors,
        "overflow_defects": overflow_defects,
    }
    (deck_dir / "qa" / "summary.json").write_text(json.dumps(summary, indent=2), encoding="utf-8")
    b.close()
    return summary


def main():
    base = Path("research/benchmarks/holdout-recovery")
    with sync_playwright() as p:
        s_a = render_html_deck(
            p,
            base / "baseline-a-standard",
            "Đề án Phục hồi San hô Cù Lao Chàm (Baseline A — Standard Single Prompt)",
            "BASELINE A (STANDARD PROMPT — UNSABOTAGED)",
        )
        s_b = render_html_deck(
            p,
            base / "baseline-b-strong-prompt",
            "Đề án Phục hồi San hô Cù Lao Chàm (Baseline B — Strong Expert Design Prompt)",
            "BASELINE B (STRONG EXPERT PROMPT)",
        )
    print("Rendered Baseline A & B:", s_a, s_b)


if __name__ == "__main__":
    main()
