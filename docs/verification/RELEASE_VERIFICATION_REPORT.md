# CIF Slides `v0.1.0-rc.2` — Creative Excellence Recovery & Verification Report

> **Verification Timestamp:** `2026-11-25`  
> **Git Checkpoint Preserved:** `v0.1.0-rc.1-checkpoint`  
> **Overall Release Governance State:** `AWAITING_OWNER_ACCEPTANCE` *(Never self-marked `ACCEPTED` or `Human Gold`; no public GitHub release published)*

---

## 1. Automated Test Suite Summary (`npm test`)

- **Command:** `npm test` (`node --test ./tests/*.test.mjs`)
- **Result:** **8 / 8 Passed (`0` failures)**
  1. `A. Packaging & Font License Provenance`: Verified all 5 SIL OFL-1.1 font families (`Be Vietnam Pro`, `Lora`, `Noto Serif`, `Space Grotesk`, `JetBrains Mono`) include upstream `LICENSE` files and `vietnamese` `.woff2` subsets.
  2. `B. Governance Hard Rule (GOV-001)`: Verified `cif lint` blocks unauthorized `status: "ACCEPTED"` when `owner-acceptance.json` is absent.
  3. `C. Vietnamese Typography Hard Rule (VI-TYP-001)`: Verified `cif lint` blocks `--cif-lh-display < 1.16` on Vietnamese decks.
  4. `D. Interaction & Offline Integrity (INT-001 & AST-002)`: Verified `cif lint` blocks dead `<button>` elements and external `https://` hotlinks.
  5. `E. Cryptographic Scene Locking (LCK-001)`: Verified `cif build` & `verify-locks` reject 1-byte mutations to locked scene HTML while permitting scoped edits to unlocked scenes.
  6. `F. Clean-Workspace Beginner Simulation`: Verified fresh `init` → Vietnamese customization → scene lock → scoped edit → headless Chromium `qa` → standalone base64-font offline bundle in an isolated temporary directory.
  7. `G. Canonical Decks & Fair 4-Way Holdout Baselines`: Verified all 9 CIF workspace decks pass `50/50` technical hard gates and lock checks, and verified `Baseline A` & `Baseline B` run with `0` JS errors and `0` overflow defects.
  8. `H. Pixel-Level Visual Lock Regression Gate`: Proved deterministically that mutating shared `tokens.css` (`--cif-canvas`) without touching a locked scene's `.html` file (`SHA-256` unchanged!) triggers `zero_locked_visual_regressions = false` in `harness/browser_qa.py`.

---

## 2. Multi-Deck Executable Browser QA & Creative Recovery Matrix (`48` Verified CIF Slides + `12` Baseline Slides)

Every CIF deck below was inspected at full `1600×900` resolution as well as `1920×1080`, `1366×768` (projector), `1280×720`, `390×844` (mobile Reader Mode), and network-aborted offline bundle execution:

| Project Directory | Profile | Slides | Upgraded Art Direction Archetype | Key Creative & Asset Upgrades (`rc.1` → `rc.2`) | Tech Score | Critic v2 Calibration (`rc.1` → `rc.2`) | Gate Status |
| :--- | :--- | :---: | :--- | :--- | :---: | :---: | :--- |
| `starter/` | `FAST` | 3 | Swiss Civic Daylight | Clean beginner starter (SVG label margin bug fixed) | **50 / 50** | `PROFESSIONAL` | `AWAITING_OWNER_ACCEPTANCE` |
| `examples/vertical-slice-workshop/` | `FAST` | 3 | Warm Library Daylight | Beginner 3-slide vertical slice with Before/After & locks | **50 / 50** | `PROFESSIONAL` | `AWAITING_OWNER_ACCEPTANCE` |
| `examples/ref-a-academic/` | `STANDARD` | 7 | Architectural Climate Monograph (`Noto Serif` + `Be Vietnam Pro`) | Real 16:9 A/B/C prototypes; full-bleed aerial canal opening; `CC BY-SA 4.0` Tàu Hủ Canal photo; `data-step` cross-section; FT boxless 95% CI plot | **50 / 50** | `MEDIOCRE` → **`EXCELLENT`** | `AWAITING_OWNER_ACCEPTANCE` |
| `examples/ref-b-strategic-decision/` | `STANDARD` | 6 | Boardroom Infrastructure Monograph (`Be Vietnam Pro` + `JetBrains Mono`) | Full-bleed Mekong hub opening (`118,0 tỷ ₫`); forced-air pre-cooling cutaway (`data-step`); hairline option matrix; 2-slider NPV/IRR simulator | **50 / 50** | `MEDIOCRE` → **`EXCELLENT`** | `AWAITING_OWNER_ACCEPTANCE` |
| `examples/ref-c-startup-pitch/` | `STANDARD` | 6 | Industrial Hardware Keynote (`Space Grotesk` + `Be Vietnam Pro`) | 50/50 split with VeriGrid CT clamp hardware; monumental `148px` `18,4%` stat over chiller room; 3-step telemetry pipeline; interactive 3-industry curve | **50 / 50** | `MEDIOCRE` → **`EXCELLENT`** | `AWAITING_OWNER_ACCEPTANCE` |
| `examples/ref-d-cultural-storytelling/` | `STANDARD` | 6 | Exhibition Monograph (`Lora` + `Be Vietnam Pro`) | Macro vermilion/gold leaf overture; `#140D0A` *sơn then* ↔ `#F4EFE4` *giấy dó* light/dark pacing; 50/50 artisan hands water-sanding (*mài nước*) | **50 / 50** | `MEDIOCRE` → **`EXCELLENT`** | `AWAITING_OWNER_ACCEPTANCE` |
| `research/benchmarks/holdout-recovery/candidate-d-cif-recovery/` | `STANDARD` | 6 | Marine Conservation Monograph (`Noto Serif` + `Be Vietnam Pro`) | Fair 4-way holdout winner: full-bleed `CC0` Cù Lao Chàm bay; `CC BY 2.0` *Acropora* split; bathymetric cross-section (`data-step`); FT trajectory chart; 2-slider quota/fund model | **50 / 50** | `MEDIOCRE` (`Cand. C`) → **`EXCELLENT`** | `AWAITING_OWNER_ACCEPTANCE` |
| `research/benchmarks/holdout-recovery/candidate-c-cif-rc1/` | `STANDARD` | 6 | Pre-Recovery Policy Report (`rc.1`) | Preserved `rc.1` control showing why `50/50` technical score still produced boxy `MEDIOCRE` slides | **50 / 50** | `MEDIOCRE` (Control) | `AWAITING_OWNER_ACCEPTANCE` |
| `research/benchmarks/holdout-experiment/cif-public-workflow/` | `STANDARD` | 5 | Clinical Humane Daylight | Preserved initial healthcare UX holdout deck from `rc.1` | **50 / 50** | `PROFESSIONAL` | `AWAITING_OWNER_ACCEPTANCE` |

---

## 3. Creative Excellence Recovery Audit (Mandate §1–§14)

| § | Creative Recovery Mandate Requirement | Status | Concrete Evidence Path |
| :---: | :--- | :---: | :--- |
| 1–2 | Preserve `rc.1` checkpoint; verify claims; add pixel-level lock QA beyond file SHA-256 | `VERIFIED` | Git tag `v0.1.0-rc.1-checkpoint`; `*/qa/rc1-before/*.png`; `harness/browser_qa.py`; `Test H` |
| 3 | Real Visual Reference Atlas across 11 visual dimensions wired into production | `VERIFIED` | `design-knowledge/reference-intelligence/VISUAL_REFERENCE_ATLAS.md` + `atlas.html` |
| 4 | Upgraded Art Direction Engine + real `1600×900` (16:9) Candidate A/B/C slide renders | `VERIFIED` | `examples/ref-a-academic/directions/prototypes.html` + `qa/prototypes/candidate-{a,b,c}-16x9.png` |
| 5 | Asset Production Intelligence + ethical non-deception + base64 offline media embedding | `VERIFIED` | `design-knowledge/asset-intelligence/ASSET_PRODUCTION_INTELLIGENCE.md`; `examples/*/assets/provenance.json` |
| 6–8 | Anti-"Report-Box" composition, Whole-Deck Rhythm Map, Vietnamese phrase-cluster typesetting | `VERIFIED` | `runtime/cif-runtime.css`; full-size `1600×900` inspection & orphan-wrap fixes across all rebuilt decks |
| 9 | Web-native choreography (`View Transitions`, progressive `data-step` disclosure, live sims) | `VERIFIED` | `runtime/cif-runtime.js` (`stepNext`/`stepPrev`, `startViewTransition`, `?allSteps=1`) |
| 10 | Recalibrated Creative Critic v2 (`BROKEN` / `MEDIOCRE` / `PROFESSIONAL` / `EXCELLENT`) | `VERIFIED` | `design-knowledge/taste-calibration/CREATIVE_CRITIC_RUBRIC_V2.md` (`rc.1` calibrated as `MEDIOCRE`) |
| 11 | Redesigned Canvas-First CIF Slide Studio (`Canvas`, `Direction`, `Storyboard`, `Review`, `Project`, `Release`) | `VERIFIED` | `studio/index.html` + `harness/verify_studio.py` (`0` JS errors) + `studio/qa/studio-*.png` |
| 12 | Unsabotaged Fair 4-Way Holdout Benchmark (`Baseline A`, `Baseline B`, `Candidate C`, `Candidate D`) | `VERIFIED` | `research/benchmarks/holdout-recovery/` + `research/benchmarks/BENCHMARK_REPORT.md` |
| 13–14 | Beginner `FAST` profile kept simple; zero self-approval; awaiting Owner Acceptance | `VERIFIED` | `status: "AWAITING_OWNER_ACCEPTANCE"` across all manifests; `workshop/*` preserved zero-Docker/GPU |
