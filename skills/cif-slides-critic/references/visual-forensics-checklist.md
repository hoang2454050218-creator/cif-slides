# Visual Forensics & Convergence Audit Checklist (Gates 5–7)

> **Usage:** Concise operational checklist for `cif-slides-critic` during **Gate 5 (Automated Forensics & Lineage)**, **Gate 6 (Pixel/Temporal Visual Critique)**, and **Gate 7 (Playback Integrity & Honest Handoff)**. Non-compensatory: a pass in Gate 5 NEVER excuses a failure in Gate 6 or Gate 7.

---

## Gate 5 — Automated Visual Forensics & Cryptographic Lineage (`harness/visual_forensics.py`)

Run before expensive video renders or release promotion:
```powershell
python harness/visual_forensics.py <project-dir> --micro-strip --crops [--ownership-map <map.json>]
```

- [ ] **Byte-Exact Lineage (`§27`):** `lineage.preview_matches_disk_exact === true` (`served_index_sha256 === disk_index_sha256`), and all declared scene HTMLs have valid SHA-256 hashes.
- [ ] **Renderer Honesty (`KB-FP-NK-11`):** Check `renderer.classification` (`HARDWARE_GPU` vs `SWIFTSHADER_SOFTWARE` vs `UNKNOWN`). If `SWIFTSHADER_SOFTWARE`, flag FPS numbers as CPU-emulated only — NEVER downgrade visual craft without hardware GPU proof.
- [ ] **Family 1 — `CANVAS_CLIPPING_BOUNDING_BOX` (`0` findings):** Zero hero `<canvas>` below `1600×900`, zero CSS raster upscaling `> 1.15×`, zero clipped headings (`overflow: hidden` with `scrollHeight > clientHeight` or `scrollWidth > clientWidth`).
- [ ] **Family 2 — `LABEL_BLEED_COLLISION` (`0` findings):** Zero text/labels bleeding outside `1600×900` stage edges; zero unscoped `visibility: visible !important` leaking inactive `.cif-scene` overlays across slides (`NEG-C10`).
- [ ] **Family 3 — `SHADER_PERFORMANCE_STILLNESS_REGRESSION` (`0` findings):** Zero per-frame `ctx.filter = 'blur(...)'` or `shadowBlur > 0` (`NEG-C08`); every `data-still-scene="true"` beat has zero continuous canvas repaints/rAF loops after settle.
- [ ] **Family 4 — `SPATIAL_COMPOSITION_OVERLAPS` (`0` findings):** Zero colliding sibling text/callout/card boxes (`.cif-spatial-focus-proxy` cleanly excluded).
- [ ] **Family 5 — `UNGROUNDED_OR_ORPHANED_ASSETS` (`0` findings):** Zero broken `<img>` (`naturalWidth === 0`), zero missing local asset files, zero HTTP `>= 400` asset responses.
- [ ] **Multi-Branch Ownership (when converging branches):** `ownership_audit.passed === true` (`0` duplicate owner collisions, `0` missing paths, valid git revs).

---

## Gate 6 — Visual Pixel, Temporal & Representation Critique (Cold Media Inspection)

Passing Gate 5 with `automated_defect_count === 0` proves **technical hygiene only** (`requires_visual_review` remains `true` on EVERY scene!). Visually inspect actual PNGs via `read_file`:

- [ ] **Inspect `qa/forensics/micro-strip-<scene>.png` (4× `0.25s` sequence):**
  - Confirm clean non-overlapping top header bar (`D-14`).
  - Hunt mid-motion glyph slicing (`clip-path` cutting curved numerals), abrupt teleports (`easeInOutQuart` collapsing swings into 1 frame), cross-fade double text, or transient overlaps invisible on settled stills.
- [ ] **Inspect `qa/forensics/crop-<scene>.png` (1:1 native hero pixel crop):**
  - Check native optical sharpness (zero soft upscale blur or AI full-frame downsampling artifacts `NK-VF-02`).
  - Check alpha cutout edges, sky/clean-plate inpainting halos, waterline/ground contact gaps, and Vietnamese diacritic clarity.
- [ ] **Representation Taxonomy & Operational Logic (`QA-FP-04`):**
  - Confirm scene accurately labels its representation mode (*Actual product capture* / *Physically simulated* / *Kinematically represented* / *Image-based compositing* / *Conceptual illustration*).
  - For operational/workflow beats, verify `Precondition → Action → Expected Result → Observed Frame Evidence` with zero teleporting objects or impossible simultaneous states.
- [ ] **Independent Cold Blind Critic (`QA-FP-03`):** For flagship decks, spawn a read-only critic given ONLY rendered images + rejection criteria (no builder prose) and resolve every `P0` with fresh captures before Gate 7.

---

## Gate 7 — Playback Capture Integrity & Honest Owner Handoff (`harness/record_playback.py`)

Record verified walkthrough with Safe-Finish retry guard & automatic 3-point spot-check:
```powershell
python harness/record_playback.py <project-dir> <out.webm> --mode real-pace --spot-check
```

- [ ] **Zero Silent Scene Truncation (`KB-FP-NK-10`):** Inspect `<out>.webm.meta.json`: `scene_verification.final_active_index === end_index`, `final_scene_visible === true`, and zero uncaught `SCENE_ADVANCE_FAILED` errors.
- [ ] **Visual Video Spot-Check (`QA-FP-06`):** Open `<out>-spot-check.png` (start / midpoint / `-sseof -0.35` final frame) via `read_file` and confirm the opening beat, midpoint, and settled finale match the current build.
- [ ] **Single-Lineage Freshness (`§27`):** Confirm video and forensic captures were produced *after* the latest `index.html` build SHA-256.
- [ ] **Mandatory Epistemic Honesty Stamps (`GOV-001`):**
  - Stamp `AUTOMATED_FORENSICS` / `AI_ESTIMATED_REVIEW` · `REQUIRES_VISUAL_REVIEW` · `UNVALIDATED_BY_HUMANS` · `UNVALIDATED_PHYSICAL_5M`.
  - Verify `deck.manifest.json` stays `"status": "AWAITING_OWNER_ACCEPTANCE"` (never AI self-certified `"ACCEPTED"`).
