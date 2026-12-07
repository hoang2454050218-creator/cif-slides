# Web Experience Quality Contract V2 & Recalibrated Critic Rubric (RC.7)

> **Non-Compensatory Law:** Technical QA (`50/50`) verifies **Layer A** and parts of **Layer B / D**. High Technical scores NEVER compensate for mediocre Visual Craft (`Layer C`), pointless animation (`Layer E`), or missing Human Acceptance (`Layer F`). All AI reviews MUST carry **`AI_ESTIMATED_REVIEW`**, **`UNVALIDATED_BY_HUMANS`**, and **`physical_5m_verified: false` (`UNVALIDATED_PHYSICAL_5M`)**.

---

## 1. Six Non-Compensatory Quality Layers

| Layer | Name | Automated & Critic Gates | Failure Effect |
| :---: | :--- | :--- | :--- |
| **Layer A** | **Functional Integrity** | Zero JS/console/network errors, `file://` air-gapped offline bundle, verified local OFL fonts, `verify-data` formula checks, pixel-lock `verifyLocks` | `BROKEN` if any fails |
| **Layer B** | **Presentation Readability** | RC.6 Projection-First role mins (`hero >= 80`, `opening >= 60`, `standard >= 42`, `body >= 24`, `chart >= 20`, `annotation >= 17`), `TYP-WRAP-001` zero orphans/unit-breaks, `PQC-01` WCAG contrast (incl. SVG sibling shapes), `RUN-DOCK-001` `.cif-dock` clear down to `1024×576` | Blocks delivery |
| **Layer C** | **Visual Craft & Anti-Cloning** | `CMP-REP-001` (`<= 60%` shared header lockup), authentic domain voice (`ART_DIRECTION_ENGINE`), high-craft imagery/illustrations/SVG (`>= 45%` deliberate visual mass), zero SVG stroke collisions (`GEO-SVG-001`) | `MEDIOCRE` max ceiling |
| **Layer D** | **Temporal Craft** | `TMP-STEP-001` real beat mutation & final reveal, `TMP-TRN-001` zero white flashes / stuck `.cif-morph-hidden`, `TMP-A11Y-001` `?reducedMotion=1` clarity, purposeful timing & static pause contrast | Blocks RC.7 experience claim |
| **Layer E** | **Web-Native Experience** | `INT-STATE-001` live mutations without `NaN/undefined`, cross-scene `CIFState` continuity where meaningful, passes Web-Native Value Test (`TEMPORAL_AND_EXPERIENCE_INTELLIGENCE.md`) | Downgrades to static slide score |
| **Layer F** | **Human Acceptance** | True human comprehension, memorability, preference, workshop test, real 5 m room check (`status: "AWAITING_OWNER_ACCEPTANCE"` until signed by Owner) | Always `UNVALIDATED_BY_HUMANS` until human check |

---

## 2. Calibrated Experience Grading Scale (Strict Ceiling Rule)

- **`BROKEN`**: Any runtime error, overflow, clipping, broken morph/step, `NaN` state, dock obstruction, or `verify-data` violation.
- **`MEDIOCRE`**: Passes `50/50` technical QA cleanly, yet relies on slide-doc prose, cloned top headers across `>60%` of scenes, static widget boxes, clipped/low-craft diagrams, or decorative bounce motion without narrative gain.
- **`CANDIDATE_PROFESSIONAL`**: Cohesive domain identity, projection-safe scale, crisp Vietnamese typography, clean rhythm + intentional static/kinetic contrast, verified temporal/interaction reliability under software QA.
- **`CANDIDATE_STRONG`**: Genuine Web-native storytelling where shared objects morph meaningfully across scenes, temporal pacing creates memorable insight, composition grammar avoids monotonous skeletons, interactive models clarify real trade-offs, and `first-pass` → `first-delivery` shows minimal unforced errors. **(Strict maximum rating for AI Critics!)**
- **`HUMAN_ACCEPTED`**: Reserved exclusively for human Owner sign-off (`owner-acceptance.json`). Never assign `"EXCELLENT"` or `"workshop-validated"` without recorded human verification.

---

## 3. Experience Critic Playback Protocol (RC.7)

1. Inspect **full-size `1600×900`** screenshots + **`1024×576`** Classroom Sim + **interactive min/max/tab states** + **`.webm` video playback**.
2. File actionable scene-scoped issue packets (`scene_id`, `state_id`, `issue`, `evidence`, `root_cause_hypothesis`, `severity`, `expected_improvement`, `preserve_constraints`, `acceptance_criteria`) for Autonomous Creative Refinement rather than vague prose.
3. Explicitly answer the **Playback Reality Check**:
   - *Could 80% of this scene's motion be deleted without losing understanding?* (If yes → flag P1 over-decoration.)
   - *Are transitions smooth and flash-free forward AND backward?*
   - *Can a live presenter pause, replay, and speak at their own pace without fighting auto-timers?*
