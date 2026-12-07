# Creative Critic Recalibration (`v0.1.0-rc.6`)

> **Mandate §VIII Core Principle:** Every Critic assessment by an AI vision/critic agent MUST carry **`validation_state: "AI_ESTIMATED_REVIEW"`** and **`human_validation: "UNVALIDATED_BY_HUMANS"`**. Technical Hard Gates (`50/50`) prove only mechanical soundness (`NOT BROKEN`). CIF's own previously created slides (`rc.2–rc.5`) are **explicitly disqualified** from serving as `EXCELLENT` calibration ground truth.

---

## 1. Revocation & Audit of Inflated `rc.2–rc.5` Labels

Under the RC.5 self-referential baseline (anchored against RC.1 boxed templates and `≥15px` labels), Round 2 Critic rated RC.5 Domain C & Holdout E as **`EXCELLENT`** and Domains A, B, D as **`PROFESSIONAL`** / **`High PROFESSIONAL`**. Re-auditing those exact same renders against **`PRESENTATION_QUALITY_CONTRACT.md` (`v0.1.0-rc.6`)** reveals systematic grade inflation:

| Past Deck / Round 2 Label | Old Grade (AI Critic R2) | Recalibrated RC.6 Band | Specific Quality Contract Failures Under RC.6 |
| :--- | :--- | :--- | :--- |
| **`urban-bess-rc5` (Domain A)** | `High PROFESSIONAL` *(1 fix away from `EXCELLENT`)* | **`CANDIDATE_PROFESSIONAL` (Revoked from near-`EXCELLENT`; failed PQC-01/02/05)** | **PQC-01:** `12.5px` SVG text (`scn-01`), `14–15.5px` chart/3D labels (`scn-03/05/06/07`). **PQC-02:** 22-word H1 report sentence (`scn-01`) + 19-word H2 (`scn-02`). **PQC-05:** Small ~16–26% 3D cabinet surrounded by void (`scn-03`); passive `space-between` vertical bands (`scn-02/04/08`). |
| **`domain-b-hue-heritage` (Domain B)** | `High PROFESSIONAL` | **`MEDIOCRE / MIXED`** | Strong photography covers (`01`, `05`), but `14–15.5px` technical labels on `scn-02/03/04`, `25–30%` diagram vertical waste (`scn-04`), and inline-SVG flatness fail room-scale impact. |
| **`domain-c-logistics-coldchain` (Domain C)** | **`EXCELLENT`** *(Revoked!)* | **`CANDIDATE_PROFESSIONAL`** | Crisp color & Swiss tables, **but `EXCELLENT` is invalid** when chart/axis labels sit at `14–15px` (`8.9–9.6px` at `1024×576`), `scn-03` line-plot height is cramped inside large empty bands, and headers follow identical 2-line formula. |
| **`domain-d-medical-insulin` (Domain D)** | `Strong PROFESSIONAL` | **`MEDIOCRE / BORDERLINE`** | `14–15.5px` cellular & circadian text (`scn-02/03`), flat text-box comparison (`scn-04`), low visual mass on cellular membrane mechanics. |
| **`domain-e-holdout-economy` (Holdout E)** | **`EXCELLENT`** *(Revoked!)* | **`CANDIDATE_PROFESSIONAL`** | Clean Economist styling & honest holdout execution, **yet fails `EXCELLENT`** due to `14–15.5px` chart/subtitle scale (`scn-02/03`), 15-word headlines (`scn-01/04`), and multi-column report spacing (`scn-04`). |
| **`rc.2 / rc.3 / rc.4` Earlier Benchmarks** | `PROFESSIONAL` / Near-`EXCELLENT` | **`MEDIOCRE` (Historical Stepping Stones)** | Uncalibrated projection text (`12–16px`), crude or small hardware visuals, and report-heading inertia. |

**Why Inflation Happened:** Critic compared RC.5 against RC.1/RC.4 ("much cleaner, boxless, and diverse!") rather than asking: *"Does a live room audience at 5 meters immediately grasp ONE commanding focal insight, giant legible labels, and sculpted presentation-native typography without reading a memo?"*

---

## 2. External Multi-School Calibration Anchors (Non-CIF Ground Truth)

Critic MUST calibrate against external presentation & visual-journalism standards across industries—**never** treat prior CIF screenshots as `EXCELLENT`:

| Band | Anchor Standard (External Reference Class) | Objective Observable Criteria | Decision Action |
| :--- | :--- | :--- | :--- |
| **`BROKEN`** | Unshippable / Misleading Artifact | Any Hard Gate fail (`QA`), SVG stroke through text, illegible contrast (`<4.5:1`), clipped Vietnamese diacritics, missing scope/disclosures, math error, broken controls/offline bundle, or leaked developer meta-strings. | **HARD REJECT** — Must fix before review. |
| **`MEDIOCRE`** | Enlarged Document / AI Template / Small Dashboard *(Includes `50/50` clean slides that fail room craft!)* | Clean DOM, **yet** `14–18px` body or `≤16px` critical chart labels (`<11.5px` effective at `1024×576`), 16+ word report headlines, uniform header+rule+footer wrapper on every slide, `<40%` unmotivated focal mass, passive vertical voids, weak scale hierarchy (`Headline ≈ KPI`), or low-value filler visuals. | **REJECT UNDER RC.6** — Must re-edit content, rescale hierarchy, and rebuild focal mass. |
| **`CANDIDATE_PROFESSIONAL`** | Credible Conference / Executive Deck *(Strong FT Weekend / McKinsey Synthesis / Clean Studio Deck)* | Complies with all `PQC-01..14` floors (`22–28px` critical labels, `26–34px` body, sculpted 6–12 word headlines, clear focal point & honest data), clean layout variety, tasteful functional palette, zero geometric/copy blemishes. | **Eligible for Owner Prototype Review** (`AI_ESTIMATED_REVIEW`, `UNVALIDATED_BY_HUMANS`). |
| **`EXCELLENT`** *(Reserved for Human-Confirmed + External Studio Benchmark Par)* | *Pentagram / Apple Keynote / Stripe Sessions / Nature Anatomical Plates / Economist Visual Journalism Flagships* | Unmistakable `<200ms` visual gravity, effortless 5-meter classroom readability even at `0.64×` scale, editorial-grade headline economy (zero wasted words), bespoke assets/diagrams commanding the canvas seamlessly, web-native interactive clarity, **AND confirmed by external/human review**. | **AI Critic CANNOT unilaterally award final `EXCELLENT` without human validation flag.** AI may nominate as *Candidate Benchmark-Par (`AI_ESTIMATED_REVIEW`)* only. |

---

## 3. Non-Compensatory Rejection Triggers (Must Reject Even If Technical QA = `50/50`)

Independent Critic **MUST REJECT** (cap at `MEDIOCRE` regardless of `50/50` QA score, zero overflow, or nice fonts/colors) if ANY of these appear on full-size `1600×900` or `1024×576` renders:
1. **Small Important Text:** Any key chart axis/data label or 3D callout rendering `< 20px` at `1600×900` (without explicit valid exception) or unreadable on the `1024×576` Classroom Sim image.
2. **Report-Memo Headlines:** Headlines packing condition + mechanism + full conclusion into `>14` words instead of using `Eyebrow + Crisp Main Headline + Supporting Statement + Hero Number`.
3. **Timid Visual Mass:** Focal chart, diagram, or 3D object looking dwarfed inside empty canvas margins or `justify-content: space-between` passive voids.
4. **Weak Optical Hierarchy:** Hero metrics (`<72px`) barely larger than headings (`38–54px`), or body/caption weights indistinct at viewing distance.
5. **Decoration Disguised as Redesign:** New color hexes/fonts poured into the same rigid `Top Eyebrow + Title + Divider + Box/Chart + Footer` frame.
6. **Low-Value Visuals:** Clipart-grade SVGs, blurry raster screenshots, mismatched visual metaphor for the audience, or unchoreographed clutter (e.g., 6 crowded 3D callouts competing simultaneously instead of beat-focused selection).

---

## 4. Mandatory Multi-Viewport & Playback Protocol

Critic MUST inspect ALL of:
1. Full-size `1600×900` PNGs of **every slide AND every interactive tab/beat**.
2. Scaled **`1024×576` Classroom Projection Simulation** renders (reading text *at true rendered scale*, never zooming in 300% to excuse tiny text!).
3. Live/recorded `file://` presentation playback (transitions, keyboard `1–4`, zero ghosting).
4. Separate **Technical QA**, **Visual Craft**, **Content/Headline Economy**, and **Human Validation Status** (`UNVALIDATED_BY_HUMANS`).
