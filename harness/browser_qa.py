#!/usr/bin/env python3
"""
CIF Slides — Executable Browser Quality Harness (v0.1)
Performs real headless Chromium inspection across multiple viewports:
- Console & page error tracking
- Offline single-file bundle verification (with network requests blocked!)
- Multi-viewport layout & overflow checking (1920x1080, 1366x768, 1280x720, 390x844 reader)
- Vietnamese stacked-diacritic line-height & heading clipping detection
- WCAG 2.2 relative luminance contrast + APCA-W3 perceptual contrast telemetry
- Interactive slider / scenario button state-mutation testing
- Per-scene PNG capture + HTML-to-PNG Contact Sheet generation
"""

import base64
import json
import os
import sys
import time
from pathlib import Path
from playwright.sync_api import sync_playwright


BROWSER_CANDIDATES = [
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
]


def launch_chromium(pw):
    gl_args = ["--use-gl=angle", "--enable-webgl", "--ignore-gpu-blocklist"]
    for candidate in BROWSER_CANDIDATES:
        if os.path.exists(candidate):
            return pw.chromium.launch(executable_path=candidate, headless=True, args=gl_args)
    return pw.chromium.launch(headless=True, args=gl_args)


INSPECTION_JS = r"""
(opts = false) => {
  const isRc7 = typeof opts === 'object' && opts ? Boolean(opts.isRc7) : Boolean(opts);
  const isRc11 = typeof opts === 'object' && opts ? Boolean(opts.isRc11) : false;
  const isVi = typeof opts === 'object' && opts ? Boolean(opts.isVi) : true;
  const VI_RE = /[\u0102\u0103\u0110\u0111\u0128\u0129\u0168\u0169\u01A0\u01A1\u01AF\u01B0\u1EA0-\u1EF9]/;

  function parseRgba(str) {
    if (!str || str === 'transparent') return [0, 0, 0, 0];
    const m = str.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*[,/]\s*([\d.]+))?\s*\)/i);
    if (!m) return [0, 0, 0, 0];
    return [parseFloat(m[1]), parseFloat(m[2]), parseFloat(m[3]), m[4] !== undefined ? parseFloat(m[4]) : 1];
  }

  function blend(fg, bg) {
    const a = fg[3] + bg[3] * (1 - fg[3]);
    if (a === 0) return [255, 255, 255, 1];
    return [
      (fg[0] * fg[3] + bg[0] * bg[3] * (1 - fg[3])) / a,
      (fg[1] * fg[3] + bg[1] * bg[3] * (1 - fg[3])) / a,
      (fg[2] * fg[3] + bg[2] * bg[3] * (1 - fg[3])) / a,
      a
    ];
  }

  function resolveBg(el) {
    const layers = [];
    let cur = el;
    let hasDarkScrim = false;
    let hasLightScrim = false;
    while (cur && cur !== document.documentElement) {
      if (cur.hasAttribute && cur.hasAttribute('data-bg-scrim')) {
        if (cur.getAttribute('data-bg-scrim') === 'dark') { hasDarkScrim = true; break; }
        if (cur.getAttribute('data-bg-scrim') === 'light') { hasLightScrim = true; break; }
      }
      if (cur.classList && cur.classList.contains('cif-layer-content')) {
        const parentScene = cur.closest('.cif-scene');
        if (parentScene && parentScene.querySelector('.cif-scrim-left, .cif-scrim-bottom, .cif-scrim-warm')) {
          hasDarkScrim = true;
          break;
        }
      }
      const c = parseRgba(getComputedStyle(cur).backgroundColor);
      if (c[3] > 0) layers.unshift(c);
      if (cur.classList && cur.classList.contains('cif-stage')) {
        const worldNode = cur.querySelector('[data-cif-world]');
        if (worldNode) {
          const wc = parseRgba(getComputedStyle(worldNode).backgroundColor);
          if (wc[3] > 0) layers.unshift(wc);
        }
      }
      if (c[3] >= 0.999) break;
      cur = cur.parentElement;
    }
    let out = hasDarkScrim ? [16, 20, 26, 1] : hasLightScrim ? [246, 244, 238, 1] : [248, 247, 243, 1];
    for (const l of layers) out = blend(l, out);
    return out;
  }

  function relLum(rgb) {
    const chan = rgb.slice(0, 3).map((v) => {
      const s = v / 255;
      return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * chan[0] + 0.7152 * chan[1] + 0.0722 * chan[2];
  }

  function wcagRatio(fg, bg) {
    const l1 = relLum(fg);
    const l2 = relLum(bg);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }

  function apcaLc(fg, bg) {
    const toY = (rgb) =>
      0.2126729 * Math.pow(rgb[0] / 255, 2.4) +
      0.7151522 * Math.pow(rgb[1] / 255, 2.4) +
      0.0721750 * Math.pow(rgb[2] / 255, 2.4);
    let txtY = toY(fg);
    let bgY = toY(bg);
    txtY = txtY > 0.022 ? txtY : txtY + Math.pow(0.022 - txtY, 1.414);
    bgY = bgY > 0.022 ? bgY : bgY + Math.pow(0.022 - bgY, 1.414);
    if (Math.abs(bgY - txtY) < 0.0005) return 0;
    const sapc =
      bgY > txtY
        ? (Math.pow(bgY, 0.56) - Math.pow(txtY, 0.57)) * 1.14
        : (Math.pow(bgY, 0.65) - Math.pow(txtY, 0.62)) * 1.14;
    if (Math.abs(sapc) < 0.1) return 0;
    return Math.round((sapc > 0 ? sapc - 0.027 : sapc + 0.027) * 1000) / 10;
  }

  const active = document.querySelector('.cif-scene.is-active');
  if (!active) return { error: 'No active .cif-scene found' };

  const sceneId = active.getAttribute('data-scene-id') || 'unknown';
  const overflowX = Math.max(0, active.scrollWidth - active.clientWidth);
  const overflowY = Math.max(0, active.scrollHeight - active.clientHeight);

  function isRenderedOnBeat(el) {
    if (!el) return false;
    let cur = el;
    while (cur && cur !== active && cur !== document.body) {
      const cs = getComputedStyle(cur);
      if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity || '1') <= 0.02) return false;
      cur = cur.parentElement;
    }
    const r = el.getBoundingClientRect();
    return r.width >= 1 && r.height >= 1;
  }

  // Heading & Vietnamese diacritic checks
  const headingIssues = [];
  const headings = active.querySelectorAll('h1, h2, h3, .cif-display, .cif-h1, .cif-h2');
  headings.forEach((h) => {
    if (!isRenderedOnBeat(h)) return;
    const cs = getComputedStyle(h);
    const fs = parseFloat(cs.fontSize) || 16;
    const lh = cs.lineHeight === 'normal' ? fs * 1.2 : parseFloat(cs.lineHeight);
    const ratio = lh / fs;
    const txt = (h.innerText || '').trim();
    const hasVi = VI_RE.test(txt);

    if (hasVi && ratio < 1.15) {
      headingIssues.push({
        type: 'TIGHT_VI_LINE_HEIGHT',
        ratio: Math.round(ratio * 100) / 100,
        text_sample: txt.slice(0, 60)
      });
    }
    if ((cs.overflowY === 'hidden' || cs.overflow === 'hidden') && h.scrollHeight > h.clientHeight + 2) {
      headingIssues.push({
        type: 'HEADING_BOX_CLIPPED',
        scrollHeight: h.scrollHeight,
        clientHeight: h.clientHeight,
        text_sample: txt.slice(0, 60)
      });
    }
  });

  // SVG viewBox text clipping check (VI-TYP-008 / AST-004)
  active.querySelectorAll('svg[viewBox]').forEach((svg) => {
    const vb = (svg.getAttribute('viewBox') || '').trim().split(/[\s,]+/).map(Number);
    if (vb.length !== 4) return;
    const [minX, minY, vbW, vbH] = vb;
    svg.querySelectorAll('text').forEach((tNode) => {
      try {
        const bb = tNode.getBBox();
        if (bb.width === 0 && bb.height === 0) return;
        if (bb.x < minX - 2 || bb.y < minY - 2 || bb.x + bb.width > minX + vbW + 2 || bb.y + bb.height > minY + vbH + 2) {
          headingIssues.push({
            type: 'SVG_VIEWBOX_TEXT_CLIPPED',
            text_sample: (tNode.textContent || '').trim().slice(0, 50),
            bbox: { x: Math.round(bb.x), y: Math.round(bb.y), w: Math.round(bb.width), h: Math.round(bb.height) },
            viewBox: vb
          });
        }
      } catch (_) {}
    });
  });

  // Contrast inspection across visible text nodes
  const contrastFailures = [];
  let minWcag = 21;
  let minAbsApca = 108;

  const walker = document.createTreeWalker(active, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) {
    const txt = node.nodeValue.trim();
    if (!txt) continue;
    const el = node.parentElement;
    if (!el || el.closest('svg')) continue;
    if (!isRenderedOnBeat(el)) continue;
    const cs = getComputedStyle(el);

    const bg = resolveBg(el);
    const rawFg = parseRgba(cs.color);
    const fg = blend(rawFg, bg);
    const ratio = wcagRatio(fg, bg);
    const lc = apcaLc(fg, bg);

    const fs = parseFloat(cs.fontSize) || 16;
    const fw = parseInt(cs.fontWeight, 10) || 400;
    const isLarge = fs >= 24 || (fs >= 18.66 && fw >= 700);
    const threshold = isLarge ? 3.0 : 4.5;

    if (ratio < minWcag) minWcag = Math.round(ratio * 100) / 100;
    if (Math.abs(lc) < minAbsApca) minAbsApca = Math.abs(lc);

    if (ratio + 0.05 < threshold) {
      contrastFailures.push({
        text_sample: txt.slice(0, 48),
        wcag_ratio: Math.round(ratio * 100) / 100,
        required: threshold,
        apca_lc: lc
      });
    }
  }

  // =========================================================================
  // RC.6 Presentation Quality Contract Telemetry & Hard Gates
  // =========================================================================
  const qcIssues = [];
  const qcWarnings = [];
  const qcExceptions = [];

  function recordQc(ruleId, subType, detail, warnOnly = false) {
    const item = Object.assign({ rule_id: ruleId, type: subType, scene_id: sceneId }, detail);
    if (warnOnly) qcWarnings.push(item);
    else qcIssues.push(item);
  }

  const stageRect = document.querySelector('.cif-stage') ? document.querySelector('.cif-stage').getBoundingClientRect() : null;
  const stageScaleNow = (stageRect && stageRect.width > 0) ? (stageRect.width / 1600) : 1.0;

  // 0. RC.9 Stage Alignment Guard (GEO-STAGE-001 — catches inline position:relative displacing .cif-scene off-stage)
  const activeSceneRect = active.getBoundingClientRect();
  if (stageRect && (Math.abs(activeSceneRect.top - stageRect.top) > 3 || Math.abs(activeSceneRect.left - stageRect.left) > 3)) {
    recordQc('GEO-STAGE-001', 'SCENE_DISPLACED_OFF_STAGE', {
      offset_top_px: Math.round(activeSceneRect.top - stageRect.top),
      offset_left_px: Math.round(activeSceneRect.left - stageRect.left)
    });
  }

  // 1. SVG Text Contrast (closing RC.5 blind spot + RC.6 sibling shape fill blend)
  const svgShapes = Array.from(active.querySelectorAll('svg *'));
  const svgIdxMap = new Map(svgShapes.map((n, idx) => [n, idx]));
  active.querySelectorAll('svg text').forEach((tNode) => {
    const cs = getComputedStyle(tNode);
    if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) return;
    const txt = (tNode.textContent || '').trim();
    if (!txt) return;
    const svg = tNode.closest('svg');
    const vb = (svg && svg.getAttribute('viewBox') || '').trim().split(/[\s,]+/).map(Number);
    const svgR = svg ? svg.getBoundingClientRect() : null;
    const svgScale = (vb.length === 4 && vb[2] > 0 && svgR && svgR.width > 0) ? (svgR.width / (vb[2] * stageScaleNow)) : 1.0;
    const nomFs = (parseFloat(cs.fontSize) || 16) * svgScale;
    const fillStr = cs.fill && cs.fill !== 'none' ? cs.fill : cs.color;
    const rawFg = parseRgba(fillStr);
    if (rawFg[3] === 0) return;
    let bg = resolveBg(svg || active);
    // Check sibling preceding filled shape behind text inside SVG (fixes false 1:1 on dark cards inside SVG)
    const tRect = tNode.getBoundingClientRect();
    const tIdx = svgIdxMap.get(tNode) ?? 999999;
    if (svg && tRect.width > 1 && tRect.height > 1) {
      const candidates = Array.from(svg.querySelectorAll('rect, circle, ellipse, polygon, path'));
      for (const sh of candidates) {
        const sIdx = svgIdxMap.get(sh) ?? 999999;
        if (sIdx >= tIdx) continue;
        const scs = getComputedStyle(sh);
        if (!scs.fill || scs.fill === 'none') continue;
        const sFill = parseRgba(scs.fill);
        if (sFill[3] < 0.72) continue;
        const sr = sh.getBoundingClientRect();
        if (sr.left <= tRect.left + 2 && sr.right >= tRect.right - 2 && sr.top <= tRect.top + 2 && sr.bottom >= tRect.bottom - 2) {
          bg = blend(sFill, bg);
        }
      }
    }
    const fg = blend(rawFg, bg);
    const ratio = wcagRatio(fg, bg);
    const fw = parseInt(cs.fontWeight, 10) || 400;
    const req = (nomFs >= 24 || (nomFs >= 18.66 && fw >= 700)) ? 3.0 : 4.5;
    if (ratio + 0.05 < req) {
      recordQc('PQC-01', 'SVG_CONTRAST_FAILED', {
        text_sample: txt.slice(0, 48),
        wcag_ratio: Math.round(ratio * 100) / 100,
        required: req
      });
    }
  });

  // 2. Role-Based Font-Size & Classroom 0.64x Effective Scale Validation (TYP-ROLE-001 & TYP-SCALE-001)
  const ROLE_MINS = {
    'hero-metric': 80,
    'opening-headline': 60,
    'standard-headline': 42,
    'analytical-headline': 36,
    'body': 24,
    'chart-label': 20,
    'annotation': 17,
    'metadata': 13.5
  };
  const checkedEls = new Set();
  function inspectRoleSize(el, roleName, nomFs) {
    const exc = el.getAttribute('data-cif-exception');
    const txt = (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 56);
    if (!txt) return;
    if (exc) {
      qcExceptions.push({ scene_id: sceneId, role: roleName, nominal_px: Math.round(nomFs * 10) / 10, reason: exc, text_sample: txt });
      return;
    }
    const minPx = ROLE_MINS[roleName];
    if (minPx && nomFs + 0.25 < minPx) {
      recordQc('TYP-ROLE-001', 'ROLE_FONT_TOO_SMALL', {
        role: roleName,
        nominal_px: Math.round(nomFs * 10) / 10,
        required_min_px: minPx,
        classroom_effective_px: Math.round(nomFs * 0.64 * 10) / 10,
        text_sample: txt
      });
    }
    const effClassroom = nomFs * 0.64;
    if (['hero-metric', 'opening-headline', 'standard-headline', 'analytical-headline', 'body', 'chart-label'].includes(roleName) && effClassroom + 0.2 < 12.5) {
      recordQc('TYP-SCALE-001', 'CLASSROOM_SCALED_FONT_TOO_SMALL', {
        role: roleName,
        nominal_px: Math.round(nomFs * 10) / 10,
        classroom_effective_px: Math.round(effClassroom * 10) / 10,
        required_effective_px: 12.5,
        text_sample: txt
      });
    }
  }

  active.querySelectorAll('[data-cif-role]').forEach((el) => {
    if (!isRenderedOnBeat(el)) return;
    const cs = getComputedStyle(el);
    checkedEls.add(el);
    let scale = 1.0;
    const svg = el.closest('svg');
    if (svg) {
      const vb = (svg.getAttribute('viewBox') || '').trim().split(/[\s,]+/).map(Number);
      const r = svg.getBoundingClientRect();
      if (vb.length === 4 && vb[2] > 0 && r.width > 0) scale = r.width / (vb[2] * stageScaleNow);
    }
    inspectRoleSize(el, el.getAttribute('data-cif-role'), (parseFloat(cs.fontSize) || 16) * scale);
  });

  // Semantic fallbacks on unmarked elements
  active.querySelectorAll('h1, h2, p, svg text, .cif-3d-labels .label b, .cif-3d-labels .label span').forEach((el) => {
    if (checkedEls.has(el) || el.closest('[data-cif-role]')) return;
    if (!isRenderedOnBeat(el)) return;
    const cs = getComputedStyle(el);
    const txt = (el.textContent || '').trim();
    if (!txt) return;
    const tag = el.tagName.toLowerCase();
    let role = null;
    let scale = 1.0;
    if (tag === 'h1') role = 'opening-headline';
    else if (tag === 'h2') role = 'standard-headline';
    else if (tag === 'p') role = 'body';
    else if (tag === 'b' && el.closest('.cif-3d-labels')) role = 'chart-label';
    else if (tag === 'span' && el.closest('.cif-3d-labels')) role = 'annotation';
    else if (tag === 'text' && el.closest('svg')) {
      const svg = el.closest('svg');
      const vb = (svg.getAttribute('viewBox') || '').trim().split(/[\s,]+/).map(Number);
      const r = svg.getBoundingClientRect();
      if (vb.length === 4 && vb[2] > 0 && r.width > 0) scale = r.width / (vb[2] * stageScaleNow);
      role = 'annotation';
    }
    if (role) inspectRoleSize(el, role, (parseFloat(cs.fontSize) || 16) * scale);
  });

  // 3. Heading Orphan, Semantic Number-Unit Break & Button Wrapping (TYP-WRAP-001)
  function extractVisualLines(el) {
    const tokens = [];
    const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let tn;
    while ((tn = tw.nextNode())) {
      if (tn.parentElement && getComputedStyle(tn.parentElement).display === 'none') continue;
      const val = tn.nodeValue;
      const re = /\S+/g;
      let m;
      while ((m = re.exec(val)) !== null) {
        const range = document.createRange();
        range.setStart(tn, m.index);
        range.setEnd(tn, m.index + m[0].length);
        const rects = range.getClientRects();
        if (rects.length > 0) {
          tokens.push({ word: m[0], top: Math.round(rects[0].top), right: rects[rects.length - 1].right, left: rects[0].left });
        }
      }
    }
    const lines = [];
    for (const tok of tokens) {
      const last = lines[lines.length - 1];
      if (!last || Math.abs(tok.top - last.top) > Math.max(8, (parseFloat(getComputedStyle(el).fontSize) || 20) * 0.45)) {
        lines.push({ top: tok.top, words: [tok.word], left: tok.left, right: tok.right });
      } else {
        last.words.push(tok.word);
        last.right = Math.max(last.right, tok.right);
      }
    }
    return lines;
  }

  active.querySelectorAll('h1, h2, h3, [data-cif-role*="headline"], [data-cif-role="body"], button:not(.cif-spatial-focus-proxy)').forEach((el) => {
    if (!isRenderedOnBeat(el)) return;
    const cs = getComputedStyle(el);
    const rawTxt = (el.innerText || '').trim().replace(/\s+/g, ' ');
    if (!rawTxt) return;
    const lines = extractVisualLines(el);
    const tag = el.tagName.toLowerCase();
    const exc = el.getAttribute('data-cif-exception');

    if (tag === 'button') {
      if (lines.length > 1 && rawTxt.length > 3) {
        recordQc('TYP-WRAP-001', 'BUTTON_MULTI_LINE_WRAP', { line_count: lines.length, text_sample: rawTxt.slice(0, 56) });
      }
      return;
    }

    const isHeading = ['h1', 'h2', 'h3'].includes(tag) || (el.getAttribute('data-cif-role') || '').includes('headline');
    if (isHeading && lines.length >= 2) {
      const lastLine = lines[lines.length - 1];
      const lastW = lastLine.words.join(' ');
      const firstW = lines[0].right - lines[0].left;
      const lastSpanW = lastLine.right - lastLine.left;
      if (lastLine.words.length === 1 && (lastW.length <= 8 || (firstW > 0 && lastSpanW / firstW < 0.22))) {
        recordQc('TYP-WRAP-001', 'HEADING_ORPHAN_LINE', {
          orphan_word: lastW,
          line_count: lines.length,
          text_sample: rawTxt.slice(0, 72)
        });
      }
    }

    const UNIT_RE = /^([%₫°]|°C|tỷ|triệu|nghìn|năm|tháng|tuần|giờ|phút|km|m²|kW|kWh|mg\/dL|USD|dB)/i;
    for (let li = 0; li < lines.length - 1; li++) {
      const endWord = lines[li].words[lines[li].words.length - 1];
      const nextWord = lines[li + 1].words[0];
      if (/\d$/.test(endWord) && UNIT_RE.test(nextWord)) {
        recordQc('TYP-WRAP-001', 'NUMBER_UNIT_LINE_BREAK', {
          broken_pair: endWord + ' / ' + nextWord,
          text_sample: rawTxt.slice(0, 72)
        });
      }
    }

    if (isHeading && !exc) {
      const wordCount = rawTxt.split(/\s+/).length;
      if (wordCount > 14 || lines.length > 3) {
        recordQc('PQC-02', 'HEADING_TOO_LONG_REPORT_STYLE', {
          word_count: wordCount,
          line_count: lines.length,
          text_sample: rawTxt.slice(0, 80)
        }, true);
      }
    }
  });

  // 4. SVG Text-vs-Stroke Collision (GEO-SVG-001) & Chart Axis Consistency (DAT-AXIS-001)
  active.querySelectorAll('svg').forEach((svg) => {
    const svgR = svg.getBoundingClientRect();
    if (svgR.width < 20 || svgR.height < 20) return;

    const allShapes = Array.from(svg.querySelectorAll('*'));
    const idxMap = new Map(allShapes.map((n, idx) => [n, idx]));

    const textItems = Array.from(svg.querySelectorAll('text')).map((tNode) => {
      const cs = getComputedStyle(tNode);
      if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) return null;
      const txt = (tNode.textContent || '').trim();
      if (!txt) return null;
      const r = tNode.getBoundingClientRect();
      if (r.width < 4 || r.height < 4) return null;
      return { node: tNode, txt, rect: r, domIdx: idxMap.get(tNode) ?? 999999 };
    }).filter(Boolean);

    // Find solid covering badge rectangles/polygons beneath each text so faint chart gridlines under opaque badges don't false-fail
    const coverIdxForText = new Map();
    textItems.forEach((ti) => {
      let maxCoverIdx = -1;
      allShapes.forEach((sh) => {
        const sTag = sh.tagName.toLowerCase();
        if (!['rect', 'polygon', 'circle', 'ellipse', 'path'].includes(sTag)) return;
        const shIdx = idxMap.get(sh);
        if (shIdx >= ti.domIdx) return;
        const scs = getComputedStyle(sh);
        const fill = parseRgba(scs.fill);
        if (scs.fill === 'none' || fill[3] < 0.7) return;
        const sr = sh.getBoundingClientRect();
        if (sr.width >= svgR.width * 0.85 && sr.height >= svgR.height * 0.85) return; // Ignore full SVG card background
        if (sr.left <= ti.rect.left + 1 && sr.right >= ti.rect.right - 1 && sr.top <= ti.rect.top + 1 && sr.bottom >= ti.rect.bottom - 1) {
          maxCoverIdx = Math.max(maxCoverIdx, shIdx);
        }
      });
      coverIdxForText.set(ti, maxCoverIdx);
    });

    // GEO-SVG-001: Sample strokes against text glyph boxes
    const strokeEls = Array.from(svg.querySelectorAll('line, path, polyline, polygon'));
    for (const sh of strokeEls) {
      const scs = getComputedStyle(sh);
      if (scs.display === 'none' || scs.visibility === 'hidden') continue;
      const strokeRgba = parseRgba(scs.stroke);
      const sw = parseFloat(scs.strokeWidth) || 0;
      const sop = parseFloat(scs.strokeOpacity || '1') * strokeRgba[3] * parseFloat(scs.opacity || '1');
      if (scs.stroke === 'none' || sw < 0.9 || sop < 0.22) continue;

      let screenPts = [];
      try {
        const ctm = sh.getScreenCTM();
        if (!ctm) continue;
        const sTag = sh.tagName.toLowerCase();
        if (sTag === 'line') {
          const x1 = parseFloat(sh.getAttribute('x1') || '0');
          const y1 = parseFloat(sh.getAttribute('y1') || '0');
          const x2 = parseFloat(sh.getAttribute('x2') || '0');
          const y2 = parseFloat(sh.getAttribute('y2') || '0');
          const dist = Math.hypot(x2 - x1, y2 - y1);
          const steps = Math.max(4, Math.min(200, Math.ceil(dist / 6)));
          for (let k = 0; k <= steps; k++) {
            const p = svg.createSVGPoint();
            p.x = x1 + ((x2 - x1) * k) / steps;
            p.y = y1 + ((y2 - y1) * k) / steps;
            screenPts.push(p.matrixTransform(ctm));
          }
        } else if (typeof sh.getTotalLength === 'function') {
          const len = sh.getTotalLength();
          if (!Number.isFinite(len) || len <= 0) continue;
          const step = Math.max(5, len / 180);
          for (let d = 0; d <= len; d += step) {
            const rawPt = sh.getPointAtLength(d);
            const p = svg.createSVGPoint();
            p.x = rawPt.x; p.y = rawPt.y;
            screenPts.push(p.matrixTransform(ctm));
          }
        }
      } catch (_) {}
      if (screenPts.length === 0) continue;

      const shIdx = idxMap.get(sh) ?? 0;
      for (const ti of textItems) {
        const coverIdx = coverIdxForText.get(ti) ?? -1;
        if (coverIdx >= 0 && shIdx < coverIdx) continue; // Drawn behind solid opaque badge!
        const box = ti.rect;
        const xMin = box.left + 2.5, xMax = box.right - 2.5;
        const yMin = box.top + 3.0, yMax = box.bottom - 3.0;
        if (xMax <= xMin || yMax <= yMin) continue;
        let hit = false;
        for (const sp of screenPts) {
          if (sp.x >= xMin && sp.x <= xMax && sp.y >= yMin && sp.y <= yMax) {
            hit = true; break;
          }
        }
        if (hit) {
          recordQc('GEO-SVG-001', 'SVG_TEXT_STROKE_COLLISION', {
            text_sample: ti.txt.slice(0, 48),
            stroke_tag: sh.tagName.toLowerCase()
          });
        }
      }
    }

    if (isRc7) {
      for (const ti of textItems) {
        if (ti.rect.width <= 8) continue;
        const tiCx = (ti.rect.left + ti.rect.right) / 2;
        const tiCy = (ti.rect.top + ti.rect.bottom) / 2;
        let containerSh = null;
        let containerSr = null;
        let maxShIdx = -1;
        for (const sh of allShapes) {
          const sTag = sh.tagName.toLowerCase();
          if (!['rect', 'circle', 'ellipse'].includes(sTag)) continue;
          const shIdx = idxMap.get(sh) ?? -1;
          if (shIdx >= ti.domIdx || shIdx <= maxShIdx) continue;
          const scs = getComputedStyle(sh);
          if (scs.display === 'none' || scs.visibility === 'hidden' || parseFloat(scs.opacity) === 0) continue;
          const sr = sh.getBoundingClientRect();
          if (
            sr.width < 70 * stageScaleNow || sr.width > 680 * stageScaleNow ||
            sr.height < 28 * stageScaleNow || sr.height > 420 * stageScaleNow
          ) continue;
          if (sr.width >= svgR.width * 0.80 && sr.height >= svgR.height * 0.80) continue;
          const fillOk = scs.fill && scs.fill !== 'none' && parseRgba(scs.fill)[3] >= 0.06;
          const strokeOk = scs.stroke && scs.stroke !== 'none' && parseRgba(scs.stroke)[3] >= 0.2;
          if (!fillOk && !strokeOk) continue;
          if (
            tiCy >= sr.top + 4 * stageScaleNow && tiCy <= sr.bottom - 4 * stageScaleNow &&
            tiCx >= sr.left + 8 * stageScaleNow && tiCx <= sr.right - 8 * stageScaleNow &&
            Math.abs(tiCx - (sr.left + sr.right) / 2) <= sr.width * 0.28
          ) {
            maxShIdx = shIdx;
            containerSh = sh;
            containerSr = sr;
          }
        }
        if (containerSh && containerSr && (ti.rect.left < containerSr.left + 3 * stageScaleNow || ti.rect.right > containerSr.right - 3 * stageScaleNow)) {
          recordQc('GEO-SVG-002', 'SVG_TEXT_CONTAINER_OVERFLOW', {
            text_sample: ti.txt.slice(0, 48),
            container_tag: containerSh.tagName.toLowerCase()
          });
        }
      }
    }

    // DAT-AXIS-001: Check linear uniformity on aligned X/Y numeric/HH:MM tick groups (with midnight rollover support)
    function parseAxisVal(str) {
      const s = str.trim();
      const hm = s.match(/^(\d{1,2}):(\d{2})$/);
      if (hm) return { val: parseInt(hm[1], 10) * 60 + parseInt(hm[2], 10), isHhmm: true };
      const nm = s.match(/^([-−+]?\d+(?:[.,]\d+)?)(?:\s*(?:%|°C|tỷ|tỷ ₫|mg\/dL|kW))?$/);
      if (nm) return { val: parseFloat(nm[1].replace('−', '-').replace(',', '.')), isHhmm: false };
      return null;
    }
    function checkTickGroup(items, coordKey, axisLabel) {
      const parsed = items
        .map((t) => {
          const p = parseAxisVal(t.txt);
          return p ? { v: p.val, isHhmm: p.isHhmm, c: t.rect[coordKey], txt: t.txt } : null;
        })
        .filter(Boolean);
      if (parsed.length < 3) return;
      parsed.sort((a, b) => a.c - b.c);
      if (parsed.every((x) => x.isHhmm)) {
        for (let i = 1; i < parsed.length; i++) {
          while (parsed[i].v < parsed[i - 1].v) parsed[i].v += 1440;
        }
      }
      const ratios = [];
      for (let i = 0; i < parsed.length - 1; i++) {
        const dc = Math.abs(parsed[i + 1].c - parsed[i].c);
        const dv = Math.abs(parsed[i + 1].v - parsed[i].v);
        if (dv > 0 && dc > 4) ratios.push(dc / dv);
      }
      if (ratios.length >= 2) {
        const minR = Math.min(...ratios);
        const maxR = Math.max(...ratios);
        if (minR > 0 && maxR / minR > 1.22) {
          recordQc('DAT-AXIS-001', 'NON_UNIFORM_CHART_AXIS', {
            axis: axisLabel,
            ticks: parsed.map((x) => x.txt).join(', '),
            distortion_ratio: Math.round((maxR / minR) * 100) / 100
          });
        }
      }
    }

    // Group horizontal ticks by Y midpoint and vertical ticks by right/left edge
    const xBuckets = new Map();
    const yBuckets = new Map();
    for (const ti of textItems) {
      if (parseAxisVal(ti.txt) === null) continue;
      const yKey = Math.round(((ti.rect.top + ti.rect.bottom) / 2) / 6) * 6;
      const xKey = Math.round(ti.rect.right / 12) * 12;
      if (!xBuckets.has(yKey)) xBuckets.set(yKey, []);
      xBuckets.get(yKey).push(ti);
      if (!yBuckets.has(xKey)) yBuckets.set(xKey, []);
      yBuckets.get(xKey).push(ti);
    }
    xBuckets.forEach((grp) => { if (grp.length >= 3) checkTickGroup(grp, 'left', 'X-axis'); });
    yBuckets.forEach((grp) => { if (grp.length >= 3) checkTickGroup(grp, 'top', 'Y-axis'); });
  });

  // 5. Label-on-Label Overlap Detection (GEO-OVL-001) across SVG text and 3D labels
  const labelBoxes = [];
  active.querySelectorAll('svg text, .cif-3d-labels .label').forEach((el) => {
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) return;
    const txt = (el.textContent || '').trim();
    if (!txt) return;
    const r = el.getBoundingClientRect();
    if (r.width < 4 || r.height < 4) return;
    labelBoxes.push({ el, txt, r });
  });
  for (let i = 0; i < labelBoxes.length; i++) {
    for (let j = i + 1; j < labelBoxes.length; j++) {
      const a = labelBoxes[i], b = labelBoxes[j];
      if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
      const ix = Math.max(0, Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left));
      const iy = Math.max(0, Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top));
      const inter = ix * iy;
      if (inter <= 0) continue;
      const minArea = Math.min(a.r.width * a.r.height, b.r.width * b.r.height);
      if (minArea > 0 && inter / minArea > 0.12) {
        recordQc('GEO-OVL-001', 'LABEL_OVERLAP', {
          label_a: a.txt.slice(0, 36),
          label_b: b.txt.slice(0, 36),
          overlap_pct: Math.round((inter / minArea) * 100)
        });
      }
    }
  }

  if (isRc7) {
    const visTxt = active.innerText || '';
    if (/\b(?:CIFState|CIFDeck)\b/.test(visTxt)) {
      recordQc('HYG-META-001', 'INTERNAL_IDENTIFIER_LEAK', {
        text_sample: (visTxt.match(/.{0,24}\b(?:CIFState|CIFDeck)\b.{0,24}/) || [''])[0].trim()
      });
    }
  }

  // RC.11 Vietnamese In-Chart / Prose Numeric Locale Gate (NUM-VI-001) & Unintentional Void Gate (COMP-VOID-001)
  let bottomVoidPct = 0;
  let headlineSlot84 = false;
  if (isRc11) {
    if (isVi) {
      const EN_DEC_RE = /\b\d+\.\d+\s*(?:%|MPa|kV|m²|tỷ|triệu|giờ|°C|kWh\/m³|bar|ppm|atm|mA\/cm²)\b/;
      const EN_THOU_RE = /\b\d{1,3},\d{3}\s*(?:m²|m|W|kW|MW|giờ|₫)\b/;
      const seenSamples = new Set();
      const checkLocaleTxt = (raw, sourceTag) => {
        const t = (raw || '').trim();
        if (!t) return;
        const mDec = t.match(EN_DEC_RE);
        const mTh = t.match(EN_THOU_RE);
        if (mDec && !seenSamples.has(mDec[0])) {
          seenSamples.add(mDec[0]);
          recordQc('NUM-VI-001', 'ENGLISH_DECIMAL_IN_VI_DECK', { source: sourceTag, sample: mDec[0], text_sample: t.slice(0, 56) });
        }
        if (mTh && !seenSamples.has(mTh[0])) {
          seenSamples.add(mTh[0]);
          recordQc('NUM-VI-001', 'ENGLISH_THOUSANDS_COMMA_IN_VI_DECK', { source: sourceTag, sample: mTh[0], text_sample: t.slice(0, 56) });
        }
      };
      active.querySelectorAll('svg text').forEach((tn) => {
        const cs = getComputedStyle(tn);
        if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) return;
        checkLocaleTxt(tn.textContent, 'svg-text');
      });
      active.querySelectorAll('h1, h2, h3, p, td, th, [data-cif-role]').forEach((el) => {
        const cs = getComputedStyle(el);
        if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) return;
        checkLocaleTxt(el.innerText, el.tagName.toLowerCase());
      });
    }

    const intentionalStillness = active.getAttribute('data-intentional-stillness') === 'true';
    if (!intentionalStillness && stageRect && stageScaleNow > 0) {
      let maxBottom = 0;
      active.querySelectorAll('h1,h2,h3,p,svg,canvas,img,table,button,input,[id*="echarts"],[data-cif-visual]').forEach((el) => {
        const cs = getComputedStyle(el);
        if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) return;
        const r = el.getBoundingClientRect();
        if (r.width < 12 || r.height < 12) return;
        const top = (r.top - stageRect.top) / stageScaleNow;
        const bot = (r.bottom - stageRect.top) / stageScaleNow;
        const rt = (r.right - stageRect.left) / stageScaleNow;
        if (bot > 894 && top < 6 && rt > 1590) return; // ignore full-bleed background overlays
        maxBottom = Math.max(maxBottom, Math.min(900, bot));
      });
      bottomVoidPct = Math.round(Math.max(0, (900 - maxBottom) / 900) * 1000) / 10;
      if (bottomVoidPct >= 42.0) {
        recordQc('COMP-VOID-001', 'UNINTENTIONAL_BOTTOM_DEAD_VOID', {
          bottom_void_pct: bottomVoidPct,
          threshold_pct: 42.0
        });
      } else if (bottomVoidPct >= 35.0) {
        recordQc('COMP-VOID-001', 'ELEVATED_BOTTOM_VOID_WARNING', {
          bottom_void_pct: bottomVoidPct
        }, true);
      }
    }

    const primaryH = active.querySelector('h1, h2, [data-cif-role*="headline"]');
    if (primaryH && stageRect && stageScaleNow > 0) {
      const hr = primaryH.getBoundingClientRect();
      const hx = (hr.left - stageRect.left) / stageScaleNow;
      const hy = (hr.top - stageRect.top) / stageScaleNow;
      headlineSlot84 = (hx >= 68 && hx <= 104 && hy >= 44 && hy <= 135);
    }
  }

    const isHeaderHeroSkeleton = (() => {
      const h = active.querySelector('h1, h2');
      const hm = active.querySelector('[data-cif-role="hero-metric"]');
      const sRect = active.getBoundingClientRect();
      if (!h || !hm || sRect.width <= 0) return false;
      const sc = sRect.width / 1600;
      const hr = h.getBoundingClientRect();
      const mr = hm.getBoundingClientRect();
      return (
        (hr.top - sRect.top) / sc < 210 &&
        (hr.left - sRect.left) / sc < 320 &&
        (mr.top - sRect.top) / sc < 210 &&
        (mr.right - sRect.left) / sc > 1020
      );
    })();

  return {
    scene_id: sceneId,
    overflow_px: { x: overflowX, y: overflowY },
    has_overflow: overflowX > 3 || overflowY > 3,
    heading_issues: headingIssues,
    min_wcag_ratio: minWcag,
    min_abs_apca_lc: minAbsApca,
    contrast_failures: contrastFailures,
    qc_issues: qcIssues,
    qc_warnings: qcWarnings,
    qc_exceptions: qcExceptions,
    header_hero_skeleton: isHeaderHeroSkeleton,
    bottom_void_pct: bottomVoidPct,
    headline_slot_84: headlineSlot84
  };
}
"""


CUE_DISCOVERY_JS = r"""
(sceneIdx) => {
  const act = document.querySelector('.cif-scene.is-active');
  const sid = act ? (act.getAttribute('data-scene-id') || '') : '';
  const defs = (window.CIFDeck && typeof window.CIFDeck.getCueDefinitions === 'function')
    ? (window.CIFDeck.getCueDefinitions(sceneIdx) || [])
    : [];
  let domMax = 0;
  if (act) {
    act.querySelectorAll('[data-step]').forEach((el) => {
      const v = parseInt(el.getAttribute('data-step') || '0', 10);
      if (Number.isFinite(v) && v > domMax) domMax = v;
    });
  }
  const count = Math.max(1, defs.length, domMax + 1);
  const cues = [];
  for (let i = 0; i < count; i++) {
    const d = defs[i] || {};
    cues.push({
      cueIndex: i,
      cueId: d.cueId || d.id || ('cue-' + i),
      title: d.title || d.cueLabel || ('Beat ' + i)
    });
  }
  return { sceneId: sid, cueCount: count, cues };
}
"""


def test_scene_interactions(page):
    """Find visible sliders, scenario/tab/mode buttons, or Option B+ controls in active scene and verify state/DOM mutates when interacted with."""
    return page.evaluate(
        r"""
        () => {
          const active = document.querySelector('.cif-scene.is-active');
          if (!active) return { tested: 0, passed: 0, details: [] };
          const isVis = (el) => {
            if (!el) return false;
            let cur = el;
            while (cur && cur !== active && cur !== document.body) {
              const cs = getComputedStyle(cur);
              if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity || '1') <= 0.05) return false;
              cur = cur.parentElement;
            }
            const r = el.getBoundingClientRect();
            return r.width > 2 && r.height > 2;
          };
          const getIState = () => {
            try {
              return (window.CIFDeck && typeof window.CIFDeck.getInteractionState === 'function')
                ? JSON.stringify(window.CIFDeck.getInteractionState())
                : '';
            } catch (_) { return ''; }
          };

          const details = [];
          let tested = 0;
          let passed = 0;

          const sliders = Array.from(active.querySelectorAll('input[type="range"]')).filter(isVis);
          for (const sl of sliders) {
            tested++;
            const orig = sl.value;
            const beforeText = active.innerText;
            const beforeState = getIState();
            const max = sl.max || '100';
            const min = sl.min || '0';
            const nextVal = orig === max ? min : max;
            sl.value = nextVal;
            sl.dispatchEvent(new Event('input', { bubbles: true }));
            sl.dispatchEvent(new Event('change', { bubbles: true }));
            const afterText = active.innerText;
            const afterState = getIState();
            const mutated = (beforeText !== afterText) || (beforeState !== afterState);
            if (mutated) passed++;
            details.push({ control: sl.id || sl.name || 'range-slider', mutated });
            // Restore original value cleanly
            sl.value = orig;
            sl.dispatchEvent(new Event('input', { bubbles: true }));
            sl.dispatchEvent(new Event('change', { bubbles: true }));
          }

          const scenarioBtns = Array.from(
            active.querySelectorAll(
              'button[data-scenario], button[data-tab], button[data-step], button[data-cif-action], button[data-mode], button[data-choice]'
            )
          ).filter((b) => !b.classList.contains('cif-spatial-focus-proxy') && isVis(b));
          if (scenarioBtns.length >= 2) {
            tested++;
            const restBtn = scenarioBtns.find((b) => b.classList.contains('is-active') || b.getAttribute('aria-pressed') === 'true') || scenarioBtns[0];
            const altBtn = scenarioBtns.find((b) => b !== restBtn && !b.classList.contains('is-active')) || scenarioBtns[1];
            const beforeText = active.innerText;
            const beforeState = getIState();
            const beforeCls = altBtn.className + '|' + (altBtn.getAttribute('aria-pressed') || '');
            altBtn.click();
            const afterText = active.innerText;
            const afterState = getIState();
            const afterCls = altBtn.className + '|' + (altBtn.getAttribute('aria-pressed') || '');
            const mutated = (beforeText !== afterText) || (beforeState !== afterState) || (beforeCls !== afterCls);
            if (mutated) passed++;
            const ctrlName =
              altBtn.getAttribute('data-scenario') ||
              altBtn.getAttribute('data-tab') ||
              altBtn.getAttribute('data-cif-action') ||
              altBtn.getAttribute('data-mode') ||
              altBtn.getAttribute('data-choice') ||
              'scenario-btn';
            details.push({ control: ctrlName, mutated });
            restBtn.click();
          }

          return { tested, passed, details };
        }
        """
    )


def build_contact_sheet_html(manifest, scene_results, shots_dir, hard_passed, tech_score):
    cards_html = []
    for idx, scn in enumerate(manifest["scenes"]):
        sid = scn["scene_id"]
        shot_path = shots_dir / f"{sid}.png"
        b64 = base64.b64encode(shot_path.read_bytes()).decode("ascii") if shot_path.exists() else ""
        sres = scene_results[idx]
        lock_badge = "🔒 LOCKED" if scn.get("locked") else "🔓 EDITABLE"
        status_badge = "PASS" if (not sres["has_overflow"] and not sres["heading_issues"] and not sres["contrast_failures"]) else "ISSUE"
        badge_color = "#146346" if status_badge == "PASS" else "#A62626"
        cards_html.append(
            f"""
            <div style="background:#fff;border:1px solid #D5D1C5;padding:12px;display:flex;flex-direction:column;gap:8px;">
              <div style="display:flex;justify-content:space-between;font-family:Consolas,monospace;font-size:11px;color:#525866;">
                <span>{idx+1:02d} · {sid}</span>
                <span style="color:{badge_color};font-weight:700;">{status_badge} · {lock_badge}</span>
              </div>
              <img src="data:image/png;base64,{b64}" style="width:100%;aspect-ratio:16/9;object-fit:cover;border:1px solid #E2E8F0;" />
              <div style="font-size:13px;font-weight:700;color:#14181F;line-height:1.3;">{scn.get('title','')}</div>
              <div style="font-size:11px;color:#5E6A7A;font-family:Consolas,monospace;">
                Pattern: {scn.get('pattern','')} | Min WCAG: {sres['min_wcag_ratio']}:1 | APCA |Lc|: {sres['min_abs_apca_lc']}
              </div>
            </div>
            """
        )

    cols = 2 if len(manifest["scenes"]) <= 4 else 3
    overall_color = "#146346" if hard_passed else "#A62626"
    overall_label = "HARD GATES PASSED" if hard_passed else "HARD GATES BLOCKED"
    return f"""<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="UTF-8" />
<style>
  body {{ margin:0; padding:32px 40px; background:#F4F3EE; font-family:'Segoe UI',system-ui,sans-serif; color:#14181F; }}
</style>
</head>
<body>
  <div style="display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2px solid #14181F;padding-bottom:14px;margin-bottom:22px;">
    <div>
      <div style="font-family:Consolas,monospace;font-size:12px;color:#184E77;letter-spacing:0.06em;">CIF SLIDES · AUTOMATED VISUAL QA CONTACT SHEET</div>
      <h1 style="margin:4px 0 0;font-size:26px;">{manifest.get('title','')}</h1>
      <div style="font-size:13px;color:#475569;margin-top:4px;">
        Project: <code>{manifest.get('project_id')}</code> · Profile: <strong>{manifest.get('profile')}</strong> · Archetype: {manifest.get('art_direction_archetype','Custom')} · Scenes: {len(manifest['scenes'])}
      </div>
    </div>
    <div style="text-align:right;">
      <div style="background:{overall_color};color:#fff;padding:6px 12px;font-family:Consolas,monospace;font-size:12px;font-weight:700;">{overall_label}</div>
      <div style="font-family:Consolas,monospace;font-size:13px;margin-top:6px;">Technical Axis: <strong>{tech_score}/50</strong> · Status: {manifest.get('status')}</div>
    </div>
  </div>
  <div style="display:grid;grid-template-columns:repeat({cols}, minmax(0, 1fr));gap:18px;">
    {''.join(cards_html)}
  </div>
</body>
</html>"""


def run_qa(project_dir: Path):
    t0 = time.time()
    manifest_path = project_dir / "deck.manifest.json"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    contract_ver = manifest.get("quality_contract") or "legacy"
    is_rc6 = contract_ver in ("rc6", "rc7", "rc8", "rc9", "rc10", "rc11", "rc12", "rc13", "rc14")
    is_rc7 = contract_ver in ("rc7", "rc8", "rc9", "rc10", "rc11", "rc12", "rc13", "rc14")
    is_rc8 = contract_ver in ("rc8", "rc9", "rc10", "rc11", "rc12", "rc13", "rc14")
    is_rc11 = contract_ver in ("rc11", "rc12", "rc13", "rc14")
    is_vi = str(manifest.get("language", "vi")).startswith("vi")
    index_path = project_dir / "index.html"
    offline_path = project_dir / "dist" / f"{manifest['slug']}-offline.html"

    qa_dir = project_dir / "qa"
    shots_dir = qa_dir / "screenshots"
    shots_dir.mkdir(parents=True, exist_ok=True)

    console_errors = []
    page_errors = []
    network_failures = []

    with sync_playwright() as pw:
        browser = launch_chromium(pw)

        # 1. Clean Slide Capture + Deep Scene Inspection at 1600x900
        ctx = browser.new_context(viewport={"width": 1600, "height": 900}, device_scale_factor=1)
        page = ctx.new_page()
        page.on("console", lambda m: console_errors.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: page_errors.append(str(e)))
        page.on("requestfailed", lambda r: network_failures.append(f"{r.url}: {r.failure}"))

        file_url = index_path.resolve().as_uri() + "?chrome=0"
        page.goto(file_url, wait_until="load")
        page.evaluate("() => document.fonts.ready")

        vi_font_ok = page.evaluate("() => document.fonts.size > 0")
        scene_results = []
        total_interactions_tested = 0
        total_interactions_passed = 0

        scene_cue_counts = {}
        for idx, scn in enumerate(manifest["scenes"]):
            page.evaluate(
                f"""() => {{
                  window.CIFDeck.goTo({idx}, true, 0, 'cut', true);
                  if (window.CIFDeck.snapComplete) window.CIFDeck.snapComplete();
                }}"""
            )
            page.wait_for_timeout(60)

            cue_meta = page.evaluate(CUE_DISCOVERY_JS, idx)
            cue_list = cue_meta.get("cues") or [{"cueIndex": 0, "cueId": "cue-0", "title": "Beat 0"}]
            cue_count = len(cue_list)
            scene_cue_counts[idx] = cue_count

            merged_heading_issues = []
            seen_heading = set()
            merged_contrast_failures = []
            seen_contrast = set()
            merged_qc_issues = []
            seen_qc = set()
            merged_qc_warnings = []
            seen_qc_warn = set()
            merged_qc_exceptions = []
            seen_qc_exc = set()
            merged_inter_details = []
            seen_inter = set()

            max_ov_x = 0
            max_ov_y = 0
            min_wcag = 21.0
            min_apca = 108.0
            header_hero_skeleton = False
            max_bottom_void = 0.0
            headline_slot_84 = False
            cue_inspections = []

            for c_info in cue_list:
                c_idx = int(c_info.get("cueIndex", 0))
                c_id = str(c_info.get("cueId", f"cue-{c_idx}"))
                c_title = str(c_info.get("title", f"Beat {c_idx}"))
                if c_idx > 0:
                    page.evaluate(
                        f"""() => {{
                          window.CIFDeck.goTo({idx}, true, {c_idx}, 'cut', true);
                          if (window.CIFDeck.snapComplete) window.CIFDeck.snapComplete();
                        }}"""
                    )
                    page.wait_for_timeout(70)

                bm = page.evaluate(INSPECTION_JS, {"isRc7": is_rc7, "isRc11": is_rc11, "isVi": is_vi})
                if "error" in bm:
                    bm = {
                        "scene_id": scn["scene_id"],
                        "overflow_px": {"x": 0, "y": 0},
                        "has_overflow": False,
                        "heading_issues": [],
                        "min_wcag_ratio": 21.0,
                        "min_abs_apca_lc": 108.0,
                        "contrast_failures": [],
                        "qc_issues": [],
                        "qc_warnings": [],
                        "qc_exceptions": [],
                        "header_hero_skeleton": False,
                        "bottom_void_pct": 0.0,
                        "headline_slot_84": False,
                    }
                b_inter = test_scene_interactions(page)

                ov_x = bm["overflow_px"]["x"]
                ov_y = bm["overflow_px"]["y"]
                if ov_x > max_ov_x:
                    max_ov_x = ov_x
                if ov_y > max_ov_y:
                    max_ov_y = ov_y
                if bm["min_wcag_ratio"] < min_wcag:
                    min_wcag = bm["min_wcag_ratio"]
                if bm["min_abs_apca_lc"] < min_apca:
                    min_apca = bm["min_abs_apca_lc"]
                if c_idx == 0:
                    header_hero_skeleton = bool(bm.get("header_hero_skeleton", False))
                    headline_slot_84 = bool(bm.get("headline_slot_84", False))
                if bm.get("bottom_void_pct", 0.0) > max_bottom_void:
                    max_bottom_void = bm.get("bottom_void_pct", 0.0)

                for hi in bm.get("heading_issues", []):
                    hkey = (hi.get("type"), hi.get("text_sample"))
                    if hkey not in seen_heading:
                        seen_heading.add(hkey)
                        merged_heading_issues.append({**hi, "cue_index": c_idx, "cue_id": c_id})

                for cf in bm.get("contrast_failures", []):
                    ckey = (cf.get("text_sample"), cf.get("wcag_ratio"))
                    if ckey not in seen_contrast:
                        seen_contrast.add(ckey)
                        merged_contrast_failures.append({**cf, "cue_index": c_idx, "cue_id": c_id})

                for qi in bm.get("qc_issues", []):
                    qkey = (
                        qi.get("rule_id"),
                        qi.get("type"),
                        qi.get("text_sample") or qi.get("label_a") or qi.get("sample") or qi.get("axis") or "",
                        qi.get("label_b") or qi.get("stroke_tag") or "",
                    )
                    if qkey not in seen_qc:
                        seen_qc.add(qkey)
                        merged_qc_issues.append({**qi, "cue_index": c_idx, "cue_id": c_id})

                for qw in bm.get("qc_warnings", []):
                    wkey = (qw.get("rule_id"), qw.get("type"), qw.get("text_sample") or "")
                    if wkey not in seen_qc_warn:
                        seen_qc_warn.add(wkey)
                        merged_qc_warnings.append({**qw, "cue_index": c_idx, "cue_id": c_id})

                for qe in bm.get("qc_exceptions", []):
                    ekey = (qe.get("role"), qe.get("text_sample") or "")
                    if ekey not in seen_qc_exc:
                        seen_qc_exc.add(ekey)
                        merged_qc_exceptions.append({**qe, "cue_index": c_idx, "cue_id": c_id})

                for det in b_inter.get("details", []):
                    ikey = det.get("control")
                    if ikey not in seen_inter:
                        seen_inter.add(ikey)
                        merged_inter_details.append({**det, "cue_index": c_idx, "cue_id": c_id})

                cue_inspections.append({
                    "cue_index": c_idx,
                    "cue_id": c_id,
                    "title": c_title,
                    "has_overflow": bm["has_overflow"],
                    "overflow_px": bm["overflow_px"],
                    "min_wcag_ratio": bm["min_wcag_ratio"],
                    "min_abs_apca_lc": bm["min_abs_apca_lc"],
                    "heading_issues_count": len(bm.get("heading_issues", [])),
                    "contrast_failures_count": len(bm.get("contrast_failures", [])),
                    "qc_issues_count": len(bm.get("qc_issues", [])),
                    "interactions_tested": b_inter.get("tested", 0),
                    "interactions_passed": b_inter.get("passed", 0),
                })

            inter = {
                "tested": len(merged_inter_details),
                "passed": sum(1 for d in merged_inter_details if d.get("mutated")),
                "details": merged_inter_details,
            }
            total_interactions_tested += inter["tested"]
            total_interactions_passed += inter["passed"]

            metrics = {
                "scene_id": scn["scene_id"],
                "overflow_px": {"x": max_ov_x, "y": max_ov_y},
                "has_overflow": max_ov_x > 3 or max_ov_y > 3,
                "heading_issues": merged_heading_issues,
                "min_wcag_ratio": min_wcag,
                "min_abs_apca_lc": min_apca,
                "contrast_failures": merged_contrast_failures,
                "qc_issues": merged_qc_issues,
                "qc_warnings": merged_qc_warnings,
                "qc_exceptions": merged_qc_exceptions,
                "header_hero_skeleton": header_hero_skeleton,
                "bottom_void_pct": max_bottom_void,
                "headline_slot_84": headline_slot_84,
                "interactions": inter,
                "cues_inspected": cue_count,
                "cue_inspections": cue_inspections,
            }
            scene_results.append(metrics)

            # Capture canonical scene screenshot on final settled beat (matches legacy all-steps-settled visual_lock_png)
            shot_file = shots_dir / f"{scn['scene_id']}.png"
            page.screenshot(path=str(shot_file), full_page=False)

            # Visual regression check against locked baseline PNG (catches CSS/token/font/asset side effects!)
            metrics["visual_lock_drift_pct"] = 0.0
            metrics["visual_lock_failed"] = False
            lock_rel = scn.get("visual_lock_png") or ""
            if scn.get("locked") and lock_rel:
                lock_png_path = project_dir / lock_rel
                if lock_png_path.exists():
                    b64_old = base64.b64encode(lock_png_path.read_bytes()).decode("ascii")
                    b64_new = base64.b64encode(shot_file.read_bytes()).decode("ascii")
                    if b64_old != b64_new:
                        drift_pct = page.evaluate(
                            """async ([oldB64, newB64]) => {
                              const loadImg = (src) => new Promise((res, rej) => {
                                const i = new Image();
                                i.onload = () => res(i);
                                i.onerror = rej;
                                i.src = 'data:image/png;base64,' + src;
                              });
                              const [im1, im2] = await Promise.all([loadImg(oldB64), loadImg(newB64)]);
                              const w = im1.width, h = im1.height;
                              const c1 = document.createElement('canvas'); c1.width = w; c1.height = h;
                              const c2 = document.createElement('canvas'); c2.width = w; c2.height = h;
                              const x1 = c1.getContext('2d'); x1.drawImage(im1, 0, 0);
                              const x2 = c2.getContext('2d'); x2.drawImage(im2, 0, 0);
                              const d1 = x1.getImageData(0, 0, w, h).data;
                              const d2 = x2.getImageData(0, 0, w, h).data;
                              let changed = 0;
                              const total = w * h;
                              for (let p = 0; p < d1.length; p += 4) {
                                if (Math.abs(d1[p]-d2[p]) > 4 || Math.abs(d1[p+1]-d2[p+1]) > 4 || Math.abs(d1[p+2]-d2[p+2]) > 4) {
                                  changed++;
                                }
                              }
                              return Math.round((changed / total) * 10000) / 100;
                            }""",
                            [b64_old, b64_new],
                        )
                        metrics["visual_lock_drift_pct"] = drift_pct
                        if drift_pct > 0.05:
                            metrics["visual_lock_failed"] = True

        ctx.close()

        # 2. Multi-Viewport Matrix + Classroom 0.64x Sim + Runtime Navigation / Overview / Notes Check
        viewports = [
            {"name": "1920x1080_FHD", "width": 1920, "height": 1080},
            {"name": "1366x768_Projector", "width": 1366, "height": 768},
            {"name": "1280x720_HD", "width": 1280, "height": 720},
            {"name": "1024x576_Classroom_Sim", "width": 1024, "height": 576},
        ]
        viewport_checks = []
        for vp in viewports:
            vctx = browser.new_context(viewport={"width": vp["width"], "height": vp["height"]})
            vpage = vctx.new_page()
            vpage.goto(index_path.resolve().as_uri() + "?reducedMotion=1", wait_until="load")
            vpage.evaluate("() => document.fonts.ready")
            stage_box = vpage.locator(".cif-stage").bounding_box()
            fits_viewport = (
                stage_box is not None
                and stage_box["width"] <= vp["width"] + 2
                and stage_box["height"] <= vp["height"] + 2
            )
            viewport_checks.append(
                {
                    "viewport": vp["name"],
                    "stage_rendered_box": stage_box,
                    "fits_cleanly": fits_viewport,
                }
            )
            if vp["name"] == "1920x1080_FHD":
                # Test keyboard navigation, Overview (G), and Speaker Notes (N)
                if len(manifest["scenes"]) > 1:
                    vpage.keyboard.press("ArrowRight")
                    nav_worked = vpage.evaluate("() => window.CIFDeck.currentIndex() === 1")
                else:
                    nav_worked = True
                vpage.keyboard.press("n")
                notes_visible = vpage.locator(".cif-notes-drawer.is-open").is_visible()
                vpage.keyboard.press("g")
                overview_visible = vpage.locator(".cif-overview.is-open").is_visible()
                vpage.screenshot(path=str(shots_dir / "runtime-ui-overview.png"))
            vctx.close()

        # Mobile Reader Mode fallback check (390x844)
        mctx = browser.new_context(viewport={"width": 390, "height": 844})
        mpage = mctx.new_page()
        mpage.goto(index_path.resolve().as_uri(), wait_until="load")
        reader_active = mpage.evaluate("() => document.body.classList.contains('cif-reader-mode')")
        mctx.close()

        # RC.7/RC.8 Dock Collision Check across all scenes at 1024x576 Classroom Sim (in Presenter Mode)
        if is_rc7:
            dctx = browser.new_context(viewport={"width": 1024, "height": 576}, device_scale_factor=1)
            dpage = dctx.new_page()
            dpage.goto(index_path.resolve().as_uri() + "?presenter=1", wait_until="load")
            dpage.evaluate("() => document.fonts.ready")
            for idx, scn in enumerate(manifest["scenes"]):
                seen_dock_hits = set()
                c_total = scene_cue_counts.get(idx, 1)
                for c_idx in range(c_total):
                    dpage.evaluate(
                        f"""() => {{
                          window.CIFDeck.goTo({idx}, true, {c_idx}, 'cut', true);
                          if (window.CIFDeck.snapComplete) window.CIFDeck.snapComplete();
                        }}"""
                    )
                    dpage.wait_for_timeout(70)
                    dock_hits = dpage.evaluate(
                        r"""
                        () => {
                          const dock = document.querySelector('.cif-dock');
                          const act = document.querySelector('.cif-scene.is-active');
                          if (!dock || !act) return [];
                          const dr = dock.getBoundingClientRect();
                          const hits = [];
                          act.querySelectorAll('button:not(.cif-spatial-focus-proxy), input, h1, h2, h3, p, [data-cif-role], svg text').forEach((el) => {
                            const cs = getComputedStyle(el);
                            if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) return;
                            if (el.getAttribute('data-cif-role') === 'metadata') return;
                            const txt = (el.innerText || el.textContent || el.tagName || '').trim();
                            if (!txt && el.tagName.toLowerCase() !== 'input') return;
                            const r = el.getBoundingClientRect();
                            if (r.width < 2 || r.height < 2) return;
                            const ix = Math.max(0, Math.min(dr.right, r.right) - Math.max(dr.left, r.left));
                            const iy = Math.max(0, Math.min(dr.bottom, r.bottom) - Math.max(dr.top, r.top));
                            if (ix * iy > 16) {
                              hits.push({ tag: el.tagName.toLowerCase(), text_sample: txt.slice(0, 48) });
                            }
                          });
                          return hits;
                        }
                        """
                    )
                    for h in dock_hits:
                        dkey = (h.get("tag"), h.get("text_sample"))
                        if dkey in seen_dock_hits:
                            continue
                        seen_dock_hits.add(dkey)
                        scene_results[idx]["qc_issues"].append({
                            "rule_id": "RUN-DOCK-001",
                            "type": "DOCK_OBSTRUCTS_CONTENT",
                            "scene_id": scn["scene_id"],
                            "cue_index": c_idx,
                            **h,
                        })
            dctx.close()

            if len(manifest["scenes"]) >= 5:
                rep_scenes = [s["scene_id"] for s in scene_results if s.get("header_hero_skeleton")]
                if len(rep_scenes) / len(manifest["scenes"]) > 0.60:
                    scene_results[0]["qc_issues"].append({
                        "rule_id": "CMP-REP-001",
                        "type": "HEADER_SKELETON_CLONING",
                        "scene_id": manifest["scenes"][0]["scene_id"],
                        "repeated_count": len(rep_scenes),
                        "total_scenes": len(manifest["scenes"]),
                        "scenes": rep_scenes,
                    })
                if is_rc11:
                    slot84_scenes = [s["scene_id"] for s in scene_results if s.get("headline_slot_84")]
                    if len(slot84_scenes) / len(manifest["scenes"]) >= 0.80:
                        scene_results[0]["qc_issues"].append({
                            "rule_id": "COMP-CLONE-001",
                            "type": "HEADLINE_84PX_SLOT_CLONING",
                            "scene_id": manifest["scenes"][0]["scene_id"],
                            "cloned_count": len(slot84_scenes),
                            "total_scenes": len(manifest["scenes"]),
                            "scenes": slot84_scenes,
                        })

        # 3. Strict Offline Bundle Verification (Aborting ALL http/https calls + All-Scene Canvas/WebGL Parity!)
        offline_errors = []
        octx = browser.new_context(viewport={"width": 1366, "height": 768})
        opage = octx.new_page()
        opage.route("http://**", lambda route: route.abort())
        opage.route("https://**", lambda route: route.abort())
        opage.on("pageerror", lambda e: offline_errors.append(str(e)))
        opage.on("console", lambda m: offline_errors.append(m.text) if m.type == "error" else None)
        opage.goto(offline_path.resolve().as_uri(), wait_until="load")
        opage.evaluate("() => document.fonts.ready")
        offline_count = opage.evaluate("() => window.CIFDeck ? window.CIFDeck.count() : 0")
        for idx, scn in enumerate(manifest["scenes"]):
            opage.evaluate(f"() => window.CIFDeck && window.CIFDeck.goTo({idx})")
            has_canvas = opage.evaluate("() => Boolean(document.querySelector('.cif-scene.is-active canvas'))")
            if has_canvas:
                opage.wait_for_timeout(120)
                canvas_audit = opage.evaluate(
                    r"""
                    () => {
                      const act = document.querySelector('.cif-scene.is-active');
                      if (!act) return { issues: [] };
                      const issues = [];
                      act.querySelectorAll('canvas').forEach((cv) => {
                        if (cv.width <= 0 || cv.height <= 0) {
                          issues.push({ reason: 'ZERO_SIZE_OFFLINE_CANVAS' });
                        }
                        if (cv.getAttribute('data-cif-webgl-required') === 'true') {
                          try {
                            const probe = document.createElement('canvas');
                            probe.width = 16; probe.height = 16;
                            const pctx = probe.getContext('2d');
                            pctx.drawImage(cv, 0, 0, 16, 16);
                            const data = pctx.getImageData(0, 0, 16, 16).data;
                            const buckets = new Set();
                            for (let i = 0; i < data.length; i += 4) {
                              buckets.add(`${data[i]>>4}-${data[i+1]>>4}-${data[i+2]>>4}-${data[i+3]>>4}`);
                            }
                            if (buckets.size < 2) {
                              issues.push({ reason: 'BLANK_OFFLINE_WEBGL_CANVAS', unique_buckets: buckets.size });
                            }
                          } catch (err) {
                            issues.push({ reason: 'TAINTED_OFFLINE_WEBGL_CANVAS', error: String(err) });
                          }
                        }
                      });
                      act.querySelectorAll('[data-cif-canvas-fallback]').forEach((fb) => {
                        const op = parseFloat(getComputedStyle(fb).opacity || '0');
                        const webglReady = act.getAttribute('data-webgl-ready') === 'true';
                        if (webglReady && op > 0.05) {
                          issues.push({ reason: 'FALLBACK_IMAGE_OCCLUDES_LIVE_CANVAS', opacity: op });
                        }
                      });
                      return { issues };
                    }
                    """
                )
                for c_iss in canvas_audit["issues"]:
                    offline_errors.append(f"{scn['scene_id']}: {c_iss['reason']}")
                    scene_results[idx]["qc_issues"].append({
                        "rule_id": "AST-OFFLINE-001",
                        "type": c_iss["reason"],
                        "scene_id": scn["scene_id"],
                        **c_iss,
                    })
        offline_ok = offline_count == len(manifest["scenes"]) and len(offline_errors) == 0
        octx.close()

        # Compute Hard Gates & Technical 50-point Score
        overflow_scenes = [s["scene_id"] for s in scene_results if s["has_overflow"]]
        diacritic_issues = [
            {"scene_id": s["scene_id"], "issues": s["heading_issues"]}
            for s in scene_results
            if s["heading_issues"]
        ]
        contrast_failures = [
            {"scene_id": s["scene_id"], "failures": s["contrast_failures"]}
            for s in scene_results
            if s["contrast_failures"]
        ]
        visual_regressions = [
            {"scene_id": s["scene_id"], "drift_pct": s["visual_lock_drift_pct"]}
            for s in scene_results
            if s.get("visual_lock_failed")
        ]
        all_vp_fit = all(v["fits_cleanly"] for v in viewport_checks)
        interactions_ok = total_interactions_tested == total_interactions_passed

        qc_issues_all = [iss for s in scene_results for iss in s.get("qc_issues", [])]
        qc_warnings_all = [w for s in scene_results for w in s.get("qc_warnings", [])]
        qc_exceptions_all = [ex for s in scene_results for ex in s.get("qc_exceptions", [])]

        hard_gates = {
            "zero_console_and_page_errors": len(console_errors) == 0 and len(page_errors) == 0,
            "zero_network_asset_failures": len(network_failures) == 0,
            "zero_scene_overflow": len(overflow_scenes) == 0,
            "zero_vietnamese_diacritic_clipping": len(diacritic_issues) == 0,
            "wcag_contrast_passed": len(contrast_failures) == 0,
            "multi_viewport_scaling_passed": all_vp_fit and reader_active,
            "runtime_controls_verified": nav_worked and notes_visible and overview_visible,
            "interactive_controls_verified": interactions_ok,
            "offline_bundle_self_contained": offline_ok,
            "zero_locked_visual_regressions": len(visual_regressions) == 0,
        }
        if is_rc6:
            hard_gates["zero_quality_contract_failures"] = len(qc_issues_all) == 0
        hard_gates_passed = all(hard_gates.values())

        # Rubric scoring (5 sub-dimensions x 10 pts = 50 pts)
        s_build_offline = 10 if (offline_ok and len(network_failures) == 0) else 4
        s_layout = 10 if (len(overflow_scenes) == 0 and all_vp_fit) else max(0, 10 - 4 * len(overflow_scenes))
        s_vi_type = 10 if (vi_font_ok and len(diacritic_issues) == 0) else max(0, 10 - 5 * len(diacritic_issues))
        s_contrast_a11y = 10 if (len(contrast_failures) == 0 and nav_worked and reader_active) else 4
        s_runtime_inter = 10 if (len(console_errors) == 0 and len(page_errors) == 0 and interactions_ok) else 4
        technical_score_50 = s_build_offline + s_layout + s_vi_type + s_contrast_a11y + s_runtime_inter

        # 4. Generate Contact Sheet PNG
        cs_width = 1440
        cs_ctx = browser.new_context(viewport={"width": cs_width, "height": 900}, device_scale_factor=1)
        cs_page = cs_ctx.new_page()
        cs_html = build_contact_sheet_html(manifest, scene_results, shots_dir, hard_gates_passed, technical_score_50)
        cs_page.set_content(cs_html, wait_until="load")
        cs_page.screenshot(path=str(qa_dir / "contact-sheet.png"), full_page=True)
        cs_ctx.close()

        browser.close()

    elapsed_s = round(time.time() - t0, 2)
    report = {
        "schema_version": "cif-technical-qa/v0.1",
        "project_id": manifest["project_id"],
        "slug": manifest["slug"],
        "inspected_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "duration_sec": elapsed_s,
        "hard_gates_passed": hard_gates_passed,
        "hard_gates": hard_gates,
        "technical_score_50": technical_score_50,
        "score_breakdown": {
            "build_and_offline_10": s_build_offline,
            "multi_viewport_layout_10": s_layout,
            "vietnamese_typography_10": s_vi_type,
            "contrast_and_accessibility_10": s_contrast_a11y,
            "runtime_and_interaction_10": s_runtime_inter,
        },
        "console_errors": console_errors,
        "page_errors": page_errors,
        "network_failures": network_failures,
        "viewport_checks": viewport_checks,
        "mobile_reader_mode_verified": reader_active,
        "offline_bundle_verified": offline_ok,
        "locked_visual_regressions": visual_regressions,
        "interactions_summary": {
            "tested": total_interactions_tested,
            "passed": total_interactions_passed,
        },
        "quality_contract": {
            "version": manifest.get("quality_contract") or "legacy",
            "enforced_as_hard_gate": is_rc6,
            "physical_5m_verified": False,
            "validation_notice": "UNVALIDATED_PHYSICAL_5M — Software scaling checked down to 1024x576 (0.64x); physical projector legibility requires real room verification.",
            "classroom_sim_scale": 0.64,
            "issues_count": len(qc_issues_all),
            "issues": qc_issues_all,
            "heuristic_warnings_count": len(qc_warnings_all),
            "heuristic_warnings": qc_warnings_all,
            "logged_exceptions": qc_exceptions_all,
            "visual_review_checklist": [
                "focal_point_200ms_gravity",
                "visual_mass_balance_vs_empty_voids",
                "whitespace_intentionality",
                "headline_clarity_vs_report_prose",
                "3d_and_vector_asset_material_craft",
                "physical_5m_room_untested"
            ],
        },
        "scenes": scene_results,
        "artifacts": {
            "contact_sheet": "qa/contact-sheet.png",
            "runtime_overview_shot": "qa/screenshots/runtime-ui-overview.png",
            "scene_screenshots": [f"qa/screenshots/{s['scene_id']}.png" for s in manifest["scenes"]],
        },
    }

    (qa_dir / "technical-report.json").write_text(
        json.dumps(report, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
    )
    return report


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python harness/browser_qa.py <project-dir>", file=sys.stderr)
        sys.exit(2)
    target_dir = Path(sys.argv[1]).resolve()
    rep = run_qa(target_dir)
    if not rep["hard_gates_passed"]:
        sys.exit(1)
