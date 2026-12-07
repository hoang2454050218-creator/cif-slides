# CIF Slides — Composition & Narrative Intelligence (`v0.1.0-rc.5`)

> **Why Zero-Overlap Still Fails (Mandate §5 & §6):** A slide can pass every automated overlap/overflow check, sit on a 12-column grid, and have 45% whitespace — yet still feel like a boring enlarged Word report. Studio-grade art direction choreographs **visual mass, optical gravity, scale shock, tension, and narrative cadence across the whole deck**.

---

## 1. Twelve Composition Patterns (Content-Driven Selection)

Never repeat the same compositional skeleton on two consecutive slides (`NO consecutive header + 2-column split + footer`!).

| # | Composition Pattern | Spatial Anatomy & Optical Center of Gravity | When Content Demands It | Avoid When |
| :-: | :--- | :--- | :--- | :--- |
| **1** | **Full-Bleed Visual Plate** | Edge-to-edge photograph, map, or darkroom render (`100%` stage) with restrained anchored typographic zone | Emotional opening, real-world field context, spatial immersion | Dense numerical comparisons |
| **2** | **Asymmetrical Editorial Spread** | Deliberately unbalanced split (`62/38` or `70/30`) pairing large typographic voice on one side with crisp graphic/elevation plate on the other | Opening thesis + architectural proof, paired contrast | Equal-weight 3-item lists |
| **3** | **Central Object Stage** | Pure unobstructed central hero stage (`55–65%` stage center) for a 3D hardware object, anatomical diagram, or key physical artifact with quiet perimeter callouts | Physical anatomy, 3D exploded views, key product reveal | Abstract financial narratives |
| **4** | **Typographic Manifesto / Pause Beat** | Low-density, massive scale shock (`68–120px` statement or `140px` singular figure), `55%+` intentional negative space, zero sidebar clutter | Dramatic pivot, core insight, memorable takeaway pause between dense data scenes | Multi-variable explanations |
| **5** | **Split Narrative (Light / Dark Polarity)** | Full-height vertical or horizontal polarity split (e.g., dark problem half vs. light resolution half, or vertical photographic bleed vs. crisp paper) | Before vs. After transformation, traditional vs. breakthrough approach | Continuous linear processes |
| **6** | **Data-First Canvas** | Chart/graphic occupies `75%+` of canvas directly on background with **direct annotations on the curve/bars** (no separate disconnected sidebar box!) | Time-series trends, distribution shifts, empirical proof | Single headline KPIs |
| **7** | **Layered Technical Annotation** | Full-width precision schematic (IEC electrical, anatomical cell, architectural section) with calibrated line-weight hierarchy & bottom analytical rail | Causal systems, energy/fluid/signal flow, engineering mechanisms | Narrative opinion pieces |
| **8** | **Horizontal Architectural Timeline** | Strong continuous horizontal spine with uneven rhythmic milestone weight (emphasizing the decision gate, not 3 identical equal boxes) | Phased rollout, historical evolution, 24-hour physiological cycle | Unordered attributes |
| **9** | **Comparative Matrix / Spec Sheet** | Hairline ledger where optical proportion bars live *inside* rows so magnitude jumps out before reading text | CapEx/OpEx comparisons, option trade-offs, clinical cohort tiers | Emotional storytelling |
| **10** | **Cinematic Transition / Scale Zoom** | Shared-element FLIP morph (`data-cif-morph`) physically carrying one anchor number or object across a dramatic polarity or scale shift | Linking Problem magnitude directly into Engineering mechanism or Financial payback | Unrelated topic switches |
| **11** | **Curatorial Gallery Composition** | Asymmetric multi-frame exhibition wall (1 dominant hero specimen + 2 quiet detail crops/plates with staggered baselines) | Material taxonomy, multi-region showcase, design variations | Sequential causal logic |
| **12** | **Interactive Exploration Stage** | Clean live sandbox (DCF sensitivity, 3D cutaway, regime switch) with **keyboard beat-by-beat Presentation Mode** so audience understands the story *without* touching a slider | Boardroom Q&A stress-testing, multi-regime engineering exploration | Static facts where interaction adds noise |

---

## 2. Optical Composition Audit Checklist (Beyond Automated QA)

1. **Visual Center of Gravity**: Does the eye land immediately (within `< 1.5 seconds`) on ONE unmistakable focal point, or do header + left column + right column fight equally?
2. **Active vs. Passive Whitespace**: Does negative space *frame and pressurize* the focal point (active tension), or is it merely leftover empty margin around small content centered in boxes (passive emptiness)?
3. **Projection Scale Discipline (`1600×900` viewed at 5 meters — governed by `PRESENTATION_QUALITY_CONTRACT.md`)**:
   - Body prose: `26–34px` (`>= 22px` compact card floor with explicit rationale).
   - Diagram/chart/axis/3D primary labels: `22–28px` (`18–22px` secondary annotations; `14–18px` source metadata only — never `11–15px` desktop chart text!).
   - Display-to-body ratio: create real scale contrast (`2.4×–4.5×` on hero/pause slides, `1.9×–2.4×` on analytical slides).
4. **Whole-Deck Rhythm Rule (The "Anti-Report" Law)**:
   - Map every slide's **Density** (`Low / Medium / High`), **Polarity** (`Light / Split / Dark`), and **Composition Pattern** (`1–12`).
   - **Hard Principle**: Never place more than **2 medium/high-density analytical slides back-to-back** without a **Low-Density Pause / Monument / Full-Bleed Visual Beat** to reset audience attention.
   - **Hard Principle**: Never repeat the same Composition Pattern on consecutive slides.
   - **Hard Principle**: Every 6–8 slide deck must engineer at least **2–3 unforgettable visual moments** (e.g., an iconic monument stat pivot, a sculptural 3D beat reveal, a stark split polarity showdown, or a direct-annotated data breakthrough).

---

## 3. Narrative Map Schema (Required in `narrative.json` / Pre-Production)

```json
{
  "story_arc": "Tension -> Showdown -> Sculptural Proof -> Mechanism -> Empirical Evidence -> Pause/Impact -> Stress-Test -> Decision",
  "beats": [
    { "scene": 1, "role": "Opening Tension", "composition": "Split Narrative / Monument", "density": "Low-Med", "polarity": "Split", "memorable_moment": true },
    { "scene": 2, "role": "Capital Showdown", "composition": "Typographic Manifesto + Optical Scale", "density": "Low", "polarity": "Dark", "memorable_moment": true },
    { "scene": 3, "role": "Physical Anatomy", "composition": "Central Object Stage (Beat-by-Beat 3D)", "density": "Low-Med", "polarity": "Light", "memorable_moment": true },
    { "scene": 4, "role": "Mechanism", "composition": "Layered Technical Annotation (Full-Width IEC)", "density": "Medium", "polarity": "Light" },
    { "scene": 5, "role": "Empirical Proof", "composition": "Data-First Direct-Annotated Canvas", "density": "Medium", "polarity": "Light" },
    { "scene": 6, "role": "Thermal Climax Pause", "composition": "Typographic Manifesto / Dark Thermal Elevation", "density": "Low", "polarity": "Dark", "memorable_moment": true },
    { "scene": 7, "role": "Financial Trade-off", "composition": "Interactive Exploration Stage (DCF)", "density": "Med-High", "polarity": "Light" },
    { "scene": 8, "role": "Executive Accord", "composition": "Horizontal Architectural Timeline + Decision", "density": "Medium", "polarity": "Split" }
  ]
}
```
