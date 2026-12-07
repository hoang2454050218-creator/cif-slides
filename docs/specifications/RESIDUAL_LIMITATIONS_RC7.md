# Residual Limitations & Honest Boundaries — CIF Slides `v0.1.0-rc.7`

> **Status:** `AI_ESTIMATED_REVIEW` · `UNVALIDATED_BY_HUMANS` · `UNVALIDATED_PHYSICAL_5M` (`physical_5m_verified: false`).

1. **Physical 5-Meter Classroom / Auditorium Projection Unvalidated (`physical_5m_verified: false`):**
   Browser QA checks downscaling mathematically and visually at `1024×576` (`0.64x`), plus role font floors (`body >= 24px`, `standard-headline >= 42px`). Real-room projector brightness, glare, ambient classroom lighting, and audience back-row legibility remain **untested by humans**.
2. **Human Acceptance Never Self-Awarded (`GOV-001`):**
   Every deck (`starter`, `vertical-slice-amber-drop`, `flagship-phu-quoc-amber-journey`, `standard-urban-watershed-sponge`, `fast-ai-citation-integrity`, `beginner-clean-rc7`, `holdout-01..05`, and 4-way conditions) retains `"status": "AWAITING_OWNER_ACCEPTANCE"`.
3. **Beginner `verify-data` Activation Discovery Friction:**
   Surfaced honestly by the isolated Clean-Workspace Beginner Tester (`BEGINNER_CLEAN_VALIDATION_RC7.md`): `cif init` does not scaffold `canonical-data.json` by default on `FAST`, and beginners must set `"data_file": "canonical-data.json"` (not `"canonical_data_file"`) in `deck.manifest.json` for `cif verify-data` to enable token & check verification. Also, replacing `scn-01..03` filenames requires deleting unused starter scene HTML files.
4. **Static `50/50` Technical QA Still Cannot Guarantee Visual Craft Alone:**
   As demonstrated on Flagship `first-pass` (`50/50` yet flagged for over-dimmed vat photography, ECharts `markPoint` pin shape, `scn-09` vertical void, and pill state sync) and Beginner Pass 1 (`50/50` yet SVG text crowded inner box border), direct full-size PNG inspection and an independent Critic pass remain mandatory before `first-delivery`.
5. **Runtime SVG Contrast Resolution Constraint (`PQC-01`):**
   `harness/browser_qa.py` evaluates SVG `<text>` background by checking preceding solid fills (`alpha >= 0.72`). Linear/radial SVG `url(#...)` gradients or non-rectangular ECharts `<path>` pins without rectangular backing shapes can trigger false-low contrast warnings unless backed by solid shapes or rectangular symbols.
6. **Generated Imagery Provenance (`AI_CONCEPTUAL_ILLUSTRATION`):**
   Bespoke visual plates in `flagship-phu-quoc-amber-journey/assets/` (`phu-quoc-dawn-sea.jpg`, `salt-crystal-macro.jpg`, `amber-vessel-stillness.jpg`) are `image-generator` conceptual illustrations explicitly labeled in `assets/provenance.json` and must never be misrepresented as field documentary photographs.
7. **Automated Metric Weight vs. Aesthetic Taste:**
   Condition A (`Strong Prompt Only`) proves that concise standalone HTML can achieve compact file weight without CIF tooling. CIF RC.7's value lies in reproducible projection readability, offline `.woff2` self-containment, scene lock safety, temporal/state continuity, and dual-layer QA — not brute-force HTML minification.
