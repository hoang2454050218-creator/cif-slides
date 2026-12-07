---
name: cif-slides
description: >-
  Primary entrypoint for CIF Slides v0.2.0-rc.5 — AI-Native Web Presentation Framework separating
  immutable source constraints from replaceable staging, supporting diverse visual identities,
  typography, densities, rendering methods, and interactions with strict technical, Vietnamese
  diacritic, source-integrity, and two-pass blind critique gates.
license: UNLICENSED (Pending Owner Decision)
metadata:
  version: "0.2.0-rc.5"
---

# CIF Slides — Creative Entrypoint (`v0.2.0-rc.5` · `RC.14`)

> **[CORE CONTRACT]** Preserve user `source_constraints` verbatim; treat CIF palette, typography, density, scene count, rendering tech, and transitions as **contextual `staging_suggestions`** matched to the subject, audience, and decision goal — **never clone one flagship aesthetic onto unrelated domains**. Enforce strict technical correctness, source grounding (`DATA-GROUND-001`), Vietnamese diacritic legibility (`--cif-lh-display >= 1.18`), WCAG/APCA contrast, and authentic non-plastic visual craft (`CRIT-ORDINARY-001`). Stamp `AI_ESTIMATED_REVIEW` · `UNVALIDATED_BY_HUMANS` · `UNVALIDATED_PHYSICAL_5M`; never self-set `ACCEPTED` or `OWNER_SELECTED`.

## 1. 8-Step Fresh-Agent Workflow
1. **Discover (`node tools/cif.mjs registry`)**: Inspect verified capabilities (`STABLE_CORE` + optional addons); Blender/UE5 are never required for standard Web decks.
2. **Initialize (`node tools/cif.mjs init <dir> --from <doc> --profile FAST|STANDARD|INTERACTIVE|FLAGSHIP`)**: Lock `source_constraints` verbatim (preserving signed figures like `-0,5°C`, `-18°C`, ranges like `15–20 phút`, zero invented numbers).
3. **Gates A–C (`cif-slides-director`)**: Choose visual identity, typography, narrative structure, density, and representation modality from the brief; for `STANDARD`/`INTERACTIVE`/`FLAGSHIP`, produce `>= 2` genuinely distinct runnable key-scene options before scaling.
4. **Gates D–F (`cif-slides-craft`)**: Build clean, speaker-controlled scenes (`CIFDeck.registerScene`, `CIFInteract.createStateController` where interaction adds analytical value, `CIFAssets.get` for offline `file:///` parity, zero idle GPU spin).
5. **Preview (`node tools/cif.mjs studio <dir>`)**: Inspect Audience (`?mode=audience&chrome=0`), Presenter (`?mode=presenter`), and Dual-Screen Console (`?role=presenter-console`) with per-project Resume.
6. **Gate G (`cif-slides-critic`)**: Run `cif critic-packet <dir> --pass 1` & `--pass 2`, multi-cue `cif qa` (`50/50`), multi-cue `cif forensics --micro-strip --crops` (`0/5`), and `cif gate <dir> --gate all` (`7/7`).
7. **Build Offline (`node tools/cif.mjs build <dir>`)**: Deliver `dist/<slug>-offline.html` verified over `file:///`.
8. **Handoff**: Stop at `AWAITING_OWNER_ACCEPTANCE` with live preview URL + native `1920×1080` playback proof.
