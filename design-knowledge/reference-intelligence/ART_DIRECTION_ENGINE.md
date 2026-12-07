# CIF Slides — Art Direction Engine (`v0.1.0-rc.5`)

> **Core Doctrine (Mandate §4 & §17):** CIF Slides must produce **consistency of quality, NEVER uniformity of style**. Warm ivory + `Source Serif 4` + `IBM Plex Sans` is ONE editorial-industrial voice — NOT a house template. Every presentation must earn its visual language from its subject, audience, room context, evidence type, emotional posture, and narrative rhythm.

---

## 1. Pre-Design Art Direction Brief Matrix (Mandatory Before Any Layout)

Before selecting typography, palette, or composition, answer all 9 diagnostic axes:

| Axis | Diagnostic Question | Direct Aesthetic Consequence |
| :--- | :--- | :--- |
| **1. Subject Domain** | Industrial hardware? Cultural heritage? Clinical medicine? Freight corridors? Macroeconomics? | Dictates material metaphors (stone/timber vs. clinical glass vs. steel/copper vs. cartographic grid) |
| **2. Audience** | Investment committee? Hospital clinical board? Architecture jury? Operations directors? Students? | Dictates formality, density tolerance, and projection distance readability |
| **3. Presentation Context** | Large dark auditorium? Bright conference room? 1-on-1 tablet review? Async executive read? | Governs light/dark canvas polarity, role scale (`body 26–34px`, `chart-label 22–28px` per `PRESENTATION_QUALITY_CONTRACT.md`), contrast |
| **4. Persuasion Goal** | Approve capital? Explain mechanism? Shift mental model? Celebrate craft? Resolve trade-off? | Determines whether deck leads with thesis, dramatic tension, empirical proof, or sensory immersion |
| **5. Evidence Modality** | Spatial hardware? Documentary photos? Time-series/macro data? Anatomical pathways? Geographic routes? | Chooses primary visual craft (CAD/PBR 3D, photography, custom vector atlas, boxless charts, maps) |
| **6. Formality Register** | High-ceremony sovereign/board? Pragmatic operational? Intimate curatorial? Bold manifesto? | Tunes typographic weight range, rule thickness, color saturation, and asymmetric tension |
| **7. Emotional Posture** | Quiet authority? Urgent precision? Reverent warmth? Clinical calm? Intellectual electricity? | Shapes pacing, pause-slides, visual scale jumps, and whitespace choreography |
| **8. Narrative Cadence** | Problem→Mechanism→Proof? Chronological evolution? Spatial zoom-in? Comparative showdown? | Prevents 8 consecutive identical slides by assigning distinct compositional rhythms per beat |
| **9. Interaction Necessity** | Does live Q&A genuinely test sensitivity/cutaways/regimes, or is pure static clarity stronger? | Zero fake interactivity; when interactive, support keyboard beat-by-beat Presentation Mode |

---

## 2. Ten Verified Design Language Capabilities (Starting Vocabularies — NOT Rigid Templates)

Systems may blend or invent new languages when the brief warrants it. Never stamp one language onto an alien domain.

| # | Design Language | Signature Visual Grammar & Materiality | Contextual Typography (SIL OFL-1.1) | Color Polarity & Signal Discipline | Ideal Domains | Avoid When |
| :-: | :--- | :--- | :--- | :--- | :--- | :--- |
| **1** | **Swiss Technical Precision** | 12-col mathematical grid, hairline dividers, cartographic elevation maps, strict left-ragged rhythm, high-clarity schematics | Single-family `Inter` or `IBM Plex Sans` (`300/400/500/600`), tight display tracking | Stark archival white `#F8F9FA` or cool steel `#EEF2F6` + deep obsidian `#11161D` + 1 signal cobalt `#1D4ED8` / vermilion `#C83E2B` | Logistics, supply chain, aviation, manufacturing, network systems | Poetic heritage or warm intimate storytelling |
| **2** | **Editorial-Industrial Monograph** | Uncoated paper spreads punctuated by full-bleed mineral-slate architectural plates, machined PBR 3D, IEC line diagrams | `Source Serif 4` (`300/400/italic`) + `IBM Plex Sans` (`400/500`) | Warm ivory `#F7F4EC` + mineral slate `#1E242B` + burnished copper `#9B4D2B` + botanical forest `#235844` | Energy infrastructure, industrial capex, engineering boardrooms | Clinical medicine, youth education, pure consumer brand |
| **3** | **Cultural Heritage Exhibition** | Full-bleed documentary photography, generous gallery quiet (`≥ 40%` breathing room), architectural drafting plates | `Newsreader` or `Lora` (`300/400/italic`) + `Be Vietnam Pro` (`400/500`) | Limewash parchment `#F5EFE4` + aged timber `#2C2119` + terracotta `#964228` + celadon `#4A6356` | Architecture heritage, museums, culinary craft, documentary essays | High-frequency trading, real-time telemetry ops |
| **4** | **Scientific & Medical Atlas** | Pure clinical white canvas, precision anatomical/cellular vector plates, multi-layer physiological timelines, evidence-tier badges | `Noto Sans` or `IBM Plex Sans` (`400/500/600`) for clinical clarity + `Source Serif 4` for thesis anchors | Clinical white `#FFFFFF` + pale ice tint `#F3F7FA` + surgical navy `#133C68` + arterial crimson `#B83227` + teal `#1D6F6E` | Medicine, pharmacology, biology, neuroscience, lab research | Warm lifestyle or nostalgic heritage |
| **5** | **Cinematic Documentary** | Full-bleed edge-to-edge photographic/atmospheric plates, quiet low-density typographic captions, dramatic dark-light pacing | `Newsreader` light display or `Inter` light (`300/400`) with generous leading | Deep photographic charcoal `#121417` + warm bone `#F1EDE4` + muted amber `#C98A4B` (never glowing neon) | Conservation, field journalism, climate impact, film/art direction | Dense multi-table financial filings |
| **6** | **Contemporary Corporate Editorial** | Bold asymmetric magazine grid, thick top structural bar (`4px`), punchy editorial pull-statements, boxless data storytelling | `Manrope` (`400/500/600`) + `Source Serif 4` (editorial contrast) or `Be Vietnam Pro` | Crisp alabaster `#FAF9F6` + ink `#14161A` + executive burgundy `#7D2332` or deep emerald `#145341` | C-suite strategy, M&A, annual shareholder keynotes | Playful classrooms or raw mechanical blueprints |
| **7** | **Data-Driven Economic Report** | Economist / Financial Times / Nikkei rigor: stark white/pale-sand ground, thick top vermilion rule, direct-labeled charts, zero chart junk | `Source Serif 4` (`400/600`) + `Manrope` (`400/500/600` tabular numerals) | Chalk white `#FDFDFB` + slate ink `#14181F` + vermilion `#C02924` + muted steel `#4B637A` + cool gray `#E6E8EC` | Macro-economics, export/trade policy, capital markets, fiscal briefs | Hardware cutaway anatomy |
| **8** | **Architectural & Product Exhibition** | Central sculptural 3D/product hero stage with dramatic lighting, museum-placard metadata, edge-to-edge elevation drawings | `Inter` (`300/400/500`) + `Manrope` (`300/500`) | Matte studio graphite `#16191D` or gallery concrete `#EAEAE6` + brushed aluminum `#A8B0BA` + copper/ochre accent | Consumer hardware, mobility, architectural competitions | Dense regulatory compliance checklists |
| **9** | **High-Impact Educational Narrative** | Step-by-step mental-model reveals, bold memorable visual analogies, clean warm daylight readability, zero cognitive clutter | `Be Vietnam Pro` (`400/500/600`) + `Lora` (story beats) | Clean warm daylight `#FBF9F4` + deep ink `#1C2026` + indigo `#2A4D8F` + warm ochre `#C67A1E` | University lectures, workshops, executive upskilling, STEM explainers | Formal legal/audit disclosures |
| **10** | **Experimental Visual Storytelling** | Radical scale jumps (`160px+` typographic statements), kinetic graphic tension, unconventional grid breaks, synchronized motion arcs | Context-led bold pairing (`Inter` 300/700 or `Space Grotesk` sparingly + `Be Vietnam Pro`) | Strict 2–3 high-contrast studio inks (e.g., cobalt + chalk + vermilion) with deliberate negative-space drama | Design keynotes, creative pitches, cultural festivals, brand launches | Conservative clinical or fiduciary reviews |

---

## 3. Anti-Uniformity Self-Check (Mandatory Gate 2 Filter)

- Would swapping the text onto the previous project's CSS produce an almost identical deck? **If YES → Art Direction FAILED. Re-architect from the subject outward.**
- Are at least 3 distinct visual modalities & 5+ genuinely different compositional structures planned across an 8-slide deck? **If NO → Reject before building Scene 1.**


---

## 5. Contextual Exemplar — Quiet Precision & Anti-Overfitting Guard (`v0.2.0-rc.5`)

> **Anti-Overfitting Rule:** Never make future presentations clone the RC4 rice-drying flagship. Warm archival limestone (`#F3F0EA`), dark photographic compositions (`#0D0E10`), `Newsreader` + `Be Vietnam Pro`, `<= 28` stage words/beat, Financial Times editorial restraint, and three-phase optical transitions are **ONE contextual design pattern** (ideal for quiet scientific documentary stages), **NOT** universal framework constraints.

- **When to Use Quiet Editorial / Documentary Restraint:** Scientific mechanisms, heritage exhibitions, keynote storytelling, or macro/photographic proofs where sparse copy (`<= 28` words/beat), hairline dividers, and tonal shifts from dark optical plates to warm `#F3F0EA` limestone heighten comprehension.
- **When to Diverge Boldly (Equal First-Class CIF Citizens):**
  - **B2B Commercial / SaaS / Enterprise Pitches (e.g., decision decks, product walkthroughs):** High-key crisp white/slate or bold brand-studio identities, structured comparison matrices, higher analytical information density with scannable hierarchy, live interactive scenario toggles (`CIFInteract`), and crisp direct cuts or spatial focus shifts.
  - **Financial / Economic / Board Reports:** Structured multi-series ECharts/SVG comparisons, higher table/data density with `.cif-num` tabular alignment, stark daylight grounds, and executive takeaway headlines.
  - **Technical / Systems / Engineering Architectures:** Swiss technical grids, `Inter`/`IBM Plex Sans`, schematic SVG/Canvas/WebGL2 cutaways or optional Three.js models, and purposeful interactive state inspection.
- **What Always Stays Strict Across Every Style:** Source integrity (`DATA-GROUND-001`), Vietnamese diacritic clarity (`VI-TYP-001..003`), WCAG/APCA contrast, zero broken assets or clipping, and non-plastic visual craft (`CRIT-ORDINARY-001` — no neon glows, generic filler badges, or accidental WordArt).
