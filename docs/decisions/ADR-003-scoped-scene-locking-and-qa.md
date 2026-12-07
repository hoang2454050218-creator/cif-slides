# ADR-003: Cryptographic Scene Locking, Honest Feedback Packets & Browser QA

- **Status:** Accepted (2026-11-25)
- **Context:** Slide refinements by AI coding agents frequently regress already-approved slides, and many demo dashboards fake "AI Auto-Fix" buttons or self-award 98/100 quality scores without browser execution.

## Decision

1. **SHA-256 Scene Lock Enforcement**: Approved scenes are marked `"locked": true` with their exact `sha256` digest in `deck.manifest.json`. `cif verify-locks` and `cif build` reject unauthorized edits to locked scenes unless explicitly unlocked with a logged reason (`cif unlock <dir> <scene_id> --reason "..."`).
2. **Real Structured Feedback Packets**: CIF Slide Studio writes structured `feedback-packet.json` artifacts (via local loopback POST or static JSON download) containing `scene_id`, `issue_description`, `expected_change`, `preserve_constraints`, and `locked_scenes`, which any coding agent reads and executes cleanly—never simulating fake LLM calls.
3. **Dual-Axis Non-Compensatory QA**: Headless Playwright QA (`harness/browser_qa.py`) measures real DOM layout, contrast, interactive state mutations, and Vietnamese diacritic clearances across multiple viewports, keeping Technical Hard Gates strictly separate from Creative Review and Human Acceptance (`AWAITING_OWNER_ACCEPTANCE`).
