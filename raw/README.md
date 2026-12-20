---
title: "Raw Sources — Immutable Input Layer"
category: "LLM Wiki Infrastructure"
type: "hub"
status: "Active"
updated: "2026-12-14"
tags:
  - llm-wiki
  - raw-sources
---

# Raw Sources (`raw/`)

> [!warning] Immutability Rule
> Everything inside `raw/` is **human-curated source of truth**. The LLM **reads** files here during **Ingest**, **Query**, and **Lint** passes, and **NEVER edits, rewrites, or deletes** files inside `raw/`.

## Folder Layout

| Subfolder | Purpose |
| :--- | :--- |
| `raw/articles/` | Web articles, devlogs, and design essays (great with **Obsidian Web Clipper**). |
| `raw/papers/` | Research papers, GDD drafts, PDFs, whitepapers, and technical specs. |
| `raw/notes/` | Brainstorms, voice transcripts, meeting notes, and unstructured idea dumps. |
| `raw/assets/` | Locally downloaded images, diagrams, and media attachments (`Obsidian → Settings → Files and links → Attachment folder path: raw/assets`). |

## Quick Ingest Workflow

1. Drop or clip a new file into the appropriate subfolder (`raw/articles/`, `raw/papers/`, or `raw/notes/`).
2. *(Optional)* If clipping a web article with images in Obsidian, run **"Download attachments for current file"** (bind it to `Ctrl+Shift+D` in Obsidian Hotkeys) so images are saved locally in `raw/assets/`.
3. Tell your LLM agent:
   - `"Ingest raw/articles/<filename>.md into the wiki"` (single-source interactive ingest), or
   - `"Ingest all unprocessed sources in raw/"` (batch ingest).
4. The LLM will read the source, create a compiled summary in `wiki/sources/`, cross-link and update relevant pages across `wiki/` and `00-Core/`–`12-World-Bible/`, refresh [[index]], and append an entry to [[log]].

## Navigation
- [[index|Master Wiki Index]]
- [[log|Wiki Operation Log]]
- [[00-START-HERE|Vault Dashboard]]
