# Khor-Vael Blacksmith Engine

Bundled repository containing the three active pillars of the **Khor-Vael** project:

1. **Obsidian World Bible & LLM Wiki** (`00-Core/`–`12-World-Bible/`, `wiki/`, `engine-data/`, `scripts/`, `index.md`, `log.md`)
2. **Khor-Vael Forge Simulator** (`forge-simulator/` — React/Vite web game & fullscreen launcher)
3. **ANTIGRAVITY VN STUDIO** (`antigravity-vn-studio/` — Python/FastAPI narrative & visual novel studio)

## Quick Start

### 1. Obsidian World Bible & LLM Wiki (Root)

```bash
npm install
npm run wiki:status
npm run parse-vault
```

Other useful commands: `npm run wiki:search -- "<query>"`, `npm run wiki:lint`, and `npm run wiki:index`.

### 2. Khor-Vael Forge Simulator (`forge-simulator/`)

```bash
cd forge-simulator
npm install
npm run dev
```

For a production build and standalone fullscreen desktop launch on Windows:

```bash
cd forge-simulator
npm run build
```

Then run `Play Khor-Vael.bat` from the repository root.

### 3. ANTIGRAVITY VN STUDIO (`antigravity-vn-studio/`)

Create a Python virtual environment, install dependencies, and point `VN_STUDIO_VAULT_PATH` to the extracted repository root (or update `vault.path` in `antigravity-vn-studio/config/studio_config.json`):

```bash
cd antigravity-vn-studio
python -m venv .venv
```

On Windows PowerShell:

```powershell
.\.venv\Scripts\activate
pip install -r requirements.txt
$env:VN_STUDIO_VAULT_PATH = (Resolve-Path ..).Path
python studio.py serve --host 127.0.0.1 --port 8765
```

On macOS/Linux:

```bash
source .venv/bin/activate
pip install -r requirements.txt
export VN_STUDIO_VAULT_PATH="$(cd .. && pwd)"
python studio.py serve --host 127.0.0.1 --port 8765
```
