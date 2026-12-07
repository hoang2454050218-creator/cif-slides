# Migration Guide — Upgrading to CIF Slides `v0.2.0-rc.5`

## 0. Upgrading from `v0.2.0-rc.4` to `v0.2.0-rc.5`
- **Zero breaking changes** to `runtime/cif-runtime.js`, `runtime/cif-interact.js`, `deck.manifest.json`, or frozen `v0.2.0-rc.4` projects.
- **Multi-Cue QA & Forensics:** `cif qa` and `cif forensics` now step through all registered semantic cues (`0 .. maxStep`) on multi-cue scenes and report `cue_inspections`. Fix any latent intermediate-beat contrast/overlap defects surfaced on Beats `1..N`.
- **Signed & Range Source Extraction:** `cif init --from <doc>` now preserves `-0,5°C`, `-18°C`, `15–20 phút` verbatim and strips inline Markdown markers automatically.
- **RC14 Interactive Scaffolding:** `cif init --profile INTERACTIVE|STANDARD|FLAGSHIP` scaffolds `cif-creative-search/rc14` + `directions/` options ready for `cif gate --gate A|B|C`; `cif refine-log --stage first-pass` auto-archives `first-pass/` for `DELIV-001`.
- **Contextual Aesthetics:** Rice-drying RC4 aesthetic choices (`Newsreader`, `Be Vietnam Pro`, `#F3F0EA`, `<= 28` words/beat, 3-phase transitions) are explicitly contextual patterns—tailor visual identity, typography, and density to your target domain.

## 1. Upgrading from `v0.1.0-rc.12` / `rc.12.1` to `v0.2.0-rc.5`
1. **Manifest Contract:** Set `"quality_contract": "rc14"` on new `FLAGSHIP` / creative decks (keep `"rc12"` on lightweight `FAST` decks — full backward compatibility preserved).
2. **Asset Binding:** Declare scene assets inside `<script type="application/json" class="cif-scene-assets">{...}</script>` and resolve them via `window.CIFAssets.get(key)` so `cif build` embeds data-URIs cleanly for `file:///` offline WebGL2 parity.
3. **Structured Cues:** Register multi-beat scenes via `CIFDeck.registerScene(id, { cues: [{ cueId, title, narration, triggerPhrase, mandatoryMs, settleMode: "still" }], enterCue, finishReveal, replayCue, onExit })`. Set `mandatoryMs: 0` on Cue 0 when Cue 0 boots settled immediately.
4. **Typography Hygiene (Non-Breaking Warnings):** Remove ALL-CAPS `JetBrains Mono` eyebrows (`TYP-MONO-001`) and SVG photo-pattern/heavy-stroked display numerals (`TYP-ORNAMENT-001`). Prefer max 2 local SIL OFL-1.1 families at `300/400/500`.
5. **Transition Hygiene:** Replace CSS cross-fades across beat text layers with deterministic JS Three-Phase Non-Overlapping sequencing (`Exit -> Pure Optical Move -> Reveal -> 0% GPU`).

## 2. Upgrading from `v0.2.0-rc.1` / `rc.2` / `rc.3` to `v0.2.0-rc.4`
- Zero breaking changes to `runtime/cif-runtime.js`, `runtime/cif-interact.js`, `CIFState`, `CIFDeck`, or existing `CAP-FUS-001..040` IDs.
- New capabilities `CAP-FUS-041..043` are additive; `TYP-MONO-001` and `TYP-ORNAMENT-001` emit `WARNING` severity only (`hard_failure_count` unaffected on legacy decks).
- `package.json` now enforces `"private": true` and `"license": "UNLICENSED"` until Owner licence sign-off.

## 3. Rollback Instructions
All prior baselines remain preserved as immutable annotated Git tags:
- Roll back to RC4 Final Masterpiece (`:4190`): `git checkout v0.2.0-rc.4` (`9da621fb`)
- Roll back to RC3 Mastered (`:4189`): `git checkout checkpoint/pre-final-mastering-rc3` (`43a8c10`)
- Roll back to RC3 Stage Transfer (`:4188`): `git checkout v0.2.0-rc.3-phase1-stage-freeze` (`09b159c`)
- Roll back to RC2 Creative Entry (`:4187`): `git checkout v0.2.0-rc.2-phase1-freeze` (`e97720a`)
- Roll back to RC1 Grand Fusion (`:4186`): `git checkout v0.2.0-rc.1-fusion-freeze` (`df2e2dc`)
- Roll back to RC12.1 Newcomer Loop: `git checkout v0.1.0-rc.12.1-framework-freeze` (`872b46f`)
