# Computational Typography & Vietnamese Projection Safety Patterns (`v0.2.0-rc.1`)

> **Capability IDs:** `CAP-FUS-002`, `CAP-FUS-027`  
> **Origin Evidence:** `VI-TYP-001..008`, `EC-CRP-002`, `EC-CRP-007`, `EC-TEC-003`, `EC-TEC-007`, `KB-FP-TC-02`, `KB-FP-CP-10`, `KB-FP-NK-04`, `KB-FP-NK-06`, `LAB-05`  
> **Principle:** Typography in CIF Slides is spatial architecture—not label-over-image decoration—and must remain razor-sharp at 5-meter classroom projection (`1024×576` `0.64×` scale) across both Vietnamese stacked diacritics and kinetic vector/aperture numerals.

---

## 1. Vietnamese Diacritic & Projection-First Safety Rules (`VI-TYP`)

Vietnamese combines base vowel modifiers (`ă, â, ê, ô, ơ, ư`) with tone marks (`huyền, sắc, hỏi, ngã, nặng`), raising stacked uppercase ascenders (`Ẫ, Ể, Ỗ, Ử, Ắ`) **28–34% above Latin cap-height**.

| Rule | Specification | Why It Matters & Automated Enforcement |
| :--- | :--- | :--- |
| **Display Line-Height Floor** | `--cif-lh-display >= 1.18` (hard lint floor `1.16`; headings `1.20–1.28`; body `1.44–1.56`) | Prevents lower dots (`ạ, ệ, ự, ộ`) on line `N` from colliding with upper tone stacks (`Ẫ, Ử`) on line `N+1`. Checked by `cif lint` (`VI-TYP-001`) and `browser_qa.py`. |
| **Zero Heading Clipping** | Never set `overflow: hidden` directly on `h1, h2, h3, .cif-display, .cif-h1, .cif-h2`; always include `padding-top: 0.06em` | Tight `overflow: hidden` clips upper hooks and tildes on `Ể, Ỗ, Ử`. Animate padded outer wrappers instead (`VI-TYP-002`). |
| **Sentence-Case Labels** | Use natural sentence case in `Be Vietnam Pro` (or matched SIL OFL family from `runtime/fonts/`) for prose, callouts, and chart labels | Long ALL-CAPS Vietnamese strings create dense diacritic noise and slow 5m scanning by ~20%. Reserve uppercase strictly for short `<= 6` word eyebrows with `letter-spacing: 0.06em–0.09em`. |
| **Semantic Line Breaks & `&nbsp;`** | Author explicit `<br>` breaks by clause; bind compound words & number-unit pairs with `&nbsp;` (`1550&nbsp;nm`, `7&nbsp;lớp`, `18,0&nbsp;triệu&nbsp;₫`) | Prevents ugly single-word orphans (`TYP-WRAP-001`) and split numbers/units across lines. |
| **Locale & Tabular Numerals** | In `vi` decks, use comma decimals (`1,55 µm`, `82,5%`) and period thousands (`1.550 nm`); always apply `.cif-num` (`font-variant-numeric: tabular-nums lining-nums`) | Enforced by `NUM-VI-001` in `browser_qa.py`. Never mix English and Vietnamese decimal formats inside one slide. |
| **Role-Based 5m Scale Floors** | `hero-metric >= 80px`, `opening-headline >= 60px`, `standard-headline >= 42px`, `body >= 24px`, `chart-label >= 20px`, SVG `annotation >= 17px` nominal (`>= 12.5px` effective at `1024×576`) | Enforced by `TYP-ROLE-001` and `TYP-SCALE-001`. Note: physical 5m hall legibility remains `UNVALIDATED_PHYSICAL_5M` until inspected on real projector hardware. |

---

## 2. CSS Text-Mask, Clip-Path & Split-Text Guardrails

### 2.1 `background-clip: text` Safe Padding (`>= 24px`)
When applying gradient or photographic fills via `-webkit-background-clip: text; background-clip: text; color: transparent`:
- **Always add `padding: 24px 28px` (minimum `>= 24px` on all sides, compensated by negative margin if needed)** around italic, display serif, or Vietnamese-accented headings.
- **Why:** Chromium paints `background-clip: text` strictly inside the CSS border/padding box; italic overhangs (`f`, `y`, `4`, `7`) and tall Vietnamese stacked accents (`Ẫ`, `Ử`) extend beyond the tight em-box and get sliced flat without `>= 24px` padding.
- **When NOT to use `background-clip: text`:** Never use it for animated zoom/scale photographic apertures (`> 1.3×`) or cross-material wireframe-to-solid transitions—use **Optical Bézier Glyph Extraction** (Section 3) instead.

### 2.2 Banning Slow Horizontal `clip-path` Over Curved Numerals (`KB-FP-NK-04`)
Never animate `clip-path: inset(0 X% 0 0)` slowly across curved digits (`0, 2, 3, 5, 6, 8, 9`) or open letterforms (`O, C, S, A`). Mid-transition `0.1s` frames produce severed crescent shards (`5U`, `LAUR/`, half-`8`). Instead use:
- Baseline or architectural aperture emergence (clean vertical emergence from an explicit structural edge),
- Split-wing separation with clean settle handover (below), or
- Exact Bézier stroke-drafting / aperture casting (Section 3).

### 2.3 Parent-Wrapper Shadow + Atomic `clip-path: none` Handover (`EC-TEC-007`)
When animating split/sheared typography (top half + bottom half converging to `0px` offset):
1. Place any `filter: drop-shadow(...)` on the **unclipped parent wrapper**, never separately on each half (separate shadows double-darken the `50%` seam into a `4px` horizontal scar).
2. The exact frame shear reaches `0px` (`t >= settle`), atomically switch the primary layer to `clipPath = 'none'` and hide the secondary clone (`opacity = '0'`).

### 2.4 Intermediate Optical Draft Readability (`KB-FP-CP-10`)
When an outline/wireframe numeral transitions over textured or midtone photography, never rely on a raw `1.5px` white stroke, cheap neon glow, or rectangular dark box. Combine:
1. Subtle frosted interior draft tint (`~18–24%` alpha),
2. Crisp engraved hairline stroke (`2.4–3.0px`), and
3. Soft feathered local luminance grounding matched to the scene ground (zero rectangular edges).

---

## 3. Optical Bézier Glyph Extraction (`tools/optional/extract_glyphs.py`)

### Why Extract Real Font Bézier Paths?
- **Defeats Chromium Skia SVG `<mask>` Scale Glitches (`KB-FP-NK-06`):** Scaling live DOM/SVG `<text>` inside an SVG `<mask>` triggers Skia tile-wrap artifacts and sub-pixel metric jitter during macro zoom (`2.6× → 1.0×`).
- **Deterministic Vector Precision (`EC-TEC-003`, `KB-FP-TC-02`, `LAB-05`):** Extracting exact quadratic/cubic Bézier outlines from local **SIL OFL-1.1** fonts in `runtime/fonts/` produces pure SVG `<path d="...">` and Canvas2D `Path2D` geometry that:
  - Supports synchronized **Photographic/Wave Aperture (`<clipPath>` or Canvas2D `source-in`) → Precision Stroke Drafting (`stroke-dasharray`) → Solid Monolith Cast**;
  - Runs `100%` offline with zero runtime font-metric shift and zero external dependencies;
  - Keeps SVG viewBox bounds mathematically exact (add `>= 6–10%` stroke-cap padding around `viewBox`).

### Offline Extraction Workflow (`CAP-FUS-027`)
```powershell
python tools/optional/extract_glyphs.py `
  --font runtime/fonts/space-grotesk/space-grotesk-latin-700-normal.woff2 `
  --text "1550" `
  --scale 1.0 `
  --out research/fusion-proofs/creative-transfer-a-quantum-photonics/assets/glyphs-1550.json
```

### Mandatory Accessibility & Licensing Contract
1. **SIL OFL-1.1 Fonts Only:** Only extract outlines from verified licensed fonts in `runtime/fonts/` (or user-licensed project fonts). Record font filename and license in the JSON output metadata.
2. **Accessible Semantic Pairing:** Every decorative/aperture SVG `<path>` glyph cluster MUST include `role="img" aria-label="..."` (or pair with an accessible visible/SR heading) so screen readers and DOM inspections preserve exact semantic text.
3. **Optional Dependency Hygiene:** `extract_glyphs.py` is strictly an offline authoring utility (`OPTIONAL_PRODUCTION_MODULE`). Core `npm test` and standard CSS/DOM presentations never depend on Python `fontTools`.
