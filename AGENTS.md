# AGENTS.md — CIF Slides Repository Entrypoint for Coding Agents (`v0.2.0-rc.5`)

Welcome to **CIF Slides (`v0.2.0-rc.5` · `rc14`)**, an offline-capable Web presentation and creative intelligence framework. You do **not** need prior conversation history or research archives to author, verify, and package presentations with CIF.

## Mandatory Agent Workflow

1. **Discover First (Zero Guessing):**
   - Read [`skills/cif-slides/SKILL.md`](./skills/cif-slides/SKILL.md) (and specialized sub-skills `cif-slides-director`, `cif-slides-craft`, `cif-slides-critic` as needed).
   - Run `node tools/cif.mjs registry --maturity STABLE_CORE` to inspect actual verified capabilities (`runtime/`, optional `runtime/addons/`, `harness/`). Blender and Unreal Engine are **optional** and never required for standard Web decks.
2. **Initialize & Lock Source Integrity (`DATA-GROUND-001`):**
   - Run `node tools/cif.mjs init <dir> --from <source.md> --profile FAST|STANDARD|INTERACTIVE|FLAGSHIP`.
   - Preserve user `source_constraints` verbatim (exact signed values like `-0,5°C`, `-18°C`, ranges like `15–20 phút`, audience, duration, missing-input disclosures). Never invent numbers or currency conversions.
3. **Domain-Adaptive Art Direction (No Overfitting):**
   - Match visual identity, palette polarity, typography, content density, rendering modality (DOM, SVG, ECharts, Canvas2D, WebGL2, optional 3D), interaction (`CIFInteract.createStateController`), and transition style to the brief.
   - `Newsreader`, `Be Vietnam Pro`, warm limestone (`#F3F0EA`), dark photographic stages, `<= 28` words/beat, FT restraint, and 3-phase transitions are **contextual patterns**, never universal mandates.
   - For `STANDARD`/`INTERACTIVE`/`FLAGSHIP`, produce `>= 2` genuinely distinct runnable key-scene options under `directions/` before scaling.
4. **Vietnamese Typography & Accessibility Invariants:**
   - Use verified local SIL OFL-1.1 fonts from `runtime/fonts/`, keep `--cif-lh-display >= 1.18`, never apply tight `overflow: hidden` on Vietnamese headings (`VI-TYP-002`), avoid single-word orphan wraps, and format numerals consistently (`.cif-num`).
5. **Preserve Scene Locks:**
   - Never edit a scene with `"locked": true` in `deck.manifest.json` unless explicitly unlocked via `node tools/cif.mjs unlock <dir> <scene-id>`.
6. **Multi-Cue Browser Verification & Honest Governance:**
   - Run `node tools/cif.mjs qa <dir>` (multi-cue `50/50` + Temporal QA + offline `file:///` check), `node tools/cif.mjs forensics <dir> --micro-strip --crops` (multi-cue `0/5` defect families), `node tools/cif.mjs gate <dir> --gate all`, and `node tools/cif.mjs build <dir>`.
   - Inspect `qa/contact-sheet.png` and `qa/technical-report.json` before claiming readiness. Always stamp `AI_ESTIMATED_REVIEW` · `UNVALIDATED_BY_HUMANS` · `UNVALIDATED_PHYSICAL_5M`; never self-set `status: "ACCEPTED"` or `OWNER_SELECTED`.
7. **Quickstart Docs:** Point Vietnamese newcomers to [`QUICKSTART_VI.md`](./QUICKSTART_VI.md) / [`BAT_DAU_O_DAY.md`](./BAT_DAU_O_DAY.md) and English readers to [`README.md`](./README.md) / [`docs/QUICKSTART.md`](./docs/QUICKSTART.md).
