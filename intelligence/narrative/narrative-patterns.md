# Narrative Intelligence — 15 Presentation Storytelling Patterns

A presentation is a time-ordered argument designed to shift human understanding or commitment—not a stack of topic buckets. Never force every deck into a generic "Agenda → Overview → Details → Thank You" mold.

## 1. Pattern Selection Catalog

| ID | Narrative Pattern | Best Suited For | Canonical Scene Progression (6–9 Slides) | Anti-Pattern Warning |
| :--- | :--- | :--- | :--- | :--- |
| `NAR-P01` | **Problem–Solution–Impact** | Campus/civic pilots, operational improvements, workshop projects | Friction Hook → Root Cause → Mechanism of Solution → Comparative Proof → Implementation Plan → Decision Ask | Jumping to solution features before proving why current behavior fails |
| `NAR-P02` | **Situation–Complication–Resolution (SCR)** | Executive board updates, consulting recommendations | Shared Baseline → Disruptive Complication → Strategic Choices → Recommended Resolution → Financial/Risk Model → Execution Roadmap | Spending 60% of slides describing known "Situation" |
| `NAR-P03` | **Before–After–Bridge** | Transformation case studies, UX/process redesigns | Painful Today (Before) → Concrete Future State (After) → The 3-Step Bridge → Proof of Feasibility → Next Step | Vague utopian "After" without concrete operational metrics |
| `NAR-P04` | **Scientific Argument** | Academic defense, empirical research, lab findings | Research Question & Gap → Hypothesis & Methodology → Primary Empirical Result → Secondary/Subgroup Analysis → Limitations & Implications | Hiding sample size (`n`), methodology limits, or uncertainty intervals |
| `NAR-P05` | **Evidence-Driven Reasoning** | Policy briefs, audit reviews, root-cause postmortems | Governing Claim → Finding 1 (Data) → Finding 2 (Data) → Finding 3 (Counter-hypothesis ruled out) → Policy Synthesis | Presenting raw charts with descriptive titles instead of analytical claims |
| `NAR-P06` | **Strategic Decision Narrative** | Capital allocation, M&A, market entry, vendor selection | Decision Question & Stakes → Evaluation Criteria → Option A/B/C Trade-off Matrix → Interactive Sensitivity Stress-Test → Clear Recommendation & Guardrails | Presenting 3 options neutrally without a defensible recommendation |
| `NAR-P07` | **Product Demonstration** | Technical product launches, feature reviews | User Bottleneck → Live Workflow Walkthrough (Step 1→3) → Architecture / Reliability Proof → Adoption Path | Static bullet lists describing UI instead of showing real state transitions |
| `NAR-P08` | **Founder Pitching** | Seed / Series A fundraising, venture showcases | Inevitable Shift / Pain → Product & Wedge → Why Our Mechanism Wins → Unit Economics / Traction → Defensible Moat → Capital Plan | Unsubstantiated TAM circles ("1% of a $50B market") |
| `NAR-P09` | **Historical Journey** | Institutional milestones, technological evolution | Origin Moment → Era 1 Turning Point → Crisis / Bottleneck → Breakthrough Era → Present Mandate | Monotonous identical timeline cards on 6 consecutive slides |
| `NAR-P10` | **Brand & Cultural Storytelling** | Heritage crafts, exhibitions, creative manifestos, art direction | Sensory Opening → Origin & Material Truth → Craft Tension / Human Mastery → Contemporary Resonance → Closing Resonance | Forcing corporate KPI boxes or SaaS gradients onto cultural subjects |
| `NAR-P11` | **Educational Explanation** | University lectures, student onboarding, technical tutorials | Intuitive Analogy → Core Mental Model → Worked Concrete Example → Common Misconception Trap → Synthesis Check | Introducing 8 new abstract definitions on Slide 1 |
| `NAR-P12` | **Investigation & Discovery** | Security analysis, market anomaly investigation, journalism | The Anomaly → Suspect Hypotheses → Clue Elimination → Smoking-Gun Mechanism → Systemic Fix | Spoiling the anomaly without showing how competing explanations failed |
| `NAR-P13` | **Case Study** | Client outcomes, engineering retrospectives | Context & Constraints → Key Intervention → Measured Before/After Results → Transferable Lessons | Omitting boundary conditions where the intervention would *not* work |
| `NAR-P14` | **Comparative Analysis** | Architecture bake-offs, regulatory comparisons | Shared Benchmark Frame → Head-to-Head Dimension 1..3 → Failure Modes → Contextual Winner Matrix | Biased cherry-picked axes that favor one option artificially |
| `NAR-P15` | **Emotional Cinematic Narrative** | Flagship keynotes, documentary openings, public movements | Human Scale Vignette → Escalating Tension → Systemic Scale Reveal → Turning Vision → Call to Collective Action | Melodramatic adjectives without concrete human detail |

---

## 2. Per-Scene Narrative Contract (`narrative.json` & `deck.manifest.json`)

Every scene in CIF Slides must explicitly declare:
1. **`narrative_role`**: Why this scene exists in the arc (e.g., *Complication*, *Empirical Proof*, *Sensitivity Stress-Test*). If removing the scene does not weaken the argument, merge or cut it.
2. **`main_message`**: One complete declarative sentence summarizing what the audience must conclude from this slide.
3. **`attention_anchor`**: The single visual element the eye must hit in the first 3 seconds (e.g., `1,8 giây`, `+49 điểm %`, or the break-even inflection point).
4. **`transition_link`**: How the previous slide's unanswered question triggers this slide, and what question this slide hands to the next.
5. **`slide_vs_notes_split`**: Explicit allocation ensuring dense prose moves to `speaker_notes` or an optional `Appendix` scene, preserving clarity without sacrificing intellectual rigor.
