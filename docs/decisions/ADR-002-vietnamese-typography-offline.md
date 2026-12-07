# ADR-002: Vietnamese-First Offline Typography & Diacritic Safety

- **Status:** Accepted (2026-11-25)
- **Context:** Vietnamese text combines vowel modifiers (`ă`, `â`, `ê`, `ô`, `ơ`, `ư`) with tone marks (` sắc`, `huyền`, `hỏi`, `ngã`, `nặng`), producing tall stacked glyphs (`Ẫ`, `Ệ`, `Ử`, `Ỗ`, `Ắ`) that routinely clip under Western display line-heights (`1.0–1.08`) or fall back to mismatched system glyphs when Google Fonts CDN is unreachable in classrooms.

## Decision

1. **Local SIL OFL-1.1 Font Subset Staging**: Stage verified `vietnamese`, `latin`, and `latin-ext` `.woff2` subsets alongside upstream `LICENSE` files in `runtime/fonts/` (`Be Vietnam Pro`, `Lora`, `Noto Serif`, `Space Grotesk`, `JetBrains Mono`).
2. **Base64 Font Embedding in Offline Bundles**: `cif build` embeds only the active font families declared in `deck.manifest.json` directly into `dist/<slug>-offline.html` as `@font-face` data URIs so offline presentations render identically without internet access.
3. **Diacritic-Safe Line-Height Floors & Clipping QA**: Enforce `--cif-lh-display >= 1.18` (default `1.22`) for Vietnamese display headings, forbid `overflow: hidden` directly on Vietnamese heading text nodes, and verify absence of glyph/box clipping in headless Chromium (`harness/browser_qa.py`).
