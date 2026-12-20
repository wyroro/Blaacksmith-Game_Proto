---
name: llm-wiki
description: >-
  Operate and maintain this Obsidian vault as a persistent, compounding LLM Wiki
  following Karpathy's 3-layer architecture (raw/ immutable sources, compiled wiki,
  AGENTS.md schema, index.md catalog, log.md chronicle, and wikiTools CLI).
  Use whenever the user asks to ingest a source from raw/, query the wiki,
  file a synthesis, lint/audit the knowledge base, or check wiki status.
---

# LLM Wiki Operations Skill

This workspace uses the **LLM Wiki** pattern defined in `AGENTS.md`. Always treat `AGENTS.md` as the authoritative schema for folder layout, frontmatter fields, and conventions.

## Quick Dispatch

| User Intent | Operation | Primary Commands / Files |
| :--- | :--- | :--- |
| "Ingest ...", "process raw/...", "add this article/paper/note" | **Ingest** | Read `raw/...`, write `wiki/sources/...`, update linked pages, run `npm run wiki:index -- --write`, `npm run wiki:log -- ingest ...` |
| "Ask / compare / explain / synthesize ..." | **Query** | Read `index.md`, run `npm run wiki:search -- "<terms>"`, drill into pages, optionally file to `wiki/syntheses/...` |
| "Lint / audit / health check the wiki" | **Lint** | Run `npm run wiki:lint` and `npm run parse-vault`, inspect contradictions/gaps, log pass |
| "Wiki status / what's unprocessed / recent activity" | **Status** | Run `npm run wiki:status` |

## Operation Checklists

### 1. Ingest
1. Confirm the target file exists in `raw/` (or run `npm run wiki:status` to see unprocessed files).
2. Read the entire source file without modifying anything in `raw/`.
   - If the source references local images under `raw/assets/`, read the text first and inspect referenced images separately with `read_file`.
3. Create a compiled summary page in `wiki/sources/<Title>.md` following `Templates/Template - Source Summary.md`.
4. Cross-link and update existing affected pages across `wiki/` and `00-Core/`–`12-World-Bible/` (flag contradictions with `> [!warning] Contradiction` callouts; increment `source_count` and update `updated`).
5. Create new `wiki/concepts/` or `wiki/entities/` pages for important newly introduced ideas.
6. Refresh `index.md` (`npm run wiki:index -- --write`) and append a `log.md` entry (`npm run wiki:log -- ingest "<Title>" "<summary>"`).
7. If any Khor-Vael canonical domain folder (`01-Metals`, `02-Weapons`, `03-Cores`, `04-Armor-and-Gear`, `07-Enchantments-and-Catalysts`, `10-World-and-NPCs/Legendary-NPCs`, `11-Organic-Materials`) changed, run `npm run parse-vault`.

### 2. Query
1. Read `index.md` first to map relevant pages.
2. Run `npm run wiki:search -- "<query>"` when scanning for specific terms or cross-references.
3. Read the matched pages and synthesize an answer with `[[Wikilink]]` citations.
4. If the answer produces a valuable comparison, design synthesis, or reusable analysis, file it into `wiki/syntheses/<Title>.md` (using `Templates/Template - Synthesis Report.md`), cross-link it, update `index.md`, and append a `query` entry to `log.md`.

### 3. Lint
1. Run `npm run wiki:lint` and `npm run parse-vault`.
2. Review structural findings (broken wikilinks, orphan pages, missing frontmatter, unindexed pages, unprocessed `raw/` files) plus semantic issues (contradictions, stale claims, recurring unpaged concepts).
3. Present prioritized findings and proposed fixes; apply approved fixes, refresh `index.md`, and append a `lint` entry to `log.md`.
