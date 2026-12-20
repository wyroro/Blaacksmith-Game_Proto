"""Character dossier, voice guide, sprite manifest, and relationship graph manager."""

from __future__ import annotations

import json
import uuid
from typing import Any

from ..db.connection import DatabaseManager, utc_now_iso
from ..models import KnowledgeStatus
from ..obsidian.parser import slugify


class CharacterManager:
    """Manages VN character profiles, voice rules, and relationship graphs in SQLite."""

    def __init__(self, db: DatabaseManager) -> None:
        self.db = db

    def upsert_character(
        self,
        *,
        name: str,
        character_id: str | None = None,
        entity_id: str | None = None,
        role: str = "UNKNOWN",
        faction_id: str | None = None,
        race_or_origin: str = "UNKNOWN",
        personality: dict[str, Any] | None = None,
        voice_rules: dict[str, Any] | None = None,
        relationships: dict[str, Any] | None = None,
        sprite_manifest: dict[str, Any] | None = None,
        classification: KnowledgeStatus = KnowledgeStatus.DRAFT,
        source_path: str | None = None,
        actor: str = "CHARACTER_DESIGNER",
    ) -> str:
        cid = character_id or f"char_{slugify(name)}"
        now = utc_now_iso()
        with self.db.transaction() as conn:
            conn.execute(
                """
                INSERT INTO characters (
                    character_id, entity_id, name, role, faction_id, race_or_origin,
                    personality_json, voice_rules_json, relationships_json, sprite_manifest_json,
                    classification, source_path, created_at, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT(character_id) DO UPDATE SET
                    entity_id = COALESCE(excluded.entity_id, characters.entity_id),
                    name = excluded.name,
                    role = excluded.role,
                    faction_id = excluded.faction_id,
                    race_or_origin = excluded.race_or_origin,
                    personality_json = excluded.personality_json,
                    voice_rules_json = excluded.voice_rules_json,
                    relationships_json = excluded.relationships_json,
                    sprite_manifest_json = excluded.sprite_manifest_json,
                    classification = excluded.classification,
                    source_path = COALESCE(excluded.source_path, characters.source_path),
                    updated_at = excluded.updated_at
                """,
                (
                    cid,
                    entity_id,
                    name,
                    role,
                    faction_id,
                    race_or_origin,
                    json.dumps(personality or {}, ensure_ascii=False),
                    json.dumps(voice_rules or {}, ensure_ascii=False),
                    json.dumps(relationships or {}, ensure_ascii=False),
                    json.dumps(sprite_manifest or {}, ensure_ascii=False),
                    classification.value,
                    source_path,
                    now,
                    now,
                ),
            )
            self.db.record_audit(
                conn,
                actor=actor,
                action="CHARACTER_UPSERT",
                target_type="character",
                target_id=cid,
                details={"name": name, "classification": classification.value},
            )
        return cid

    def get_character(self, character_id: str) -> dict[str, Any] | None:
        with self.db.connect() as conn:
            row = conn.execute(
                "SELECT * FROM characters WHERE character_id = ?", (character_id,)
            ).fetchone()
        if not row:
            return None
        return self._hydrate(row)

    def list_characters(self) -> list[dict[str, Any]]:
        with self.db.connect() as conn:
            rows = conn.execute("SELECT * FROM characters ORDER BY name").fetchall()
        return [self._hydrate(r) for r in rows]

    def set_relationship(
        self,
        character_id: str,
        target_character_id: str,
        *,
        relation_label: str,
        affinity: int = 0,
        notes: str = "",
        actor: str = "CHARACTER_DESIGNER",
    ) -> dict[str, Any]:
        """Set or update a directed character relationship edge."""
        with self.db.transaction() as conn:
            row = conn.execute(
                "SELECT relationships_json FROM characters WHERE character_id = ?",
                (character_id,),
            ).fetchone()
            if not row:
                raise KeyError(f"Character not found: {character_id}")
            rels = json.loads(row["relationships_json"] or "{}")
            rels[target_character_id] = {
                "relation": relation_label,
                "affinity": int(affinity),
                "notes": notes,
            }
            conn.execute(
                "UPDATE characters SET relationships_json = ?, updated_at = ? WHERE character_id = ?",
                (json.dumps(rels, ensure_ascii=False), utc_now_iso(), character_id),
            )
            self.db.record_audit(
                conn,
                actor=actor,
                action="CHARACTER_RELATIONSHIP_SET",
                target_type="character",
                target_id=character_id,
                details={
                    "target": target_character_id,
                    "relation": relation_label,
                    "affinity": affinity,
                },
            )
            return rels[target_character_id]

    def _hydrate(self, row: Any) -> dict[str, Any]:
        d = dict(row)
        d["personality"] = json.loads(d.pop("personality_json", "{}") or "{}")
        d["voice_rules"] = json.loads(d.pop("voice_rules_json", "{}") or "{}")
        d["relationships"] = json.loads(d.pop("relationships_json", "{}") or "{}")
        d["sprite_manifest"] = json.loads(d.pop("sprite_manifest_json", "{}") or "{}")
        return d
