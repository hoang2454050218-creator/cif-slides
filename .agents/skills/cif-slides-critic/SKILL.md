---
name: cif-slides-critic
description: >-
  CIF Slides Two-Pass Reference-Calibrated Critic & Forensics (v0.2.0-rc.5 · RC.14): Domain-calibrated
  non-compensatory evaluation, multi-cue beat inspection, CRIT-ORDINARY-001 / CRIT-COMP-001 enforcement,
  and strict Engineering vs. Artistic vs. Owner status separation.
license: UNLICENSED (Pending Owner Decision)
metadata:
  version: "0.2.0-rc.5"
---

# CIF Slides Critic — Domain-Calibrated Critique & Gate G (`v0.2.0-rc.5`)

> **[GATE G CONTRACT]** Follow `design-knowledge/evaluation/CREATIVE_CRITIC_12AXIS_RC11.md` and `references/visual-forensics-checklist.md`. Always separate `engineering_qa_status`, `ai_artistic_estimate` (`AI_ESTIMATED_REVIEW` · `UNVALIDATED_BY_HUMANS` · `UNVALIDATED_PHYSICAL_5M`), and `owner_acceptance_status` (`AWAITING_OWNER_ACCEPTANCE`).

## 1. Pass 1 — De-Labeled Blind Comprehension & Domain Reference Ceiling (`--pass 1`)
- Inspect ONLY raw `source_constraints`, `?chrome=0` captures (`1920×1080` & `1024×576`), intermediate beat states, and real-pace `.webm` clips. Hide QA scores, status badges, and builder self-rationales.
- Evaluate against external professional benchmarks **appropriate to the deck's actual domain** (e.g., B2B executive strategy, technical architecture, financial/economic report, clinical atlas, or scientific documentary): (A) Typography & Vietnamese diacritic clarity, (B) Visual/material craft authenticity, (C) Analytical/scientific fidelity & source grounding, (D) Layout & visual hierarchy fit for content density, (E) Transition & motion hygiene (zero ghosting), (F) Interaction value where present, (G) Audience comprehension & podium readiness. Never penalize a deck for diverging from the rice-drying flagship style.
- **Anti-Easy-QA (`CRIT-ORDINARY-001` / `CRIT-COMP-001`):** `50/50` QA and `0/5` forensics are hygiene only. Reject ordinary, plastic, or cluttered label-only slides (`ordinary_or_plastic_rejected: true`, `redesign_required: true`) blocking `CANDIDATE_PROFESSIONAL`.

## 2. Pass 2 — Split Audit, Multi-Cue Forensics & Delivery Gate (`--pass 2`)
- Verify multi-cue `cif qa` (`50/50`, `0` temporal issues, all semantic beats inspected), multi-cue `cif forensics --micro-strip --crops` (`0/5` defect families), `cif gate --gate all` (`7/7`), and `1920×1080` `30 FPS` playback `.webm` + `ffprobe` `.lineage.json` when delivering creative milestones.
- Valid `redesign_required: true` reviews block Gate G (`DELIV-REDESIGN-001`, CLI `exit 1`). Never self-set `ACCEPTED`.
