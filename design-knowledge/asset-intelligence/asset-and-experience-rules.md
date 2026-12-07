# Asset Intelligence & Presentation Experience Intelligence

## 1. Asset Intelligence (`AST-001`..`AST-005`)

1. **`AST-001` Editable Vector & DOM Text Over Rasterized Slide Screenshots (`HARD_RULE`)**:
   - Never take a screenshot of text/tables and paste it as a static image to fake a slide. Headings, labels, and numbers in web runtime must remain crisp, selectable, accessible DOM/SVG nodes.
2. **`AST-002` Offline Self-Containment & Zero Broken Hotlinks (`HARD_RULE`)**:
   - Compiled offline bundles (`dist/*-offline.html`) must contain zero external `http://` or `https://` image, font, or script requests. Use inline bespoke `<svg>`, local bundled assets, and base64-embedded OFL `.woff2` subsets.
3. **`AST-003` Contrast Scrims Over Media (`HARD_RULE`)**:
   - Whenever typography overlays photography or textured illustration, apply an explicit directional or solid `--cif-overlay` scrim guaranteeing WCAG `≥ 4.5:1` contrast across the worst-case brightest pixel behind text.
4. **`AST-004` Cohesive SVG Stroke & Coordinate Discipline (`STRONG_DEFAULT`)**:
   - Author `<svg>` charts and diagrams with explicit `viewBox`, consistent stroke widths (`1.5px–2.5px`), direct Vietnamese labels (`Be Vietnam Pro` / `JetBrains Mono`), and `role="img"` + `aria-label`.
5. **`AST-005` Explicit License & Provenance Tracking (`HARD_RULE`)**:
   - Record every embedded font and asset in `dist/asset-manifest.json` and `research/LICENSE_AND_PROVENANCE.md`.

---

## 2. Presentation Experience Intelligence (`PEX-001`..`PEX-005`)

Designing a slide is designing for a **room, a distance, and a live human voice**:

1. **`PEX-001` The 6-Meter Viewing Distance Floor (`STRONG_DEFAULT`)**:
   - On a `1600 × 900` stage projected onto a 2.2-meter classroom screen, `12px` text subtends too small a visual angle from row 6. Keep primary body copy `≥ 18px`, table cells `≥ 16px`, and axis/footnote annotations `≥ 13.5–14px`.
2. **`PEX-002` The 3-Second Scan Test (`STRONG_DEFAULT`)**:
   - Within 3 seconds of advancing to a slide, a viewer must effortlessly identify: (1) What is the main claim? (2) Where is the visual proof? If two elements shout at equal volume, demote one.
3. **`PEX-003` Live Delivery vs. Async Reading Harmony (`STRONG_DEFAULT`)**:
   - Keep the visual slide lean enough that the audience listens to the speaker rather than reading ahead for 90 seconds—while storing complete context in `speaker_notes` (accessible via `N` or exported `*-speaker-notes.md`) so async readers never miss critical nuance.
4. **`PEX-004` Bottom-Edge Sightline Awareness (`CONTEXTUAL_RULE`)**:
   - In flat-floor classrooms and meeting rooms, heads in rows 1–2 obscure the bottom 10–12% of a low-mounted projector screen. Place critical conclusions and hero numbers in the **upper 75%** of the `900px` canvas; reserve the bottom band (`y > 800px`) strictly for source citations and slide indices!
