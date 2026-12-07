# CIF Slides Gate Transition Checklist (`GATE 0` → `GATE 8`)

| Gate | Input | Required Output | Pass Criteria | Recovery on Failure |
| :--- | :--- | :--- | :--- | :--- |
| `GATE_0_DISCOVERY` | Topic, raw docs, user notes | `brief.json` | Known facts extracted without redundant questions; provenance tagged | Re-read source files; mark missing metrics as open assumptions |
| `GATE_1_NARRATIVE` | `brief.json` | `narrative.json` | Best-fit pattern chosen; every scene has role, main message, slide-vs-notes split | Merge redundant slides or move prose walls to `speaker_notes` |
| `GATE_2_CREATIVE_DIRECTION` | `brief.json`, `narrative.json` | `directions/candidates.json` | 2–3 directions differ in concept, fonts, palette & grid; 1 recommended with rationale | Redesign homogeneous candidates so they represent true trade-offs |
| `GATE_3_PROTOTYPE_ACCEPTANCE` | `candidates.json` | `directions/prototypes.html` + selected `active_direction_id` | 2–3 sample scenes rendered; user selects or delegates direction | Adjust tokens/typography before scaling to full deck |
| `GATE_4_PRODUCTION` | Approved direction + storyboard | `tokens.css`, `scenes/*.html`, `index.html`, `dist/*-offline.html` | `cif build` succeeds; locked scenes untouched (`SHA-256` match) | Restore any modified locked scene; fix build errors |
| `GATE_5_TECHNICAL_QA` | Built deck | `qa/lint-report.json`, `qa/technical-report.json`, `qa/contact-sheet.png` | `hard_gates_passed === true` across 3 viewports + 0 console/diacritic/contrast errors | Fix DOM overflow, line-height, contrast, or broken control and re-run `cif qa` |
| `GATE_6_CREATIVE_REVIEW` | Screenshots + manifest | `qa/creative-review.json` | Non-compensatory Creative score `>= 34/50` (Tier 3 or Tier 4); zero AI slop | Upgrade weak headlines, repetitive layouts, or uncontextualized numbers |
| `GATE_7_HUMAN_ACCEPTANCE` | Verified candidate + Studio | Human review (`feedback/*.json` or `owner-acceptance.json`) | Status remains `AWAITING_OWNER_ACCEPTANCE` until explicit owner sign-off | Apply scoped edits per feedback packet while preserving locked scenes |
| `GATE_8_RELEASE` | Accepted deck | Offline HTML, Web HTML, Speaker Notes MD, QA bundle | `dist/asset-manifest.json` hashes verified offline | Re-bundle and verify offline execution |
