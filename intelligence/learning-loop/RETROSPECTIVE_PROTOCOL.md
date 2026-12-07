# Continuous Experience Learning & Post-Project Retrospective Protocol (`v0.1.0-rc.8`)

> **Governance Law (Mandate §XI):** Learn systematically from real work without polluting canonical rules mid-flight. Agents MUST NEVER self-mutate canonical skills, runtime, or QA thresholds while producing a presentation, and MUST NEVER promote personal taste (`USER_PREFERENCE`) or one-off domain facts (`PROJECT_SPECIFIC_DECISION`) into universal law.

---

## Ten-Step Post-Project / Milestone Learning Cycle

Run this lightweight cycle **only after** a project or major milestone reaches a stable checkpoint:

1. **Collect Feedback & Verifiable Evidence:** Gather user critiques, `qa/technical-report.json`, `qa/experience-report.json`, `qa/proofs/*.png` strips, and `feedback/*.json` packets. Never store private user data or raw full transcripts in public commits.
2. **Detect Recurring Failure Patterns:** Group issues that repeated across scenes or turns (distinguishing one-off typos from systemic blind spots).
3. **Distill Root Cause & Mechanism:** Separate raw user phrasing (*"nhựa"*, *"sượng"*, *"tự chạy nhiều"*) into root cause (`Intent`, `Composition`, `Asset/Medium`, `Motion/State`, `QA Blind Spot`, `Execution`, or `Model/Host Limit`).
4. **Classify Knowledge Scope (`lesson-schema.json`):** Assign `USER_PREFERENCE`, `PROJECT_SPECIFIC_DECISION`, `BRAND_CONSTRAINT`, `GENERALIZABLE_DESIGN_RULE`, `EXPERIMENTAL_HYPOTHESIS`, or `VERIFIED_IMPROVEMENT`, plus confidence (`LOW | MEDIUM | HIGH`).
5. **Audit Against Canonical Framework (`Disposition`):** Decide `KEEP`, `STRENGTHEN`, `ENFORCE`, `MERGE`, `REPLACE`, `REMOVE`, `ADD`, or `DEFER`. Supersede conflicting rules explicitly instead of stacking contradictory prompts.
6. **Propose Layer Routing:** Route creative heuristics to `Skills/Knowledge`, state/control primitives to `Runtime`, objective invariants to `Harness/Tests`, visual patterns to `Exemplars`, and multi-modal judgment to `Critic`.
7. **Validate Candidate Record & Reproduction Fixture:** Run `node tools/cif.mjs retro-validate <lessons.jsonl>` (which blocks promoting `USER_PREFERENCE`, `PROJECT_SPECIFIC_DECISION`, `EXPERIMENTAL_HYPOTHESIS`, or `LOW`-confidence entries) and prove a minimal fixture reproduces the defect before patching.
8. **Controlled Integration (Isolated Worktree/Branch):** Apply minimal in-place upgrades on a dedicated evolution branch, preserving all locked scenes (`LCK-001`) and `FAST` `0 KB` addon isolation.
9. **Run Full Regression Matrix:** Execute `npm test` + `python harness/verify_studio.py` + cross-genre holdout checks.
10. **Record Version, Freeze & Rollback Point:** Log changes in `IMPLEMENTATION_LEDGER.md` / `INTEGRATION_CHANGELOG.md`, record SHA-256 freeze manifest, and await human Owner review (`AWAITING_OWNER_ACCEPTANCE`).
