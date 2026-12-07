# Residual Limitations & Honest Engineering Roadmap — CIF Slides `v0.1.0-rc.11`

- **Status**: `AWAITING_OWNER_ACCEPTANCE` · `AI_ESTIMATED_REVIEW` · `UNVALIDATED_BY_HUMANS` · `UNVALIDATED_PHYSICAL_5M` (`physical_5m_verified: false`)
- **Purpose**: Explicit, non-promotional accounting of what RC.11 verified empirically vs. what remains partially verified, unverified, or deferred to RC.12+.

---

## 1. Epistemic Verification Ledger

| Capability | Status | Evidence Basis |
| :--- | :--- | :--- |
| Executable Creative Intelligence Gates (`Gate A` 12-layer content, `Gate B` divergent search + prototypes, `Gate C` semantic representation, `Gate G` 12-axis non-compensatory critic) | **VERIFIED** | Unit + CLI gates (`node tools/cif.mjs gate`), negative fixture `rc11-mediocrity-negative`, 3 Product Labs + 3 Post-Freeze Holdouts |
| World-Space Anchor Projection (`[data-world-pin]`, `[data-world-target]`, per-scene `[data-cif-world]` camera zoom) in Runtime `v1.1.0` | **VERIFIED** | Lab A (`Cổ Loa` 1,48× aerial zoom + 4-focus cutaway), Holdout 03 (`Cần Giờ` vertical descent), Benchmark Cond C (`Solar RO` 1,52× PX zoom), `Test AC` |
| Anti-Mediocrity Browser Gates (`NUM-VI-001`, `COMP-VOID-001`, `COMP-CLONE-001`, `DAT-AXIS-001`) | **VERIFIED** | Negative fixture catches + empirical catches during Labs A/B/C and Holdouts 01–03 |
| Cryptographic Post-Freeze Generalization (`v0.1.0-rc.11-framework-freeze`, `308` files locked) | **VERIFIED** | Zero SHA-256 drift verified against tag + working tree across 3 unseen holdouts & Solar RO benchmark |
| 8-Scenario Scoped Learning & Bad-Promotion Rollback | **VERIFIED (Deterministic Sandbox)** | `LEARNING_EFFECTIVENESS_RC11.json` (`8/8 PASS` in `os.tmpdir()`, `0` `.cif-local` tracked) |
| Visual Craft & Creative Superiority | **PARTIALLY_VERIFIED (`AI_ESTIMATED_REVIEW`)** | Independent 12-axis subagent critique + neutral Blind 3-Way subagent jury; **NOT yet validated by Owner or human audience** |
| Physical 5-Meter Classroom / Auditorium Projector Legibility | **UNVERIFIED (`UNVALIDATED_PHYSICAL_5M`)** | Software scaling verified to `1024×576 (0.64×)` only; physical room lighting, screen gain, and viewing distance require real-world testing |
| Real-Time Audio Narration / Voice-Synced Video | **DEFERRED** | Playwright captures crisp video-only `.webm` streams (no audio track) |

---

## 2. Known Residual Limitations Found During Post-Freeze Testing

1. **Vietnamese Thousands Grouping in Frozen `DAT-AXIS-001` & `NUM-VI-001`**:
   - During Holdout 03 (`Cần Giờ`) and Holdout 02 (`Natri-Ion`), the frozen `browser_qa.py` heuristic parsed `"1.200"` with `parseFloat("1.200") -> 1.2` and flagged `"23.600 ppm"` under `\d+\.\d+\s*ppm`.
   - *Workaround used post-freeze (zero frozen edits)*: Express large axis scales cleanly in `nghìn` (`0,0 .. 1,2 nghìn tấn C/ha`, `23,6 nghìn ppm`), which also improves classroom readability.
   - *RC.12 fix*: Teach `DAT-AXIS-001` and `NUM-VI-001` to distinguish exact 3-digit Vietnamese thousands groups (`^\d{1,3}(\.\d{3})+$`) from English decimal floats.
2. **SVG Gradient Fill Contrast Resolution in `PQC-01`**:
   - `browser_qa.py` resolves solid SVG `fill="#..."` accurately but falls back to parent background when `fill="url(#grad)"` is used, requiring solid earthy fills behind text.
   - *RC.12 fix*: Sample rendered pixel luminance behind SVG `<text>` centroids via offscreen canvas or resolve `<linearGradient>` first stop luminance.
3. **Interactive SVG State Morphing vs. Instant Path Replacement**:
   - While CSS bar widths (`Lab C`, `Holdout 01`) and world camera transforms (`Lab A`, `Holdout 03`, `Cond C`) animate smoothly, multi-point SVG `<path d="...">` swaps (`Lab B scn-03`, `Holdout 03 scn-04`) still jump cleanly without point-to-point interpolation.
   - *RC.12 fix*: Add a lightweight zero-dependency SVG path-morph helper to `runtime/cif-runtime.js`.
4. **Long-Horizon Human Learning Validation**:
   - The 8-scenario learning experiment proves deterministic isolation, decay, guard retrieval, and rollback, but real multi-week taste convergence across live human Owner sessions remains unmeasured until Owner production adoption.
5. **Cross-Scene `CIFState` Adoption**:
   - `window.CIFState` and BroadcastChannel remote action relay exist in `cif-runtime.js v1.1.0`, yet most decks still isolate interactive parameters per scene rather than carrying an audience-chosen parameter forward across subsequent scenes.
6. **Blind 3-Way Competitive Benchmark — `[data-world-pin]` Collision & Deep Engineering Diagram Gap**:
   - In the unedited blind 3-way Solar RO jury (`ba0dd7e9`), **Cond C (`RC.11`) decisively beat Cond B (`RC.10`)** (`ACCEPTABLE` / `0/12 MEDIOCRE` vs `MEDIOCRE` / `8/12 MEDIOCRE`, `redesign_required: true`), and beat **Cond A (Strong-Prompt No-CIF)** on 5m projection restraint (`communication_quality: CANDIDATE_STRONG` vs `CANDIDATE_PROFESSIONAL`), full-bleed camera depth-zoom, and automated multi-viewport/offline/WCAG reliability (`50/50 · 0 QC · 0 Temporal`).
   - However, **Cond A placed #1 overall in blind static-frame visual ranking** (`CANDIDATE_PROFESSIONAL`, `7/12 STRONG`) because it crafted bespoke schematics per scene (osmotic pressure waterfall, full P&ID loop, dual-Y slider lab, CAPEX table), whereas Cond C suffered one world-pin-over-body overlap on `scn-01` (`02 · ỐNG GÓP CẤP 35,0 g/L` over `...không cần tàu`).
   - *RC.12 fix*: Add an automated **`PIN-TEXT-COLLISION`** bounding-box gate checking `[data-world-pin]` against HTML typography blocks in `browser_qa.py`, and expand multi-diagram engineering composition templates that combine Cond A's visual depth with RC.11's projection-safe `>= 17px` typography contract.
7. **Automated Entrance Delay (`opacity: 0`) vs. Instant Frame Capture**:
   - During Holdouts Pass-2 QA, CSS entrance keyframes starting at `opacity: 0` with `180ms` delay rendered temporarily invisible panels in fast programmatic screenshots; resolved in Holdouts by starting subtle glides from `opacity: 0.96`.
   - *RC.12 fix*: Enforce an automated `ANIM-OPACITY-001` lint warning whenever `.cif-scene.is-active` entrance delays exceed the harness settle window with `opacity: 0`.
