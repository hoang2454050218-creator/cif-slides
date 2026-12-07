# CIF Slides Quickstart (`v0.2.0-rc.4`)

Go from raw source notes to a verified, speaker-controlled, air-gap offline Web presentation in 8 exact commands.

```bash
# 1. Verify Node.js (>= 20) & dependencies
node -v && npm ci

# 2. Discover verified framework capabilities (43 entries, 6 maturity classes)
node tools/cif.mjs registry --maturity STABLE_CORE

# 3. Initialize a clean project from your source notes
node tools/cif.mjs init my-talk --from notes.md --profile STANDARD

# 4. Inspect or edit scenes in my-talk/scenes/ following skills/cif-slides/SKILL.md
#    (Keep source_constraints immutable; <= 28 stage words/beat; SIL OFL-1.1 fonts)

# 5. Live preview in CIF Slide Studio (Audience, Presenter & Dual-Screen Console)
node tools/cif.mjs studio my-talk --port 4173

# 6. Run automated build + lint + data grounding + multi-viewport/temporal QA
node tools/cif.mjs qa my-talk

# 7. Run 5-family visual forensics (hardware WebGL2 + SHA-256 lineage)
node tools/cif.mjs forensics my-talk --micro-strip --crops

# 8. Build air-gap single-file offline HTML (double-click dist/<slug>-offline.html anywhere)
node tools/cif.mjs build my-talk
```

## Presenter Shortcuts on Stage
- `→` / `Space`: Advance next beat (waits indefinitely; never outruns the speaker)
- `←`: Step backward cleanly settled
- `N`: Toggle Speaker Notes Drawer + Next-Beat Preview
- `H`: Clean Audience Stage (`?chrome=0`)
- `F`: Fullscreen with auto-hiding dock
- `Alt+R` / `Shift+R`: Replay current beat / restart scene
- `?`: Open built-in keyboard shortcut overlay
