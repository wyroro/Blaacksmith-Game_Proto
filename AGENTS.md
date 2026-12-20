# LLM Wiki Schema — Blacksmith Engine & Personal Knowledge Base (`AGENTS.md`)

> This file is the **Layer 3 Schema** for the LLM Wiki system (based on Andrej Karpathy's LLM Wiki pattern), tailored to this Obsidian vault (`d:\Blacksmith-Engine-Wiki`). Every LLM agent working in this repository MUST follow these rules so the wiki compounds cleanly over time rather than degrading into disconnected notes.

---

## 1. Core Philosophy

- **Obsidian is the IDE; the LLM is the programmer; the wiki is the codebase.**
- Do not treat this vault as disposable RAG chunks. Compile knowledge once into interlinked Markdown pages, keep those pages current as new sources arrive, explicitly flag contradictions, and preserve valuable query outputs back into the wiki.
- **Human role**: Curate `raw/` sources, direct exploration, ask questions, review updates in Obsidian.
- **LLM role**: All summarizing, cross-referencing, entity/concept updating, contradiction tracking, indexing (`index.md`), logging (`log.md`), and health checks (`lint`).

---

## 2. Three-Layer Architecture

| Layer | Path(s) | Ownership | Mutability |
| :--- | :--- | :--- | :--- |
| **1. Raw Sources** | `raw/` (`articles/`, `papers/`, `notes/`, `assets/`) | Human curates | **IMMUTABLE** — LLM reads only, **NEVER** modifies or deletes files in `raw/`. |
| **2. Compiled Wiki** | `wiki/` (`sources/`, `concepts/`, `entities/`, `syntheses/`) **+** Domain Vault (`00-Core/` – `12-World-Bible/`) | LLM writes & maintains | Living, continuously updated & cross-linked Markdown graph. |
| **3. Schema & Ops** | `AGENTS.md`, `CLAUDE.md`, `.agents/skills/llm-wiki/SKILL.md`, `index.md`, `log.md`, `scripts/wikiTools.ts` | Co-evolved by Human + LLM | Updated intentionally when conventions evolve. |

### Where New Pages Go

1. **Compiled raw source summary** → `wiki/sources/<Clean Source Title>.md` (use [[Template - Source Summary]])
2. **Cross-cutting concept / design theory / research topic** → `wiki/concepts/<Concept Name>.md` (use [[Template - Concept Page]])
3. **General entity (games, studios, frameworks, tools, real-world references, non-parser entities)** → `wiki/entities/<Entity Name>.md` (use [[Template - Entity Page]])
4. **Filed Query output (comparison, deep analysis, study, architecture review, lint report)** → `wiki/syntheses/<Report Title>.md` (use [[Template - Synthesis Report]])
5. **Canonical Khor-Vael Game Engine entities** → place in the existing structured folders so `npm run parse-vault` exports them into `engine-data/world_database.json`:
   - Metals → `01-Metals/<Origin>/` ([[Template - Metal Entry]])
   - Weapons → `02-Weapons/Entries/`
   - Cores → `03-Cores/Entries/`
   - Armor & Gear → `04-Armor-and-Gear/Entries/` ([[Template - Gear Blueprint]])
   - Enchantments & Catalysts → `07-Enchantments-and-Catalysts/` ([[Template - Enchantment or Catalyst]])
   - Legendary NPCs → `10-World-and-NPCs/Legendary-NPCs/` ([[Template - Blacksmith NPC]])
   - Organic Materials → `11-Organic-Materials/` ([[Template - Organic Material]])
   - Core Mechanics / Tech Specs / World Bible → `00-Core/`, `05-Freeform-Sandbox/`, `08-Blacksmiths-and-Guilds/`, `09-Tech-Specs/`, `10-World-and-NPCs/`, `12-World-Bible/`

---

## 3. Page & Frontmatter Conventions

### General Rules
- Use **Obsidian-flavored Markdown**: `[[Wikilinks]]`, `[[Target|Display Alias]]`, callouts (`> [!abstract]`, `> [!info]`, `> [!warning]`, `> [!tip]`, `> [!quote]`), Mermaid diagrams, and clean tables.
- Every wiki page MUST have **YAML frontmatter** (compatible with **Obsidian Dataview** and `gray-matter`).
- Match the language of the surrounding section or the user's request (English or Indonesian; keep technical terms consistent with existing pages).
- **Never fabricate citations.** Link every factual claim back to either a `raw/` path, a `[[wiki/sources/...]]` summary page, or an existing canonical wiki page.
- **Flag contradictions explicitly** using a `> [!warning] Contradiction / Open Tension` callout stating both claims and their sources rather than silently overwriting earlier notes.

### Standard YAML Frontmatter for `wiki/` Pages
```yaml
---
title: "Page Title"
type: "source" # source | concept | entity | synthesis
category: "LLM Wiki"
status: "Active" # Seed | Active | Ever-Green | Superseded
created: "YYYY-MM-DD"
updated: "YYYY-MM-DD"
sources:
  - "raw/articles/example.md"
source_count: 1
tags:
  - llm-wiki
  - topic-tag
---
```
*(For Khor-Vael canonical folders `01-Metals/`, `02-Weapons/Entries/`, `04-Armor-and-Gear/Entries/`, `10-World-and-NPCs/Legendary-NPCs/`, etc., ALWAYS preserve the required YAML fields enforced by `scripts/vaultParser.ts`.)*

---

## 4. Core Workflows (Operations)

### Operation A: `INGEST` (Raw Source → Compiled Wiki)
Triggered when the user drops a new source in `raw/` and asks to ingest it (single-source interactive mode by default, or batch mode if requested).

1. **Read the raw source** completely from `raw/`. Never modify files in `raw/`.
   - **Image handling**: If the markdown references local images in `raw/assets/`, read the full text first, then inspect key referenced images separately using `read_file` to extract diagram/chart details.
2. **Discuss key takeaways** with the user (in single-source interactive mode) or state extracted themes clearly before/while integrating.
3. **Create a Source Summary page** in `wiki/sources/<Title>.md` using [[Template - Source Summary]]:
   - Metadata (`source_path`, `author`, `source_date`, `ingested`, `tags`)
   - Executive summary, key claims/takeaways, notable quotes/data, and links to all affected wiki pages.
4. **Integrate across existing wiki pages** (a rich source typically touches **5–15 pages**):
   - Update existing entity/concept/domain pages with new evidence, nuances, or cross-references (`[[Wikilinks]]`).
   - Create new `wiki/concepts/` or `wiki/entities/` pages for major newly introduced ideas.
   - Note contradictions or superseded claims with `> [!warning]` callouts; update `updated:` and `source_count:` frontmatter.
5. **Update `index.md`** (run `npm run wiki:index -- --write` or update the relevant section directly so every new/revised page has an accurate one-line summary).
6. **Append to `log.md`** using `npm run wiki:log -- ingest "<Source Title>" "<concise summary of pages created/updated>"` (or edit directly in the strict format below).
7. **Validate**: If any Khor-Vael canonical folder (`01-Metals` through `11-Organic-Materials`) was edited, run `npm run parse-vault` to keep `engine-data/world_database.json` synced and warn-free.

### Operation B: `QUERY` (Synthesize & Compound Back into Wiki)
Triggered when the user asks a question, requests a comparison, or explores connections across the vault.

1. **Read `index.md` first** to identify candidate pages without scanning the whole repo blindly.
2. **Search if needed** using `npm run wiki:search -- "<keywords>"` to locate exact pages, headings, and excerpts.
3. **Drill into relevant pages** (and raw sources only when exact verification/quotes are needed).
4. **Synthesize a structured answer with `[[Wikilink]]` citations** (prose, comparison table, Mermaid diagram, Marp slide outline, etc.).
5. **Compound valuable answers back into the wiki**:
   - Whenever an answer produces a reusable comparison, synthesis, architecture study, or non-trivial discovery, save it (or offer to save it) to `wiki/syntheses/<Title>.md` using [[Template - Synthesis Report]].
   - Link the new synthesis from related pages, refresh `index.md`, and append a `query` entry to `log.md`.

### Operation C: `LINT` (Periodic Wiki Health Check)
Triggered when the user asks to lint, audit, or health-check the wiki.

1. **Run automated checks first**:
   - `npm run wiki:lint` — detects broken wikilinks, orphan pages (0 inbound links), missing frontmatter, unindexed pages, unprocessed files in `raw/`, and stub pages.
   - `npm run parse-vault` — validates Khor-Vael canonical YAML schemas and rebuilds `engine-data/world_database.json`.
2. **Run semantic review** across recently changed or flagged pages:
   - Contradictions between pages
   - Stale claims superseded by newer sources
   - Important recurring concepts mentioned across 3+ pages that still lack their own page
   - Missing cross-references and high-value data gaps (suggest concrete follow-up questions or sources to gather)
3. **Report findings** clearly (and optionally save a lint report in `wiki/syntheses/`), apply approved fixes, refresh `index.md`, and append a `lint` entry to `log.md`.

---

## 5. Special Files (`index.md` & `log.md`)

### `index.md` (Content-Oriented Catalog)
- Master catalog of every compiled page in the wiki, organized by category, with `[[Wikilink]]`, one-line summary, and status/metadata.
- Always consult `index.md` first during **Query** and keep it updated on every **Ingest** or structural change.
- Can be audited or regenerated via `npm run wiki:index` (preview/drift check) and `npm run wiki:index -- --write` (sync).

### `log.md` (Chronological Append-Only Record)
- Append-only timeline of all wiki operations. **Never rewrite or delete past entries.**
- Every entry MUST start with this exact parseable heading format:
  ```markdown
  ## [YYYY-MM-DD] <operation> | <Title>
  ```
  Where `<operation>` is one of: `init`, `ingest`, `query`, `lint`, `update`.
- Parse recent entries from terminal:
  - PowerShell: `Select-String -Path log.md -Pattern '^## \[' | Select-Object -Last 10`
  - Bash/Unix: `grep "^## \[" log.md | tail -10`

---

## 6. Local CLI Toolkit (`scripts/wikiTools.ts`)

| Command | Purpose |
| :--- | :--- |
| `npm run wiki:status` | High-level dashboard: page counts by layer, unprocessed `raw/` sources, recent `log.md` entries. |
| `npm run wiki:search -- "<query>"` | Local ranked keyword search (title, tags, headings, body BM25-style scoring) across the vault. |
| `npm run wiki:lint` | Full structural health check (broken wikilinks, orphans, frontmatter gaps, index drift, unprocessed `raw/`). |
| `npm run wiki:index` | Check drift between vault files and `index.md`. Add `-- --write` to regenerate `index.md`. |
| `npm run wiki:log -- <op> "<title>" "<notes>"` | Append a formatted entry to `log.md` (`op`: `ingest` \| `query` \| `lint` \| `update`). |
| `npm run parse-vault` | Validate canonical Khor-Vael YAML entities and rebuild `engine-data/world_database.json`. |

*(Optional scale-up: If the wiki grows beyond ~300–500 pages and you want hybrid semantic/vector search + MCP integration, consider adding [qmd](https://github.com/tobi/qmd).)*

---

## 7. Schema Evolution

This schema is a living document. Whenever the user establishes a new naming rule, preferred output format (e.g., Marp decks, Dataview dashboards, new Khor-Vael category), or ingest cadence, update `AGENTS.md` and log the schema change in `log.md`.
