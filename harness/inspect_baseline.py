#!/usr/bin/env python3
"""Inspect unguided Baseline A HTML deck under identical offline/browser rules for honest comparison."""

import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
from browser_qa import launch_chromium

base_dir = Path("research/benchmarks/holdout-experiment/baseline-no-cif")
qa_dir = base_dir / "qa"
qa_dir.mkdir(parents=True, exist_ok=True)

with sync_playwright() as pw:
    b = launch_chromium(pw)
    ctx = b.new_context(viewport={"width": 1600, "height": 900})
    page = ctx.new_page()
    blocked_requests = []

    def handle_route(route):
        blocked_requests.append(route.request.url)
        route.abort()

    page.route("http://**", handle_route)
    page.route("https://**", handle_route)
    page.goto((base_dir / "index.html").resolve().as_uri(), wait_until="load")

    findings = page.evaluate(
        r"""
        () => {
          const h1 = document.querySelector('.slide.active h1');
          const cs = getComputedStyle(h1);
          const deadButtons = Array.from(document.querySelectorAll('button')).filter(
            (btn) => !btn.onclick && !btn.getAttribute('onclick')
          ).length;
          return {
            h1_text: h1.innerText,
            h1_line_height_ratio: Math.round((parseFloat(cs.lineHeight) / parseFloat(cs.fontSize)) * 100) / 100,
            h1_clipped: cs.overflow === 'hidden' && h1.scrollHeight > h1.clientHeight + 2,
            h1_scroll_vs_client: [h1.scrollHeight, h1.clientHeight],
            dead_buttons: deadButtons,
            slide_count: document.querySelectorAll('.slide').length,
            identical_3card_slides: document.querySelectorAll('.slide .cards').length
          };
        }
        """
    )
    findings["blocked_external_requests_offline"] = blocked_requests
    page.screenshot(path=str(qa_dir / "baseline-slide-1.png"))
    ctx.close()
    b.close()

(qa_dir / "baseline-inspection.json").write_text(
    json.dumps(findings, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
)
print("Baseline inspection recorded:", json.dumps(findings, ensure_ascii=False))
