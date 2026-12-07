# Creative Strategy & Modality Selection (`v0.2.0-rc.1`)

> **Capability IDs:** `CAP-FUS-021`, `CAP-FUS-022`, `CAP-FUS-030`, `CAP-FUS-031`, `CAP-FUS-036`, `CAP-FUS-040`  
> **Scope:** Domain-independent art-direction strategy, rendering modality selection, and temporal rhythm planning across all CIF Slides profiles (`FAST`, `STANDARD`, `CINEMATIC`, `INTERACTIVE`, `ADVANCED_VISUALISATION`).  
> **Domain Transfer Invariant (§05):** Never export Maersk Star palettes (`#06121F` / `#42B0D5`), 7-pointed star geometry, maritime metaphors, or fixed 18-scene arcs into unrelated domains. Transfer *creative intelligence*, never visual templates.

---

## 1. Foundational Creative Laws (Non-Negotiable Across All Modalities)

1. **Zero-Motion Static Beauty Gate (`EC-CRP-001` / `LAB-04` Gate A):**  
   Every hero scene MUST look like an intentional, exhibition-grade poster in its frozen settled frame—verified at both `1600×900` native and `1024×576` (`0.64×` classroom projection)—*before* writing kinetic choreography. Motion may only *reveal, relate, or intensify* a composition; it can never rescue weak hierarchy or muddy contrast.
2. **3-Second Operational Causality (`EC-CRP-006` / `EC-NEG-007`):**  
   Every explanatory or analytical visual must allow an informed viewer to trace `Origin → Constraint / Active Mechanism → State Transformation → Destination` within 3 seconds without teleporting objects, unexplained state jumps, or decorative arrows.
3. **Anti-Ambition-Retreat Law (`EC-OWN-002` / `EC-NEG-003`):**  
   When bold typography or a hero visual collides with another element, **never** solve the collision by shrinking the hero into a timid side column. Solve spatial conflict with explicit depth planes (`Clean Backplate → Animated Midground → Foreground Matte`), negative-space framing, or sequential timing (`Coordinated Attention Transfer`).
4. **Honest Material & Representation Discipline (`CAP-FUS-024` / `EC-OWN-006`):**  
   Never dress synthetic curves as measured data, never fake photorealism with toy primitives, and never keep administrative metadata or decorative divider chrome on the audience canvas (`EC-OWN-008`).

---

## 2. Comprehension-First Modality Selection (Equal-Footing Matrix)

Choose the modality that **makes the audience see what changes, why it happens, and who decides next with unmistakable clarity** — never penalize or reward a scene merely for being static or for using canvas/SVG/footage/interaction. A single readable static or typographic frame can beat motion when it carries the full causal point cleanly; conversely, B2B/workflow/decision scenes are **never** barred from 2.5D spatial staging, real footage/captures, kinetic choreography, or computational/sculptural visuals when those expose the mechanism better than boxes and labels.

```mermaid
flowchart TD
    Q0["1. Extract Event -> Human Actor -> Choice -> Visible Consequence from user source_constraints"]
    Q0 --> Q1["2. Ask: Which visual mechanism makes the audience SEE the consequence (not merely read a label)?"]
    Q1 --> M1["Static / Typographic Monograph (0% GPU — wins when 1 readable frame carries full meaning)"]
    Q1 --> M2["Real Footage / Authentic Capture + Structural Framing (proves real product/world evidence)"]
    Q1 --> M3["Choreographed Spatial / Editorial / 2.5D Cutaway Motion (reveals threshold, loss, or transition at speaking pace)"]
    Q1 --> M4["Interactive Semantic State (CIFInteract Hybrid — lets speaker/audience test branching choice live)"]
    Q1 --> M5["Computational Art / Sculptural Metamorphosis (AETHER — semantic multi-lens visual worlds, ~1.3 MB)"]
    Q1 --> M6["Optional Authored 3D PBR (Genesis Method C — only when real multi-angle 3D inspection is justified)"]
```

### Modality Specification & Trade-Off Matrix

| # | Modality | Primary Use Cases | Offline Footprint & GPU Budget | Hard Entry / Guardrail Conditions |
| :-: | :--- | :--- | :--- | :--- |
| **1** | **Static Monograph** | Thesis pivots, cultural contemplation, executive asks, stark evidence ledgers, post-chaos emotional contrast | `< 150 KB` · **`0% GPU` (`0` rAF frames)** | Requires razor-sharp typographic scale, semantic `<br>` line breaks, active negative space (`data-intentional-stillness="true"`). |
| **2** | **Editorial / Workflow Motion** | B2B SaaS logic, scientific schematics, financial trade-offs, policy briefings, progressive causality reveals | `150 KB – 1.2 MB` · `60+ FPS` everywhere | Finite cue transitions (`2.0–4.0s`) settling cleanly to `0% GPU`; real physical/domain axes (`REP-SEM-002`); zero card-grid boilerplate. |
| **3** | **Hybrid 2.5D Plate + Mask** | Real-world machinery, atmospheric environments, layered craft/architecture, foreground depth occlusion (`EC-TEC-001/002`, `KB-FP-TC-03`) | `1.5 – 6 MB` · `120–240 FPS` iGPU | Fixed camera angle only; requires clean-plate inpainting (zero frozen ghosts), RGB region masks or RGBA `fg-matte`, and projection-matched cutouts. |
| **4** | **Interactive Semantic UI** | Live Q&A sensitivity testing, branching rate-validation gates, dispatch/routing simulators, dual-depth auto+manual demos (`LAB-01/02`) | `+35 KB` (`cif-interact.js` opt-in) · `60+ FPS` | Single authoritative state controller (`AUTO_READY ↔ MANUAL_CONTROL → CANONICAL_EXIT`), keyboard parity, `?interactive=0` fallback, `0 KB` on passive decks. |
| **5** | **Computational Art (AETHER)** | Conceptual transformation, optical/wave physics, sculptural architecture, abstract mathematical/data systems (`LAB-05`, `CAP-FUS-031`) | `0.4 – 1.8 MB` (`18.1×` lighter than PBR GLB) · `53+ FPS` Intel UHD / `120+ FPS` dGPU | Ranked `#1` on Distinctive Creative Identity & Explanatory Clarity in blind 4-way evaluation. Keep sculptural/architectural restraint—zero neon sci-fi clutter. |
| **6** | **Optional Authored 3D PBR** | Hardware/industrial spatial assemblies where true multi-angle 3D inspection is irreplaceable (`LAB-03/04`, `CAP-FUS-030`) | `16 – 24 MB` · **Dual-GPU required** (dGPU + Intel UHD `SAFE_FALLBACK`) | Strictly optional (`OPTIONAL_PRODUCTION_MODULE`). Must pass Gate A cycles still beauty, budget dynamic shadows (Intel UHD is fillrate/PBR-light bound, `LAB-05` Track R), and support `WEBGL_lose_context` recovery. |

---

## 3. Explicitly Banned Anti-Patterns (Hard Rejection Triggers)

1. **BANNED — Plastic Procedural 3D Primitives (`EC-NEG-004`, `KB-FP-NK-01`, `CAP-FUS-040`):**  
   Never assemble raw Three.js `BoxGeometry`, `CylinderGeometry`, or `ConeGeometry` rigs to depict real-world vehicles, industrial machines, buildings, or physical products. Procedural boxes without DCC sculpting, wear maps, and baked GI fall immediately into the "toy/early-game" valley. Switch immediately to **Hybrid 2.5D Plate + Mask**, **Editorial/Vector Cutaway**, or **Computational Sculptural Art** unless genuine Blender/Cycles PBR production is commissioned.
2. **BANNED — Dark-Tech Neon & AI-Slop Clichés (`LAB-05`, `AGD-001`, `EC-OWN-008`):**  
   Never default to dark navy/charcoal backgrounds with glowing cyan/magenta neon rings, pulsing status dots, gratuitous particle clouds, holographic circular HUD dials disconnected from real geometry, or translucent glassmorphic cards (`backdrop-filter: blur` > 2). Every color and light source must be grounded in the subject's real physical or editorial world.
3. **BANNED — Slide-Deck & Cross-Deck Template Cloning (`KB-FP-CP-02`, `COMP-CLONE-002`, `CAP-FUS-036`):**  
   Never repeat the same header slot (`(76, 44)`), chart-left/KPI-right skeleton, identical milestone numeral reveal, or 3-card closing grid across consecutive scenes or across unrelated projects. Never copy Maersk colors, fonts, or structural skeletons into another domain.
4. **BANNED — Photo Slideshow Masquerading as Cinema (`EC-OWN-001`, `KB-FP-NK-02`):**  
   Never fix bad 3D by dumping full-bleed stock/AI photos with plain fade-in headings and subtle Ken Burns zooms and labeling it "cinematic". Photography must participate in spatial hierarchy, occlusion, causal transformation, or deliberate monograph stillness.

---

## 4. The Three Motion Registers (`CAP-FUS-021`)

> *"Motion is not mandatory. Artistic intention is mandatory."* — `EC-OWN-004`

Every cue in a presentation blueprint MUST be tagged with exactly one **Motion Register**:

| Register | Runtime Contract | Purpose & Examples | GPU / rAF Invariant |
| :--- | :--- | :--- | :--- |
| **1. Active Choreography** | `motionClass: "finite"`, `mandatoryMs: 1200..4200`, `settleMode: "still"` | Directed spatial reveal, causal mechanism step, optical aperture transition, coordinated hierarchy shift. Must complete cleanly into an unlimited speaker hold (`Safe Finish` snaps deterministically). | Active during transition window only; **halted to `0` rAF frames once `t >= STILL_AT`**. |
| **2. Restrained Ambient** | `motionClass: "ambient"`, `settleMode: "ambient"` | Truly living physical environments where gentle motion reinforces meaning (e.g., wave-interference phase drift, water shimmer, subtle atmospheric convection). Never pulsing buttons, jittering cards, or spinning logos. | Capped light draw loop; strictly paused when `M` (`?reducedMotion=1`) or `P` (`Pause`) is toggled; reference geometry (`[data-cif-lock-hold]`) remains `0.00px` drift. |
| **3. `0% GPU` Stillness** | `motionClass: "stillness"`, `mandatoryMs: 0`, `settleMode: "still"`, `data-intentional-stillness="true"` | Contemplative heritage frames, core commercial theses, high-stakes human/cultural pauses, executive decision ledgers immediately following kinetic or dense scenes (`EC-CRP-004`, `LAB-01` Control 07). | **Strictly `0` continuous `requestAnimationFrame` loops (`totalRafFrames` delta `= 0` across hold window)**. |

---

## 5. Deck-Level Surface & Rhythm Map (Preventing Monotony & Incoherence)

Define **3–4 cohesive tonal surfaces** native to the project's domain (e.g., *Daylight Lab Ivory / Optical Bench Slate / High-Contrast Calibration Ink* for Photonics, or *Raw Rice Paper / Deep Ebony Lacquer / Vermilion Heritage Accent* for Vietnamese Sơn Mài) and verify these rhythm laws across the deck:

1. **No Consecutive Cloning:** Adjacent scenes must vary at least two of: **Surface Polarity** (Light / Warm / Dark / Split), **Composition Axis** (Asymmetric Spread / Central Stage / Panoramic / Manifesto / Cutaway), and **Motion Register**.
2. **Post-Climax Subtraction:** Never place more than 2 dense kinetic/analytical scenes back-to-back without a **Low-Density Monograph / `0% GPU` Stillness Beat** to reset visual attention.
3. **Seam Continuity Contracts (`EC-CRP-008`, `KB-FP-CP-06`):** Across major chapter cuts or parallel worktrees, document shared lighting bridges, exact geometric anchor coordinates, and Opening ↔ Finale bookend continuity so diverse surfaces still feel authored by one studio.
