#!/usr/bin/env python3
"""
CIF Slides — Automated Visual Forensics & Convergence Verification Harness (v0.2.0-rc.1)

Standalone CLI:
  python harness/visual_forensics.py <project-dir> [--out <path>] [--micro-strip] [--crops] [--ownership-map <json>] [--port <port>]

Implements:
1. Source-to-Evidence SHA-256 Lineage (§27): hashes deck.manifest.json, index.html, all scene HTMLs,
   and verifies disk index.html bytes match live served HTTP bytes identically.
2. Renderer & Hardware GPU vs SwiftShader Classification: queries WebGL UNMASKED_RENDERER_WEBGL
   so headless software rendering is never misreported as real GPU FPS.
3. Five Automated Defect Families (§25):
   - CANVAS_CLIPPING_BOUNDING_BOX
   - LABEL_BLEED_COLLISION
   - SHADER_PERFORMANCE_STILLNESS_REGRESSION
   - SPATIAL_COMPOSITION_OVERLAPS
   - UNGROUNDED_OR_ORPHANED_ASSETS
4. Optional Artifact Modes (§26, §29):
   - --micro-strip: 4-frame 0.25s contact strip with non-overlapping header bar
   - --crops: 1:1 native hero pixel crop
   - --ownership-map <json>: multi-branch convergence ownership & collision verification
5. Honest Automated vs Visual Boundary:
   Separates automated_findings from requires_visual_review and stamps
   epistemic_tags: ["AUTOMATED_FORENSICS", "REQUIRES_VISUAL_REVIEW", "UNVALIDATED_BY_HUMANS"].
"""

import argparse
import functools
import hashlib
import http.server
import io
import json
import os
import re
import socketserver
import subprocess
import sys
import threading
import time
import urllib.parse
import urllib.request
from pathlib import Path

from playwright.sync_api import sync_playwright

try:
    from PIL import Image, ImageDraw, ImageFont
    HAS_PIL = True
except ImportError:
    HAS_PIL = False

sys.path.insert(0, str(Path(__file__).resolve().parent))
from browser_qa import launch_chromium


DEFECT_FAMILIES = [
    "CANVAS_CLIPPING_BOUNDING_BOX",
    "LABEL_BLEED_COLLISION",
    "SHADER_PERFORMANCE_STILLNESS_REGRESSION",
    "SPATIAL_COMPOSITION_OVERLAPS",
    "UNGROUNDED_OR_ORPHANED_ASSETS",
]

EPISTEMIC_TAGS = [
    "AUTOMATED_FORENSICS",
    "REQUIRES_VISUAL_REVIEW",
    "UNVALIDATED_BY_HUMANS",
]


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def sha256_file(path: Path) -> str:
    return sha256_bytes(path.read_bytes())


class _QuietHandler(http.server.SimpleHTTPRequestHandler):
    repo_root = None

    def log_message(self, format, *args):
        pass

    def translate_path(self, path):
        resolved = super().translate_path(path)
        if not os.path.exists(resolved) and self.repo_root is not None:
            clean = urllib.parse.unquote(urllib.parse.urlparse(path).path)
            marker = "/runtime/"
            idx = clean.find(marker)
            if idx >= 0:
                rel_runtime = clean[idx + 1:]
                cand = (Path(self.repo_root) / rel_runtime).resolve()
                try:
                    cand.relative_to((Path(self.repo_root) / "runtime").resolve())
                    if cand.exists():
                        return str(cand)
                except ValueError:
                    pass
        return resolved


class _ReusableThreadingHTTPServer(socketserver.ThreadingMixIn, http.server.HTTPServer):
    allow_reuse_address = True
    daemon_threads = True


def start_local_server(root_dir: Path, port: int = 0, repo_root: Path = None):
    handler = functools.partial(_QuietHandler, directory=str(root_dir))
    if repo_root is not None:
        _QuietHandler.repo_root = repo_root
    server = _ReusableThreadingHTTPServer(("127.0.0.1", port), handler)
    actual_port = server.server_address[1]
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    return server, actual_port


def strip_js_comments(code: str) -> str:
    code = re.sub(r"/\*[\s\S]*?\*/", "", code)
    code = re.sub(r"(^|[^:\\])//[^\n]*", r"\1", code)
    return code


def extract_scene_static_analysis(project_dir: Path, scene_id: str, scene_rel_path: str) -> dict:
    """
    Static source inspection of a scene HTML file:
    - Unscoped `visibility: visible !important` rules (not scoped to .is-active)
    - Per-frame `ctx.filter = 'blur(...'` or `shadowBlur` in <script> blocks
    - Local asset references (`src=`, `href=`, `url(...)`) verified on disk
    """
    scene_path = project_dir / scene_rel_path
    findings = []
    referenced_assets = []

    if not scene_path.exists():
        findings.append({
            "defect_family": "UNGROUNDED_OR_ORPHANED_ASSETS",
            "code": "MISSING_SCENE_FILE",
            "scene_id": scene_id,
            "severity": "P0",
            "message": f"Declared scene file missing on disk: {scene_rel_path}",
            "evidence": {"file": scene_rel_path},
        })
        return {"findings": findings, "referenced_assets": referenced_assets}

    html = scene_path.read_text(encoding="utf-8", errors="replace")

    # 1. Static CSS check for unscoped visibility: visible !important
    for style_match in re.finditer(r"<style\b[^>]*>([\s\S]*?)</style>", html, re.IGNORECASE):
        css_text = re.sub(r"/\*[\s\S]*?\*/", "", style_match.group(1))
        for rule_match in re.finditer(r"([^{}]+)\{([^{}]*)\}", css_text):
            selector = rule_match.group(1).strip()
            body = rule_match.group(2)
            if re.search(r"visibility\s*:\s*visible\s*!important", body, re.IGNORECASE):
                # Must be scoped to .is-active to prevent leaking through inactive .cif-scene
                selectors = [s.strip() for s in selector.split(",") if s.strip()]
                unscoped = [s for s in selectors if ".is-active" not in s]
                if unscoped:
                    findings.append({
                        "defect_family": "LABEL_BLEED_COLLISION",
                        "code": "INACTIVE_SCENE_VISIBILITY_LEAK",
                        "scene_id": scene_id,
                        "severity": "P0",
                        "message": "Unscoped `visibility: visible !important` leaks inactive scene content over other slides.",
                        "evidence": {
                            "source": "static_css",
                            "unscoped_selectors": unscoped,
                        },
                    })

    # 2. Static JS check for per-frame ctx.filter = 'blur(' and shadowBlur
    for script_match in re.finditer(r"<script\b[^>]*>([\s\S]*?)</script>", html, re.IGNORECASE):
        clean_js = strip_js_comments(script_match.group(1))
        blur_match = re.search(r"\.filter\s*=\s*['\"`][^'\"`]*blur\s*\(", clean_js, re.IGNORECASE)
        if blur_match:
            findings.append({
                "defect_family": "SHADER_PERFORMANCE_STILLNESS_REGRESSION",
                "code": "PER_FRAME_CANVAS_BLUR_FILTER",
                "scene_id": scene_id,
                "severity": "P1",
                "message": "Canvas2D `ctx.filter = 'blur(...)'` detected in scene script (causes SwiftShader ghost trails & frame stalls).",
                "evidence": {
                    "source": "static_script",
                    "snippet": blur_match.group(0).strip(),
                },
            })
        shadow_match = re.search(r"\.shadowBlur\s*=\s*([0-9]+(?:\.[0-9]+)?)", clean_js)
        if shadow_match and float(shadow_match.group(1)) > 0:
            findings.append({
                "defect_family": "SHADER_PERFORMANCE_STILLNESS_REGRESSION",
                "code": "PER_FRAME_SHADOW_BLUR",
                "scene_id": scene_id,
                "severity": "P1",
                "message": "Canvas2D `shadowBlur` detected in scene script (heavy per-frame rasterization cost).",
                "evidence": {
                    "source": "static_script",
                    "shadow_blur_px": float(shadow_match.group(1)),
                },
            })

    # 3. Static local asset reference scan (src=, href=, url(...))
    raw_refs = []
    for m in re.finditer(r"""\b(?:src|href)\s*=\s*["']([^"']+)["']""", html, re.IGNORECASE):
        raw_refs.append(m.group(1).strip())
    for m in re.finditer(r"""url\(\s*["']?([^"')]+)["']?\s*\)""", html, re.IGNORECASE):
        raw_refs.append(m.group(1).strip())

    seen_refs = set()
    for ref in raw_refs:
        if not ref or ref.startswith(("http://", "https://", "data:", "blob:", "#", "mailto:", "javascript:", "about:")):
            continue
        clean_ref = ref.split("?", 1)[0].split("#", 1)[0].strip()
        if not clean_ref or clean_ref in seen_refs:
            continue
        # Only check file-like asset references
        if not re.search(r"\.(?:png|jpe?g|webp|avif|gif|svg|mp4|webm|woff2?|ttf|otf|glb|gltf|json|css|js)$", clean_ref, re.IGNORECASE):
            continue
        seen_refs.add(clean_ref)
        referenced_assets.append(clean_ref)

        cand_proj = (project_dir / clean_ref.lstrip("/")).resolve()
        cand_scn = (scene_path.parent / clean_ref).resolve()
        if not cand_proj.exists() and not cand_scn.exists():
            findings.append({
                "defect_family": "UNGROUNDED_OR_ORPHANED_ASSETS",
                "code": "MISSING_LOCAL_ASSET_FILE",
                "scene_id": scene_id,
                "severity": "P0",
                "message": f"Referenced local asset file does not exist on disk: {clean_ref}",
                "evidence": {
                    "referenced_path": clean_ref,
                    "expected_project_path": str(cand_proj),
                },
            })

    return {"findings": findings, "referenced_assets": referenced_assets}


def classify_gpu_renderer(unmasked_renderer: str, webgl_renderer: str = "") -> dict:
    raw = (unmasked_renderer or webgl_renderer or "").strip()
    low = raw.lower()

    software_tokens = ("swiftshader", "llvmpipe", "software", "microsoft basic render", "mesa offscreen", "softpipe")
    hardware_tokens = (
        "nvidia", "geforce", "rtx", "gtx", "quadro",
        "intel", "uhd", "iris", "arc", "hd graphics",
        "amd", "radeon", "apple", "metal", "direct3d11", "d3d11",
        "adreno", "mali", "powervr",
    )

    if any(tok in low for tok in software_tokens):
        cls = "SWIFTSHADER_SOFTWARE"
        note = (
            "Headless CPU software rasterizer detected. Do NOT report software FPS as real GPU performance "
            "or downgrade visual craft without hardware GPU verification (KB-FP-NK-11)."
        )
    elif raw and any(tok in low for tok in hardware_tokens):
        cls = "HARDWARE_GPU"
        note = "Hardware GPU WebGL backend active; FPS measurements reflect local workstation GPU (rehearse on target venue hardware)."
    else:
        cls = "UNKNOWN"
        note = "WebGL renderer could not be definitively classified; verify GPU backend before making performance claims."

    return {
        "classification": cls,
        "unmasked_renderer": unmasked_renderer or "",
        "webgl_renderer": webgl_renderer or "",
        "fps_reliability_note": note,
    }


INIT_INSTRUMENTATION_JS = r"""
(() => {
  if (window.__CIF_FORENSICS__) return;

  let rafCount = 0;
  const blurFilterHits = [];
  const shadowBlurHits = [];
  const canvasDrawCounts = new WeakMap();
  let drawEpoch = 0;

  function findSceneIdForNode(node) {
    try {
      const scn = node && node.closest ? node.closest('.cif-scene') : null;
      return scn ? (scn.getAttribute('data-scene-id') || 'unknown') : 'unknown';
    } catch (_) {
      return 'unknown';
    }
  }

  function recordCanvasDraw(canvas) {
    if (!canvas) return;
    const prev = canvasDrawCounts.get(canvas);
    if (!prev || prev.epoch !== drawEpoch) {
      canvasDrawCounts.set(canvas, { epoch: drawEpoch, count: 1 });
    } else {
      prev.count += 1;
    }
  }

  // Wrap requestAnimationFrame
  if (typeof window.requestAnimationFrame === 'function') {
    const origRaf = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = function (cb) {
      return origRaf(function (ts) {
        rafCount += 1;
        return cb(ts);
      });
    };
  }

  // Wrap CanvasRenderingContext2D filter, shadowBlur, and draw methods
  try {
    const proto = CanvasRenderingContext2D.prototype;
    const filterDesc = Object.getOwnPropertyDescriptor(proto, 'filter');
    if (filterDesc && filterDesc.set && filterDesc.get) {
      Object.defineProperty(proto, 'filter', {
        configurable: true,
        enumerable: true,
        get() { return filterDesc.get.call(this); },
        set(val) {
          if (typeof val === 'string' && /blur\s*\(/i.test(val)) {
            const sid = findSceneIdForNode(this.canvas);
            if (blurFilterHits.length < 200) {
              blurFilterHits.push({ scene_id: sid, value: val });
            }
          }
          return filterDesc.set.call(this, val);
        }
      });
    }

    const shadowDesc = Object.getOwnPropertyDescriptor(proto, 'shadowBlur');
    if (shadowDesc && shadowDesc.set && shadowDesc.get) {
      Object.defineProperty(proto, 'shadowBlur', {
        configurable: true,
        enumerable: true,
        get() { return shadowDesc.get.call(this); },
        set(val) {
          const num = Number(val);
          if (Number.isFinite(num) && num > 0) {
            const sid = findSceneIdForNode(this.canvas);
            if (shadowBlurHits.length < 200) {
              shadowBlurHits.push({ scene_id: sid, value: num });
            }
          }
          return shadowDesc.set.call(this, val);
        }
      });
    }

    for (const method of ['fillRect', 'clearRect', 'drawImage', 'stroke', 'fill', 'fillText', 'putImageData']) {
      const orig = proto[method];
      if (typeof orig === 'function') {
        proto[method] = function (...args) {
          recordCanvasDraw(this.canvas);
          return orig.apply(this, args);
        };
      }
    }
  } catch (_) {}

  // Wrap WebGL draw calls if available
  for (const Ctor of [window.WebGLRenderingContext, window.WebGL2RenderingContext]) {
    if (!Ctor || !Ctor.prototype) continue;
    for (const method of ['drawArrays', 'drawElements', 'clear']) {
      try {
        const orig = Ctor.prototype[method];
        if (typeof orig === 'function') {
          Ctor.prototype[method] = function (...args) {
            recordCanvasDraw(this.canvas);
            return orig.apply(this, args);
          };
        }
      } catch (_) {}
    }
  }

  window.__CIF_FORENSICS__ = {
    getRafCount: () => rafCount,
    resetDrawEpoch: () => { drawEpoch += 1; },
    getActiveSceneDrawCount: () => {
      const act = document.querySelector('.cif-scene.is-active');
      if (!act) return 0;
      let total = 0;
      act.querySelectorAll('canvas').forEach((c) => {
        const rec = canvasDrawCounts.get(c);
        if (rec && rec.epoch === drawEpoch) total += rec.count;
      });
      return total;
    },
    getBlurFilterHits: (sceneId) => blurFilterHits.filter((h) => !sceneId || h.scene_id === sceneId),
    getShadowBlurHits: (sceneId) => shadowBlurHits.filter((h) => !sceneId || h.scene_id === sceneId),
  };
})();
"""


GPU_PROBE_JS = r"""
() => {
  try {
    const c = document.createElement('canvas');
    c.width = 16;
    c.height = 16;
    const gl = c.getContext('webgl2') || c.getContext('webgl') || c.getContext('experimental-webgl');
    if (!gl) return { supported: false, unmasked_renderer: '', unmasked_vendor: '', webgl_renderer: '' };
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const unmaskedRenderer = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '') : '';
    const unmaskedVendor = ext ? String(gl.getParameter(ext.UNMASKED_VENDOR_WEBGL) || '') : '';
    const webglRenderer = String(gl.getParameter(gl.RENDERER) || '');
    const lose = gl.getExtension('WEBGL_lose_context');
    if (lose) lose.loseContext();
    return {
      supported: true,
      unmasked_renderer: unmaskedRenderer,
      unmasked_vendor: unmaskedVendor,
      webgl_renderer: webglRenderer
    };
  } catch (e) {
    return { supported: false, error: String(e), unmasked_renderer: '', unmasked_vendor: '', webgl_renderer: '' };
  }
}
"""


SCENE_FORENSICS_JS = r"""
() => {
  const active = document.querySelector('.cif-scene.is-active');
  if (!active) return { error: 'No active .cif-scene found' };

  const sceneId = active.getAttribute('data-scene-id') || 'unknown';
  const stage = document.querySelector('.cif-stage');
  const stageRect = stage ? stage.getBoundingClientRect() : { left: 0, top: 0, width: 1600, height: 900 };
  const stageScale = stageRect.width > 0 ? stageRect.width / 1600 : 1.0;

  function toStageRect(r) {
    return {
      x1: Math.round(((r.left - stageRect.left) / stageScale) * 10) / 10,
      y1: Math.round(((r.top - stageRect.top) / stageScale) * 10) / 10,
      x2: Math.round(((r.right - stageRect.left) / stageScale) * 10) / 10,
      y2: Math.round(((r.bottom - stageRect.top) / stageScale) * 10) / 10,
      w: Math.round((r.width / stageScale) * 10) / 10,
      h: Math.round((r.height / stageScale) * 10) / 10
    };
  }

  function isVisible(el) {
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity || '1') <= 0.02) return false;
    const r = el.getBoundingClientRect();
    return r.width > 1 && r.height > 1;
  }

  function parseTransformScale(el) {
    let sx = 1.0, sy = 1.0;
    let cur = el;
    while (cur && cur !== active && cur !== stage && cur !== document.body) {
      const tr = getComputedStyle(cur).transform;
      if (tr && tr !== 'none') {
        const m2 = tr.match(/^matrix\(([^)]+)\)$/);
        if (m2) {
          const v = m2[1].split(',').map((x) => parseFloat(x.trim()));
          if (v.length === 6) {
            sx *= Math.hypot(v[0], v[1]);
            sy *= Math.hypot(v[2], v[3]);
          }
        } else {
          const m3 = tr.match(/^matrix3d\(([^)]+)\)$/);
          if (m3) {
            const v = m3[1].split(',').map((x) => parseFloat(x.trim()));
            if (v.length === 16) {
              sx *= Math.hypot(v[0], v[1], v[2]);
              sy *= Math.hypot(v[4], v[5], v[6]);
            }
          }
        }
      }
      cur = cur.parentElement;
    }
    return { sx: Math.round(sx * 1000) / 1000, sy: Math.round(sy * 1000) / 1000 };
  }

  const findings = [];

  // -------------------------------------------------------------------------
  // 1. CANVAS_CLIPPING_BOUNDING_BOX
  // -------------------------------------------------------------------------
  active.querySelectorAll('canvas').forEach((canvas, idx) => {
    if (!isVisible(canvas)) return;
    const sr = toStageRect(canvas.getBoundingClientRect());
    const nativeW = canvas.width || 0;
    const nativeH = canvas.height || 0;
    const isHero = (
      canvas.hasAttribute('data-hero-canvas') ||
      canvas.classList.contains('cif-hero-canvas') ||
      (sr.w >= 960 && sr.h >= 540)
    );
    const { sx, sy } = parseTransformScale(canvas);
    const ratioW = nativeW > 0 ? Math.round((sr.w / nativeW) * 1000) / 1000 : 0;
    const ratioH = nativeH > 0 ? Math.round((sr.h / nativeH) * 1000) / 1000 : 0;

    if (isHero && (nativeW < 1600 || nativeH < 900)) {
      findings.push({
        defect_family: 'CANVAS_CLIPPING_BOUNDING_BOX',
        code: 'SUB_1600_HERO_CANVAS',
        scene_id: sceneId,
        severity: 'P1',
        message: `Hero <canvas> native backing store (${nativeW}x${nativeH}) is below 1600x900 stage resolution.`,
        evidence: {
          canvas_id: canvas.id || `canvas-${idx}`,
          native_width: nativeW,
          native_height: nativeH,
          rendered_stage_width: sr.w,
          rendered_stage_height: sr.h,
          css_scale_x: sx,
          css_scale_y: sy
        }
      });
    }

    if (Math.max(sx, sy, ratioW, ratioH) > 1.15) {
      findings.push({
        defect_family: 'CANVAS_CLIPPING_BOUNDING_BOX',
        code: 'CANVAS_CSS_RASTER_UPSCALE',
        scene_id: sceneId,
        severity: 'P1',
        message: `Canvas raster upscaling (${Math.max(sx, sy, ratioW, ratioH)}x) exceeds 1.15x crispness ceiling.`,
        evidence: {
          canvas_id: canvas.id || `canvas-${idx}`,
          native_width: nativeW,
          native_height: nativeH,
          rendered_stage_width: sr.w,
          rendered_stage_height: sr.h,
          css_scale_x: sx,
          css_scale_y: sy,
          raster_ratio_w: ratioW,
          raster_ratio_h: ratioH
        }
      });
    }
  });

  // Clipped headings (overflow: hidden/clip AND scrollHeight > clientHeight or scrollWidth > clientWidth)
  active.querySelectorAll('h1, h2, h3, h4, .cif-display, .cif-h1, .cif-h2, [data-cif-role*="headline"]').forEach((h) => {
    if (!isVisible(h)) return;
    const cs = getComputedStyle(h);
    const clipY = ['hidden', 'clip'].includes(cs.overflowY) || ['hidden', 'clip'].includes(cs.overflow);
    const clipX = ['hidden', 'clip'].includes(cs.overflowX) || ['hidden', 'clip'].includes(cs.overflow);
    const overflowY = h.scrollHeight - h.clientHeight;
    const overflowX = h.scrollWidth - h.clientWidth;
    if ((clipY && overflowY > 2) || (clipX && overflowX > 2)) {
      findings.push({
        defect_family: 'CANVAS_CLIPPING_BOUNDING_BOX',
        code: 'CLIPPED_HEADING_BOX',
        scene_id: sceneId,
        severity: 'P0',
        message: `Heading box is clipped (scroll=${h.scrollWidth}x${h.scrollHeight} > client=${h.clientWidth}x${h.clientHeight}).`,
        evidence: {
          tag: h.tagName.toLowerCase(),
          overflow: cs.overflow,
          overflow_y: cs.overflowY,
          scroll_height: h.scrollHeight,
          client_height: h.clientHeight,
          scroll_width: h.scrollWidth,
          client_width: h.clientWidth,
          text_sample: (h.innerText || '').trim().slice(0, 72)
        }
      });
    }
  });

  // -------------------------------------------------------------------------
  // 2. LABEL_BLEED_COLLISION
  // -------------------------------------------------------------------------
  // 2a. Text/label elements bleeding outside 1600x900 stage boundary
  const bleedReported = new Set();
  const textCandidates = active.querySelectorAll(
    'h1, h2, h3, h4, p, span, div, label, figcaption, a, button, li, td, th, svg text, [data-cif-role], .cif-label, .cif-callout'
  );
  textCandidates.forEach((el) => {
    if (el.closest('.cif-spatial-focus-proxy, .cif-spatial-a11y-layer, .sr-only')) return;
    if (!isVisible(el)) return;
    // Only inspect elements that directly hold non-empty text (or svg text) to avoid reporting giant parent containers
    let directText = '';
    if (el.tagName.toLowerCase() === 'text') {
      directText = (el.textContent || '').trim();
    } else {
      for (const n of el.childNodes) {
        if (n.nodeType === Node.TEXT_NODE && n.nodeValue.trim()) {
          directText += n.nodeValue.trim() + ' ';
        }
      }
      directText = directText.trim();
    }
    if (!directText) return;

    const sr = toStageRect(el.getBoundingClientRect());
    const edges = [];
    if (sr.x1 < -2) edges.push('left');
    if (sr.y1 < -2) edges.push('top');
    if (sr.x2 > 1602) edges.push('right');
    if (sr.y2 > 902) edges.push('bottom');

    if (edges.length > 0) {
      const key = `${directText.slice(0, 40)}|${edges.join(',')}`;
      if (!bleedReported.has(key)) {
        bleedReported.add(key);
        findings.push({
          defect_family: 'LABEL_BLEED_COLLISION',
          code: 'STAGE_BOUNDARY_LABEL_BLEED',
          scene_id: sceneId,
          severity: 'P0',
          message: `Text/label bleeds outside 1600x900 stage boundary on [${edges.join(', ')}].`,
          evidence: {
            tag: el.tagName.toLowerCase(),
            text_sample: directText.slice(0, 64),
            bleed_edges: edges,
            stage_bbox: sr
          }
        });
      }
    }
  });

  // 2b. Live inactive-scene visibility leak detection (attributed to the leaking source scene!)
  const inactiveLeaks = [];
  document.querySelectorAll('.cif-scene:not(.is-active):not(.is-leaving)').forEach((inactiveScn) => {
    const srcSceneId = inactiveScn.getAttribute('data-scene-id') || 'unknown';
    inactiveScn.querySelectorAll('*').forEach((el) => {
      if (el.closest('.cif-spatial-focus-proxy, .cif-spatial-a11y-layer')) return;
      const cs = getComputedStyle(el);
      if (cs.visibility === 'visible' && cs.display !== 'none' && parseFloat(cs.opacity || '1') > 0.02) {
        const r = el.getBoundingClientRect();
        if (r.width > 2 && r.height > 2) {
          // Only report topmost leaking element in a leaked subtree to keep findings surgical
          const parentCs = el.parentElement && el.parentElement !== inactiveScn ? getComputedStyle(el.parentElement) : null;
          if (parentCs && parentCs.visibility === 'visible') return;
          inactiveLeaks.push({
            source_scene_id: srcSceneId,
            observed_on_active_scene: sceneId,
            tag: el.tagName.toLowerCase(),
            id: el.id || '',
            class_name: typeof el.className === 'string' ? el.className : '',
            text_sample: (el.innerText || el.textContent || '').trim().slice(0, 64),
            stage_bbox: toStageRect(r)
          });
        }
      }
    });
  });

  // -------------------------------------------------------------------------
  // 3. SPATIAL_COMPOSITION_OVERLAPS
  // -------------------------------------------------------------------------
  const overlapCandidates = [];
  const seenOverlapNodes = new Set();
  const boxSelector = [
    'h1', 'h2', 'h3', 'h4', 'p', 'blockquote', 'figcaption', 'button',
    '.cif-callout', '.cif-card', '.cif-badge', '.cif-label',
    '[data-cif-callout]', '[data-cif-card]', '[data-cif-role]'
  ].join(', ');

  active.querySelectorAll(boxSelector).forEach((el) => {
    if (el.closest('.cif-spatial-focus-proxy, .cif-spatial-a11y-layer, .sr-only')) return;
    if (!isVisible(el)) return;
    const txt = (el.innerText || el.textContent || '').trim();
    if (!txt) return;
    const sr = toStageRect(el.getBoundingClientRect());
    if (sr.w < 12 || sr.h < 12) return;
    if (sr.w >= 1450 && sr.h >= 780) return; // Ignore full-stage layout wrappers
    seenOverlapNodes.add(el);
    overlapCandidates.push({
      el,
      sr,
      area: sr.w * sr.h,
      label: (el.id ? `#${el.id}` : el.tagName.toLowerCase()) + ' · ' + txt.slice(0, 36)
    });
  });

  // Also include leaf div/span text callouts not already matched
  active.querySelectorAll('div, span').forEach((el) => {
    if (seenOverlapNodes.has(el)) return;
    if (el.closest('.cif-spatial-focus-proxy, .cif-spatial-a11y-layer, .sr-only')) return;
    if (!isVisible(el)) return;
    let directTxt = '';
    for (const n of el.childNodes) {
      if (n.nodeType === Node.TEXT_NODE && n.nodeValue.trim()) directTxt += n.nodeValue.trim() + ' ';
    }
    directTxt = directTxt.trim();
    if (!directTxt) return;
    const sr = toStageRect(el.getBoundingClientRect());
    if (sr.w < 12 || sr.h < 12 || (sr.w >= 1450 && sr.h >= 780)) return;
    overlapCandidates.push({
      el,
      sr,
      area: sr.w * sr.h,
      label: (el.id ? `#${el.id}` : el.tagName.toLowerCase()) + ' · ' + directTxt.slice(0, 36)
    });
  });

  const reportedPairs = [];
  for (let i = 0; i < overlapCandidates.length; i++) {
    for (let j = i + 1; j < overlapCandidates.length; j++) {
      const a = overlapCandidates[i];
      const b = overlapCandidates[j];
      if (a.el.contains(b.el) || b.el.contains(a.el)) continue;

      const ix = Math.max(0, Math.min(a.sr.x2, b.sr.x2) - Math.max(a.sr.x1, b.sr.x1));
      const iy = Math.max(0, Math.min(a.sr.y2, b.sr.y2) - Math.max(a.sr.y1, b.sr.y1));
      if (ix < 6 || iy < 6) continue;

      const inter = ix * iy;
      const minArea = Math.min(a.area, b.area);
      const unionArea = a.area + b.area - inter;
      const iou = unionArea > 0 ? inter / unionArea : 0;
      const ovlRatio = minArea > 0 ? inter / minArea : 0;

      if (iou >= 0.05 || ovlRatio >= 0.12) {
        // Deduplicate nested children when parent callouts already recorded as colliding
        const redundant = reportedPairs.some(
          (p) => (p.a.contains(a.el) && p.b.contains(b.el)) || (p.a.contains(b.el) && p.b.contains(a.el))
        );
        if (redundant) continue;
        reportedPairs.push({ a: a.el, b: b.el });
        findings.push({
          defect_family: 'SPATIAL_COMPOSITION_OVERLAPS',
          code: 'SIBLING_CALLOUT_OVERLAP',
          scene_id: sceneId,
          severity: 'P1',
          message: `Colliding sibling text/callout boxes (${Math.round(ovlRatio * 100)}% overlap, IoU=${Math.round(iou * 1000) / 1000}).`,
          evidence: {
            element_a: a.label,
            element_b: b.label,
            iou: Math.round(iou * 1000) / 1000,
            overlap_pct: Math.round(ovlRatio * 1000) / 10,
            intersection_area_px2: Math.round(inter),
            bbox_a: a.sr,
            bbox_b: b.sr
          }
        });
      }
    }
  }

  // -------------------------------------------------------------------------
  // 4. UNGROUNDED_OR_ORPHANED_ASSETS (Live broken <img>)
  // -------------------------------------------------------------------------
  active.querySelectorAll('img').forEach((img) => {
    const src = img.getAttribute('src') || '';
    if (img.complete && img.naturalWidth === 0) {
      findings.push({
        defect_family: 'UNGROUNDED_OR_ORPHANED_ASSETS',
        code: 'BROKEN_IMAGE_ELEMENT',
        scene_id: sceneId,
        severity: 'P0',
        message: `Broken <img> element (complete=true, naturalWidth=0): ${src}`,
        evidence: {
          src,
          alt: img.getAttribute('alt') || '',
          natural_width: img.naturalWidth,
          natural_height: img.naturalHeight
        }
      });
    }
  });

  // Hero crop region candidate (in 1600x900 native stage coordinates, priority-ordered)
  let heroBbox = null;
  const heroSel = (
    active.querySelector('[data-hero-crop]') ||
    active.querySelector('canvas[data-hero-canvas]') ||
    active.querySelector('canvas') ||
    active.querySelector('img') ||
    active.querySelector('svg') ||
    active.querySelector('h1, h2')
  );
  if (heroSel) {
    const r = toStageRect(heroSel.getBoundingClientRect());
    if (r.w >= 20 && r.h >= 20) {
      heroBbox = r;
    }
  }

  const isStillScene = (
    active.getAttribute('data-still-scene') === 'true' ||
    active.getAttribute('data-intentional-stillness') === 'true'
  );

  const canvasDigests = [];
  active.querySelectorAll('canvas').forEach((c, idx) => {
    try {
      canvasDigests.push({ idx, data: c.toDataURL('image/png') });
    } catch (_) {
      canvasDigests.push({ idx, data: null });
    }
  });

  return {
    scene_id: sceneId,
    is_still_scene: isStillScene,
    findings,
    inactive_leaks: inactiveLeaks,
    hero_bbox: heroBbox,
    canvas_count: active.querySelectorAll('canvas').length,
    canvas_digests: canvasDigests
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


def _load_ttf_font(size: int):
    if not HAS_PIL:
        return None
    candidates = [
        Path(__file__).resolve().parent.parent / "runtime" / "fonts" / "be-vietnam-pro" / "be-vietnam-pro-600.ttf",
        Path(r"C:\Windows\Fonts\consola.ttf"),
        Path(r"C:\Windows\Fonts\segoeui.ttf"),
        Path(r"C:\Windows\Fonts\arial.ttf"),
        Path("/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"),
    ]
    for fp in candidates:
        if fp.exists():
            try:
                return ImageFont.truetype(str(fp), size)
            except Exception:
                continue
    return ImageFont.load_default()


def compose_micro_strip_png(frame_png_bytes_list: list, timestamps: list, scene_id: str, out_path: Path):
    """
    Compose a 4-frame 0.25s sequence contact strip with a clean NON-OVERLAPPING
    top header bar (D-14 rule: header padded strictly above stage tiles).
    """
    out_path.parent.mkdir(parents=True, exist_ok=True)
    if not HAS_PIL:
        # Fallback: write first frame cleanly so path always exists
        out_path.write_bytes(frame_png_bytes_list[0])
        return {"width": 1600, "height": 900, "method": "fallback_single_frame"}

    tile_w, tile_h = 400, 225
    margin = 16
    gutter = 12
    header_h = 48
    caption_h = 28
    n = len(frame_png_bytes_list)
    total_w = margin * 2 + n * tile_w + max(0, n - 1) * gutter
    total_h = header_h + margin + tile_h + caption_h + margin

    canvas = Image.new("RGB", (total_w, total_h), (10, 15, 26))
    draw = ImageDraw.Draw(canvas)

    # Non-overlapping top header bar
    draw.rectangle([0, 0, total_w, header_h], fill=(18, 28, 46))
    draw.line([(0, header_h - 1), (total_w, header_h - 1)], fill=(56, 189, 248), width=2)
    font_hdr = _load_ttf_font(16)
    font_cap = _load_ttf_font(13)
    hdr_text = f"CIF VISUAL FORENSICS MICRO-STRIP  |  {scene_id}  |  {n}x 0.25s SEQUENCE (NON-OVERLAPPING HEADER)"
    draw.text((margin, 14), hdr_text, fill=(226, 232, 240), font=font_hdr)

    for i, (raw_bytes, ts_label) in enumerate(zip(frame_png_bytes_list, timestamps)):
        img = Image.open(io.BytesIO(raw_bytes)).convert("RGB")
        resized = img.resize((tile_w, tile_h), Image.Resampling.LANCZOS)
        x = margin + i * (tile_w + gutter)
        y = header_h + margin
        # Frame border + image
        draw.rectangle([x - 1, y - 1, x + tile_w, y + tile_h], outline=(51, 65, 85), width=1)
        canvas.paste(resized, (x, y))
        # Caption strip strictly below frame
        draw.rectangle([x, y + tile_h, x + tile_w, y + tile_h + caption_h], fill=(15, 23, 42))
        draw.text((x + 8, y + tile_h + 6), f"Frame {i + 1}/{n}  ·  t = {ts_label}", fill=(148, 163, 184), font=font_cap)

    canvas.save(str(out_path), format="PNG")
    return {"width": total_w, "height": total_h, "frames": n, "header_height_px": header_h, "method": "pil_non_overlapping_header"}


def save_native_hero_crop(stage_png_bytes: bytes, hero_bbox: dict, out_path: Path) -> dict:
    """
    Save an exact 1:1 native-pixel hero crop (no rescaling/interpolation) from a 1600x900 stage PNG.
    """
    out_path.parent.mkdir(parents=True, exist_ok=True)
    if not HAS_PIL:
        out_path.write_bytes(stage_png_bytes)
        return {"crop_box": [0, 0, 1600, 900], "scale": 1.0}

    img = Image.open(io.BytesIO(stage_png_bytes)).convert("RGB")
    img_w, img_h = img.size

    if hero_bbox and hero_bbox.get("w", 0) >= 20 and hero_bbox.get("h", 0) >= 20:
        cx = (hero_bbox["x1"] + hero_bbox["x2"]) / 2.0
        cy = (hero_bbox["y1"] + hero_bbox["y2"]) / 2.0
        crop_w = int(max(640, min(960, hero_bbox["w"] + 64)))
        crop_h = int(max(360, min(540, hero_bbox["h"] + 64)))
    else:
        cx, cy = img_w / 2.0, img_h / 2.0
        crop_w, crop_h = 800, 500

    x1 = int(max(0, min(img_w - crop_w, round(cx - crop_w / 2.0))))
    y1 = int(max(0, min(img_h - crop_h, round(cy - crop_h / 2.0))))
    x2 = min(img_w, x1 + crop_w)
    y2 = min(img_h, y1 + crop_h)

    cropped = img.crop((x1, y1, x2, y2))
    cropped.save(str(out_path), format="PNG")
    return {
        "crop_box": [x1, y1, x2, y2],
        "width": x2 - x1,
        "height": y2 - y1,
        "native_scale": 1.0,
    }


def verify_ownership_map(project_dir: Path, ownership_map_path: Path) -> dict:
    """
    Verify multi-branch convergence ownership map (§29 / KB-FP-TC-09):
    - Every declared scene/asset path exists on disk
    - Zero duplicate ownership collisions across owners
    - Optional git_rev presence check via `git rev-parse --verify <rev>^{commit}`
    """
    raw = json.loads(ownership_map_path.read_text(encoding="utf-8"))
    owner_entries = []

    if isinstance(raw, dict) and isinstance(raw.get("owners"), list):
        for entry in raw["owners"]:
            name = entry.get("owner") or entry.get("name") or "unnamed-owner"
            paths = []
            for key in ("scenes", "assets", "paths"):
                vals = entry.get(key) or []
                if isinstance(vals, list):
                    paths.extend(vals)
            owner_entries.append({
                "owner": name,
                "git_rev": entry.get("git_rev"),
                "paths": paths,
            })
    elif isinstance(raw, dict):
        for name, entry in raw.items():
            if name in ("schema_version", "description", "project_id"):
                continue
            if isinstance(entry, dict):
                paths = []
                for key in ("scenes", "assets", "paths"):
                    vals = entry.get(key) or []
                    if isinstance(vals, list):
                        paths.extend(vals)
                owner_entries.append({
                    "owner": name,
                    "git_rev": entry.get("git_rev"),
                    "paths": paths,
                })
            elif isinstance(entry, list):
                owner_entries.append({"owner": name, "git_rev": None, "paths": entry})

    path_owners = {}
    missing_paths = []
    git_rev_checks = []
    total_paths = 0

    for entry in owner_entries:
        owner = entry["owner"]
        for p in entry["paths"]:
            total_paths += 1
            norm = str(p).replace("\\", "/").lstrip("./")
            norm_key = norm.lower() if os.name == "nt" else norm
            path_owners.setdefault(norm_key, {"path": norm, "owners": []})
            if owner not in path_owners[norm_key]["owners"]:
                path_owners[norm_key]["owners"].append(owner)

            disk_path = project_dir / norm
            if not disk_path.exists():
                missing_paths.append({"owner": owner, "path": norm})

        rev = entry.get("git_rev")
        if rev:
            res = subprocess.run(
                ["git", "rev-parse", "--verify", f"{rev}^{{commit}}"],
                cwd=str(project_dir),
                capture_output=True,
                text=True,
            )
            git_rev_checks.append({
                "owner": owner,
                "git_rev": rev,
                "exists": res.returncode == 0,
                "resolved_sha": res.stdout.strip() if res.returncode == 0 else None,
            })

    duplicate_collisions = [
        {"path": info["path"], "owners": info["owners"]}
        for info in path_owners.values()
        if len(info["owners"]) > 1
    ]
    failed_revs = [c for c in git_rev_checks if not c["exists"]]
    passed = len(missing_paths) == 0 and len(duplicate_collisions) == 0 and len(failed_revs) == 0

    return {
        "ownership_map_file": str(ownership_map_path),
        "passed": passed,
        "owners_checked": len(owner_entries),
        "paths_checked": total_paths,
        "missing_paths": missing_paths,
        "duplicate_collisions": duplicate_collisions,
        "git_rev_checks": git_rev_checks,
    }


def run_visual_forensics(
    project_dir: Path,
    out_path: Path = None,
    micro_strip: bool = False,
    crops: bool = False,
    ownership_map: Path = None,
    port: int = 0,
) -> dict:
    project_dir = project_dir.resolve()
    manifest_path = project_dir / "deck.manifest.json"
    if not manifest_path.exists():
        raise FileNotFoundError(f"Missing deck.manifest.json in {project_dir}")

    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    index_path = project_dir / "index.html"
    if not index_path.exists():
        raise FileNotFoundError(f"Missing built index.html in {project_dir} (run `node tools/cif.mjs build` first)")

    scenes = manifest.get("scenes", [])
    qa_dir = project_dir / "qa"
    forensics_dir = qa_dir / "forensics"
    qa_dir.mkdir(parents=True, exist_ok=True)
    if out_path is None:
        out_path = qa_dir / "forensics-report.json"
    else:
        out_path = out_path.resolve()
        out_path.parent.mkdir(parents=True, exist_ok=True)

    t0 = time.time()

    # 1. Compute Source-to-Evidence SHA-256 hashes on disk
    manifest_sha = sha256_file(manifest_path)
    disk_index_sha = sha256_file(index_path)
    scene_hashes = {}
    static_findings_by_scene = {}
    asset_ref_to_scenes = {}

    for scn in scenes:
        sid = scn["scene_id"]
        rel_file = scn["file"]
        scn_path = project_dir / rel_file
        if scn_path.exists():
            scene_hashes[sid] = {
                "file": rel_file,
                "sha256": sha256_file(scn_path),
                "bytes": scn_path.stat().st_size,
                "exists": True,
            }
        else:
            scene_hashes[sid] = {"file": rel_file, "sha256": None, "bytes": 0, "exists": False}

        static_res = extract_scene_static_analysis(project_dir, sid, rel_file)
        static_findings_by_scene[sid] = static_res["findings"]
        for ref in static_res["referenced_assets"]:
            norm_ref = ref.replace("\\", "/").lstrip("./")
            asset_ref_to_scenes.setdefault(norm_ref, []).append(sid)

    # 2. Start local HTTP server on ephemeral free port (0) & verify raw HTTP byte lineage
    repo_root = Path(__file__).resolve().parent.parent
    try:
        rel_project = project_dir.relative_to(repo_root).as_posix()
        serve_root = repo_root
        url_prefix = rel_project.rstrip("/") + "/"
    except ValueError:
        serve_root = project_dir
        url_prefix = ""

    server, actual_port = start_local_server(serve_root, port=port, repo_root=repo_root)
    base_url = f"http://127.0.0.1:{actual_port}"
    served_url = f"{base_url}/{url_prefix}index.html"

    try:
        with urllib.request.urlopen(served_url, timeout=10) as resp:
            served_bytes = resp.read()
        served_index_sha = sha256_bytes(served_bytes)
        preview_matches_disk_exact = (served_index_sha == disk_index_sha)

        lineage = {
            "manifest_sha256": manifest_sha,
            "disk_index_sha256": disk_index_sha,
            "served_index_sha256": served_index_sha,
            "preview_matches_disk_exact": preview_matches_disk_exact,
            "served_url": served_url,
            "ephemeral_port": actual_port,
            "scene_hashes": scene_hashes,
        }

        http_failures = []
        page_errors = []
        runtime_findings_by_scene = {s["scene_id"]: [] for s in scenes}
        cue_inspections_by_scene = {s["scene_id"]: [] for s in scenes}
        leaked_from_sources = {}
        micro_strip_artifacts = {}
        crop_artifacts = {}
        renderer_info = {}
        stillness_telemetry = {}

        def normalize_req_rel(url_str: str) -> str:
            parsed = urllib.parse.urlparse(url_str)
            rel = parsed.path.lstrip("/")
            if url_prefix and rel.startswith(url_prefix):
                rel = rel[len(url_prefix):]
            return rel

        with sync_playwright() as pw:
            browser = launch_chromium(pw)
            ctx = browser.new_context(viewport={"width": 1600, "height": 900}, device_scale_factor=1)
            page = ctx.new_page()
            page.add_init_script(INIT_INSTRUMENTATION_JS)

            page.on("pageerror", lambda e: page_errors.append(str(e)))

            def on_response(resp):
                if resp.status >= 400:
                    rel = normalize_req_rel(resp.url)
                    if rel == "favicon.ico":
                        return
                    http_failures.append({
                        "url": resp.url,
                        "path": rel,
                        "status": resp.status,
                    })

            def on_request_failed(req):
                rel = normalize_req_rel(req.url)
                if rel == "favicon.ico":
                    return
                http_failures.append({
                    "url": req.url,
                    "path": rel,
                    "status": 0,
                    "failure": req.failure,
                })

            page.on("response", on_response)
            page.on("requestfailed", on_request_failed)

            page.goto(f"{served_url}?chrome=0", wait_until="load")
            page.evaluate("() => document.fonts.ready")
            page.wait_for_timeout(300)

            # Query GPU / SwiftShader classification
            gpu_raw = page.evaluate(GPU_PROBE_JS)
            renderer_info = classify_gpu_renderer(
                gpu_raw.get("unmasked_renderer", ""),
                gpu_raw.get("webgl_renderer", ""),
            )
            renderer_info["unmasked_vendor"] = gpu_raw.get("unmasked_vendor", "")
            renderer_info["webgl_supported"] = bool(gpu_raw.get("supported", False))

            # Inspect every scene in sequence
            for idx, scn in enumerate(scenes):
                sid = scn["scene_id"]

                # Optional --micro-strip capture (4 frames at 0.25s real-time intervals from scene entry)
                if micro_strip:
                    forensics_dir.mkdir(parents=True, exist_ok=True)
                    page.evaluate(
                        f"""() => {{
                          if (window.CIFDeck && window.CIFDeck.isMotionPaused && window.CIFDeck.isMotionPaused()) {{
                            window.CIFDeck.pauseMotion(false);
                          }}
                          if (window.CIFDeck) window.CIFDeck.goTo({idx}, true, 0, 'cut', false);
                        }}"""
                    )
                    strip_frames = []
                    strip_ts = ["0.00s", "0.25s", "0.50s", "0.75s"]
                    stage_loc = page.locator(".cif-stage")
                    for f_i in range(4):
                        if f_i == 0:
                            page.wait_for_timeout(50)
                        else:
                            page.wait_for_timeout(250)
                        png_bytes = stage_loc.screenshot(type="png")
                        strip_frames.append(png_bytes)
                    strip_path = forensics_dir / f"micro-strip-{sid}.png"
                    strip_meta = compose_micro_strip_png(strip_frames, strip_ts, sid, strip_path)
                    micro_strip_artifacts[sid] = {
                        "path": str(strip_path.relative_to(project_dir)).replace("\\", "/"),
                        "abs_path": str(strip_path),
                        **strip_meta,
                    }

                # Settle scene cleanly at step 0 for forensic inspection & native 1:1 crop
                page.evaluate(
                    f"""() => {{
                      if (window.CIFDeck && window.CIFDeck.isMotionPaused && window.CIFDeck.isMotionPaused()) {{
                        window.CIFDeck.pauseMotion(false);
                      }}
                      if (window.CIFDeck) {{
                        window.CIFDeck.goTo({idx}, true, 0, 'cut', true);
                        if (window.CIFDeck.snapComplete) window.CIFDeck.snapComplete();
                      }}
                    }}"""
                )
                page.wait_for_timeout(350)

                cue_meta = page.evaluate(CUE_DISCOVERY_JS, idx)
                cue_list = cue_meta.get("cues") or [{"cueIndex": 0, "cueId": "cue-0", "title": "Beat 0"}]
                seen_finding_keys = set()
                dom_res = None

                for c_info in cue_list:
                    c_idx = int(c_info.get("cueIndex", 0))
                    c_id = str(c_info.get("cueId", f"cue-{c_idx}"))
                    c_title = str(c_info.get("title", f"Beat {c_idx}"))
                    if c_idx > 0:
                        page.evaluate(
                            f"""() => {{
                              if (window.CIFDeck) {{
                                window.CIFDeck.goTo({idx}, true, {c_idx}, 'cut', true);
                                if (window.CIFDeck.snapComplete) window.CIFDeck.snapComplete();
                              }}
                            }}"""
                        )
                        page.wait_for_timeout(150)

                    beat_res = page.evaluate(SCENE_FORENSICS_JS)
                    if c_idx == 0:
                        dom_res = beat_res

                    if "error" in beat_res:
                        runtime_findings_by_scene[sid].append({
                            "defect_family": "CANVAS_CLIPPING_BOUNDING_BOX",
                            "code": "NO_ACTIVE_SCENE",
                            "scene_id": sid,
                            "cue_index": c_idx,
                            "cue_id": c_id,
                            "severity": "P0",
                            "message": beat_res["error"],
                            "evidence": {},
                        })
                        cue_inspections_by_scene[sid].append({
                            "cue_index": c_idx,
                            "cue_id": c_id,
                            "title": c_title,
                            "automated_defect_count": 1,
                            "canvas_count": 0,
                        })
                        continue

                    beat_findings = beat_res.get("findings", [])
                    for bf in beat_findings:
                        fkey = (bf.get("code"), bf.get("message"))
                        if fkey not in seen_finding_keys:
                            seen_finding_keys.add(fkey)
                            runtime_findings_by_scene[sid].append({**bf, "cue_index": c_idx, "cue_id": c_id})

                    for leak in beat_res.get("inactive_leaks", []):
                        src_sid = leak["source_scene_id"]
                        leaked_from_sources.setdefault(src_sid, []).append({**leak, "cue_index": c_idx, "cue_id": c_id})

                    cue_inspections_by_scene[sid].append({
                        "cue_index": c_idx,
                        "cue_id": c_id,
                        "title": c_title,
                        "automated_defect_count": len(beat_findings),
                        "canvas_count": beat_res.get("canvas_count", 0),
                    })

                if not dom_res or "error" in dom_res:
                    continue

                # Return to beat 0 cleanly before stillness & hero crop telemetry when scene had multiple cues
                if len(cue_list) > 1:
                    page.evaluate(
                        f"""() => {{
                          if (window.CIFDeck) {{
                            window.CIFDeck.goTo({idx}, true, 0, 'cut', true);
                            if (window.CIFDeck.snapComplete) window.CIFDeck.snapComplete();
                          }}
                        }}"""
                    )
                    page.wait_for_timeout(120)

                # Stillness verification for data-still-scene="true"
                if dom_res.get("is_still_scene"):
                    before_digests = {d["idx"]: d["data"] for d in dom_res.get("canvas_digests", [])}
                    raf_start = page.evaluate("() => window.__CIF_FORENSICS__.getRafCount()")
                    page.evaluate("() => window.__CIF_FORENSICS__.resetDrawEpoch()")
                    window_ms = 550
                    page.wait_for_timeout(window_ms)
                    after_stats = page.evaluate(
                        """() => {
                          const act = document.querySelector('.cif-scene.is-active');
                          const digests = [];
                          if (act) {
                            act.querySelectorAll('canvas').forEach((c, idx) => {
                              try { digests.push({ idx, data: c.toDataURL('image/png') }); }
                              catch (_) { digests.push({ idx, data: null }); }
                            });
                          }
                          return {
                            rafCount: window.__CIF_FORENSICS__.getRafCount(),
                            activeCanvasDraws: window.__CIF_FORENSICS__.getActiveSceneDrawCount(),
                            blurHits: window.__CIF_FORENSICS__.getBlurFilterHits(act ? act.getAttribute('data-scene-id') : null),
                            shadowHits: window.__CIF_FORENSICS__.getShadowBlurHits(act ? act.getAttribute('data-scene-id') : null),
                            digests
                          };
                        }"""
                    )
                    raf_delta = after_stats["rafCount"] - raf_start
                    draws_delta = after_stats["activeCanvasDraws"]
                    canvas_mutated = any(
                        d["data"] is not None and before_digests.get(d["idx"]) is not None and d["data"] != before_digests.get(d["idx"])
                        for d in after_stats["digests"]
                    )
                    stillness_telemetry[sid] = {
                        "window_ms": window_ms,
                        "raf_callbacks": raf_delta,
                        "canvas_draws": draws_delta,
                        "canvas_mutated": canvas_mutated,
                        "runtime_blur_hits": len(after_stats["blurHits"]),
                        "runtime_shadow_blur_hits": len(after_stats["shadowHits"]),
                    }
                    if draws_delta > 2 or canvas_mutated or raf_delta > 6:
                        runtime_findings_by_scene[sid].append({
                            "defect_family": "SHADER_PERFORMANCE_STILLNESS_REGRESSION",
                            "code": "STILL_SCENE_CONTINUOUS_REPAINT",
                            "scene_id": sid,
                            "severity": "P1",
                            "message": (
                                f"Still scene (`data-still-scene='true'`) ran continuous repaints after settle "
                                f"(draws={draws_delta}, raf={raf_delta}, canvas_mutated={canvas_mutated} in {window_ms}ms)."
                            ),
                            "evidence": stillness_telemetry[sid],
                        })

                # Also collect runtime blur/shadowBlur hits for ANY active scene (if static scan missed dynamic code)
                rt_shader = page.evaluate(
                    f"""() => ({{
                      blurHits: window.__CIF_FORENSICS__.getBlurFilterHits({json.dumps(sid)}),
                      shadowHits: window.__CIF_FORENSICS__.getShadowBlurHits({json.dumps(sid)})
                    }})"""
                )
                existing_codes = {f["code"] for f in static_findings_by_scene.get(sid, [])}
                if rt_shader["blurHits"] and "PER_FRAME_CANVAS_BLUR_FILTER" not in existing_codes:
                    runtime_findings_by_scene[sid].append({
                        "defect_family": "SHADER_PERFORMANCE_STILLNESS_REGRESSION",
                        "code": "PER_FRAME_CANVAS_BLUR_FILTER",
                        "scene_id": sid,
                        "severity": "P1",
                        "message": "Runtime Canvas2D `ctx.filter = 'blur(...)'` detected during scene playback.",
                        "evidence": {"source": "runtime_hook", "hit_count": len(rt_shader["blurHits"]), "sample": rt_shader["blurHits"][0]},
                    })
                if rt_shader["shadowHits"] and "PER_FRAME_SHADOW_BLUR" not in existing_codes:
                    runtime_findings_by_scene[sid].append({
                        "defect_family": "SHADER_PERFORMANCE_STILLNESS_REGRESSION",
                        "code": "PER_FRAME_SHADOW_BLUR",
                        "scene_id": sid,
                        "severity": "P1",
                        "message": "Runtime Canvas2D `shadowBlur > 0` detected during scene playback.",
                        "evidence": {"source": "runtime_hook", "hit_count": len(rt_shader["shadowHits"]), "sample": rt_shader["shadowHits"][0]},
                    })

                # Optional --crops capture (1:1 native pixel hero crop)
                if crops:
                    forensics_dir.mkdir(parents=True, exist_ok=True)
                    stage_png = page.locator(".cif-stage").screenshot(type="png")
                    crop_path = forensics_dir / f"crop-{sid}.png"
                    crop_meta = save_native_hero_crop(stage_png, dom_res.get("hero_bbox"), crop_path)
                    crop_artifacts[sid] = {
                        "path": str(crop_path.relative_to(project_dir)).replace("\\", "/"),
                        "abs_path": str(crop_path),
                        **crop_meta,
                    }

            browser.close()
    finally:
        server.shutdown()
        server.server_close()

    # Attribute live HTTP failures to the exact scene(s) referencing that asset path
    http_findings_by_scene = {s["scene_id"]: [] for s in scenes}
    unattributed_http_findings = []
    seen_http_keys = set()
    for hf in http_failures:
        rel_path = hf["path"]
        owners = asset_ref_to_scenes.get(rel_path, [])
        if owners:
            for owner_sid in owners:
                key = (owner_sid, rel_path, hf["status"])
                if key in seen_http_keys:
                    continue
                seen_http_keys.add(key)
                http_findings_by_scene[owner_sid].append({
                    "defect_family": "UNGROUNDED_OR_ORPHANED_ASSETS",
                    "code": "HTTP_ASSET_LOAD_FAILED",
                    "scene_id": owner_sid,
                    "severity": "P0",
                    "message": f"HTTP asset load failed (status={hf['status']}): {rel_path}",
                    "evidence": hf,
                })
        else:
            key = ("deck-global", rel_path, hf["status"])
            if key not in seen_http_keys:
                seen_http_keys.add(key)
                unattributed_http_findings.append({
                    "defect_family": "UNGROUNDED_OR_ORPHANED_ASSETS",
                    "code": "HTTP_ASSET_LOAD_FAILED",
                    "scene_id": "deck-global",
                    "severity": "P0",
                    "message": f"HTTP asset load failed (status={hf['status']}): {rel_path}",
                    "evidence": hf,
                })

    # Attribute live inactive-scene visibility leaks to their source scene (merging with static CSS finding if present)
    for src_sid, leaks in leaked_from_sources.items():
        target_bucket = runtime_findings_by_scene.setdefault(src_sid, [])
        # Merge into static finding if already present on source scene, otherwise emit live finding
        static_leak = next(
            (f for f in static_findings_by_scene.get(src_sid, []) if f["code"] == "INACTIVE_SCENE_VISIBILITY_LEAK"),
            None,
        )
        observed_targets = sorted({lk["observed_on_active_scene"] for lk in leaks})
        if static_leak:
            static_leak["evidence"]["live_bleed_confirmed"] = True
            static_leak["evidence"]["observed_leaking_over_scenes"] = observed_targets
            static_leak["evidence"]["leaked_sample"] = leaks[0]
        else:
            target_bucket.append({
                "defect_family": "LABEL_BLEED_COLLISION",
                "code": "INACTIVE_SCENE_VISIBILITY_LEAK",
                "scene_id": src_sid,
                "severity": "P0",
                "message": f"Inactive scene `{src_sid}` leaked visible elements over active scenes {observed_targets}.",
                "evidence": {
                    "source": "live_dom",
                    "live_bleed_confirmed": True,
                    "observed_leaking_over_scenes": observed_targets,
                    "leaked_sample": leaks[0],
                },
            })

    # Optional --ownership-map audit
    ownership_audit = None
    if ownership_map:
        ownership_audit = verify_ownership_map(project_dir, ownership_map.resolve())

    # Assemble per-scene & aggregate report with strict Automated vs Visual Review boundary
    all_automated_findings = []
    family_counts = {fam: 0 for fam in DEFECT_FAMILIES}
    scene_reports = []
    visual_review_queue = []

    for scn in scenes:
        sid = scn["scene_id"]
        combined = (
            static_findings_by_scene.get(sid, [])
            + runtime_findings_by_scene.get(sid, [])
            + http_findings_by_scene.get(sid, [])
        )
        for f in combined:
            all_automated_findings.append(f)
            if f["defect_family"] in family_counts:
                family_counts[f["defect_family"]] += 1

        review_item = {
            "scene_id": sid,
            "automated_defect_count": len(combined),
            "requires_visual_review": True,
            "visual_review_reason": (
                "Zero automated defects proves technical hygiene only; visual composition, aesthetic taste, "
                "physical plausibility, and 5m legibility STILL require independent visual or human review."
                if len(combined) == 0
                else "Automated forensic defects detected; fix automated defects and visually audit fresh captures."
            ),
            "crop_artifact": crop_artifacts.get(sid, {}).get("path"),
            "micro_strip_artifact": micro_strip_artifacts.get(sid, {}).get("path"),
        }
        visual_review_queue.append(review_item)

        scene_reports.append({
            "scene_id": sid,
            "file": scn["file"],
            "cues_inspected": len(cue_inspections_by_scene.get(sid, [])) or 1,
            "cue_inspections": cue_inspections_by_scene.get(sid, []),
            "automated_defect_count": len(combined),
            "automated_passed": len(combined) == 0,
            "automated_findings": combined,
            "stillness_telemetry": stillness_telemetry.get(sid),
            "requires_visual_review": True,
            "human_validated": False,
        })

    for uf in unattributed_http_findings:
        all_automated_findings.append(uf)
        family_counts["UNGROUNDED_OR_ORPHANED_ASSETS"] += 1

    detected_families = [fam for fam, cnt in family_counts.items() if cnt > 0]
    elapsed_s = round(time.time() - t0, 2)

    report = {
        "schema_version": "cif-visual-forensics/v0.2.0-rc.1",
        "project_id": manifest.get("project_id", project_dir.name),
        "slug": manifest.get("slug", project_dir.name),
        "inspected_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "duration_sec": elapsed_s,
        "epistemic_tags": EPISTEMIC_TAGS,
        "lineage": lineage,
        "renderer": renderer_info,
        "summary": {
            "scenes_inspected": len(scenes),
            "total_cues_inspected": sum(sr.get("cues_inspected", 1) for sr in scene_reports),
            "total_automated_findings": len(all_automated_findings),
            "defect_families_detected": detected_families,
            "defect_family_counts": family_counts,
            "page_errors_count": len(page_errors),
            "http_failures_count": len(http_failures),
            "preview_matches_disk_exact": lineage["preview_matches_disk_exact"],
            "ownership_audit_passed": ownership_audit["passed"] if ownership_audit is not None else None,
            "all_automated_checks_clean": len(all_automated_findings) == 0 and len(page_errors) == 0,
            "human_or_aesthetic_acceptance_granted": False,
        },
        "automated_findings": all_automated_findings,
        "requires_visual_review": {
            "required": True,
            "reason": (
                "Automated visual forensics detects structural, pixel-scale, bleed, stillness, overlap, and asset defects. "
                "It CANNOT certify aesthetic excellence, physical realism, domain truth, or 5m human readability."
            ),
            "scenes": visual_review_queue,
        },
        "scenes": scene_reports,
        "page_errors": page_errors,
        "ownership_audit": ownership_audit,
        "artifacts": {
            "report": str(out_path),
            "micro_strips": micro_strip_artifacts,
            "crops": crop_artifacts,
        },
    }

    out_path.write_text(json.dumps(report, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(
        f"VISUAL_FORENSICS [{report['project_id']}] findings={len(all_automated_findings)} "
        f"families={len(detected_families)}/5 renderer={renderer_info['classification']} "
        f"lineage_exact={lineage['preview_matches_disk_exact']} -> {out_path}"
    )
    return report


def main():
    parser = argparse.ArgumentParser(
        description="CIF Slides Visual Forensics & Convergence Verification Harness (v0.2.0-rc.1)."
    )
    parser.add_argument("project_dir", type=Path, help="Path to built CIF deck project directory")
    parser.add_argument("--out", type=Path, default=None, help="Output JSON report path (default: <project>/qa/forensics-report.json)")
    parser.add_argument("--micro-strip", action="store_true", help="Capture 4-frame 0.25s sequence strips with non-overlapping top header")
    parser.add_argument("--crops", action="store_true", help="Capture 1:1 native hero pixel crops")
    parser.add_argument("--ownership-map", type=Path, default=None, help="JSON ownership map to audit multi-branch convergence")
    parser.add_argument("--port", type=int, default=0, help="Local HTTP server port (default: 0 = OS ephemeral free port)")
    parser.add_argument("--fail-on-defects", action="store_true", help="Exit with code 1 if any automated finding or ownership failure is detected")
    args = parser.parse_args()

    rep = run_visual_forensics(
        args.project_dir,
        out_path=args.out,
        micro_strip=args.micro_strip,
        crops=args.crops,
        ownership_map=args.ownership_map,
        port=args.port,
    )
    if args.fail_on_defects:
        own_fail = rep["ownership_audit"] is not None and not rep["ownership_audit"]["passed"]
        if rep["summary"]["total_automated_findings"] > 0 or own_fail or not rep["lineage"]["preview_matches_disk_exact"]:
            sys.exit(1)


if __name__ == "__main__":
    main()
