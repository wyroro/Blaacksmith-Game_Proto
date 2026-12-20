# CLAUDE.md — LLM Wiki Schema Pointer

Read and follow **`AGENTS.md`** in this repository root before performing any wiki operation.

`AGENTS.md` is the single canonical schema for this Obsidian LLM Wiki (`raw/` immutable sources, `wiki/` + `00-Core/`–`12-World-Bible/` compiled wiki, `index.md`, `log.md`, and `scripts/wikiTools.ts` CLI commands).

Quick reminders:
- **Never edit files in `raw/`.**
- **Read `index.md` first** on any query; use `npm run wiki:search -- "<query>"` for targeted lookups.
- **Update `index.md` and append to `log.md`** (`## [YYYY-MM-DD] <op> | <Title>`) on every `ingest`, `query` (when filed), or `lint`.
- Run `npm run wiki:lint` for health checks and `npm run parse-vault` after editing canonical Khor-Vael domain entries.
