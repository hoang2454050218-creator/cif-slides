# CIF Slides — Visual Reference Atlas & Production Translation Rules

> **Mandate (Creative Recovery §3):** Reference Intelligence must analyze real-world presentation, keynote, editorial, information-design, and cultural benchmarks across 11 visual dimensions and translate them directly into **enforceable production decisions**—never copy proprietary assets, and never stop at abstract prose.

---

## 1. Root-Cause Autopsy of `v0.1.0-rc.1` ("Report-Box Syndrome")

Visual inspection of our `rc.1` screenshots exposed six systematic creative failures despite `50/50` technical scores:
1. **Uniform Chrome Skeleton**: Every slide repeated `top mono eyebrow` + `medium h1` + `bordered .cif-panel rectangles` + `bottom border-top footer`, making a 6-slide presentation look like 6 pages of an internal audit form.
2. **Absence of Real Imagery & Materiality**: Zero photography, zero surface texture, and primitive geometric `<rect>/<ellipse>` diagrams in place of rich visual storytelling.
3. **Compressed Scale Contrast (`2.4:1` instead of `6:1–10:1`)**: Headings sat at `46–54px` above `18px` body text inside padded boxes, leaving no monumental focal point for a viewer sitting 6 meters away.
4. **Box Addiction**: Putting every paragraph, metric, and chart inside a `1px solid` rectangle fragmented negative space into narrow gutters instead of open architectural fields.
5. **Flat Whole-Deck Pacing**: Every slide carried roughly identical visual weight and text density—no immersive full-bleed opening, no quiet emotional pause, no dramatic climax.
6. **Concept Cards Instead of Real 16:9 Prototypes**: Candidate A/B/C comparison showed 3 small summary cards rather than actual `1600×900` rendered slides on the same brief.

---

## 2. Five Canonical Reference Systems (11-Dimension Analysis)

### Reference 01 — Apple Keynote (Single-Stat Monumentalism & Asymmetric Bento)
- **Source Domain:** Apple WWDC & Hardware Keynotes (Public presentation design canon).
- **11-Dimension Analysis:**
  1. *Visual hierarchy:* Single dominant hero per slide (one `120–160px` figure, one dramatic product photograph, or one crisp Bento overview)—200ms eye lock.
  2. *Composition:* Either pure optical center-weight (Single Stat) or asymmetric multi-span Bento (`2×2` hero cell anchored by `1×1` satellite cells—never 3 identical columns).
  3. *Typography scale:* Extreme `6:1` to `9:1` jump (`128px` hero figure vs. `22px` supporting phrase; single sans family varied by weight and luminance).
  4. *Image placement:* Full-bleed edge-to-edge hardware photography emerging from deep black/charcoal void, or precision cropped macro detail.
  5. *Color relationships:* 85% obsidian/neutral canvas, crisp white primary ink, one high-purity signal color reserved exclusively for the active delta.
  6. *Negative space:* `55%–75%` open background; zero decorative header bars or running footers on impact slides.
  7. *Narrative role:* `Opening`, `Climax`, `Contrast` (Single Stat), and `Resolution` ecosystem summary (Bento).
  8. *Visual rhythm:* Alternates stark 6-word billboard slides with structured technical proof slides.
  9. *Information density:* Ultra-low on Single Stat (`≤ 18` words); curated high-chunking on Bento (`5–6` uneven cells, `< 8` words per cell).
  10. *Emotional impact:* Inevitability, engineering confidence, calm authority.
  11. *Contextual appropriateness:* Product launches, startup pitches (`ref-c`), decisive executive hooks—inappropriate for nuanced multi-caveat academic methodology slides.
- **Direct CIF Production Rule (`REF-APPLE`):** Strip running headers/footers on `Opening` and `Climax` scenes; scale true hero numbers to `96px–144px` without surrounding card borders.

---

### Reference 02 — Financial Times (`FT`) Visual Journalism (John Burn-Murdoch / Alan Smith)
- **Source Domain:** Financial Times Data Journalism & *Visual Vocabulary* (Public editorial graphics canon).
- **11-Dimension Analysis:**
  1. *Visual hierarchy:* `Narrative Takeaway Headline` → `Unit/Scope Subtitle` → `Highlighted Primary Data Series` → `In-Canvas Causal Annotation` → `Muted Baseline Series` → `Compact Source Line`.
  2. *Composition:* **Boxless canvas**—the chart sits directly on the warm paper background (`#FFF1E5` / `#F7F3EB`) anchored by a crisp top-left `3px` accent rule (`64px` wide), zero outer card border.
  3. *Typography scale:* Authoritative editorial serif headline (`38–46px`) paired with clean grotesk axis/annotation copy (`16–18px`) and tabular numerals.
  4. *Image placement:* Data geometry *is* the primary image; optional small contextual inset never competes with axes.
  5. *Color relationships:* Warm tinted paper prevents projector glare; 80% of comparison series are muted slate/taupe so the 1 focal series (deep crimson, marine blue, or emerald) commands immediate attention.
  6. *Negative space:* Generous breathing room around direct end-of-line labels and callout arrows; gridlines reduced to faint `1px` hairlines.
  7. *Narrative role:* `Evidence`, `Contrast`, `Discovery`.
  8. *Visual rhythm:* Slows the viewer down for 45–60 seconds of rewarding analytical comprehension after an emotional hook.
  9. *Information density:* High *data* density, low *chrome* density (zero legend boxes, zero border boxes).
  10. *Emotional impact:* Intellectual honesty, journalistic rigor, anti-hype credibility.
  11. *Contextual appropriateness:* Empirical research (`ref-a`), board capital allocation (`ref-b`), policy/healthcare holdouts.
- **Direct CIF Production Rule (`REF-FT`):** Data slides must remove outer `.cif-panel` boxes around charts, place series labels directly at line/bar endpoints, mute non-focal series, and include at least 1 in-chart arrow/threshold annotation explaining *why* an inflection occurs.

---

### Reference 03 — Pentagram & Ordinary People (Architectural Grid Tension & Scale)
- **Source Domain:** Pentagram editorial monographs & Ordinary People (Seoul) exhibition/cultural identities.
- **11-Dimension Analysis:**
  1. *Visual hierarchy:* Massive structural display typography (`68–92px`) locked to strict vertical plumb lines juxtaposed against crisp `14px` micro-index metadata.
  2. *Composition:* Asymmetric `4:8`, `5:7`, or full-bleed `50/50` edge-to-edge split where photography bleeds to 3 canvas edges (`top`, `bottom`, `right` or `left`) while typography occupies an open paper field.
  3. *Typography scale:* Deliberate contrast between monumental headlines and restrained, narrow-measure (`38–48ch`) body columns.
  4. *Image placement:* Edge-bleed architectural crops—never floating small thumbnails with `16px` padding inside rounded cards.
  5. *Color relationships:* Stark tonal contrast (warm stone vs. deep ink, or vermilion block vs. raw ivory).
  6. *Negative space:* Asymmetric structural voids (e.g., leaving bottom-left 4 columns intentionally empty beneath a bold section index).
  7. *Narrative role:* `Immersion`, `Problem`, `Chapter / Emotional beat`.
  8. *Visual rhythm:* Creates spatial drama when transitioning from a 50% right-bleed photo slide to an open full-canvas diagram.
  9. *Information density:* Low-to-moderate; prioritizes spatial clarity and photographic presence.
  10. *Emotional impact:* Curatorial intelligence, editorial prestige.
  11. *Contextual appropriateness:* Academic openings, architectural/urban studies, cultural storytelling, strategic framing.
- **Direct CIF Production Rule (`REF-PENTAGRAM`):** Every deck `>= 5` slides must use at least two **edge-bleed (`padding: 0` on photo edge)** image-led or split-bleed compositions rather than keeping `84px` margins around every element.

---

### Reference 04 — Studio Dumbar & Stripe Sessions (Precision Diagramming & Web Motion)
- **Source Domain:** Studio Dumbar kinetic systems & Stripe Sessions technical keynotes.
- **11-Dimension Analysis:**
  1. *Visual hierarchy:* Clean system flow from left-to-right or bottom-to-top with subtle luminance elevation on the active processing stage.
  2. *Composition:* Layered architectural diagrams using fine hairlines, subtle directional gradients, isometric/cross-sectional depth, and crisp badges—never crude flat rectangles.
  3. *Typography scale:* Technical grotesk (`Space Grotesk` / `Be Vietnam Pro`) + precision monospace (`JetBrains Mono`) callouts.
  4. *Image placement:* Integrated hardware/product cutouts or cross-sectional vector art anchored to real physical scale.
  5. *Color relationships:* Controlled tonal steps (`#0B0F14` → `#131B24` → `#1D2836`) with surgical signal highlights.
  6. *Negative space:* Generous dark or light stage around system diagrams so flow arrows never feel cramped.
  7. *Narrative role:* `Explanation`, `Discovery`, `Interactive Simulation`.
  8. *Visual rhythm:* Uses progressive step reveals (`data-step="1..3"`) and shared-element transitions so complex mechanisms unfold one beat at a time.
  9. *Information density:* Structured multi-layer technical clarity.
  10. *Emotional impact:* Craftsmanship, precision engineering.
  11. *Contextual appropriateness:* System architecture (`ref-c`), scientific radiative transfer cross-sections (`ref-a`), logistics networks (`ref-b`).
- **Direct CIF Production Rule (`REF-STRIPE`):** Diagrams must show physical/operational geometry (cross-sections, layered strata, signal paths, scale bars) and support web-native progressive step disclosure (`data-step`).

---

### Reference 05 — Rice Creative & Contemporary Vietnamese Cultural Monographs
- **Source Domain:** Rice Creative (HCMC) heritage branding/editorial work & *Mỹ thuật Đông Dương* exhibition catalogs.
- **11-Dimension Analysis:**
  1. *Visual hierarchy:* Poetic Vietnamese serif headlines (`Lora` / `Noto Serif`) with sculpted phrase line-breaks (`<br>` by semantic clause) paired with tactile macro photography.
  2. *Composition:* Museum-wall proportions—large uninterrupted artwork/material detail alongside quiet curatorial wall-label captions.
  3. *Typography scale:* Refined contrast between large italic/roman serif (`56–78px`), small tracked uppercase catalog numbers (`13px`), and calm `18px` prose.
  4. *Image placement:* Full-bleed atmospheric immersion or framed museum plate with generous mat margins.
  5. *Color relationships:* Derived from authentic Vietnamese physical pigments (*sơn then* `#140E0C`, *chu sa* `#B83A24`, *vàng quỳ* `#D8A85B`, *giấy dó* `#F4EFE4`).
  6. *Negative space:* Meditative silence; lets material texture speak without bullet-list clutter.
  7. *Narrative role:* `Opening`, `Immersion`, `Emotional beat`, `Finale`.
  8. *Visual rhythm:* Unhurried, contemplative cadence.
  9. *Information density:* Low text count per slide; deep rich visual texture.
  10. *Emotional impact:* Cultural pride, tactile intimacy, timelessness.
  11. *Contextual appropriateness:* Cultural, artistic, heritage, culinary, and architectural storytelling (`ref-d`).
- **Direct CIF Production Rule (`REF-VN-MONOGRAPH`):** Break Vietnamese display titles manually or semantically by meaning clusters (`cụm ý`), tune `line-height` per font & size (`1.16` at `72px` vs `1.26` at `36px`), and ground heritage subjects in real material imagery rather than corporate cards.

---

## 3. RC.9 Extended Cross-Disciplinary Excellence Corpus (Beyond Slide Decks)

### Reference 06 — Bartosz Ciechanowski Interactive Physics & Mechanism Explainers (`ciechanow.ski`)
- **Why creatively valuable:** Makes invisible physical laws (sound waves, optics, mechanical escapements) immediately intuitive to non-specialists without dumbing down the math.
- **First eye-lock (`200ms`):** The tactile, shaded physical mechanism or live wave field itself—never a wall of bullet points.
- **Typography & scale:** Calm, unpretentious editorial body paired with crisp tabular readouts bound directly to physical parameters.
- **Visual asset method:** Custom WebGL / Canvas physical simulations coupled 1:1 with interactive parameter scrubbers (frequency, tension, phase) and optional user-triggered Web Audio feedback.
- **Motion & continuity:** **Agency over passive animation**—every slider drag mutates geometry, wave nodes, and sound simultaneously so cause-and-effect is felt, not merely asserted.
- **What NOT to copy:** Long vertical blog-scroll essays on live projection slides; keep stage text concise and let the interactive model dominate 60%+ of the canvas.
- **Reusable CIF Principle (`REF-CIECHANOWSKI`):** Whenever explaining a physical, acoustic, hydrological, or algorithmic law on `STANDARD`/`FLAGSHIP`, couple the physical anatomy directly to an interactive parameter simulation (and Web Audio when acoustic) rather than showing static formulas.

### Reference 07 — NYT Upshot / Reuters Graphics / National Geographic Cartography
- **Why creatively valuable:** Transforms geographic and environmental arguments into unmistakable spatial stories with real coastline, river-meander, and elevation fidelity.
- **First eye-lock (`200ms`):** Authentic hydrographic/topographic relief with one high-contrast focal corridor (e.g., Sông Tiền & Sông Hậu branching toward nine estuarine mouths).
- **Visual asset method:** Multi-layer accurate geographic vector paths (coastlines, basin boundaries, floodplains, distributaries) or shaded relief plates with crisp leader-line annotations—**never** crude 8-vertex polygons.
- **What NOT to copy:** Tiny 9px newspaper map labels; scale key geographic pins to `>=20px` for room projection and move secondary towns to progressive steps.
- **Reusable CIF Principle (`REF-CARTOGRAPHY`):** Geographic claims require recognizable, geographically faithful coastlines/hydrography (`>=40` coordinate vertices or verified map plate) locked via `[data-cif-lock-hold]` while flow/sediment deltas animate cleanly on top.

### Reference 08 — V&A / Topkapı Sarayı / Musée Guimet Curatorial Exhibition Monographs
- **Why creatively valuable:** Elevates historical and cultural artifacts into luminous, tactile presences worthy of museum contemplation.
- **First eye-lock (`200ms`):** Chiaroscuro side-lit artifact photography/illustration revealing real surface materiality (cobalt underglaze brushwork, crackle *men rạn*, rosewood grain, buffalo-horn sheen) emerging from a deep curatorial backdrop.
- **Image-text relationship:** Asymmetric `52/48` or full-bleed object framing where macro material callouts point to real physical details, accompanied by disciplined curatorial provenance (date, artisan, dimensions, collection) and **zero** layout meta-commentary.
- **What NOT to copy:** Tiny glass-case placards or flat clip-art silhouettes.
- **Reusable CIF Principle (`REF-MUSEUM-OBJECT`):** Never represent a cultural treasure, instrument, or physical product with primitive geometric SVG shapes; produce or source a high-craft studio/curatorial hero asset and inspect it at 100% scale (`Hero Asset Quality Gate 6.2`).

### Reference 09 — The Pudding & Our World in Data Visual Essays
- **Why creatively valuable:** Turns abstract macro numbers (`75.740 ha`, `1,9 triệu nơ-ron/phút`) into visceral human-scale comprehension before revealing aggregate charts.
- **Motion & comprehension:** Progressive zoom from a single human/unit anchor (`1` minute, `1` hectare, `1` string) out to the system total, with explicit methodological/model disclosures integrated naturally as quiet editorial footnotes.
- **What NOT to copy:** Over-crowded scrollytelling controls that require precision mouse-hovering during a live talk.
- **Reusable CIF Principle (`REF-PUDDING-DATA`):** Pair monumental numbers with concrete physical/visual context (e.g., core/buffer/transition biosphere rings or biological scale comparison), never stranding a giant number on an empty colored rectangle without context.

### Reference 10 — Linear & Stripe Product Experience Choreography
- **Why creatively valuable:** Achieves whole-deck narrative flow where scenes feel like camera moves around one coherent world rather than separate PowerPoint slides.
- **Scene continuity:** A single hero object introduced in Scene 01 transforms purposefully into an anatomical cutaway in Scene 02, a live interactive lab in Scene 03, and a quantitative proof in Scene 04, punctuated by intentional stillness before the closing decision.
- **What NOT to copy:** Gratuitous neon dark-mode glow on daytime medical, agricultural, or educational topics.
- **Reusable CIF Principle (`REF-CONTINUOUS-WORLD`):** Design a **Persistent Visual Protagonist** across adjacent acts so transitions carry semantic object continuity rather than arbitrary slide wipes.
