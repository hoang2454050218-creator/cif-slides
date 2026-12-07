# CIF Slides — Creative Intelligence Framework for Web Presentations (`v0.2.0-rc.5`)

> **Tiếng Việt:** [README.vi.md](./README.vi.md) · [QUICKSTART_VI.md](./QUICKSTART_VI.md) · [BAT_DAU_O_DAY.md](./BAT_DAU_O_DAY.md) · **Agents:** [AGENTS.md](./AGENTS.md) · **Quickstart:** [docs/QUICKSTART.md](./docs/QUICKSTART.md) · **Capabilities:** [CAPABILITY_REGISTRY.md](./CAPABILITY_REGISTRY.md)  
> **Release:** `v0.2.0-rc.5` (`rc14` quality contract) · **Status:** `AWAITING_OWNER_RELEASE_APPROVAL` · **Licence:** `UNLICENSED` (Pending Owner decision; bundled fonts under SIL OFL-1.1 — see [LICENSE](./LICENSE) & [third_party/NOTICES.md](./third_party/NOTICES.md))

**CIF Slides** is a versioned, offline-capable Web presentation framework and AI-agent workflow that turns raw source documents into speaker-controlled, Vietnamese-safe, single-file portable HTML presentations—without requiring Blender, Unreal Engine, or external CDNs for standard decks.

---

## What Problem CIF Solves

1. **Ordinary, cluttered AI slide decks:** Replaces boxed generic templates with domain-adaptive art direction across diverse visual identities, typography systems, content densities, rendering modalities (DOM, SVG, ECharts, Canvas2D, WebGL2, optional 3D), and clean non-overlapping transitions.
2. **Fabricated statistics & broken offline playback:** Grounds every metric verbatim against source notes (`DATA-GROUND-001`, preserving negative signs like `-0,5°C`, `-18°C` and ranges like `15–20 phút`), locks approved scenes by SHA-256 (`cif lock`), and compiles single-file air-gap bundles (`dist/<slug>-offline.html`) with embedded `.woff2` fonts and `CIFAssets` media.
3. **Uncontrolled live presenting:** Ships Runtime `v1.4` with clean Audience Mode (`?mode=audience&chrome=0`), Presenter Stage (`?mode=presenter`), Dual-Screen Console (`?role=presenter-console`), Next-Beat Preview, Notes Drawer, and Per-Project Resume.

---

## Verified Capabilities (`v0.2.0-rc.5` — 43 Registered Capabilities)

| Layer | Implemented & Verified Capabilities |
| :--- | :--- |
| **Runtime & Podium (`runtime/`)** | 16:9 scaled stage (`1600×900`), clean Audience / Presenter / Dual-Screen Console sync, Next-Beat Preview, `CIFState` persistence, `CIFInteract` Option B+ controls, `0% GPU` stillness, Three-Phase Non-Overlapping transitions (`CAP-FUS-043`, contextual). |
| **Vietnamese Typography (`runtime/fonts/`)** | 11 local SIL OFL-1.1 font families (`Newsreader`, `Be Vietnam Pro`, `Inter`, `IBM Plex Sans`, `Source Serif 4`, `Manrope`, etc.), `--cif-lh-display >= 1.18`, `1:1` diacritic audit (`CAP-FUS-041`), `TYP-MONO-001` & `TYP-ORNAMENT-001` lint heuristics. |
| **Authoring CLI & Studio (`tools/`, `studio/`)** | `init` (RC14 `STANDARD`/`INTERACTIVE`/`FLAGSHIP` & lightweight `FAST`, signed/range source extraction), `build`, `lint`, `verify-data`, `lock`/`unlock`, `qa`, `forensics`, `gate`, `critic-packet`, `registry`, `retrieve`, `refine-log`, `studio`, `export-pptx`, `release-pack`. |
| **Quality & Forensics (`harness/`)** | Multi-viewport & **multi-cue semantic beat** Playwright QA (`1920×1080` → `1024×576`), Vietnamese diacritic clipping & WCAG/APCA contrast checks, beat-scoped interaction checks, temporal stillness QA, multi-cue 5-family visual forensics (`HARDWARE_GPU` detection), and offline `file:///` WebGL2 verification. |
| **Optional Production Modules (`0 KB` when unused)** | Apache ECharts, Anime.js, Three.js / Open-3D-Skills explode helper, WebGL2 optical/registered-twin helpers (`CAP-FUS-042`). Blender/UE5 are **NOT** required for normal decks. |

---

## 8-Step Quick Workflow (Humans & Fresh AI Agents)

```bash
# 1. Clone (or unpack portable release cif-slides-v0.2.0-rc.5-portable.zip)
git clone <private-repo-url> cif-slides && cd cif-slides

# 2. Install Node.js (>= 20) dependencies (plus optional Python Playwright for browser QA)
npm ci

# 3. Discover verified capabilities (no full research history reading required — start at AGENTS.md)
node tools/cif.mjs registry --maturity STABLE_CORE

# 4. Initialize a clean project pinned to your own source notes
node tools/cif.mjs init my-deck --from notes.md --profile INTERACTIVE

# 5. Author scenes following AGENTS.md & skills/cif-slides/SKILL.md (Director -> Craft -> Critic)

# 6. Run live Studio preview (Audience + Presenter + Dual-Screen Console)
node tools/cif.mjs studio my-deck --port 4173

# 7. Run multi-cue technical QA, temporal QA, forensics & creative gates
node tools/cif.mjs qa my-deck
node tools/cif.mjs forensics my-deck --micro-strip --crops
node tools/cif.mjs gate my-deck --gate all

# 8. Build air-gap single-file offline presentation (copy dist/<slug>-offline.html anywhere)
node tools/cif.mjs build my-deck
```

Full documentation: [Installation](./docs/INSTALLATION.md) · [Quickstart](./docs/QUICKSTART.md) · [Architecture](./docs/ARCHITECTURE.md) · [Migration](./docs/MIGRATION.md) · [Troubleshooting](./docs/TROUBLESHOOTING.md) · [Research Preservation](./docs/RESEARCH_LINEAGE_AND_PRESERVATION.md) · [Release Strategy](./docs/REPOSITORY_AUDIT_AND_RELEASE_STRATEGY.md).

---

## Running Tests & Release Verification

```bash
# Full automated regression suite (unit, runtime, forensics, freeze integrity, release packaging)
npm test

# Build & verify clean portable framework package (excludes private/research/video archives)
npm run pack:release
npm run verify:release
```

---

## Honest Current Limitations

1. **Pre-`v1.0` Release Candidate:** `v0.2.0-rc.5` does NOT claim `v1.0.0` stability; broader multi-domain clean-agent creative transfer and human audience acceptance remain under active evaluation.
2. **Physical Room Projection (`UNVALIDATED_PHYSICAL_5M`):** Automated QA simulates `1024×576` (`0.64×`), which does not replace inspecting typography on a real physical hall projector.
3. **Human Acceptance Ownership (`GOV-001`):** AI critiques remain `AI_ESTIMATED_REVIEW` and `UNVALIDATED_BY_HUMANS`; only the human Owner may mark a presentation `ACCEPTED`.
4. **Remote CI Pending Push Approval:** `.github/workflows/cif-ci.yml` is verified locally; remote CI runs only after the Owner approves repository destination, privacy, and licence.
