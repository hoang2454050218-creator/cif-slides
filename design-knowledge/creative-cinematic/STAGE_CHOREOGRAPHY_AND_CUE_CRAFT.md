# Stage Choreography & Speaker-Controlled Cue Craft (`v0.2.0-rc.3` · Public Guide)

> **When to Use This Guide:** Whenever authoring a `FLAGSHIP`, `CINEMATIC`, or high-stakes `STANDARD` / `INTERACTIVE` presentation where the audience must *witness* a hidden cause, a human decision, and a diverging physical outcome at live speaking pace — instead of scanning a crowded static infographic poster.

---

## 1. Stage vs. Poster Infographic (`STAGE-NOT-POSTER`)

A printed wall infographic tries to show the setup, internal mechanism, decision branch, two contrasting outcomes, and long footnotes **all at once on frame 1**. On a live stage, that flattens tension, spoils the conclusion before the speaker finishes sentence 1, and forces the audience to read instead of watch.

| Poster Infographic (Avoid on Stage) | Live Stage Choreography (Target Craft) |
|---|---|
| Shows start state, internal physics, decision fork, and both results simultaneously on Cue 0 | **1 Cue = 1 Focal Subject + 1 Visible Transformation** — each press of `→` transforms the stage cleanly |
| Packs full explanation paragraphs and bullet lists directly onto the canvas | Moves long explanations into structured per-cue `narration` & `triggerPhrase` for the **Presenter Console (`?role=presenter-console`)** |
| Prints every number from the brief up front in headlines and callouts | **Earns Every Number:** reveals each source figure *only* at the exact cue where it physically acts or measures an outcome |
| Loops distracting ambient motion or auto-plays past the speaker | Enters purposefully, finishes finite transformation cleanly, and **holds rock-steady (`0% GPU` stillness)** waiting for the speaker |

---

## 2. Optional Pattern: Four-Beat Optical Progression for Hidden-Cause Decisions

> **Contextual Scope (`v0.2.0-rc.5`):** The 4–5-beat single-stage optical progression below (and three-phase transition choreography in §5) is a **specialized pattern for hidden-cause physical or operational mechanisms**. For multi-scene B2B pitches, product demos, financial comparisons, or system architectures, choose multi-scene structures, analytical grids, interactive dashboards, or crisp direct cuts/crossfades matched to the argument — never force every deck into a single-stage dark optical essay.

When a brief centers on a hidden physical or operational mechanism (a failure mode invisible from the outside until a decision threshold is crossed), you may structure a continuous stage across **4–5 speaker-controlled cues**:

1. **Cue 0 — Deceptive Surface Calm (At the Moment of Shift / Threshold):**
   - Show the physical subject as the operator actually sees it from the outside: apparently intact, calm, or tempting to rush past.
   - Keep text sparse (`<= 6–8` natural Vietnamese words). Do **not** spoil the failure percentage or final protocol yet.
2. **Cue 1 — Optical Entry Into the Internal Mechanism (Why Damage Forms):**
   - Zoom/cut optically *inside that same subject* (cross-section / cutaway / physical field) so the viewer directly sees opposing internal behaviors (e.g., an outer shell contracting faster than a moist/warm core, generating internal shear/tensile cracks).
   - **Director's Test:** If you mute all prose labels, can a viewer still point to *where* the physical stress forms and *why* it fractures?
3. **Cue 2 — The Operator's Threshold Choice (Who Decides & What Diverges):**
   - Bring the human operator's real control action onto the stage right at the threshold (e.g., keeping the fast/hot setting vs. stepping down & holding a stabilizing interval), showing the physical interior respond differently under each choice.
4. **Cue 3 — Diverging Real-World Consequence (Visible Proof & Honest Accounting):**
   - Carry the internal condition forward into the tangible downstream result (broken vs. intact units/batch), revealing the exact verified source numbers *only now* — and explicitly noting any missing commercial/financial inputs without inventing figures.
5. *(Optional)* **Cue 4 — Settled Operational Protocol (Clean Holding Frame):**
   - Leave one crisp, scannable stage frame holding cleanly (`0% GPU`) for Q&A and rehearsal takeaway.

---

## 3. Mechanism Lab Before Full-Scene Staging (`Gate B`)

For `FLAGSHIP` / high-creativity decks, test **`>= 2` genuinely distinct runnable studies** (`directions/opt-a/`, `directions/opt-b/`) of **the pivotal physical moment itself** *before* authoring the full seamless stage:
- Compare different visual & explanatory media on equal footing:
  - **High-craft macro imagery / studio photographic plates** (real photos or explicitly disclosed generated/constructed studio macro plates stored under `assets/` and loaded via `<img src="assets/...">` or `<script type="application/json" class="cif-scene-assets">`) layered with optical cutaway masks and calibrated light;
  - **High-DPR Canvas2D (`>= 1600×900` logical, DPR-scaled) or precision anatomical SVG** simulating real internal stress gradients, crack propagation, and diffusion fields;
  - **Hybrid optical zoom** transitioning seamlessly from tactile exterior macro surface into high-precision internal cross-section.
- **Provenance & Budget Honesty:**
  - Whenever an image or macro plate is constructed/AI-generated rather than documentary photography, stamp an honest subtle disclosure on-stage or in provenance (`Hình dựng minh họa cơ chế` / `CONCEPTUAL_RECONSTRUCTION`) and log exact files in `deck.manifest.json` / `assets/provenance.json`.
  - Disclose profile asset/bundle budgets honestly: lightweight `STANDARD` proofs target `<= 2 MB`, whereas `FLAGSHIP` stage decks with high-resolution studio macro plates + embedded SIL OFL-1.1 WOFF2 fonts may use up to `<= 12 MB` (declare exact byte size and every material used in production notes!).
  - **Zero Unbriefed Numbers in Option Studies:** Never invent illustrative metrics (such as assumed starting percentages or currency prices) even inside `directions/opt-*` exploratory prototypes.

---

## 4. Speaker-Controlled Cue Contract (`Runtime v1.4.0-stage`)

Register every multi-cue stage scene with `CIFDeck.registerScene(sceneId, { cues, enterCue, finishReveal, replayCue, onExit })` so **Presenter Stage (`?mode=presenter`)**, **Notes Drawer (`N`)**, and **Dual-Screen Presenter Console (`?role=presenter-console`)** automatically preview the speaker's *current line*, *click trigger phrase*, and *upcoming cue/visual* **before** they press `→`:

```html
<script>
(function () {
  const CUES = [
    {
      cueId: "cue-0-surface",
      title: "Bề mặt yên tĩnh lúc chạm ngưỡng",
      narration: "Lời diễn giả nói trọn vẹn tại nhịp mở màn (chứa giải thích dài thay vì viết đầy màn hình)...",
      triggerPhrase: "Cụm từ cuối của nhịp này báo hiệu lúc bấm →",
      mandatoryMs: 900,
      settleMode: "still"
    },
    {
      cueId: "cue-1-cutaway",
      title: "Mặt cắt bên trong: nguyên nhân gây tổn thương",
      narration: "Lời diễn giả giải thích cơ chế vật lý trong nhịp 1...",
      triggerPhrase: "Cụm từ chuyển sang quyết định của người vận hành",
      mandatoryMs: 1400,
      settleMode: "still"
    }
  ];

  function renderCue(cueIndex, settled) {
    // 1. Update focal stage state deterministically for cueIndex (0..CUES.length-1)
    // 2. When settled=true (or reducedMotion=true), snap transitions cleanly to final resting state
    // 3. Stop requestAnimationFrame as soon as finite cue motion finishes (0% idle GPU)
  }

  const spec = {
    cues: CUES,
    enterCue(ctx) { renderCue(ctx.cueIndex, Boolean(ctx.settled || ctx.reducedMotion)); },
    finishReveal(ctx) { renderCue(ctx.cueIndex, true); },
    replayCue(ctx) { renderCue(ctx.cueIndex, false); }
  };

  if (window.CIFDeck && typeof window.CIFDeck.registerScene === "function") {
    window.CIFDeck.registerScene("scn-01-example", spec);
  } else {
    window.__CIF_PREBOOT__ = window.__CIF_PREBOOT__ || [];
    window.__CIF_PREBOOT__.push(["scn-01-example", spec]);
  }
})();
</script>
```

### Podium Reliability Checklist
- **Opens cleanly:** Cue 0 renders with zero flash, zero clipped Vietnamese diacritics at `1600×900` and `1024×576`.
- **Waits indefinitely (`chờ được`):** Never auto-advances past the speaker in Presenter or Audience mode; every finite cue settles cleanly into `COMPLETED` (`0% GPU`) or calm `HOLDING`.
- **Steps backward cleanly (`lùi được`):** Pressing `←` lands on `cueIndex - 1` cleanly settled (`settled: true`) with zero orphaned elements from later cues.
- **Replays cleanly (`diễn lại được`):** Pressing `Alt+R` replays the current cue (`replayCue`) and `Shift+R` restarts the full scene from Cue 0.
- **De-labeled Self-Test (`?chrome=0`):** Hide presenter chrome and watch at real speaking pace (`~90s`): verify the audience can visually point to *where the damage happens*, *how the decision changes the outcome*, and *who decides*.

---

## 5. Creative Mastering & Contextual Choreography Patterns (`v0.2.0-rc.5`)

1. **True Representation Diversity (`SEARCH-REP-001`):** For `FLAGSHIP` direction studies (`directions/opt-a`, `opt-b`, `opt-c`), never reuse the same flat visual primitive across directions. Vary actual visual & rendering architecture to fit the domain (e.g., interactive data/product architecture vs. precision SVG schematic vs. WebGL2 optical shader vs. editorial daylight monograph).
2. **Contextual Transition Choreography (`CAP-FUS-043`):** Choose the transition model that matches the story — direct cuts for brisk analytical comparisons, clean crossfades/shared-element morphs for multi-scene narratives, or **Three-Phase Non-Overlapping Optical Sequencing** (`Exit -> Pure Optical Move -> Reveal -> 0% GPU`) when transforming across physical scales on a continuous stage. Regardless of style, prevent dual-headline ghosting and maintain `0% GPU` stillness after settlement.
3. **Continuous Physical Object Inheritance (`CAP-FUS-020`):** When a story relies on physical/spatial continuity, preserve one continuous hero subject across consecutive beats with full `file:///` offline parity via `<script type="application/json" class="cif-scene-assets">` + `CIFAssets.get(...)` and SVG `href` base64 inlining.
4. **Anti-Easy-QA Law (`CRIT-ORDINARY-001`):** Technical `50/50` QA and `0` forensics findings are hygiene only. Any deck that feels ordinary, visually conservative, plastic, or mechanically boxed relative to its own domain's professional standard MUST be flagged `ordinary_or_plastic_rejected: true` / `redesign_required: true`.
5. **Permanent Full-Playback Video Evidence Contract:** Creative milestones and flagship reviews deliver a native **`1920×1080`**, `30 FPS`, continuous clean-stage (`?chrome=0`) full-experience `.webm` recording (`MACHINE_DRIVEN_AUTOMATED_PLAYBACK`) with an `ffprobe`-verified `.lineage.json` receipt (dimensions, FPS, duration, SHA-256, commit/build hash, preview URL) and visually inspected frames.


---

## 6. Three-Phase Non-Overlapping Sequencer & Diverging Histories (`v0.2.0-rc.4` · `CAP-FUS-043`)

1. **Strict Three-Phase Non-Overlapping Transition Contract (Zero Headline Ghosting):** Never allow outgoing and incoming beat text layers to hold `opacity > 0` simultaneously, and never fade incoming columns over a moving visual hero. Drive beat layers with deterministic per-frame JS opacity (`transition: none` on `.fn-layer`):
   - **Phase 1 — Clean Exit (`0..240ms`):** Only outgoing layer fades `1 → 0`, hard-locking `visibility: hidden` at `240ms`.
   - **Phase 2 — Pure Optical/Spatial Move (`240..1280ms`):** ZERO text layers visible (`visibleLayers.length === 0`); optical/spatial geometry completes uninterrupted.
   - **Phase 3 — Crisp Incoming Reveal (`1280..1700ms`):** Only incoming layer rises `0 → 1` (`translateY: 10px → 0`) after geometry settles, followed immediately by `rafId = null` (`0% GPU` stillness).
2. **Scientific Diverging-History Rule (No Fake Reversal):** Never animate irreversible damage (cracks, fractures, thermal degradation) running backwards to illustrate an alternative intervention. Use a crisp optical aperture dip (`~300ms`) to reset cleanly back to the intact decision threshold, then branch into the two mutually exclusive causal outcomes.
