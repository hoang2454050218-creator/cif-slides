# Migration Guide: CIF Slides `v0.1.0-rc.12.1` → `v0.2.0-rc.1` (Grand Capability Fusion)

> **Backward Compatibility Guarantee:** All `30/30` RC12.1 regression tests (`Test A..AE`), existing `rc12` decks, and `FAST`/`STANDARD` passive builds (`0 KB` interactive runtime overhead) remain **100% compatible** without requiring manual migration.

---

## 1. What Changed in `v0.2.0-rc.1` (`quality_contract: "rc13"`)

| Area | RC12.1 Baseline (`872b46f`) | Grand Capability Fusion (`v0.2.0-rc.1`) | Action Needed for Existing Decks |
|---|---|---|---|
| **Runtime (`cif-runtime.js`)** | `v1.2.0` (beat retirement, `?` podium help, `N` notes, `CIFState.subscribe`) | `v1.3.0-fusion` — adds Option B+ `adapter.interaction` bridge, 10-path `cleanupActiveInteraction`, Fullscreen Auto-Hide (`F`/`F11` + `▴ Điều khiển`/`▴ Controls`), bilingual `vi`/`en` chrome, `CIFDeck.createGlGuard` | **None** (`0` breaking changes) |
| **Interaction Runtime** | Not shipped in Core | Opt-in `runtime/cif-interact.js` (`v0.9.2-fusion`: dynamic `stagePoint`, `createStateController`, `createHybridDriver`, `createSpringBank`, `createFocusProxyLayer`, `?interactive=0`) + opt-in `runtime/addons/cif-canvas-helpers.js` | Set `profile: "INTERACTIVE"` or `interactive: true` only when interaction is justified (`0 KB` on `FAST`/`STANDARD`) |
| **Cold-Start HTML Background** | Default browser white | Token-derived `<html style="background:...">` parsed from `--cif-canvas`/`--cif-bg-canvas` in `tokens.css` (zero dark flash on light B2B decks) | Automatic on `cif build` |
| **CLI & Forensics** | `init`, `build`, `lint`, `qa`, `gate`, `lock` | Adds `cif registry`, `cif forensics <dir> --micro-strip --crops --ownership-map`, `cif flywheel --propose|--verify`, Safe-Finish retry in `harness/record_playback.py`, and 4 static lint rules (`FOR-CANVAS-001`, `FOR-PERF-001`, `FOR-BLEED-001`, `FOR-CLIP-001`) | New lint rules are `STRONG_DEFAULT` warnings on `rc12` and `HARD_RULE` on `rc13` |
| **Knowledge & Skills** | RC.12 guides + 4 `SKILL.md` (`<= 60` lines) | 40-entry `intelligence/capability-registry.json`, 7-Lab Harvest (`LAB-01..07`), 32-entry `design-knowledge/negative-knowledge/INDEX.json`, opt-in `OWNER_CREATIVE_PROFILE.md`, and 3 specialist reference playbooks (all 4 `SKILL.md` remain `<= 60` lines & byte-identical) | Opt into `quality_contract: "rc13"` for new flagship/interactive decks |

---

## 2. Opting a Deck Into `rc13` & `INTERACTIVE`

1. Set `"quality_contract": "rc13"` in `deck.manifest.json`.
2. For operational interactive scenes, set `"profile": "INTERACTIVE"` (or `"interactive": true`), back both hands-off automatic playback and manual takeover with ONE `CIFInteract.createStateController` + `CIFInteract.createHybridDriver`, register `adapter.interaction` in `CIFDeck.registerScene(sceneId, { ... })`, add `.cif-spatial-focus-proxy` targets, and support `?interactive=0`.
3. Verify with:
   ```bash
   node tools/cif.mjs qa <project-dir>
   node tools/cif.mjs forensics <project-dir> --micro-strip --crops
   node tools/cif.mjs gate <project-dir> --gate all
   ```

---

## 3. Clean Rollback to Preserved RC12.1 Baseline

If you ever need to return strictly to the untouched RC12.1 framework baseline:
```bash
git checkout checkpoint/pre-grand-fusion-rc12.1
# or work directly in the untouched RC12.1 worktree on port 4185:
# .worktrees/rc12-1-candidate (commit 872b46f)
```
