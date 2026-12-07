# Scene & Complexity Intelligence — Modality Decision Framework

## 1. Production Profiles (`FAST` / `STANDARD` / `FLAGSHIP`)

Profiles govern **engineering cost, interaction depth, and QA scope**—never artistic worth:

| Profile | Target User / Scenario | Typical Tech Stack | Allowed Modalities | Default QA Scope |
| :--- | :--- | :--- | :--- | :--- |
| **`FAST`** | Workshop students, lecturers, rapid internal proposals (30–45 min turnaround) | Portable HTML/CSS + clean inline SVG charts, zero custom JS required per slide | Typography, Hero Number, 2D SVG Chart, Diagram, Comparison, Table, Timeline | Lint + 2 viewports + Vietnamese diacritic & contrast check + Offline bundle |
| **`STANDARD`** | Founders, consultants, researchers, board decisions, cultural storytelling | Portable HTML/CSS + bespoke SVG visualizations + purposeful 2D motion + live vanilla JS interactive calculators/toggles | All `FAST` modalities + Interactive Data / Sensitivity Sliders, Multi-state Product Walkthroughs, Editorial Illustration | Full multi-viewport QA + interactive state mutation test + Dual-axis review |
| **`FLAGSHIP`** | High-stakes keynotes, spatial hardware/architecture showcases (v0.2+ advanced extensions) | `STANDARD` + optional WebGL/Three.js or pre-rendered video scenes with mandatory static fallback | All `STANDARD` modalities + Spatial 3D, Pre-rendered Cinematic Video, Physics Simulation | Full QA + frame/playback lifecycle + WebGL context-loss & reduced-motion fallback |

---

## 2. The 10-Question Scene Modality Filter

Before choosing how to build a scene, evaluate:
1. What exact mental model or relationship must the viewer grasp?
2. Which 2D or spatial representation encodes that relationship with minimum distortion?
3. Does user input (slider/toggle) reveal trade-offs that a static chart hides?
4. Is genuine 3D spatial geometry involved (e.g., mechanical assembly, urban massing), or is it 2D tabular data?
5. Does motion clarify sequence/causality, or merely decorate entrance?
6. Is documentary photography/primary evidence more credible here than synthetic illustration?
7. Does cognitive gain justify production complexity?
8. Would a simpler modality achieve ≥95% of the communication value?
9. Will it run at 60fps on a modest classroom laptop and remain legible on a washed-out projector?
10. What renders if JS is disabled, `prefers-reduced-motion` is active, or offline mode is used?

---

## 3. Modality Selection Matrix (16 Modalities)

| Modality | Choose When... | Reject When... | Mandatory Fallback / Guardrail |
| :--- | :--- | :--- | :--- |
| **1. Typography / Statement** | Reframing a core thesis, manifesto, or chapter pivot | Hiding lack of evidence behind vague slogans | Vietnamese `text-wrap: balance` + `--cif-lh-display >= 1.18` |
| **2. Hero Metric** | One decisive number anchors the argument | Displaying 6 competing giant numbers on one slide | Must include unit, baseline/delta, timeframe, and source |
| **3. 2D Chart (SVG)** | Comparing magnitudes, trends, distributions, or deltas | Faking trends with unlabelled decorative sparklines | Zero-baseline for bars; direct data labels preferred over distant legends |
| **4. Structured Diagram** | Explaining system architecture, causal loops, or taxonomy | Drawing 25 tiny boxes unreadable from 4 meters | Max 7–9 primary nodes per slide; crisp directional arrows |
| **5. Timeline / Roadmap** | Sequencing milestones, historical eras, or rollout phases | Listing undated tasks | Clear time scale + milestone verification criteria |
| **6. Photography** | Grounding human, physical, architectural, or field reality | Generic handshake/laptop stock clichés | Verified license + contrast scrim if text overlays |
| **7. Bespoke Illustration (SVG)** | Explaining craft layers, botanical/scientific cross-sections, metaphors | Low-coherence AI clipart styles mixed randomly | Cohesive stroke weight & palette tied to `tokens.css` |
| **8. Map / Spatial 2D** | Regional logistics, microclimate corridors, market rollouts | Decorative world map background behind unrelated bullets | Clear region labels + legend + scale context |
| **9. Interactive Data / Calculator** | Board Q&A ("What if utilization drops to 65%?") | Adding dead tabs or sliders that change trivial labels | Default initial state must already tell a complete story when printed to PDF! |
| **10. Simulation** | Teaching dynamic equilibrium, queueing, or compounding | Simple linear comparison solvable by 2 bars | Reset button + keyboard-accessible `<input>` controls |
| **11. Product Demonstration** | Showing real workflow states & telemetry clarity | Fake window chrome with non-working buttons | Real state switcher or annotated high-signal workflow steps |
| **12. Motion Graphics (2D)** | Highlighting progressive disclosure or state change | Continuous looping distractions while speaker talks | Instant state snap under `prefers-reduced-motion` |
| **13. 2.5D Layered Depth** | Showing physical strata (e.g., lacquerware layers, PCB stack) | Gratuitous CSS perspective tilt on data tables | Isometric/layered SVG clarity without text distortion |
| **14. Pre-rendered Video** | Atmospheric opening or recorded lab/hardware capture | Turning text slides into unskippable MP4s | Poster frame + pause on slide exit + offline asset check |
| **15. Pre-rendered 3D** | Complex ray-traced lighting/camera path without client GPU risk | Simple conceptual diagrams | High-contrast poster fallback (`FLAGSHIP` opt-in) |
| **16. Real-time 3D (WebGL)** | Live user-controlled spatial inspection of 3D geometry | 3D pie/bar charts (strictly forbidden — distorts perception!) | Static SVG/PNG fallback on WebGL context loss (`FLAGSHIP` opt-in) |
