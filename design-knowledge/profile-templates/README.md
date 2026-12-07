# Neutral Creative Profile Template & Private Local Preferences

CIF Slides ships with a **strictly neutral, person-free sample profile** (`neutral-creative-profile.example.json`, `default_exploration_mode: "PROJECT_FIRST"`, `preferences: []`).

## How Private Preferences Work
1. **Local & Untracked Only:** Any user-specific taste or presentation habit lives exclusively inside `.cif-local/profiles/<profile-id>.json` (gitignored and excluded from `npm pack` distribution).
2. **Never Overrides User Brief:** Explicit `source_constraints` from the current user brief always take precedence over local preferences (`retrieveCreativeContext`).
3. **CLI & Studio Controls:**
   - Check status: `node tools/cif.mjs memory status`
   - Disable / Reset / Delete: `node tools/cif.mjs memory disable|reset|delete`
   - Or configure visually in CIF Slide Studio (`Direction` tab → *Bộ nhớ Sáng tạo Cá nhân*).
