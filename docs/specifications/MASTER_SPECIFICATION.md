# CIF Slides — Consolidated Master Specification & v0.1 Scope Lock

> **Document Status:** Canonical Product & Architecture Specification (Consolidating Founding Mandate + Final Product Directive & v0.1 Workshop Edition Scope Lock)  
> **Version:** `0.1.0-rc.1`

## 1. Product Identity & North Star

**CIF Slides (Creative Intelligence Framework for Presentations)** is an open-source, AI-native presentation intelligence, production, verification, and human-acceptance system.

- **Core Principle:** *Product-first, Design-Intelligence-first, Real-Outputs-first, Beginner-Accessibility-first.*
- **Optimization Goal:** Never optimize for generating the most slides or the flashiest effects. Optimize for helping humans clarify thinking, construct coherent narratives, apply intentional visual craft, preserve factual integrity, and deliver verified presentations suited to their audience.

## 2. Mandatory Core Capabilities (Active in v0.1)

All ten foundational capabilities below are implemented in operational form in v0.1:

1. **Content Intelligence (`intelligence/discovery/content-intelligence.md`)**: Source document comprehension, fact/metric extraction, explicit provenance tagging (`VERIFIED_SOURCE`, `USER_PROVIDED`, `EXPLICIT_ASSUMPTION`), and separation of concise slide visuals from speaker notes and appendices.
2. **Brief & Progressive Discovery (`intelligence/discovery/`)**: Context-aware interviewing that reads user inputs first and adapts depth across `Quick Discovery` (4–6 plain-language questions with AI recommendations and "let AI decide" options), `Professional Discovery`, and opt-in `Advanced Discovery`.
3. **Complexity & Scene Intelligence (`intelligence/scene-selection/`)**: Maps audience goals, time budget, and spatial/data needs to `FAST`, `STANDARD`, or `FLAGSHIP` profiles and selects among 16 scene representation modalities—defaulting to simpler, clearer representations whenever heavy technology adds no explanatory value.
4. **Adaptive Design System (`design-knowledge/color/` & `tokens.css`)**: Synthesizes project-specific semantic tokens, typographic scales, and grid proportions rather than forcing every topic into a fixed corporate template.
5. **Whole-Deck Art Direction & Narrative Intelligence (`intelligence/narrative/` & `intelligence/creative-direction/`)**: 15 narrative structures paired with whole-deck pacing rules (visual rhythm, tension/evidence alternation, layout variety caps) so 8 slides read as one cohesive story rather than 8 disconnected cards.
6. **Vietnamese-First Typography (`design-knowledge/typography-vi/`)**: Verified SIL OFL-1.1 Vietnamese font registry, stacked-diacritic line-height & overflow rules, phrase-aware line breaking, Vietnamese numeral/currency conventions, test corpus, live specimen, and automated headless glyph-clipping detection.
7. **Reference Intelligence (`design-knowledge/reference-intelligence/`)**: Structured design teardowns translating real editorial, academic, strategic, product, and cultural archetypes into actionable layout, type, color, and pacing decisions—including explicit warnings on what *not* to copy.
8. **Asset Intelligence (`design-knowledge/asset-intelligence/`)**: Rules and manifest checks governing vector diagram clarity, focal-point framing, text-over-media contrast scrims, offline integrity, and license provenance.
9. **Presentation Experience Intelligence (`design-knowledge/experience-intelligence/`)**: Viewing-distance legibility floors, classroom projector washout compensation, 3-second focal scan hierarchy, live-speaker pacing vs. async reading modes, and `prefers-reduced-motion` compliance.
10. **Human Taste Calibration & Anti-Generic Design (`design-knowledge/taste-calibration/` & `anti-generic-design/`)**: Explicit 4-tier quality calibration (*Exceptional*, *Good Enough*, *Clean-but-Mediocre*, *Defective / AI Slop*) paired with 17 anti-generic AI design diagnostics.

## 3. Mandatory 10-Step Creative Workflow & Gate Mapping

Every new presentation follows the mandatory workflow unless the user explicitly delegates autonomous mode:

| Step | Gate | Artifact Produced | Gate Rule |
| :--- | :--- | :--- | :--- |
| 1. Read sources & analyze needs | `GATE 0 — DISCOVERY` | Source & Fact Inventory | Never ask questions already answered in source docs |
| 2. Short adaptive interview | `GATE 0 — DISCOVERY` | `brief.json` | Provide concrete recommended defaults |
| 3. Propose 2–3 distinct directions | `GATE 2 — CREATIVE DIRECTION` | `directions/candidates.json` | Must differ in concept, typography, palette & composition—not just background color |
| 4. Build narrative & storyboard | `GATE 1 — NARRATIVE` | `narrative.json` | Define role, message, evidence, slide vs. notes per scene |
| 5. Build representative sample scenes | `GATE 3 — PROTOTYPE ACCEPTANCE` | `directions/prototypes.html` | 2–3 key scenes proving the visual language |
| 6. Confirm direction | `GATE 3 — PROTOTYPE ACCEPTANCE` | Selected direction in `deck.manifest.json` | Block full-deck expansion until user selects or delegates |
| 7. Full-deck production | `GATE 4 — PRODUCTION` | `scenes/*.html`, `tokens.css`, `index.html`, `dist/*-offline.html` | Enforce Content, Number, Vietnamese Type & Whole-Deck Rhythm rules |
| 8. Visual review & technical QA | `GATE 5 & 6 — TECH QA & CRITIC` | `qa/technical-report.json`, `qa/contact-sheet.png`, `qa/creative-review.json` | Must run real headless browser QA; builder cannot self-certify without evidence |
| 9. Scoped refinement | `GATE 4–6 LOOP` | `feedback/*.json`, Before/After diff | Lock approved scenes via SHA-256; zero collateral drift |
| 10. Human acceptance & handoff | `GATE 7 & 8 — ACCEPTANCE & RELEASE` | Verified web + offline bundle + notes | AI **never** sets `ACCEPTED` autonomously; stays `AWAITING_OWNER_ACCEPTANCE` until human sign-off |

## 4. Scope Lock: v0.1 Workshop Edition vs. Future Releases

### Locked IN for v0.1
- Single beginner-friendly skill entrypoint (`cif-slides`) + internal `director`, `craft`, `critic` modules + Chat-Only Lite guide.
- Structured Design Knowledge Base & Intelligence modules (all 10 capabilities above).
- Lightweight zero-dependency web presentation runtime + single-file offline HTML bundler with embedded SIL OFL-1.1 Vietnamese fonts + printable PDF CSS + speaker notes export + optional hybrid PPTX export.
- CIF Slide Studio (`node tools/cif.mjs studio`) with Overview, Direction Compare, Storyboard, Multi-resolution Live Preview, Vietnamese Typography Specimen, Scene Review with Scene Locking & Before/After comparison, JSON Feedback Packet export, and Quality Center.
- Executable Playwright Browser QA Harness (`node tools/cif.mjs qa`) with multi-viewport checks, Vietnamese diacritic clipping detection, contrast audit, interactive state verification, and PNG contact sheets.
- Complete Vietnamese documentation & 30–45 minute 3-slide Workshop package.
- Vertical Slice (with Before/After scoped revision), 4 diverse Reference Presentations (Academic, Strategic Decision, Startup Pitch, Cultural Storytelling), and 1 honest Holdout Benchmark experiment.

### Explicitly DEFERRED to v0.2+ (Not Default Dependencies)
- Blender / GPU pre-rendered 3D video pipelines and heavy Three.js/WebGL scene engines (`FLAGSHIP` extensions).
- Cloud multi-user databases, Docker containers, or hosted SaaS backends.
- Live LLM API key calls directly from the Studio browser UI (Studio saves/exports structured JSON Feedback Packets consumed directly by the user's coding agent).
- Automated promotion of experimental lessons into default rules without human curation.
