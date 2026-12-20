"""Phase 7 UI API end-to-end tests against a real local uvicorn instance (zero extra deps)."""

from __future__ import annotations

import json
import socket
import threading
import time
import urllib.error
import urllib.request
from pathlib import Path

import uvicorn

from vn_studio.config import StudioConfig, StudioDefaults, StorageConfig, VaultConfig
from vn_studio.ui import create_app


def _find_free_port() -> int:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.bind(("127.0.0.1", 0))
        return int(s.getsockname()[1])


def _req(base: str, path: str, method: str = "GET", payload: dict | None = None) -> tuple[int, dict | list | str]:
    data = json.dumps(payload).encode("utf-8") if payload is not None else None
    req = urllib.request.Request(
        f"{base}{path}",
        data=data,
        method=method,
        headers={"Content-Type": "application/json"} if data else {},
    )
    try:
        with urllib.request.urlopen(req, timeout=5) as resp:
            raw = resp.read().decode("utf-8")
            ctype = resp.headers.get("Content-Type", "")
            return resp.status, json.loads(raw) if "application/json" in ctype else raw
    except urllib.error.HTTPError as err:
        raw = err.read().decode("utf-8")
        return err.code, json.loads(raw)


def test_studio_web_api_covers_all_8_views_and_canon_guards(tmp_path: Path) -> None:
    vault = tmp_path / "vault"
    vault.mkdir()
    (vault / "Borin.md").write_text("---\ntitle: Borin\ntype: character\n---\nMaster smith.\n", encoding="utf-8")

    studio_root = tmp_path / "studio"
    cfg = StudioConfig(
        studio_root=studio_root,
        project_name="ANTIGRAVITY VN STUDIO API TEST",
        version="0.1.0",
        vault=VaultConfig(path=vault.resolve(), read_only=True, excluded_dirs=[]),
        storage=StorageConfig(
            db_path=studio_root / "data" / "studio.db",
            drafts_dir=studio_root / "data" / "drafts",
            backups_dir=studio_root / "data" / "backups",
            exports_dir=studio_root / "data" / "exports",
        ),
        defaults=StudioDefaults(),
    )
    app = create_app(cfg)
    port = _find_free_port()
    server = uvicorn.Server(uvicorn.Config(app, host="127.0.0.1", port=port, log_level="error"))
    thread = threading.Thread(target=server.run, daemon=True)
    thread.start()

    base = f"http://127.0.0.1:{port}"
    for _ in range(40):
        try:
            code, _ = _req(base, "/api/dashboard")
            if code == 200:
                break
        except Exception:
            time.sleep(0.05)

    try:
        # 1. HTML Index + Static assets
        code, html = _req(base, "/")
        assert code == 200 and "ANTIGRAVITY VN STUDIO" in str(html)

        # 2. Knowledge Sync
        code, sync_res = _req(base, "/api/sync", method="POST")
        assert code == 200 and sync_res["files_scanned"] == 1

        # 3. World Bible entities
        code, ents = _req(base, "/api/entities?entity_type=character")
        assert code == 200 and len(ents) == 1

        # 4. Story Studio + VN Designer + Simulator
        _, arc = _req(base, "/api/story/arcs", "POST", {"title": "Act I"})
        _, ch = _req(
            base,
            "/api/story/chapters",
            "POST",
            {"arc_id": arc["arc_id"], "chapter_code": "I-1", "title": "Opening", "timeline_marker": "Day 1"},
        )
        _, sc1 = _req(base, "/api/story/scenes", "POST", {"chapter_id": ch["chapter_id"], "title": "Hearth"})
        _, sc2 = _req(base, "/api/story/scenes", "POST", {"chapter_id": ch["chapter_id"], "title": "Anvil"})
        _req(base, "/api/story/flags", "POST", {"flag_key": "lit_forge"})
        _, chc = _req(
            base,
            "/api/story/choices",
            "POST",
            {
                "scene_id": sc1["scene_id"],
                "prompt_text": "Light the Forge",
                "flags_delta": {"lit_forge": True},
                "next_scene_id": sc2["scene_id"],
            },
        )
        code, sim = _req(
            base,
            "/api/vn/simulate",
            "POST",
            {"start_scene_id": sc1["scene_id"], "choice_ids": [chc["choice_id"]]},
        )
        assert code == 200 and sim["flags"]["lit_forge"] is True
        assert sim["current_scene"]["scene_id"] == sc2["scene_id"]

        # 5. Quests & Achievements
        code, q = _req(base, "/api/quests", "POST", {"title": "First Spark", "quest_type": "main"})
        assert code == 200 and q["quest_id"]
        code, ach = _req(
            base,
            "/api/achievements",
            "POST",
            {"name": "Spark Lit", "description": "Lit the forge.", "unlock_conditions": ["flag:lit_forge==true"]},
        )
        assert code == 200 and ach["achievement_id"]

        # 6. Agents Control
        code, agents = _req(base, "/api/agents")
        assert code == 200 and len(agents["agents"]) == 9

        # 7. Approval Center: AI self-approve blocked (400), Creative Director approve + apply works
        code, prop = _req(
            base,
            "/api/proposals",
            "POST",
            {
                "title": "Add Borin note",
                "target_kind": "vault_note",
                "target_path": "Borin.md",
                "proposed_content": "---\ntitle: Borin\ntype: character\n---\nMaster smith of Ferrum.\n",
            },
        )
        assert code == 200
        bad_code, _ = _req(
            base,
            f"/api/proposals/{prop['proposal_id']}/review",
            "POST",
            {"decision": "APPROVED", "reviewer": "GAME_DIRECTOR"},
        )
        assert bad_code == 400

        ok_code, _ = _req(
            base,
            f"/api/proposals/{prop['proposal_id']}/review",
            "POST",
            {"decision": "APPROVED", "reviewer": "Creative Director"},
        )
        assert ok_code == 200

        # 8. Export Engine
        code, exp = _req(base, "/api/export", "POST", {"adapter": "renpy", "base_name": "api_test"})
        assert code == 200 and "label " in exp["preview"]
    finally:
        server.should_exit = True
        thread.join(timeout=3)
