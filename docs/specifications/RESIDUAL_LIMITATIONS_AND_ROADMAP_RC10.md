# CIF Slides `v0.1.0-rc.10` — Residual Limitations, Trade-Offs & Post-Acceptance Roadmap

**Governance Tags:** `AI_ESTIMATED_REVIEW` · `UNVALIDATED_BY_HUMANS` · `UNVALIDATED_PHYSICAL_5M` (`physical_5m_verified: false`)  
**Release Status:** `AWAITING_OWNER_ACCEPTANCE`

---

## 1. Honest Residual Limitations (`VERIFIED` Technical & Creative Boundaries)

1. **Physical 5-Meter Projection & Room Acoustics Remain Untested (`UNVALIDATED_PHYSICAL_5M`):**
   - `harness/browser_qa.py` verifies deterministic layout and typography down to `1024×576` (`0.64×` Classroom Simulation) and WCAG/APCA contrast thresholds, and Web Audio synthesis on Golden Experience 01 (`Act IV`) was verified via `AudioContext` + `AnalyserNode` RMS telemetry (`web-audio-and-presenter-verification.json`).
   - However, physical projector gamma washout under sunlit room glare, room loudspeaker acoustic timbre, and live human audience comprehension have **not** been validated in a physical venue (`physical_5m_verified: false`, `human_validated: false`).
2. **Playwright `.webm` Video Recordings Are Video-Only (`audio_track_present: false`):**
   - Headless/headed Chromium `record_video_dir` captures `VP8` video frames without muxing Web Audio `AudioContext` output into `.webm`. Every `.webm.meta.json` sidecar explicitly discloses `audio_track_present: false`. Live sound on Golden Experience 01 (`Act IV — Đàn thử bồi âm`) is experienced directly when opening `index.html` or the offline bundle in a browser.
3. **Bespoke Photographic / Cutaway Plates Still Benefit from Dedicated Art Generation or Curated Photography (`PARTIALLY_VERIFIED`):**
   - On `FAST` (`0 KB` external addons, pure HTML/CSS/SVG), diagrams such as `Holdout A scn-02` remain clean pedagogical schematics rather than anatomical illustrations.
   - On `STANDARD` and `FLAGSHIP`, editorial quality leaps substantially when paired with art-directed studio/cutaway plates (`dan-bau-monograph-profile.webp`, `gis-coaxial-cutaway.webp`, `hadal-submersible-hull.webp`, `artificial-leaf-plate.webp`). When an offline environment lacks an image generation model or user-supplied photography, vector-only fallbacks remain less tactile than studio plates.
4. **Secondary Presenter Console Hotkey Routing (`PARTIALLY_VERIFIED`):**
   - `BroadcastChannel` synchronizes `goTo`, `next`, `prev`, `pause`, `replay`, and speaker notes seamlessly between the Audience window and Presenter Console (`P`), while scene-custom numeric hotkeys (such as `2–6` harmonic plucks on Golden Experience `Act IV`) require keyboard focus on the Audience window or direct click interaction.
5. **CIF Slide Studio Requires Local Node Server (`node tools/cif.mjs studio`):**
   - Individual presentation bundles (`dist/*-offline.html` and `index.html`) open directly via `file:///` with zero server required, whereas `studio/index.html` queries `/api/projects` and therefore requires running `node tools/cif.mjs studio <project-dir>`.

---

## 2. Explicit Creative & Engineering Trade-Offs Made in RC.10

| Decision | Benefit Gained (`VERIFIED`) | Cost / Trade-Off Accepted |
| :--- | :--- | :--- |
| **Persistent `[data-cif-world]` Layer (`z-index: 0`) + Frameless Acts (`z-index: 2`)** | Eliminates disconnected "HTML PowerPoint pages"; enables seamless spatial continuity across acts (`Acts I–V` in Golden Experience, `Acts I–IV` in Hadal & Artificial Leaf). | Requires explicit opaque surface (`is-bleed` + solid background) or `is-leaving-fade` whenever a deck switches polarity via `chapter-wipe` (`TMP-TRN-003`). |
| **Delayed `onExit` WebGL Disposal (`T=520ms`) + Canvas Clone Revival** | Eliminates the RC.9 white-flash / lost-context rectangle during outgoing transitions (`TMP-TRN-002`) while keeping peak active WebGL contexts `<= 2` and `0` leaked contexts at rest. | Brief `520ms` overlap holds both outgoing frozen buffer and incoming scene before freeing GPU memory. |
| **ANGLE-Safe Extruded `TRIANGLE_STRIP` Ribbons Instead of `gl.LINES`** | Guarantees crisp, multi-pixel anti-aliased glowing wave/shell strokes on Windows Chrome/Edge ANGLE D3D11 (where `gl.lineWidth > 1` is clamped to `1.0px`). | Slightly more vertex math (~60 lines JS) than naive `gl.LINES`. |
| **Demoting `AST-HERO-001` from `HARD_RULE` to `DIAGNOSTIC_SIGNAL` (`rc10`)** | Stops builders from gaming SVG node/gradient counts with bloated decorative junk; redirects evaluation to 6-Axis visual inspection of actual `1600×900` renders. | Requires visual inspection (`read_file` on screenshots / Independent 6-Axis Critic) rather than relying solely on CLI exit codes for aesthetic judgment. |

---

## 3. Recommended Post-Acceptance Roadmap (`DEFERRED` Until Owner Sign-Off)

1. **Physical Projector & Live Speaker Acceptance Trial:** Test `golden-dan-bau-rc10` and `holdout-fast-dong-ho-sinh-hoc-hoc-duong` on a real `1920×1080` / `1366×768` classroom/auditorium projector at `5m` viewing distance with room audio.
2. **BroadcastChannel Custom Action Relay:** Allow Presenter Console (`P`) to forward custom scene triggers (`data-scenario` / `2–6` harmonic buttons) remotely so a presenter never needs to focus the Audience screen for interactive labs.
3. **Optional FFmpeg Web Audio Capture Helper:** Add an opt-in Loopback/WebAudio offline WAV render + `ffmpeg` muxer for showcase MP4/WebM exports when audio-muxed video files are desired.
