# Color Intelligence (`COL-*`)

## 1. Context-First Chromatic Reasoning

Never assign colors via crude industry clichés (*"Tech = Purple Neon, Eco = Lime Green, Finance = Royal Blue"*). Derive the semantic token palette from five concrete inputs:
1. **Room & Hardware Physics**: Washed-out 3,000-lumen classroom projectors crush subtle dark grays (`#121212` vs `#1A1A1A` become indistinguishable mud). Prefer warm daylight canvases (`#F6F5F0`–`#F8F7F3`) for sunlit classrooms, reserving deep dark canvases (`#0E1318`, `#1B1310`) for LED screens, darkened halls, or video calls.
2. **Cultural & Subject Resonance**: Vietnamese lacquerware calls for deep *sơn then* (`#1B1310`), vermilion *sơn son* (`#D94E34`), and *vàng quỳ* ochre (`#D4A359`)—not SaaS cyan.
3. **Information Density**: High-density tables and multi-series charts require calm low-chroma surfaces so data ink carries the highest chromatic contrast.
4. **WCAG 2.2 Hard Gate + APCA Supplementary Signal (`COL-002`)**:
   - **Hard Gate**: Body/label text (`< 24px` regular) must achieve **WCAG 2.2 AA `≥ 4.5:1`** relative luminance contrast; large display headings (`≥ 24px` bold / `≥ 30px`) must achieve **`≥ 3.0:1`** (target `≥ 7.0:1` for projector resilience).
   - **Supplementary Signal**: `harness/browser_qa.py` computes and logs **APCA-W3 `Lc`** perceptual lightness contrast (`|Lc| >= 60` target for body copy, `|Lc| >= 45` for display headings) to catch dark-mode halation and thin-stroke washout without replacing WCAG 2.2 compliance.
5. **Color-Vision Deficiency (CVD) Safety (`COL-004`)**:
   - Never distinguish data series solely by red vs. green hue of equal lightness. Pair hue differences with distinct **lightness steps**, **direct text labels**, and **stroke patterns** (solid vs. dashed threshold lines).


---

## RC.4 Color & Material Craft Discipline (Verified 2026-11-25)

1. **Ban Default Tech-Neon & Decorative Gradients**: Eliminate chartreuse/electric-cyan neon accents (`#D4FF2B` etc.) and arbitrary dark-mode tech gradients unless a specific brand explicitly requires them.
2. **Domain-Rooted Mature Palettes**:
   - *Industrial / Energy Infrastructure*: Uncoated warm ivory (`#F7F4EC`), deep charcoal ink (`#1E1C19`), mineral slate steel (`#1E242B` / `#364B5E`), burnished copper (`#9B4D2B`), botanical forest (`#235844`).
   - *Vietnamese Cultural & Heritage Architecture*: Huế limewash parchment (`#F5EFE4`), weathered timber (`#2C2119`), terracotta clay tile (`#964228`), celadon moss (`#4A6356`), dark lacquer wood (`#241C16`).
3. **Cross-Medium Material Unity**: Synchronize surface color, chart series, SVG stroke weights, PBR 3D roughness/metalness finishes, and bespoke interactive controls (`monograph-tabs`, `monograph-range`) so every slide reads as one authored object rather than assembled widgets.
