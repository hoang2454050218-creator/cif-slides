# Coding Agent Compatibility & Adapter Matrix

> **Honesty Mandate (Section VIII):** Compatibility claims distinguish between workspace mechanisms verified directly in this environment vs. standard file-convention compatibility.

| Agent / Environment | Discovery Mechanism in This Repo | Verification Status | Notes |
| :--- | :--- | :--- | :--- |
| **Google Antigravity** | `.agents/skills/*/SKILL.md` + root `AGENTS.md` | **VERIFIED (Local Environment)** | Follows `agy-customizations` hierarchical workspace discovery (`.agents/skills/` + `AGENTS.md`). |
| **Claude Code (`@anthropic-ai/claude-code`)** | `.claude/skills/` or `skills/*/SKILL.md` + `CLAUDE.md` / `AGENTS.md` | **COMPATIBLE (Standard `agentskills.io` Format; CLI v2.1.233 detected on host)** | Conformant YAML frontmatter (`name`, `description`, `license`, `metadata`). Run `node adapters/install-agent-links.mjs` to populate `.claude/skills/` if desired. |
| **OpenAI Codex CLI (`@openai/codex`)** | `AGENTS.md` + `.agents/skills/*/SKILL.md` | **COMPATIBLE (Standard Convention; CLI v0.156.1 detected on host)** | `AGENTS.md` routes Codex directly into `skills/cif-slides/SKILL.md` and `tools/cif.mjs`. |
| **Cursor / Windsurf** | `AGENTS.md` + `skills/*/SKILL.md` | **COMPATIBLE (File Convention, Unverified Live UI)** | Reads `AGENTS.md` workspace instructions; not tested inside live Cursor GUI during this session. |
| **Web Chat Only (ChatGPT / Claude Web / Gemini Web — No Terminal)** | `workshop/CHAT_ONLY_LITE_SKILL_VI.md` | **VERIFIED OUTPUT PATTERN (With Explicit Limits)** | Generates a standalone single-file HTML slide deck directly in chat; lacks local Playwright QA, Studio lock hashes, and offline `.woff2` binary embedding. |
