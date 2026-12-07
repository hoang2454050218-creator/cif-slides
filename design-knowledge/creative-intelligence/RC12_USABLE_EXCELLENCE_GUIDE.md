# CIF Slides RC.12 — Usable Creative Excellence Guide

## 1. Progressive Non-Redundant Discovery & Delegation
- Always read user-provided text, notes, or files (`node tools/cif.mjs init <dir> --from <file>`) **before** asking clarifying questions.
- Ask questions ONLY when the answer changes **audience**, **goal/decision**, **duration**, or **creative latitude**.
- When the user delegates (*"bạn tự chọn"*), decide the remaining details autonomously, record the rationale in `creative-search.json`, and flag any missing numbers/assets honestly in `brief.json` (`missing_inputs_detected`) instead of fabricating statistics.
- When running on a host without image generation tools (`discoverAssetCapabilities`), route cleanly to editorial typography, verified user/archival media, or domain-faithful bespoke SVG diagrams — never plastic clip-art.

## 2. Form Follows the Scene Intent Question
Before authoring any scene, answer explicitly in `representation-contract.json`:
> **"Sau cảnh này, người nghe sẽ nhìn thấy, hiểu hoặc quyết định được điều gì?"**

Choose visual form directly from that answer:
- **Historical or cultural milestone**: archival visual plate or craft process cutaway + deliberate quiet stillness (`data-intentional-stillness="true"`).
- **Decision under uncertainty**: two options visibly trading places when an assumption toggles or slides.
- **Physical or data mechanism**: trace the concrete physical object/fluid/curve across space with verified axes & units (`REP-SEM-002`) and explicit model-scope limits (`CLAIM-SCOPE-001`).
- **Genuine group comparison**: structured cards ARE permitted when comparing distinct groups (`"group_comparison_justified": true`); never default to 3-card endings out of habit (`COMP-CLONE-002`).

## 3. Three-Tier Vietnamese Copy & Declarative Beat Retirement
- **Tier 1 (Immediate Stage Anchor)**: Only what the audience needs on the current beat. Choose licensed Vietnamese fonts from `runtime/fonts/` to fit the subject voice (never lock every deck to one font or one fixed cluster count). Prefer natural sentence case, semantic phrase line breaks, and `>= 14.5 px` effective rendering at `1024×576`.
- **Tier 2 (Presenter Notes `N` & Podium Help `?`)**: Spoken transitions, secondary derivations, regulatory/source details, and live next-beat cues.
- **Tier 3 (Reference / Data Disclosure)**: `canonical-data.json` & honest model boundaries.
- **Show AND Retire**: Use Runtime v1.2 `data-retire-on-step="N"` (`data-retire-mode="paced|always"`) and `data-step-seq="after-retire"` so labels whose job is finished leave the stage *before* the next beat enters, while restoring cleanly on `←` and preserving static meaning when Motion is OFF (`M` / `?reducedMotion=1`).

## 4. Scoped Editing, Cross-Deck Non-Cloning & Honest Verification
- Lock approved scenes via `node tools/cif.mjs lock <dir> <scene_id>` (protects HTML SHA-256, manifest metadata, bound canonical tokens, and pixel baseline).
- Inspect the whole sequence AND place different-topic decks side-by-side (`node tools/cif.mjs compare-layouts <dir1> <dir2> ...`). If swapping titles/images reproduces the same chart-left/KPI-right or 3-card-ending skeleton, redesign the representative scene.
- Always run `node tools/cif.mjs qa <dir>` + `node tools/cif.mjs gate <dir> --gate all` (which runs live `lint`, `verify-data`, `verify-locks`, and `GATE-STALE-001` checks) and record `verification_boundaries` (`machine_verified`, `critic_artifact_verified`, `open_human_checks`) in `qa/creative-review.json`.
