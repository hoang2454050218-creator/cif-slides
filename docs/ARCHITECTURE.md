# Architecture & 12-Tier Repository Classification (`v0.2.0-rc.5`)

CIF Slides separates canonical runtime/tooling from optional modules, reference decks, and historical research archives without breaking existing directory contracts.

## 12-Tier Repository Classification

| # | Tier | Exact Paths | Included in Portable Release? | Notes |
| :---: | :--- | :--- | :---: | :--- |
| 1 | **Canonical framework source** | `AGENTS.md`, `package.json`, `package-lock.json`, `RELEASE_MANIFEST.json`, `QUICKSTART_VI.md`, `schemas/`, `adapters/`, `patterns/`, `docs/` | **Yes** | Core schemas, agent entrypoint, contracts, and version manifests |
| 2 | **Stable runtime** | `runtime/cif-runtime.js`, `runtime/cif-runtime.css`, `runtime/cif-interact.js`, `runtime/fonts/` (11 SIL OFL-1.1 families) | **Yes** | Zero-CDN `1600×900` stage, Presenter Console v1.4, offline font subsets |
| 3 | **Studio & CLI** | `tools/cif.mjs`, `tools/build-release-package.mjs`, `tools/verify-release-package.mjs`, `studio/` | **Yes** | Authoring CLI, offline bundler, loopback Studio server (`127.0.0.1`) |
| 4 | **Agent skills** | `skills/cif-slides*/SKILL.md` & byte-identical `.agents/skills/cif-slides*/SKILL.md` | **Yes** | Compact (`23–25` lines) progressive-disclosure skills for coding agents |
| 5 | **Creative intelligence** | `intelligence/`, `design-knowledge/` (excluding `owner-profile/`), `CAPABILITY_REGISTRY.md` | **Yes** | `43` capabilities, 12-axis & reference-calibrated critic validators, negative knowledge |
| 6 | **Production tools & portable tests** | `harness/browser_qa.py`, `harness/temporal_qa.py`, `harness/visual_forensics.py`, `harness/verify_studio.py`, `starter/`, portable `tests/` | **Yes** | Multi-viewport & multi-cue QA, stillness telemetry, 5-family visual forensics, portable regression suite |
| 7 | **Optional capabilities** | `runtime/addons/` (`echarts.min.js`, `anime.umd.min.js`, `cif-three-explode.min.js`, `cif-canvas-helpers.js`), `third_party/` | **Yes (`0 KB` unused)** | Strictly opt-in via `deck.manifest.json` `"addons"` |
| 8 | **Reference projects** | `examples/vertical-slice-workshop/`, `workshop/` | **Yes (minimal ref)** | Clean self-contained workshop reference deck & quick training kit |
| 9 | **Research archives** | `research/`, `exemplars/`, `projects/` (incl. archived `nexquote-b2b-decision-pitch`), `design-knowledge/owner-profile/` | **No (Excluded)** | Preserved locally in full Git history/tags; excluded from portable framework ZIP & release repo |
| 10 | **Generated artifacts** | `dist/*-offline.html`, `releases/*.zip`, `releases/*.tgz` | **Reproducible** | Built deterministically via `cif build` / `npm run pack:release`; `.zip` ignored by Git |
| 11 | **Temporary QA evidence** | `qa/screenshots/`, `qa/forensics/`, `*.webm`, `*.mp4`, `playwright-report/` | **No (Excluded)** | Kept out of portable distribution; review videos archived separately |
| 12 | **Local caches** | `node_modules/`, `__pycache__/`, `.cif-local/`, `tmp/`, `.tmp-*/`, Blender/UE5 caches | **No (Gitignored)** | Never committed to Git or packaged |

## Execution Data Flow
1. **Discovery & Init (`tools/cif.mjs init`)**: Extracts `source_constraints` into `brief.json` and locks source figures in `canonical-data.json`.
2. **Design & Production (`skills/cif-slides*`)**: Runs visual/typographic studies (`creative-search.json`) and produces self-contained `scenes/*.html` bound to `CIFDeck.registerScene(...)` and `CIFAssets.get(...)`.
3. **Compilation (`tools/cif.mjs build`)**: Compiles `index.html` (live HTTP/Studio) and `dist/<slug>-offline.html` (inline CSS, JS, `.woff2` subsets, SVG `href`, and `CIFAssets` base64 media).
4. **Verification (`harness/` & `intelligence/`)**: Enforces `cif lint` (`DATA-GROUND-001`, `TYP-MONO-001`, `TYP-ORNAMENT-001`), `cif qa` (`50/50` + `Temporal QA`), `cif forensics` (`0/5` on `HARDWARE_GPU`), and `cif gate --gate all` (`7/7`).
