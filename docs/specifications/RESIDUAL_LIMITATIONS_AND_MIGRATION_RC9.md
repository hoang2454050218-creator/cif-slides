# Residual Limitations, Honest Capability Matrix & Migration Guide — CIF Slides `v0.1.0-rc.9`

> **Governance Tags:** `AI_ESTIMATED_REVIEW` · `UNVALIDATED_BY_HUMANS` · `UNVALIDATED_PHYSICAL_5M` (`physical_5m_verified: false`) · **`AWAITING_OWNER_ACCEPTANCE`**

## 1. Honest Capability & Verification Matrix (`RC.9`)

| Capability | Status | Evidence & Boundary |
| --- | --- | --- |
| **Semantic Audience Content Integrity (`HYG-CONTENT-002`)** | `VERIFIED` | Blocks leaked layout, motion, telemetry, and developer rules on `rc9` user slides while exempting `is_design_specimen: true` |
| **Hero Asset Capability Discovery & Craft Gate (`AST-HERO-001`)** | `VERIFIED` | Probes runtime/host tools (`cif capabilities`); blocks `<16`-primitive / `<30`-command elementary clip-art on `rc9` Hero/Artifact/Anatomy/Map scenes |
| **Stage Displacement Guard (`GEO-STAGE-001`)** | `VERIFIED` | Catches `.cif-scene` displaced off `.cif-stage` (e.g., accidental inline `position: relative` pushing slides below `900px`) |
| **Calibrated Non-Compensatory 5-Axis Evaluation (`CRIT-002`)** | `VERIFIED` | Enforces weak-axis ceiling (`overall_band <= min(axes)`), bans `100`-pt AI scores, and blocks `WORLD-CLASS`/`MASTERPIECE`/`OWNER_ACCEPTED` hype |
| **Runtime `v0.9` Dual-Window Presenter Console** | `VERIFIED` | Live 16:9 Current-Slide + Next-Slide stage previews, human Vietnamese cues, `BroadcastChannel` sync, and Review Mode pin-feedback JSON |
| **Studio `v0.4` Creative Workspace & Memory Controls** | `VERIFIED` | Zero header button wrapping, dominant 16:9 Canvas, collapsible expert `CIFState` drawer, and `/api/memory` Exploration Mode & Reset UI |
| **Local-First Adaptive Creative Memory MVP (`.cif-local/`)** | `VERIFIED` | 4 isolated scopes, evidence-weighted preferences, contradiction confidence decay, 5 Exploration Modes, and PII-redacted contribution export |
| **User-Activated Web Audio Synthesis (Flagship Đàn Bầu)** | `VERIFIED` | Interactive harmonic flageolet + continuous *vòi đàn* pitch-bend audio on user click; respects browser no-unsolicited-autoplay policy |
| **Host-Dependent AI Image Generation Across External IDEs** | `PARTIALLY_VERIFIED` | Verified end-to-end with `image-generator` + multimodal visual inspection in Antigravity; hosts lacking image generation fall back to archival plates or `>=30`-command GIS/technical vectors |
| **Long-Horizon Human Taste Evolution (20+ Live Projects)** | `PARTIALLY_VERIFIED` | Validated across 2 contrasting profiles × 4 sequential projects (cold start, retention, contradiction override, exploration modes, reset); longitudinal human sign-off pending |
| **Physical 5m Projector Lumen & Room Acoustics** | `UNVERIFIED` | Cannot be proven in headless Chromium; requires physical auditorium rehearsal (`physical_5m_verified: false`) |
| **Cloud / Multi-Tenant Team Memory Sync** | `DEFERRED` | Intentionally deferred to preserve 100% local-first privacy and zero external telemetry |

---

## 2. Migration & Instant Rollback (`RC.8` ⇄ `RC.9`)

1. **Backward Compatibility (`Zero Regressions`):**
   - Existing decks with `"quality_contract": "rc7"` or `"rc8"` retain exact historical behavior and pixel locks.
2. **Upgrading a Project to `RC.9`:**
   - Set `"quality_contract": "rc9"` in `deck.manifest.json`.
   - Run `node tools/cif.mjs capabilities` and `node tools/cif.mjs retrieve --topic "<chủ đề>"` before designing scenes.
   - Rebuild (`node tools/cif.mjs build <dir>`) to bundle **Runtime `v0.9`** (enabling Dual-Preview Presenter Console via `W` or `?role=presenter-console`) and run `node tools/cif.mjs qa <dir>`.
3. **Privacy & Memory Reset:**
   - All personal preferences live exclusively in gitignored `.cif-local/profiles/`. Run `node tools/cif.mjs memory reset` or click **Đặt lại bộ nhớ** in Studio `Direction` space at any time.
4. **Instant Rollback:**
   - Main workspace (`rc7-web-experience`) and `.worktrees/rc8-evolution` (`v0.1.0-rc.8-framework-freeze`) remain untouched. Rolling back is a single `git checkout v0.1.0-rc.8-framework-freeze`.
