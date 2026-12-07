# Contributing to CIF Slides (`v0.2.0-rc.5`)

Thank you for contributing to **CIF Slides**. Because CIF is currently a private release candidate with strict visual, scientific, and intellectual property governance, please follow these engineering rules on every change.

---

## 1. Core Architectural Boundaries
- **Preserve Canonical Compatibility:** Do not mass-rename or relocate canonical paths (`runtime/`, `tools/`, `harness/`, `intelligence/`, `skills/`, `studio/`, `schemas/`).
- **Zero Cost When Unused:** Optional capabilities (`OPTIONAL_PRODUCTION_MODULE`) must add `0 KB` to `FAST` and `STANDARD` bundles when not opted in.
- **No Heavy-Engine Dependencies in Core:** Never require Blender, Unreal Engine, or external CDNs for standard presentation authoring or `npm test`.
- **Keep Skills Compact & Mirrored:** All four `skills/cif-slides*/SKILL.md` files must remain `<= 45` lines and stay byte-identical with `.agents/skills/*/SKILL.md`.

## 2. Governance & Intellectual Property Discipline
- **Never Self-Approve (`GOV-001`):** Automated tools and AI agents must never set a presentation's `status` to `"ACCEPTED"` or `direction_decision.selection_mode` to `"OWNER_SELECTED"`.
- **Strict IP Isolation:** Never commit private customer/client commercial materials, private Owner aesthetic profiles (`design-knowledge/owner-profile/`), credentials, `.env` secrets, or unverified commercial stock assets into the release package.
- **Preserve Historical Checkpoints:** Never force-push, rewrite Git history, or mutate protected freeze tags (`v0.1.0-rc.*`, `v0.2.0-rc.*`, `checkpoint/*`, `archive/*`).

## 3. Required Pre-PR Verification
```bash
npm test                                               # All automated tests must pass (exit 0)
node tools/cif.mjs registry --json > /dev/null         # Registry schema must stay valid
node tools/cif.mjs qa examples/vertical-slice-workshop # Reference deck 50/50 QA
npm run pack:release && npm run verify:release         # Portable package zero-leak verification
```
