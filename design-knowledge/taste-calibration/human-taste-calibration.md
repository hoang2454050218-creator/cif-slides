# Human Taste Calibration & Dual-Axis Evaluation Rubric

> **Final Product Directive §2 & §8:** Distinguish between *Exceptional*, *Good Enough*, *Clean-but-Mediocre*, and *Defective / AI Slop*. High technical scores never compensate for mediocre creative quality, and creative flair never excuses hard technical defects.

## 1. Four-Tier Human Taste Calibration

| Tier | Label | Concrete Characteristics | Release Gate Eligibility |
| :--- | :--- | :--- | :--- |
| **Tier 4** | **Exceptional (Xuất sắc)** | Unmistakable point-of-view tailored to subject matter; action titles form a tight logical chain; bespoke visual anchors (zero filler icons); effortless Vietnamese typography rhythm; numbers carry full context & honest baselines; whole deck breathes with varied cadence. | Eligible for Reference Showcase & `AWAITING_OWNER_ACCEPTANCE` |
| **Tier 3** | **Good Enough (Đủ tốt — Thực dụng)** | Clear argument, honest data, readable Vietnamese typography, zero technical bugs, cohesive palette, purposeful structure—even if layout choices stay conservatively classical (`FAST` profile target). | Eligible for Workshop & Production Handoff (`AWAITING_OWNER_ACCEPTANCE`) |
| **Tier 2** | **Clean-but-Mediocre (Sạch lỗi nhưng tầm thường)** | Passes contrast and overflow checks (`50/50` technical!), **yet** uses vague topic titles (*"Giải pháp của chúng tôi"*), repeats 3-box layouts on 5 slides, or feels interchangeable with any corporate template. | **`REVIEW_REQUIRED`** — Critic must flag specific narrative/composition upgrades |
| **Tier 1** | **Defective / AI Slop (Lỗi kỹ thuật hoặc AI đại trà)** | Clipped Vietnamese diacritics, overflowing boxes, broken interactive buttons, hallucinated decorative KPIs, neon purple glassmorphic soup, or unreadable contrast. | **`BLOCKED`** — Must fix before human review |

---

## 2. Dual-Axis Non-Compensatory Scorecard (100 Points Total)

### Axis A: Technical Quality — 50 Points (Measured by `cif lint` + `harness/browser_qa.py`)
1. **Build, Schema & Lock Integrity (10 pts)**: Valid `cif-deck/v0.1` manifest, zero SHA-256 lock violations, clean offline bundle generation.
2. **Multi-Viewport Layout & Overflow Cleanliness (10 pts)**: Zero horizontal/vertical clipping at `1920×1080`, `1366×768`, and `1280×720`.
3. **Vietnamese Typography & Font Fidelity (10 pts)**: Verified OFL Vietnamese subsets loaded, `--cif-lh-display >= 1.16`, zero ascender/diacritic clipping across headings.
4. **Contrast & Accessibility (10 pts)**: WCAG 2.2 contrast floors met across inspected text nodes, keyboard nav (`←/→/G/N`), ARIA live region, reduced-motion compliance.
5. **Runtime, Asset & Interaction Integrity (10 pts)**: Zero console/network errors, offline bundle self-contained, interactive controls verified to mutate DOM state cleanly.

### Axis B: Creative Quality — 50 Points (Evaluated by Independent `cif-slides-critic` + Human Calibration)
1. **Narrative Clarity & Argument Progression (10 pts)**: Coherent pattern arc, action titles, clean slide-vs-notes separation.
2. **Subject-Matter & Audience Appropriateness (10 pts)**: Palette, tone, and modality fit room physics and domain culture.
3. **Typography, Composition & Visual Hierarchy (10 pts)**: 3-second focal anchor, bottom-sightline discipline, optical alignment, negative space.
4. **Information & Number Honesty (10 pts)**: Zero fabricated numbers, `%` vs `điểm %` precision, honest zero-baseline charts, explicit assumptions/sources.
5. **Whole-Deck Coherence & Anti-Generic Originality (10 pts)**: Varied pattern cadence across slides, zero unmotivated AI slop (`AGD-*`).

### Non-Compensatory Gate Rules
- Any `HARD_RULE` technical failure forces status = `BLOCKED` regardless of Creative score.
- Creative score `< 34/50` (Tier 1 or low Tier 2) forces status = `REVIEW_REQUIRED` even if Technical score = `50/50`.
- Status `ACCEPTED` can **only** be granted by the human owner (`owner-acceptance.json`), never by AI self-scoring.
