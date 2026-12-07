# Changelog

All notable changes to **CIF Slides** are documented in this file following [Semantic Versioning](https://semver.org/) (`0.x.y-rc.z` pre-1.0 release candidates).

> **Versioning Policy Note:** CIF intentionally remains at **`0.2.0-rc.5`** rather than claiming `v1.0.0` stable until independent multi-domain creative transfer, human audience evaluation, and Owner licence/publication approval are completed.

---

## [0.2.0-rc.5] - 2026-12-07 — Final Release Engineering, Blocker Closure & Anti-Overfitting Release Candidate

### Fixed (All 4 RC4 Release Blockers Closed)
- **CLI Source Extraction (`tools/cif.mjs` `ingestSourceDocument`):** Preserves signed numeric values (`-0,5°C`, `-18°C`, `−12,4%`), numerical ranges (`15–20 phút`, `-0,5°C đến +2,0°C`), and strips inline Markdown formatting (`**bold**`, `*italic*`, `` `code` ``, `~~strike~~`, `[link](url)`, `>`) cleanly across titles, headings, claims, numeric facts, and missing-input lists, verified with positive and negative regression fixtures (`tests/fixtures/rc15-source-extraction/`).
- **Multi-Cue Semantic Beat Coverage (`harness/browser_qa.py`, `harness/visual_forensics.py`):** Steps deterministically through all registered semantic cues (`0 .. maxStep`) on multi-cue scenes—running DOM overflow, Vietnamese diacritic clipping, WCAG/APCA contrast, `ROLE_MINS` typography, `1024×576` dock collision, beat-scoped interactive control mutation testing, and all 5 visual forensics defect families across intermediate beats (without inflating screenshot count), plus fixing out-of-repo `runtime/` HTTP resolution in `visual_forensics.py`.
- **RC14 Interactive/Standard/Flagship Initialization (`tools/cif.mjs` `initProject`, `captureRefinementSnapshot`):** `cif init --profile INTERACTIVE|STANDARD|FLAGSHIP` now scaffolds valid `cif-creative-search/rc14` metadata with two structurally distinct runnable `directions/` study options and deterministic non-blank previews (`PROVISIONAL_AUTONOMOUS_SELECTION`, `owner_direction_approved: false`), passing Gates A/B/C out-of-the-box; `INTERACTIVE` scaffolds a live `CIFInteract.createStateController` toggle; `cif refine-log <dir> --stage first-pass` materializes `first-pass/` automatically to align with `DELIV-001`.
- **Executable `CIFInteract.createStateController` Documentation (`design-knowledge/interaction-spatial/INTERACTION_AND_SPATIAL_CONTRACTS.md` §10):** Added a minimal, copy-pasteable state controller + `CIFDeck.registerScene(..., { interaction })` example directly parsed and executed against `runtime/cif-interact.js` in automated tests.

### Changed
- **Prevented Creative Overfitting (`skills/cif-slides*/SKILL.md`, `design-knowledge/`):** Explicitly reframed RC4 rice-flagship choices (`Newsreader`, `Be Vietnam Pro`, warm archival limestone `#F3F0EA`, dark photographic compositions, `<= 28` stage words/beat, Financial Times restraint, three-phase transitions) as **contextual design choices** alongside bold B2B/SaaS, Swiss technical, dense financial/analytical, clinical, and interactive archetypes—while keeping source grounding, Vietnamese diacritic legibility, accessibility, and non-plastic visual craft strict.
- **Portable Distribution & Complete Release Packaging (`tools/build-release-package.mjs`, `tools/verify-release-package.mjs`, `AGENTS.md`, `QUICKSTART_VI.md`, `tests/`):** Packaged portable regression tests (`cif-portable-core.test.mjs`, `cif-interactive-intelligence.test.mjs`, `cif-visual-forensics.test.mjs`, `cif-v0-2-0-rc5-release.test.mjs` + `tests/fixtures/`), `AGENTS.md`, and `QUICKSTART_VI.md` into `cif-slides-v0.2.0-rc.5-portable.zip` so `npm test` and `.github/workflows/cif-ci.yml` pass cleanly inside any isolated clean distribution clone with zero private/research history.
- **Preserved `v0.2.0-rc.4` Baseline Untouched:** Kept `v0.2.0-rc.4` (`9da621f`), `flagship-lo-say-lua-final`, and `01-CIF-FINAL-MASTERPIECE-FULL-EXPERIENCE.webm` intact without modification.

---

## [0.2.0-rc.4] - 2026-12-07 — Final Masterpiece, Framework Closure & Professional Release Candidate

### Added
- **Quiet Vietnamese Typographic Method (`CAP-FUS-041`):** 3-specimen `1920×1080` + `1:1` Vietnamese diacritic audit (`Study A: Inter`, `Study B: Newsreader 300/400/400i + Be Vietnam Pro 300/400/500`, `Study C: IBM Plex Sans`), plus non-breaking `WARNING` lint guards `TYP-MONO-001` (ALL-CAPS monospace eyebrows) and `TYP-ORNAMENT-001` (photo-pattern text fills / heavy text strokes).
- **Pixel-Registered Twin Plates & Real-Plate WebGL2 Candling (`CAP-FUS-042`):** Replaced glowing orange procedural shaders and flat Canvas2D louver rectangles with pixel-registered optical stereomicroscopy (`caryopsis-candled-intact` ↔ `caryopsis-candled-fissured`) and `0.00 MAE` static-locked industrial plenum louver twins (`open 52°C` ↔ `closed 41°C`), maintaining full offline `file:///` WebGL2 parity via `CIFAssets.get()`.
- **Three-Phase Non-Overlapping Temporal Sequencer (`CAP-FUS-043`):** Deterministic JS Exit (`0..240ms`) → Pure Optical/Spatial Move (zero visible copy) → Crisp Reveal → `0% GPU` stillness, eliminating dual-headline ghosting and scientifically impossible crack-healing reversals.
- **External Reference Calibration (`CRIT-REF-001` / `CRIT-REF-002`):** Opt-in external benchmark calibration and explicit Engineering vs. AI Artistic Estimate vs. Owner Acceptance status separation in `intelligence/creative-intelligence.mjs`.
- **Professional Release Engineering & Portable Distribution (`tools/build-release-package.mjs`, `tools/verify-release-package.mjs`, `cif release-pack`):** Deterministic clean ZIP packaging (`releases/cif-slides-v0.2.0-rc.4-portable.zip`), SHA-256 checksums, secret/private-IP exclusion verification, `.github/workflows/cif-ci.yml`, `RELEASE_MANIFEST.json`, `CAPABILITY_REGISTRY.md`, and complete docs suite (`docs/QUICKSTART.md`, `INSTALLATION.md`, `ARCHITECTURE.md`, `MIGRATION.md`, `TROUBLESHOOTING.md`, `RESEARCH_LINEAGE_AND_PRESERVATION.md`, `REPOSITORY_AUDIT_AND_RELEASE_STRATEGY.md`).

### Changed
- **Licensing & Privacy Posture:** Switched `package.json` to `"private": true`, `"license": "UNLICENSED"`, `"version": "0.2.0-rc.4"`, and updated `LICENSE` to **UNLICENSED (Pending Owner Licence Decision)** while preserving all 11 bundled SIL OFL-1.1 font licences and third-party notices in `third_party/NOTICES.md`.
- **Hardened `.gitignore` & `.npmignore`:** Added explicit blocks for secrets/credentials (`.env*`, `*.pem`, `*.key`), heavy 3D/UE5 caches, browser profiles, private `owner-profile/`, customer projects (`*nexquote*`, `*vylt*`), and large binary `.webm`/`.mp4` archives.
- **Compact Mirrored Skills (`23–25` lines each):** Updated all 4 `skills/cif-slides*/SKILL.md` and `.agents/skills/*/SKILL.md` mirrors to `0.2.0-rc.4`.

---

## [0.2.0-rc.3] - 2026-12-06 — Stage Transfer, Presenter Console & Creative Mastering Baseline (`checkpoint/pre-final-mastering-rc3`)
- Shipped Runtime `v1.4.0-stage` with clean Audience Mode (`?mode=audience&chrome=0`), Presenter Stage (`?mode=presenter`), Dual-Screen Console (`?role=presenter-console`), Next-Beat Preview, Notes Drawer, Dual-Window Sync, and Per-Project Resume.
- Added HTTP `HEAD` / `Content-Length` / `206 Partial Content` video range streaming in Studio (`tools/cif.mjs`), SVG `href` offline data-URI inlining, and `CRIT-ORDINARY-001` anti-easy-QA rule.
- Preserved RC3 Mastered flagship baseline at tag `checkpoint/pre-final-mastering-rc3` (`43a8c10`).

## [0.2.0-rc.2] - 2026-12-06 — Phase 1 Creative Entry & Gate B/G Hardening (`v0.2.0-rc.2-phase1-freeze`)
- Separated immutable `source_constraints` from replaceable `staging_suggestions` and enforced de-labeled two-pass blind critique (`cif critic-packet --pass 1|2`).

## [0.2.0-rc.1] - 2026-12-06 — Grand Capability Fusion (`v0.2.0-rc.1-fusion-freeze`)
- Consolidated reusable capabilities from Maersk, Interactive Intelligence, Transcendence, Genesis I/II, AETHER, and TITAN into `intelligence/capability-registry.json` (40 initial entries across 6 maturity classes), `runtime/cif-interact.js`, `runtime/addons/cif-canvas-helpers.js`, `harness/visual_forensics.py`, and Negative Knowledge libraries.

## [0.1.0-rc.1 .. 0.1.0-rc.12.1] - 2026-11-25 to 2026-12-04 — Workshop Edition through Newcomer Loop
- Built core `1600×900` portable Web runtime, 11 offline SIL OFL-1.1 Vietnamese fonts, SHA-256 scene locking, `DATA-GROUND-001` numeric grounding, multi-viewport Playwright QA, and CIF Slide Studio.
