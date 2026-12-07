# Repository Audit, Hygiene Report & Dedicated Release Repository Strategy (`v0.2.0-rc.4`)

## 1. Current Local Repository Audit (`2026-12-07`)
- **Active Candidate Branch:** `release/cif-v0.2.0-rc.4-final-masterpiece`
- **Configured Git Remotes (`git remote -v`):** **None (`0` remotes configured)** — 100% local repository. No remote push or public exposure has occurred.
- **Total Git Object Pack (`git count-objects -vH`):** **`3.26 GiB`** (`10,286` packed objects + `127.15 MiB` loose objects across 30+ historical branches and 52 annotated tags).
- **Working Tree Breakdown (HEAD):**
  - Canonical Framework Core (`runtime/`, `studio/`, `starter/`, `design-knowledge/` minus `owner-profile/`, `harness/`, `intelligence/`, `tools/`, `docs/`, `skills/`, `.agents/`, `third_party/`, `workshop/`, `schemas/`, `patterns/`, `adapters/`, `tests/`): **`~18.1 MB`**
  - Reference Examples (`examples/`): `60.97 MB` (`examples/vertical-slice-workshop/` alone is `< 2 MB`)
  - Research Archives & Private Benchmarks (`research/` `955.73 MB` + `projects/` `45.73 MB` + `exemplars/` `5.19 MB`): **`~1,006.6 MB`** (dominated by `.webm` recordings and archived `projects/nexquote-b2b-decision-pitch/`).

## 2. Security, Privacy & Licence Hygiene Audit
- **Secrets / Credentials:** Zero `.env` files, private keys, or API tokens tracked in Git; `.gitignore` hardened to block `.env*`, `*.pem`, `*.key`, `*credentials*.json`, `*secret*.json`, browser profiles, and Blender/UE5 caches.
- **Private Customer / Owner Data Identified in Local Monorepo:**
  - `projects/nexquote-b2b-decision-pitch/` (rejected NexQuote v1 archive — protected locally at tag `archive/nexquote-transfer-v1-rejected`, MUST NOT be published to a shared framework remote).
  - `design-knowledge/owner-profile/` (Owner's private opt-in aesthetic profile — MUST NOT be shipped in portable releases).
  - Historical Maersk branches (`production/maersk-*`, `experimental/maersk-project-transcendence`) — preserved locally, MUST NOT be pushed to a clean CIF distribution remote.
- **Licence Posture:** Updated `LICENSE` to `UNLICENSED (Pending Owner Decision)` and `package.json` to `"private": true, "license": "UNLICENSED"`. All 11 bundled Fontsource fonts verified `SIL OFL-1.1` with original `LICENSE` files intact.

## 3. Recommended Publication Architecture: Dedicated Private Release Repository
Because the local research monorepo's `.git/objects/pack` is **`3.26 GiB`** and embeds historical Maersk, NexQuote, and Owner-private blobs inside Git history (which must NEVER be rewritten or deleted locally):

1. **Keep the Local Research Monorepo Intact (`cif-research-archive`):** Never rewrite history or delete any of the 52 historical tags or 30+ branches.
2. **Publish Clean Framework Exports to a Dedicated PRIVATE Release Repository (e.g., `private/cif-slides`):**
   - Generated deterministically via `npm run pack:release` (`tools/build-release-package.mjs`), yielding a **~18–22 MB** clean codebase containing ONLY Tiers 1–8 (zero `research/`, zero `projects/`, zero `owner-profile/`, zero Maersk/NexQuote/VYLT assets, zero `.webm` bloat).
   - Every release commit in the private release repository records exact cryptographic lineage (`source_research_commit_sha`, `source_tag: v0.2.0-rc.4`, `SHA256SUMS.txt`) back to this local research monorepo.
3. **Rollback Path:** Both repositories support instant tag rollback (`git checkout v0.2.0-rc.4` or `git checkout checkpoint/pre-final-mastering-rc3`) with zero force-pushing and zero protected-branch overwrites.

## 4. Owner Release Approval Gate (Required Before Any Git Push)
Before creating a remote or pushing ANY commit/tag, the Owner must explicitly approve:
1. **Repository Destination URL** (new dedicated private repo recommended vs. existing private repo).
2. **Repository Visibility** (`PRIVATE` strongly recommended during `0.2.0-rc.x`).
3. **Release Version** (`v0.2.0-rc.4`).
4. **Source Licence** (`UNLICENSED / Proprietary Private` vs. `MIT` vs. `Apache-2.0`).
5. **Candidate Commit SHA & Annotated Tag** (`v0.2.0-rc.4`).
6. **Verified File Manifest Intended for Publication** (`releases/RELEASE_PACKAGE_MANIFEST.json`).
