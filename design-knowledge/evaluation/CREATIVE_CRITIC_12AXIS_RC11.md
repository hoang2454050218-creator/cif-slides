# CIF SLIDES `RC.14` (Phase 1) — TWO-PASS BLIND & 12-AXIS CRITIC PROTOCOL

> **Governance & Epistemic Tags**: Every AI review MUST carry `AI_ESTIMATED_REVIEW` · `AI_ESTIMATED_COMPREHENSION` · `UNVALIDATED_BY_HUMANS` · `UNVALIDATED_PHYSICAL_5M` (`physical_5m_verified: false`). Never conflate AI-estimated comprehension with observed human audience testing (`OBSERVED_HUMAN_AUDIENCE`), and never stamp `WORLD-CLASS`, `MASTERPIECE`, `PRODUCTION-PROVEN`, or `OWNER_ACCEPTED`.

---

## 1. Two-Pass Critic Separation (Mandatory on `rc14` / Phase 1)

Generate isolated review packets via `node tools/cif.mjs critic-packet <project-dir> --pass 1` and `--pass 2`:

### Pass 1 — Blind Comprehension Audit (Media + Raw Brief ONLY)
- **Visible inputs:** Raw user brief (`source_constraints` only), neutral-named `1600×900` / `1024×576` captures, real-pace `.webm` playback clips (when motion/interactive), and required fallbacks (`?interactive=0` / reduced-motion).
- **Hidden inputs (`blind_inputs_verified`):** QA `50/50` scores, forensics JSON, lint JSON, Builder `selection_rationale` / prose justifications, speaker notes, and option/version identities.
- **4 Mandatory Comprehension Questions:**
  1. `what_is_lost_or_changed` — *Khán giả nhìn thấy điều gì bị mất, đứt gãy hoặc thay đổi trên khung hình?*
  2. `why_it_happens` — *Vì sao điều đó xảy ra (cơ chế/nguyên nhân hiển thị trực quan)?*
  3. `who_decides_next` — *Tiếp theo ai phải quyết định hoặc làm gì?*
  4. `proving_frame_or_beat` — *Khung hình, trạng thái hoặc nhịp cụ thể nào chứng minh điều đó?*
- **Label-Only Comprehension Rule (`CRIT-COMP-001`):** Whenever an answer can only be inferred by reading text labels/badges (`comprehension_source: "LABEL_TEXT_ONLY"`) rather than seeing the visual structure or transformation, the Critic MUST record a scene+beat-anchored finding (`{ rule_id: "CRIT-COMP-001", scene_id, beat_id, message }`).

### Pass 2 — Factual Grounding, Technical Integrity & Podium Readiness
- Reveal verified facts (`canonical-data.json`), source provenance, `qa/technical-report.json`, `qa/forensics-report.json`, `speaker_notes`, keyboard/podium controls, and air-gap offline parity.
- Emit **orthogonal split verdicts**:
  - `technical_delivery_verdict`: `"PASS"` | `"NEEDS_TECHNICAL_FIX"`
  - `creative_direction_verdict`: `"READY_FOR_OWNER_REVIEW"` | `"REDESIGN_REQUIRED"`
- Explicitly permit **`technical_delivery_verdict: "PASS"` (`50/50`) alongside `creative_direction_verdict: "REDESIGN_REQUIRED"` (`redesign_required: true`)**.

---

## 2. Anti-Gaming Law (`CRIT-NOGAME-001`) & 12 Non-Compensatory Axes
- **NEVER reward or penalize based on:** card count, animated frame count, GPU %, technology count, or an arithmetic mean across axes.
- A crisp **static single-frame scene (`0` video, `0` rAF)** that visually demonstrates what changes, why, and who decides next MUST pass cleanly (`delivery_ready: true`).
- Twelve independent ordinal axes: `content_integrity`, `communication_quality`, `creative_concept`, `typography`, `composition`, `asset_craftsmanship`, `visual_representation`, `narrative_continuity`, `motion_quality`, `interaction_value`, `presenter_usability`, `whole_experience_quality`.
- Ordinal bands: `BROKEN < MEDIOCRE < ACCEPTABLE < CANDIDATE_PROFESSIONAL < CANDIDATE_STRONG < EXCEPTIONAL_CANDIDATE`.

---

## 3. Valid Review Record vs. Delivery Readiness Block (`DELIV-REDESIGN-001`)
- An honest review recording `MEDIOCRE` / `BROKEN` and `redesign_required: true` is a **valid review record** (`review_record_valid: true`, `0` schema errors in `validateCalibratedReview12Axis`).
- Simultaneously, `redesign_required: true`, `creative_direction_verdict: "REDESIGN_REQUIRED"`, `calibrated_band <= MEDIOCRE`, or unresolved `CRIT-COMP-001` **BLOCKS delivery readiness** (`GATE_G_FIRST_DELIVERY.passed = false`, `all_gates_passed = false`, CLI `cif gate` exits `1`, and Studio/Hub flag `BLOCKED_REDESIGN_REQUIRED`).
- Legacy `rc8`–`rc13` reports remain readable via `normalizeCreativeReviewRecord()` with explicit migration metadata; rejected fixtures are never edited to make them pass.


---

## 6. External Reference Calibration & Status Separation (`v0.2.0-rc.4`)

- **External Reference Ceiling (8 Non-Compensatory Dimensions A–H):** Calibrate every flagship critique against external real-world standards (macro photography, museum typography, Financial Times analytical graphics, cinema transition hygiene) rather than internal historical baselines.
- **Strict Separation of Engineering, Artistic, and Owner Status:** Always report three independent fields: `engineering_qa_status` (`50/50`, `0/5` forensics), `ai_artistic_estimate` (`AI_ESTIMATED_REVIEW`, `UNVALIDATED_BY_HUMANS`, `UNVALIDATED_PHYSICAL_5M`), and `owner_acceptance_status` (`AWAITING_OWNER_ACCEPTANCE` — never self-upgraded to `ACCEPTED` by an agent).
