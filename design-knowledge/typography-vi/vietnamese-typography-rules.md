# Vietnamese-First Typography Rules (`VI-TYP-*`)

> Vietnamese orthography places both vowel modifiers (`ă, â, ê, ô, ơ, ư`) and tone marks (`huyền, sắc, hỏi, ngã, nặng`) above and below base letters. Treating Vietnamese like ASCII English is the #1 visual defect in AI-generated Vietnamese slides.

## Structured Rule Specifications

### `VI-TYP-001` — Stacked-Diacritic Line-Height Floor (`HARD_RULE`)
- **Purpose:** Prevent collision between descenders/under-dots (`ạ, ệ, ự, ộ`) of line $N$ and tall stacked uppercase/lowercase diacritics (`Ẫ, Ệ, Ử, Ỗ, Ắ`) of line $N+1$.
- **Condition:** All Vietnamese (`vi`, `vi-en`) headings and multi-line text blocks.
- **Design Rationale:** Stacked Vietnamese ascenders rise up to 28–34% above cap-height. Western brutalist `line-height: 0.95–1.08` causes upper tones to crash into the line above.
- **Good Example:** `.cif-display { line-height: 1.22; padding-top: 0.06em; }`
- **Bad Example:** `h1 { font-size: 72px; line-height: 1.0; overflow: hidden; }`
- **Valid Exceptions:** Single-line ASCII-only numeric callouts (`71,4%`).
- **Evaluation & Automation:** Enforced statically in `cif lint` (`tokens.css` floor `>= 1.16`) and geometrically in `harness/browser_qa.py`.

### `VI-TYP-002` — Zero Heading Ascender Clipping (`HARD_RULE`)
- **Purpose:** Ensure `overflow: hidden` containers never slice off the top hook/tilde of `Ẫ, Ể, Ỗ, Ử`.
- **Condition:** All `h1, h2, h3, .cif-display, .cif-h1, .cif-h2` elements.
- **Good Example:** Keep `overflow: visible` on text elements; animate opacity/translate on padded outer blocks.
- **Bad Example:** Masked line-reveal wrappers with tight `height: 1em; overflow: hidden`.
- **Evaluation & Automation:** Checked in `browser_qa.py` by inspecting computed `overflowY` + scrollHeight/clientHeight deltas on Vietnamese headings.

### `VI-TYP-003` — Complete Vietnamese Glyph Coverage (`HARD_RULE`)
- **Purpose:** Prevent ransom-note mid-word fallback where `Đ`, `ư`, `ơ`, or `ệ` renders in system Arial/Times while surrounding letters render in a geometric display font.
- **Condition:** Every font declared in `deck.manifest.json`.
- **Good Example:** Pairing `Be Vietnam Pro` + `Lora` + `JetBrains Mono` with explicit `U+1EA0-1EF9` and `U+20AB` (`₫`) `.woff2` subsets.
- **Bad Example:** Loading a Latin-only Google Font without `&subset=vietnamese`.

### `VI-TYP-004` — Uppercase Restraint & Tracking (`STRONG_DEFAULT`)
- **Purpose:** Maintain rapid word-shape recognition for Vietnamese words rich in diacritics.
- **Condition:** Eyebrows, labels, table headers, and titles.
- **Rationale:** Long all-caps Vietnamese sentences (`CHUYỂN ĐỔI HỆ THỐNG CHUỖI CUNG ỨNG LẠNH ĐỒNG BẰNG SÔNG CỬU LONG`) create dense diacritic clutter and slow reading by ~20%.
- **Good Example:** Use ALL CAPS only for short eyebrows (`≤ 6–8` words) with `letter-spacing: 0.06em–0.09em` and `line-height >= 1.4`. Keep main headlines in sentence case (`Chuyển đổi chuỗi cung ứng lạnh...`), capitalizing proper nouns only (`Đồng bằng sông Cửu Long`, `TP.HCM`).
- **Bad Example:** 3-line all-caps display headline with negative tracking (`-0.04em`).

### `VI-TYP-005` — Phrase-Aware Semantic Line Breaking (`STRONG_DEFAULT`)
- **Purpose:** Avoid splitting two-syllable Vietnamese compound words awkwardly across lines (e.g., stranding `trường` alone on line 2 of `môi trường`, or breaking `18,0` from `triệu ₫`).
- **Good Example:** Apply `text-wrap: balance` on headings and bind inseparable unit/compound tails with `&nbsp;` (`18,0&nbsp;triệu&nbsp;₫`, `TP.&nbsp;Hồ&nbsp;Chí&nbsp;Minh`, `+49&nbsp;điểm&nbsp;%`).
- **Bad Example:** Line 1 ending with `tăng trưởng 18,` and Line 2 starting with `5%`.

### `VI-TYP-006` — Vietnamese Locale Numerals, Currency & Units (`STRONG_DEFAULT`)
- **Purpose:** Consistent financial and scientific readability in Vietnamese decks.
- **Conventions:**
  - **Decimal separator (`vi`):** Comma `,` (`1,8 giây`, `71,4%`, `2,35 lần`).
  - **Thousands separator (`vi`):** Period `.` (`18.500.000 ₫`, `1.240 mẫu`). *(In pure English `en` decks, use standard English `18,500,000` and `1.8s` — never mix both conventions on the same slide!)*
  - **Currency:** Space before `₫` (`18,0 triệu ₫`, `24,5 tỷ ₫`) or explicit `VND` (`24,5 tỷ VND`).
  - **Dates:** `25/11/2026` or `Quý IV/2026`, never ambiguous `11/12/26`.
  - **Tabular alignment:** Always apply `.cif-num` (`font-variant-numeric: tabular-nums lining-nums`) in tables, axis ticks, and KPI comparisons.

### `VI-TYP-007` — Bilingual (`Việt–Anh`) Optical Harmony (`CONTEXTUAL_RULE`)
- **Purpose:** Integrate technical English terms (`SaaS`, `Net Zero`, `EBITDA`, `Cold-chain`, `p-value`) naturally inside Vietnamese sentences without jarring weight shifts.
- **Good Example:** Set both languages in a unified family (`Be Vietnam Pro`), italicizing foreign terms only on first definitional introduction if needed, and keeping acronyms at matching cap-height.

### `VI-TYP-008` — SVG & Canvas Vietnamese Text Safety (`HARD_RULE`)
- **Purpose:** Ensure chart labels, axes, and callouts inside `<svg>` render proper Vietnamese glyphs and never clip at `<svg viewBox>` edges.
- **Good Example:** Explicitly set `font-family="Be Vietnam Pro, sans-serif"` on `<svg>` text nodes, allow `≥ 18px` vertical clearance above uppercase accented chart labels, and avoid converting editable Vietnamese labels into blurry low-res raster PNGs.


---

## RC.4 Visual Craft Typography Doctrine (Verified 2026-11-25)

1. **Restraint Over Weight Inflation**: Prefer weights `300 / 400 / 500` across headings, prose, and tabular metrics. Avoid setting every slide heading in `700` bold `Space Grotesk` or prefixing every slide with ALL-CAPS `JetBrains Mono` eyebrows.
2. **Contextual Family Selection (11 Verified SIL OFL-1.1 Vietnamese Families)**:
   - *Swiss / Industrial Precision (single-family)*: `IBM Plex Sans` (`300/400/500`) or `Inter` (`300/400/500`).
   - *Editorial-Industrial Monograph*: `Source Serif 4` (`300/400/italic`) + `IBM Plex Sans` (`400/500`).
   - *Cultural / Heritage / Literary Exhibition*: `Newsreader` (`300/400/italic`) or `Lora` + `Be Vietnam Pro` (`400/500`).
   - *Modern Product / Data*: `Inter` + `Manrope` (`300/400/500`).
   - *Long-form Educational / Policy*: `Noto Sans` / `Noto Serif`.
3. **Vietnamese Compound-Word & Orphan Discipline**: Bind compound terms and units with `&nbsp;` (`quá&nbsp;tải`, `3,2&nbsp;giờ`, `42&nbsp;tỷ&nbsp;₫`, `4–6&nbsp;°C`, `thời&nbsp;gian`) so lines never split compound Vietnamese phrases or maroon a single orphan word on line 2.
4. **Vietnamese Decimal Commas Inside Interactive Charts**: Always pass explicit Vietnamese formatters `(v) => String(v).replace('.', ',')` to ECharts / SVG chart axes, data labels, and custom tooltips (`98,2%`, `−12,4`, `42,0 tỷ ₫`).


---

## 5. Contextual Typographic Archetypes & Anti-Overfitting Guidance (`v0.2.0-rc.5` · `CAP-FUS-041`)

> **Contextual Choice vs. Universal Invariant:** Only `VI-TYP-001` (line-height floor), `VI-TYP-002` (zero clipping), `VI-TYP-003` (complete Vietnamese glyph coverage), `VI-TYP-008` (SVG/Canvas safety), and avoiding ornamental WordArt (`TYP-ORNAMENT-001`) are universal constraints. Specific font pairings (`Newsreader`, `Be Vietnam Pro`) and light `300/400` weights are **contextual design choices**, never house mandates.

1. **Archetype A — Quiet Editorial / Scientific Monograph (Contextual Choice):** `Newsreader` (`300/400/400i`) or `Source Serif 4` paired with `Be Vietnam Pro` (`300/400/500`). Works well for low-density documentary stages, museum essays, and agricultural/cultural storytelling.
2. **Archetype B — Bold Technical / B2B Product & Executive Keynote (Contextual Choice):** Single-family `Inter`, `IBM Plex Sans`, or `Manrope` (`400/500/600/700`, with generous `--cif-lh-display >= 1.18–1.24` so bold Vietnamese stacked diacritics `ế, ệ, ồ, ủ, ữ` stay crisp). Works well for SaaS pitches, architecture diagrams, and operational command decks.
3. **Archetype C — Dense Analytical / Financial & Clinical Reports (Contextual Choice):** `Source Serif 4` or `Noto Serif` headlines paired with `IBM Plex Sans` / `Noto Sans` (`400/500/600`) and tabular `.cif-num` / `JetBrains Mono` strictly where aligned data tables or code/axis ticks demand monospace precision.
4. **Max Two Harmonious Local SIL OFL-1.1 Families (Strong Default):** Limit each deck to 1–2 complementary verified local families unless tabular code/data legitimately adds a third monospace voice.
5. **Eyebrow & Numeral Hygiene (`TYP-MONO-001`, `TYP-ORNAMENT-001`):** Avoid slapping letter-spaced ALL-CAPS monospace kickers mechanically on every slide when calm sentence/title-case metadata reads faster, and never fill hero display numerals with clipped photography or heavy outlines.
6. **Pre-Deck `1:1` Native Diacritic Audit:** Before scaling a `FLAGSHIP` deck, verify your chosen local SIL OFL-1.1 pairing at `1920×1080` and `1024×576` on `Đ, ă, â, ê, ô, ơ, ư` and stacked tone marks across actual dark/light surfaces used in that deck.
