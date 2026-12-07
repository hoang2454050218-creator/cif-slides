# Learning Loop & Post-Project Experience Evolution Lab (`v0.1.0-rc.8`)

## Core Governance Principles (Mandate §XI)

1. **Local-Only & Privacy-Safe by Default**: Lesson logs live in `intelligence/learning-loop/lessons.local.jsonl` or project `feedback/`. Never commit private data or raw transcripts.
2. **No Mid-Project Rule Mutation**: While building a presentation, agents follow frozen canonical standards and store user preferences inside project `deck.manifest.json -> owner_preferences`. Canonical framework updates happen strictly post-milestone via [`RETROSPECTIVE_PROTOCOL.md`](./RETROSPECTIVE_PROTOCOL.md).
3. **Strict Classification Gate (`node tools/cif.mjs retro-validate`)**: `USER_PREFERENCE`, `PROJECT_SPECIFIC_DECISION`, `BRAND_CONSTRAINT`, `EXPERIMENTAL_HYPOTHESIS`, and `LOW`-confidence records are mechanically blocked from `PROMOTED_TO_KNOWLEDGE_BASE`.
4. **Zero Overhead for Beginners**: Never runs during normal `FAST` or `STANDARD` deck authoring.
