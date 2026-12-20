"""Phase 2 Foundation test suite: Config, 21-table SQLite, Obsidian parser, incremental sync, backlinks & duplicates."""

from __future__ import annotations

import hashlib
import sqlite3
from pathlib import Path

import pytest

from vn_studio.config import PathSecurityError, StudioConfig, StudioDefaults, StorageConfig, VaultConfig, load_config
from vn_studio.db.connection import DatabaseManager
from vn_studio.db.schema import REQUIRED_TABLES
from vn_studio.knowledge.indexer import LoreIndexer
from vn_studio.obsidian.parser import parse_markdown_text


def _make_temp_config(tmp_path: Path, vault_dir: Path) -> StudioConfig:
    studio_root = tmp_path / "studio"
    studio_root.mkdir(parents=True, exist_ok=True)
    return StudioConfig(
        studio_root=studio_root,
        project_name="ANTIGRAVITY VN STUDIO TEST",
        version="0.1.0",
        vault=VaultConfig(path=vault_dir.resolve(), read_only=True, excluded_dirs=[".obsidian"]),
        storage=StorageConfig(
            db_path=studio_root / "data" / "test.db",
            drafts_dir=studio_root / "data" / "drafts",
            backups_dir=studio_root / "data" / "backups",
            exports_dir=studio_root / "data" / "exports",
        ),
        defaults=StudioDefaults(),
    )


def test_config_loads_and_blocks_path_traversal(tmp_path: Path) -> None:
    vault = tmp_path / "vault"
    vault.mkdir()
    cfg = _make_temp_config(tmp_path, vault)

    safe = cfg.resolve_safe_vault_path("notes/hero.md")
    assert str(safe).startswith(str(vault.resolve()))

    with pytest.raises(PathSecurityError):
        cfg.resolve_safe_vault_path("../../outside.md")

    with pytest.raises(PathSecurityError):
        cfg.resolve_safe_studio_path("../escape.txt")


def test_sqlite_initializes_all_21_tables_and_enforces_classification(tmp_path: Path) -> None:
    db = DatabaseManager(tmp_path / "studio.db")
    tables = db.initialize()

    assert len(REQUIRED_TABLES) == 21
    for required in REQUIRED_TABLES:
        assert required in tables

    # Invalid classification must be rejected by SQLite CHECK constraint
    with pytest.raises(sqlite3.IntegrityError):
        with db.transaction() as conn:
            conn.execute(
                """
                INSERT INTO knowledge_entities (
                    entity_id, slug, name, entity_type, classification, created_at, updated_at
                ) VALUES ('e1', 'test', 'Test', 'character', 'INVALID_STATUS', '2026-01-01', '2026-01-01')
                """
            )


def test_markdown_parser_extracts_yaml_links_tags_and_handles_bad_yaml() -> None:
    sample = """---
title: "Borin Anvil-Heart"
type: character
tags:
  - legendary-npc
  - Ferrum
aliases:
  - Anvil-Heart
---

# Borin

Borin mentors new smiths at [[Ironhearth Hold#Main Forge|The Great Forge]] and opposes [[Magnar Iron-Lung]].

```markdown
[[Ignored Inside Code Block]] #ignored_tag
```

He teaches #kintsugi_doctrine and keeps #iron-discipline.
"""
    note = parse_markdown_text(sample, relative_path="npcs/Borin.md", absolute_path="/v/npcs/Borin.md")
    assert note.frontmatter_error is None
    assert note.title == "Borin Anvil-Heart"
    assert note.frontmatter["type"] == "character"
    targets = [(w.target, w.heading, w.alias) for w in note.wikilinks]
    assert ("Ironhearth Hold", "Main Forge", "The Great Forge") in targets
    assert ("Magnar Iron-Lung", None, None) in targets
    assert all(w.target != "Ignored Inside Code Block" for w in note.wikilinks)
    assert "legendary-npc" in note.tags
    assert "kintsugi_doctrine" in note.tags
    assert "ignored_tag" not in note.tags

    broken = "---\ntitle: [unterminated\n---\nBody text."
    bad_note = parse_markdown_text(broken, relative_path="bad.md", absolute_path="/v/bad.md")
    assert bad_note.frontmatter_error is not None
    assert bad_note.title == "bad"


def test_read_only_incremental_sync_backlinks_duplicates_and_unknowns(tmp_path: Path) -> None:
    vault = tmp_path / "vault"
    (vault / "chars").mkdir(parents=True)
    (vault / "places").mkdir(parents=True)
    (vault / "drafts_dup").mkdir(parents=True)

    f_borin = vault / "chars" / "Borin.md"
    f_borin.write_text(
        "---\ntitle: Borin\ntype: character\n---\nLives in [[Ironhearth]].\n",
        encoding="utf-8",
    )
    f_city = vault / "places" / "Ironhearth.md"
    f_city.write_text(
        "---\ntitle: Ironhearth\ntype: location\n---\nHome of [[Borin]].\n",
        encoding="utf-8",
    )
    # Intentional duplicate character note with same title in another folder
    f_dup = vault / "drafts_dup" / "Borin-Copy.md"
    f_dup.write_text(
        "---\ntitle: Borin\ntype: character\nstatus: draft\n---\nAlternate notes on Borin.\n",
        encoding="utf-8",
    )

    def snapshot_vault_hashes() -> dict[str, str]:
        return {
            p.relative_to(vault).as_posix(): hashlib.sha256(p.read_bytes()).hexdigest()
            for p in vault.rglob("*.md")
        }

    before_hashes = snapshot_vault_hashes()

    cfg = _make_temp_config(tmp_path, vault)
    db = DatabaseManager(cfg.storage.db_path)
    indexer = LoreIndexer(cfg, db)

    # Sync #1
    r1 = indexer.sync_vault()
    assert r1.status == "SUCCESS"
    assert r1.files_scanned == 3
    assert r1.files_added == 3
    assert r1.files_modified == 0
    assert r1.files_removed == 0
    assert r1.duplicates_detected == 1
    # Vault must remain 100% unmodified (READ-ONLY)
    assert snapshot_vault_hashes() == before_hashes

    # Missing character fields must default to UNKNOWN (never fabricated negative facts)
    with db.connect() as conn:
        borin_row = conn.execute("SELECT * FROM characters WHERE name = 'Borin'").fetchone()
        assert borin_row is not None
        assert borin_row["race_or_origin"] == "UNKNOWN"
        assert borin_row["role"] == "UNKNOWN"

        city_ent = conn.execute(
            "SELECT entity_id FROM knowledge_entities WHERE name = 'Ironhearth'"
        ).fetchone()
        assert city_ent is not None

    # Backlinks to Ironhearth must include Borin
    backlinks = indexer.get_backlinks(city_ent["entity_id"])
    assert len(backlinks) == 1
    assert backlinks[0]["from_name"] == "Borin"

    # Mutate Vault externally: modify Ironhearth, add Nerissa, remove Borin-Copy
    f_city.write_text(
        "---\ntitle: Ironhearth\ntype: location\n---\nUpdated bastion of [[Borin]].\n",
        encoding="utf-8",
    )
    (vault / "chars" / "Nerissa.md").write_text(
        "---\ntitle: Nerissa\ntype: character\n---\nNavigator of the outer sea.\n",
        encoding="utf-8",
    )
    f_dup.unlink()

    # Sync #2: incremental change detection
    r2 = indexer.sync_vault()
    assert r2.files_scanned == 3
    assert r2.files_added == 1
    assert r2.files_modified == 1
    assert r2.files_removed == 1
    assert r2.files_unchanged == 1
    assert r2.duplicates_detected == 0
