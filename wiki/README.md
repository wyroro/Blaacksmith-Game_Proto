---
title: "LLM Wiki — Compiled Knowledge Layer"
category: "LLM Wiki Infrastructure"
type: "hub"
status: "Active"
updated: "2026-12-14"
tags:
  - llm-wiki
  - wiki-layer
---

# LLM Wiki Layer (`wiki/`)

> [!abstract] Persistent, Compounding Knowledge
> This directory holds the LLM-compiled knowledge layer built following the **LLM Wiki** architecture (Karpathy pattern). Unlike one-off RAG queries, knowledge here is **compiled once and continuously updated** as new sources arrive in `raw/` and new questions are answered.

## How `wiki/` Integrates with Existing Khor-Vael Folders

This vault serves a **unified knowledge graph**:

- **Domain-Canonical Game Engine & Worldbuilding (`00-Core/` – `12-World-Bible/`)**: Structured domain entities (metals, weapons, gear, catalysts, runes, legendary NPCs, world bible, tech specs) parsed by `scripts/vaultParser.ts` into `engine-data/world_database.json`.
- **General & Research Synthesis Layer (`wiki/`)**:
  - `wiki/sources/` — One compiled summary & takeaway page per raw source ingested from `raw/`.
  - `wiki/concepts/` — Cross-cutting concepts, mechanics theory, research ideas, and mental models.
  - `wiki/entities/` — Entities outside the strict Khor-Vael parser folders (external games, real-world references, studios, tools, systems, or broader lore entities).
  - `wiki/syntheses/` — Filed answers from **Query** operations: comparisons, trade-off tables, architecture studies, and periodic **Lint** reports.

## Ownership

- **Human**: Curates `raw/`, directs analysis, asks questions, reviews diffs/links in Obsidian.
- **LLM Agent**: Owns creation, cross-referencing, contradiction flagging, updating [[index]], and appending to [[log]] according to `AGENTS.md`.

## Navigation
- [[index|Master Wiki Index]]
- [[log|Wiki Operation Log]]
- [[00-START-HERE|Vault Dashboard]]
