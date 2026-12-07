# CIF Slides RC.6 Gap Audit & RC.7 Architectural Decisions

> **Scope:** Phase 0 Baseline Audit prior to implementing RC.7 Web-Native Experience Intelligence on branch `rc7-web-experience`, anchored at `v0.1.0-rc.6-generalization-checkpoint` (`54fac6d`) and preserving `v0.1.0-rc.6-framework-freeze` (`85a04f8`).

---

## 1. Audited Product & Technical Gaps from RC.6

| Area | RC.6 Measured State | Root Product Gap for Web-Native Presentations | RC.7 Remediation Target |
| :--- | :--- | :--- | :--- |
| **Slide-in-HTML Grammar** | Strong typography (`44–88 px`), `0` overflow across `50/50` decks; `diversity-matrix-6-domains.png` shows palette & font diversity | Interior scenes repeatedly use `Left [Eyebrow + H2] \| Right [Hero Metric] + Hairline Rule`; narrative feels assembled from discrete pages rather than orchestrated in time | Expand CSS composition primitives + `CMP-REP-001` repetition detector (`<= 60%` shared header lockup) + 6 Web-native temporal/spatial patterns |
| **Temporal & Transition Layer** | `.cif-scene` 280ms `opacity` fade exposes `--cif-canvas` underneath, creating cream/white flash during dark↔light navigation; `[data-step]` only toggles opacity without lifecycle hooks or replay | Motion behaves as decorative per-element reveal; lacks scene state model (`initial → entrance → reveal → focus → transform → exit`), continuous object continuity, or presenter pause/replay controls | Runtime v0.7: zero-flash outgoing `.is-leaving` backdrop sync, `data-transition` semantics, `CIFDeck.registerScene()` lifecycle hooks, `Shift+Arrow` / `P` / `Shift+R` controls, WAAPI `data-cif-morph` continuity |
| **Cross-Scene State Persistence** | Interactive widgets live isolated inside single `<section>` tags (e.g. Slide 4 order slider) | Decisions/scenarios adjusted by presenter or viewer vanish when changing scenes or navigating backward/forward | Add `window.CIFState` (`get/set/subscribe/reset/snapshot` + `[data-cif-state-text]`) integrated with deck reset (`R`) |
| **QA Blind Spots Found During Frozen RC.6** | SVG sibling `<rect fill>` ignored by contrast checker (`wcag_ratio: 1`); midnight `23:00 → 00:00` time axis triggered false `DAT-AXIS-001`; `.cif-dock` overlapped bottom-right canvas footprint at `1024×576`; zero checks on transition ghosting, broken `[data-step]`, or `NaN` states | Passing `50/50` technical QA cannot verify motion progression, reduced-motion safety, dock clearance at classroom scale, or state integrity | Upgrade `harness/browser_qa.py` (`PQC-01` sibling-shape blend, `HH:MM` midnight wrap, `RUN-DOCK-001`, `CMP-REP-001`) + add `harness/temporal_qa.py` (`TMP-STEP-001`, `TMP-TRN-001`, `TMP-A11Y-001`, `INT-STATE-001`) |
| **Public Entrypoint & Starter** | `starter/` remained on legacy pre-RC.6 template (`DRAFT`, `19px` body, missing `canonical-data.json`); `--help` omitted `verify-data` | Beginners initializing from public CLI hit immediate Quality Contract failures and legacy layout habits (`BEGINNER_JOURNEY_VALIDATION_RC6.md`) | Upgrade `starter/` & `cif init` to `quality_contract: "rc7"`, include `canonical-data.json` + `experience.blueprint.json`, preserve backward test invariants (`Tests E, F, G, H`) |
| **Studio & Autonomous Refinement** | Studio previewed static screenshots & deck iframe without beat/replay timeline or scoped target feedback; no standardized first-pass vs. first-delivery logging | Users lacked timeline visibility per scene; evaluations blended multi-turn manual polishing with genuine first-pass capability | Add Canvas playback bar + Experience Timeline + Layers A–F release view in Studio; add `cif refine-log` + separate `first-pass` vs. `first-delivery` benchmarks |

---

## 2. Best-of-Breed Audit & Dependency Decision

Reviewed all verified open-source components already present in repository (`LICENSE_AND_PROVENANCE.md`):
- **Native Runtime (`open-slide` MIT FLIP Morph, `Reveal.js` MIT keyboard/overview architecture, Web Animations API / CSS `transform`/`opacity`):** Already sufficient for zero-flash transitions, 2.5D layered parallax, SVG path choreography, continuous scrubbers, and shared-element `data-cif-morph` across `FAST`, `STANDARD`, and `FLAGSHIP` profiles.
- **Verified Optional Addons (`runtime/addons/`):** `Anime.js` (`34 KB`), `Apache ECharts` (`1.1 MB`), `Three.js` (`cif-three-explode.min.js`). **Decision:** Add **zero new npm or frontend dependencies**. Keep `FAST` at `0 KB` heavy JS addons while proving rich motion, progressive reveal, and storytelling via native WAAPI/CSS/SVG; keep `3D` strictly opt-in where true spatial inspection adds unique value.
