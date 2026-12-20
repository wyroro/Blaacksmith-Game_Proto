# ANTIGRAVITY VN STUDIO

An AI-assisted, approval-governed **Visual Novel Development Studio** built in modular Python + SQLite + FastAPI, integrated read-only with an existing Obsidian Knowledge Vault and 9 Antigravity specialist agent skills.

---

## Core Architecture (13 Modules)

| # | Module | Package / Location |
| :---: | :--- | :--- |
| 1 | **Agent Orchestrator & 9 Specialist Agents** | `vn_studio/agents/` + `../.agents/skills/vn-*/SKILL.md` |
| 2 | **Knowledge Management Engine** | `vn_studio/knowledge/` (`7-tier` classification: `CANON`, `ESTABLISHED_CONTEXT`, `PROPOSED`, `DRAFT`, `APPROVED`, `CONFLICT`, `UNKNOWN`) |
| 3 | **Obsidian Vault Connector (Read-Only Default)** | `vn_studio/obsidian/connector.py` |
| 4 | **Lore Indexing Engine & Duplicate Detector** | `vn_studio/obsidian/parser.py`, `vn_studio/knowledge/indexer.py` |
| 5 | **Story Development Engine** | `vn_studio/story/engine.py` (`Universe → Story → Arc → Chapter → Scene → Dialogue → Choice → Consequence → Ending`) |
| 6 | **Character Management Engine** | `vn_studio/characters/manager.py` |
| 7 | **Visual Novel Branching Engine** | `vn_studio/vn/runtime.py` |
| 8 | **Quest Management Engine (8 Types + DAG)** | `vn_studio/quests/engine.py` |
| 9 | **Achievement Engine (7 Types + Chains)** | `vn_studio/achievements/engine.py` |
| 10 | **Continuity Validation Engine** | `vn_studio/validation/checker.py` (`ERROR` / `WARNING` / `INFO`) |
| 11 | **Approval Management Engine** | `vn_studio/approval/manager.py` (Unified Diffs + SHA-256 Stale Invalidation) |
| 12 | **Version Control, Backup & Audit Engine** | `data/backups/`, `audit_logs`, local Git repo |
| 13 | **Engine-Agnostic Export Engine** | `vn_studio/export/adapters.py` (`json`, `markdown`, `renpy`) |

---

## Quickstart (Windows PowerShell)

```powershell
Set-Location "d:\Blacksmith-Engine-Wiki\antigravity-vn-studio"

# 1. Initialize 21-table normalized SQLite database
.\.venv\Scripts\python.exe studio.py init

# 2. Read-only incremental sync from configured Obsidian Vault
.\.venv\Scripts\python.exe studio.py sync

# 3. Inspect status, entities, duplicates, or all 9 specialist agents
.\.venv\Scripts\python.exe studio.py status
.\.venv\Scripts\python.exe studio.py entities --type character
.\.venv\Scripts\python.exe studio.py agents

# 4. Run Game Director 9-agent planning pipeline into isolated drafts
.\.venv\Scripts\python.exe studio.py plan-brief "Act I: The First Fracture Toll" --focus "Borin"

# 5. Run Continuity Validation & Export (json | markdown | renpy)
.\.venv\Scripts\python.exe studio.py validate
.\.venv\Scripts\python.exe studio.py export --adapter renpy --name khor_vael_script

# 6. Launch Dark-Themed 8-View Studio Web UI (http://127.0.0.1:8765)
.\.venv\Scripts\python.exe studio.py serve --host 127.0.0.1 --port 8765

# 7. Run complete automated test suite (Phases 2–8)
.\.venv\Scripts\python.exe -m pytest -v
```

---

## Configuration & Switching Vaults

Edit `config/studio_config.json` or pass `--vault "C:\Path\To\Your\Vault"` / `VN_STUDIO_VAULT_PATH`.
- **Read-Only Default:** Syncing and indexing never modify or delete source notes.
- **Canon Protection:** AI outputs default to `DRAFT` / `PROPOSED`. All specialist agents (including Game Director) are hard-blocked from approving canon or writing directly to the Vault.
- **Mandatory Approval Flow:** `GENERATE → VALIDATE → CREATE PROPOSAL → CREATIVE DIRECTOR REVIEW → APPROVE / REJECT / REQUEST REVISION → BACKUP → APPLY CHANGES → VERIFY → AUDIT LOG`.
- **Stale Hash Protection:** If a Vault file changes after Creative Director review, approval is automatically invalidated (`STALE_INVALIDATED`) prior to write.
- **Rollback:** Every applied Vault modification creates a timestamped backup under `data/backups/` and supports byte-exact SHA-256 rollback.

---

## 9 Specialist Agent Skills (`.agents/skills/`)

- `vn-game-director` (Agent A)
- `vn-lore-analyst` (Agent B)
- `vn-story-architect` (Agent C)
- `vn-character-designer` (Agent D)
- `vn-narrative-writer` (Agent E)
- `vn-visual-novel-designer` (Agent F)
- `vn-quest-designer` (Agent G)
- `vn-achievement-designer` (Agent H)
- `vn-continuity-editor` (Agent I)
