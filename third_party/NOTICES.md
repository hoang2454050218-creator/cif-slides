# Third-Party Open-Source Notices, Font Licences & Redistribution Audit (`v0.2.0-rc.4`)

CIF Slides strictly honors all upstream open-source licences, copyright attributions, and private intellectual property boundaries.

## 1. Bundled Runtime & CLI Dependencies

| Component | Upstream Package / Repo | Version / Commit | Licence | Redistribution in Portable Release | Verification / Licence File |
| :--- | :--- | :---: | :---: | :---: | :--- |
| **Apache ECharts** | `apache/echarts` (`echarts`) | `6.1.0` | **Apache-2.0** | Permitted (opt-in addon `runtime/addons/echarts.min.js`) | `third_party/echarts-LICENSE` |
| **Anime.js** | `juliangarnier/anime` (`animejs`) | `4.5.0` | **MIT** | Permitted (opt-in addon `runtime/addons/anime.umd.min.js`) | `third_party/animejs-LICENSE.md` |
| **Three.js** | `mrdoob/three.js` (`three`) | `0.187.0` | **MIT** | Permitted (opt-in addon `runtime/addons/cif-three-explode.min.js`) | `third_party/three-LICENSE` |
| **Open 3D Skills** | `Moh4696/open-3d-skills` | `53beb89` | **MIT** | Permitted (opt-in helper `third_party/open-3d-skills/explode.js`) | `third_party/open-3d-skills/LICENSE` |
| **PptxGenJS** | `gitbrent/PptxGenJS` (`pptxgenjs`) | `4.0.1` | **MIT** | Installed via `npm ci` (optional `.pptx` exporter) | `node_modules/pptxgenjs/LICENSE` |
| **Playwright** | `microsoft/playwright` | Host Python | **Apache-2.0** | Installed separately by user/CI for headless QA (`harness/`) | Upstream PyPI / Apache-2.0 |
| **Adapted Patterns** | `open-slide` (`69e72aa`), `Reveal.js` (`e240e17`), `frontend-slides` (`9906a34`), `slide-design-skill` (`5e87d8a`), `web-design-studio` (`674f211`) | MIT | **MIT** | Principle & WAAPI/FLIP concepts adapted with attribution | Preserved in `runtime/` & `design-knowledge/` |

## 2. Bundled Offline Font Subsets (`runtime/fonts/` — ALL 11 Families Verified SIL OFL-1.1)

Every bundled typeface includes complete `vietnamese`, `latin-ext`, and `latin` `.woff2` subsets with its original `LICENSE` file intact inside its directory. Redistribution and single-file offline embedding are expressly permitted under **SIL Open Font License 1.1**:

| Family ID | CSS Family Name | Source Package | Weights Bundled | Licence File |
| :--- | :--- | :--- | :--- | :--- |
| `be-vietnam-pro` | Be Vietnam Pro | `@fontsource/be-vietnam-pro@5.3.0` | `300, 400, 400i, 500, 600, 700, 800` | `runtime/fonts/be-vietnam-pro/LICENSE` |
| `ibm-plex-sans` | IBM Plex Sans | `@fontsource/ibm-plex-sans@5.3.0` | `300, 400, 400i, 500, 600, 700` | `runtime/fonts/ibm-plex-sans/LICENSE` |
| `inter` | Inter | `@fontsource/inter@5.3.0` | `300, 400, 400i, 500, 600, 700` | `runtime/fonts/inter/LICENSE` |
| `jetbrains-mono` | JetBrains Mono | `@fontsource/jetbrains-mono@5.3.0` | `400, 500, 700` | `runtime/fonts/jetbrains-mono/LICENSE` |
| `lora` | Lora | `@fontsource/lora@5.3.0` | `400, 400i, 500, 600, 700, 700i` | `runtime/fonts/lora/LICENSE` |
| `manrope` | Manrope | `@fontsource/manrope@5.3.0` | `300, 400, 500, 600, 700` | `runtime/fonts/manrope/LICENSE` |
| `newsreader` | Newsreader | `@fontsource/newsreader@5.3.0` | `300, 400, 400i, 500, 600` | `runtime/fonts/newsreader/LICENSE` |
| `noto-sans` | Noto Sans | `@fontsource/noto-sans@5.3.0` | `300, 400, 400i, 500, 600, 700` | `runtime/fonts/noto-sans/LICENSE` |
| `noto-serif` | Noto Serif | `@fontsource/noto-serif@5.3.0` | `400, 400i, 600, 700` | `runtime/fonts/noto-serif/LICENSE` |
| `source-serif-4` | Source Serif 4 | `@fontsource/source-serif-4@5.3.1` | `300, 400, 400i, 500, 600, 700` | `runtime/fonts/source-serif-4/LICENSE` |
| `space-grotesk` | Space Grotesk | `@fontsource/space-grotesk@5.3.0` | `400, 500, 600, 700` | `runtime/fonts/space-grotesk/LICENSE` |

## 3. Media, 3D Assets & Private IP Exclusion Policy

- **Excluded from Release Packages (`tools/build-release-package.mjs`):** Customer/commercial decks (`projects/nexquote-*`, VYLT materials), Owner private aesthetic preferences (`design-knowledge/owner-profile/**`), Maersk brand/world assets, heavy experimental `.glb`/`.blend`/Unreal assets, and `.webm`/`.mp4` research recordings are **strictly excluded** from `releases/cif-slides-v0.2.0-rc.4-portable.zip`.
- **Constructed Research Demo Plates:** Any AI-generated visual plates retained inside local research archives are tagged `CONCEPTUAL_RECONSTRUCTION` (`not_documentary_evidence: true`) in `assets/provenance.json` and are NOT shipped in the minimal core release package.
- **No Unverified Third-Party Stock Media:** Zero unattributed copyrighted photographs or commercial stock packs are included in the CIF release distribution.
