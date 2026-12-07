# Known Limitations, Model Ceilings & Host-Capability Boundaries — CIF Slides `v0.1.0-rc.8`

> **Governance Status:** `AI_ESTIMATED_REVIEW` · `UNVALIDATED_BY_HUMANS` · `UNVALIDATED_PHYSICAL_5M` (`physical_5m_verified: false`).

1. **Physical 5-Meter Classroom / Auditorium Projection (`physical_5m_verified: false` · `UF-10`):**
   `harness/browser_qa.py` verifies `1600×900` role font floors (`body >= 24px`, `standard-headline >= 42px`, `chart-label >= 20px`) and renders `1024×576` (`0.64×`) Classroom Simulations. Real-room projector lumen output, ambient glare, viewing angles, and multi-speaker live room timing cannot be proven in software and require physical human rehearsal.
2. **Human Acceptance Never Self-Awarded (`GOV-001` & `CRIT-001`):**
   Automated `50/50` Technical QA + `0`-issue Temporal QA verify mechanical, readability, and lifecycle invariants only. AI Critics are capped at `CANDIDATE_STRONG` (when run as an independent subagent inspecting proof strips) or `CANDIDATE_PROFESSIONAL` (when run under `structured_self_review_fallback`). Only a human Owner may record `owner-acceptance.json` (`ACCEPTED`).
3. **Host Agent Capability Variations (`Mandate §VIII`):**
   Not every coding agent environment provides subagents, headless Chromium, multimodal vision, or `ffmpeg`:
   - **No Subagent Host:** Agent must declare `"reviewer_mode": "structured_self_review_fallback"` in `qa/creative-review.json` (capped at `CANDIDATE_PROFESSIONAL` by `CRIT-001`).
   - **No `ffmpeg` on `PATH`:** `harness/record_playback.py --proof-strip` automatically falls back to deterministic Playwright multi-frame PNG tiling; `--compare-before` side-by-side video encoding reports `HOST_CAPABILITY_UNAVAILABLE: ffmpeg`.
   - **No Vision / Image Read Tool:** Agent must mark visual review `"NOT_SUPPORTED_BY_HOST"` (`DEGRADED`) rather than inferring aesthetics from DOM/CSS code.
4. **Hardware Clicker Early-Press Ergonomics (`UF-05` · `EL-027`):**
   Runtime `v0.8` defaults to `advancePolicy: "snap"` (pressing `→` while a timed beat is `PLAYING` snaps immediately to the beat's settled takeaway rather than skipping past it; pressing `→` again advances). Speakers who prefer ignoring early clicks (`"guard"`) or instant skipping (`"immediate"`) can set `?advancePolicy=guard|immediate` or `owner_preferences.advance_policy`. Controlled human A/B testing with physical clickers remains open.
5. **Capability-Bounded Timeline Scrubbing (`EL-028`):**
   Continuous timeline scrubbing (`CIFDeck.seekBeat(step, timeSec)`) works deterministically on declarative CSS/WAAPI beats and on imperative Canvas/WebGL scenes that implement `onSeek(ctx)`. Imperative stateful simulations without `onSeek` return `SEEK_UNSUPPORTED_BY_SCENE` and expose discrete `Entry` / `Settled` / `Replay Beat` controls only — never a fake timeline slider.
6. **Procedural 3D vs. Organic Realism Ceiling (`FR-20`):**
   Code-generated Three.js primitives excel at machined CAD cutaways (e.g., BESS cabinets, hardware enclosures) but produce uncanny "plastic" results on organic landscapes, historic vessels, or human figures. For organic atmospheric scenes, use licensed photography, custom 2× SSAA vector/GIS cartography, or Unified Fine-Art Plates + Packed RGB Spatial Masks.
7. **SVG Gradient Background Contrast Approximation (`PQC-01`):**
   `harness/browser_qa.py` resolves SVG `<text>` backing luminance from solid shapes (`alpha >= 0.72`). Complex `<linearGradient>` / `<radialGradient>` fills behind SVG text should include an explicit solid backing badge or subtle halo to guarantee accurate automated WCAG/APCA measurement.
