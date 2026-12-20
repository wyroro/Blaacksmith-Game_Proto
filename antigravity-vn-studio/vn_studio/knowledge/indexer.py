"""Lore Indexing Engine: entity classification, backlinks, projections, and duplicate detection."""

from __future__ import annotations

import hashlib
import json
import sqlite3
import uuid
from dataclasses import dataclass, field
from typing import Any

from ..config import StudioConfig
from ..db.connection import DatabaseManager, utc_now_iso
from ..models import EntityType, KnowledgeStatus, ParsedMarkdownNote
from ..obsidian.connector import ObsidianVaultConnector
from ..obsidian.parser import slugify


@dataclass
class DuplicateCluster:
    duplicate_group_id: str
    entity_type: str
    normalized_key: str
    entities: list[dict[str, Any]] = field(default_factory=list)


@dataclass
class SyncReport:
    sync_id: str
    vault_path: str
    status: str
    files_scanned: int
    files_added: int
    files_modified: int
    files_removed: int
    files_unchanged: int
    entities_indexed: int
    relationships_indexed: int
    resolved_links: int
    duplicates_detected: int
    parse_errors: list[dict[str, str]] = field(default_factory=list)


def _stable_id(prefix: str, key: str) -> str:
    digest = hashlib.sha1(key.encode("utf-8")).hexdigest()[:12]
    return f"{prefix}_{digest}"


def classify_entity_type(note: ParsedMarkdownNote) -> EntityType:
    """Deterministically infer one of the 10 supported entity types from YAML, tags, and path.

    Never invents facts; falls back cleanly to WORLD_RULE when a general lore note has no specific type.
    """
    fm = note.frontmatter
    rel_lower = note.relative_path.lower()
    tags = set(note.tags)
    explicit_type = str(fm.get("type", "") or "").strip().lower()
    explicit_cat = str(fm.get("category", "") or "").strip().lower()

    # 1. Quest signals (check before generic 'npc' tag so NPC Order Systems classify as quest)
    if explicit_type == "quest" or "quest" in tags or "order bengkel" in rel_lower:
        return EntityType.QUEST

    # 2. Explicit character signals
    if (
        "npc_name" in fm
        or explicit_type == "character"
        or "character" in tags
        or "legendary-npc" in tags
        or "npc" in tags
        or "legendary-npcs/" in rel_lower
    ):
        return EntityType.CHARACTER

    # 3. Story Arc / Campaign signals
    if (
        explicit_type in {"story_arc", "story", "campaign"}
        or "story-mode" in tags
        or "campaign" in tags
        or "story arc" in explicit_cat
    ):
        return EntityType.STORY_ARC

    # 4. Faction / Organization signals
    if explicit_type == "faction" or "faction" in tags or "faksi" in rel_lower:
        return EntityType.FACTION
    if explicit_type == "organization" or "guild" in tags or "organization" in tags:
        return EntityType.ORGANIZATION

    # 5. Historical event / Timeline signals
    if (
        explicit_type in {"historical_event", "event", "timeline"}
        or "timeline" in tags
        or "history" in tags
        or "world-events" in tags
        or "linimasa" in rel_lower
        or "siklus dunia" in rel_lower
    ):
        return EntityType.HISTORICAL_EVENT

    # 6. Location / Geography signals
    if (
        explicit_type == "location"
        or "geography" in tags
        or "location" in tags
        or "biome" in tags
        or "atlas geografi" in rel_lower
        or "peta makro" in rel_lower
        or "kepulauan" in rel_lower
    ):
        return EntityType.LOCATION

    # 7. Item / Metal / Weapon / Core / Gear / Organic / Catalyst signals
    if (
        explicit_type == "item"
        or "metal_name" in fm
        or "item_name" in fm
        or "core_name" in fm
        or rel_lower.startswith(
            (
                "01-metals/",
                "02-weapons/",
                "03-cores/",
                "04-armor-and-gear/",
                "06-primordial-weapons/",
                "07-enchantments-and-catalysts/",
                "11-organic-materials/",
            )
        )
    ):
        return EntityType.ITEM

    # 8. Relationship signals
    if explicit_type == "relationship" or "relationship" in tags:
        return EntityType.RELATIONSHIP

    # 9. Default: World Rule / Cosmology / Design Law
    return EntityType.WORLD_RULE


def classify_knowledge_status(note: ParsedMarkdownNote) -> KnowledgeStatus:
    """Classify Vault note status without elevating drafts/proposals to CANON."""
    if note.frontmatter_error:
        return KnowledgeStatus.CONFLICT
    raw_status = str(note.frontmatter.get("status", "") or "").strip().lower()
    if raw_status in {"draft", "seed", "wip"}:
        return KnowledgeStatus.DRAFT
    if raw_status in {"proposed", "proposal"}:
        return KnowledgeStatus.PROPOSED
    if raw_status in {"conflict", "disputed"}:
        return KnowledgeStatus.CONFLICT
    if raw_status in {"approved"}:
        return KnowledgeStatus.APPROVED
    if note.relative_path.lower().startswith("wiki/syntheses/"):
        return KnowledgeStatus.ESTABLISHED_CONTEXT
    return KnowledgeStatus.CANON


def _extract_aliases(note: ParsedMarkdownNote) -> list[str]:
    aliases: list[str] = []
    raw_aliases = note.frontmatter.get("aliases") or note.frontmatter.get("alias")
    if isinstance(raw_aliases, list):
        aliases.extend(str(a).strip() for a in raw_aliases if str(a).strip())
    elif isinstance(raw_aliases, str) and raw_aliases.strip():
        aliases.append(raw_aliases.strip())
    if note.stem.lower() != note.title.lower():
        aliases.append(note.stem)
    # Deduplicate preserving order
    out: list[str] = []
    seen: set[str] = set()
    for a in aliases:
        k = a.lower()
        if k not in seen:
            seen.add(k)
            out.append(a)
    return out


class LoreIndexer:
    """Synchronizes an Obsidian Vault (read-only) into SQLite with backlinks & duplicate detection."""

    def __init__(self, config: StudioConfig, db: DatabaseManager) -> None:
        self.config = config
        self.db = db
        self.connector = ObsidianVaultConnector(config)

    def sync_vault(self, actor: str = "LORE_ANALYST") -> SyncReport:
        """Perform an incremental read-only sync of the configured Obsidian Vault."""
        self.config.ensure_studio_dirs()
        self.db.initialize()

        sync_id = f"sync_{uuid.uuid4().hex[:12]}"
        started_at = utc_now_iso()

        with self.db.transaction() as conn:
            prev_rows = conn.execute(
                "SELECT relative_path, sha256 FROM knowledge_sources WHERE status = 'ACTIVE'"
            ).fetchall()
            previous_hashes = {r["relative_path"]: r["sha256"] for r in prev_rows}

            conn.execute(
                """
                INSERT INTO sync_state (sync_id, vault_path, started_at, status)
                VALUES (?, ?, ?, 'RUNNING')
                """,
                (sync_id, str(self.config.vault.path), started_at),
            )

        try:
            diff = self.connector.scan_with_diff(previous_hashes)
            now = utc_now_iso()

            with self.db.transaction() as conn:
                # 1. Mark removed sources as REMOVED (never touches Vault files)
                for removed_path in diff.removed:
                    conn.execute(
                        """
                        UPDATE knowledge_sources
                        SET status = 'REMOVED', last_synced_at = ?
                        WHERE relative_path = ?
                        """,
                        (now, removed_path),
                    )
                    conn.execute(
                        "DELETE FROM knowledge_entities WHERE source_path = ?",
                        (removed_path,),
                    )

                # 2. Upsert active sources and canonical knowledge_entities
                path_to_entity_id: dict[str, str] = {}
                lookup_index: dict[str, list[str]] = {}

                for note in diff.notes:
                    source_id = _stable_id("src", note.relative_path)
                    entity_id = _stable_id("ent", note.relative_path)
                    path_to_entity_id[note.relative_path] = entity_id

                    entity_type = classify_entity_type(note)
                    classification = classify_knowledge_status(note)
                    aliases = _extract_aliases(note)
                    slug = slugify(note.title)

                    wikilink_dicts = [
                        {
                            "raw": wl.raw,
                            "target": wl.target,
                            "heading": wl.heading,
                            "alias": wl.alias,
                        }
                        for wl in note.wikilinks
                    ]

                    conn.execute(
                        """
                        INSERT INTO knowledge_sources (
                            source_id, relative_path, absolute_path, file_name, stem, title,
                            sha256, mtime, size_bytes, frontmatter_json, frontmatter_error,
                            tags_json, headings_json, wikilinks_json, summary, status,
                            first_seen_at, last_synced_at
                        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'ACTIVE', ?, ?)
                        ON CONFLICT(relative_path) DO UPDATE SET
                            absolute_path = excluded.absolute_path,
                            file_name = excluded.file_name,
                            stem = excluded.stem,
                            title = excluded.title,
                            sha256 = excluded.sha256,
                            mtime = excluded.mtime,
                            size_bytes = excluded.size_bytes,
                            frontmatter_json = excluded.frontmatter_json,
                            frontmatter_error = excluded.frontmatter_error,
                            tags_json = excluded.tags_json,
                            headings_json = excluded.headings_json,
                            wikilinks_json = excluded.wikilinks_json,
                            summary = excluded.summary,
                            status = 'ACTIVE',
                            last_synced_at = excluded.last_synced_at
                        """,
                        (
                            source_id,
                            note.relative_path,
                            note.absolute_path,
                            note.file_name,
                            note.stem,
                            note.title,
                            note.sha256,
                            note.mtime,
                            note.size_bytes,
                            json.dumps(note.frontmatter, ensure_ascii=False),
                            note.frontmatter_error,
                            json.dumps(note.tags, ensure_ascii=False),
                            json.dumps(note.headings, ensure_ascii=False),
                            json.dumps(wikilink_dicts, ensure_ascii=False),
                            note.summary,
                            now,
                            now,
                        ),
                    )

                    conn.execute(
                        """
                        INSERT INTO knowledge_entities (
                            entity_id, slug, name, entity_type, classification,
                            source_id, source_path, summary, tags_json, aliases_json,
                            attributes_json, duplicate_group_id, created_at, updated_at
                        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, ?)
                        ON CONFLICT(entity_id) DO UPDATE SET
                            slug = excluded.slug,
                            name = excluded.name,
                            entity_type = excluded.entity_type,
                            classification = excluded.classification,
                            source_id = excluded.source_id,
                            source_path = excluded.source_path,
                            summary = excluded.summary,
                            tags_json = excluded.tags_json,
                            aliases_json = excluded.aliases_json,
                            attributes_json = excluded.attributes_json,
                            duplicate_group_id = NULL,
                            updated_at = excluded.updated_at
                        """,
                        (
                            entity_id,
                            slug,
                            note.title,
                            entity_type.value,
                            classification.value,
                            source_id,
                            note.relative_path,
                            note.summary,
                            json.dumps(note.tags, ensure_ascii=False),
                            json.dumps(aliases, ensure_ascii=False),
                            json.dumps(note.frontmatter, ensure_ascii=False),
                            now,
                            now,
                        ),
                    )

                    # Populate typed projections for canonical Characters, Locations, Factions
                    self._sync_typed_projection(
                        conn,
                        entity_id=entity_id,
                        entity_type=entity_type,
                        classification=classification,
                        note=note,
                        now=now,
                    )

                    # Register lookup keys for wikilink/backlink resolution
                    for key in {
                        note.stem.lower(),
                        note.title.lower(),
                        slug,
                        note.relative_path.lower().removesuffix(".md"),
                        *(a.lower() for a in aliases),
                    }:
                        lookup_index.setdefault(key, []).append(entity_id)

                # 3. Rebuild wikilink relationships (enabling forward links & backlinks)
                conn.execute("DELETE FROM entity_relationships WHERE relation_type = 'wikilink'")
                relationships_indexed = 0
                resolved_links = 0

                for note in diff.notes:
                    from_eid = path_to_entity_id[note.relative_path]
                    source_id = _stable_id("src", note.relative_path)
                    for wl in note.wikilinks:
                        target_clean = wl.target.strip().lower().removesuffix(".md")
                        target_leaf = target_clean.split("/")[-1]
                        candidates = (
                            lookup_index.get(target_clean)
                            or lookup_index.get(target_leaf)
                            or lookup_index.get(slugify(wl.target))
                            or []
                        )
                        to_eid = candidates[0] if candidates else None
                        if to_eid:
                            resolved_links += 1
                        rel_id = _stable_id("rel", f"{from_eid}->{wl.target}->{wl.heading or ''}")
                        conn.execute(
                            """
                            INSERT OR REPLACE INTO entity_relationships (
                                relationship_id, from_entity_id, to_entity_id, to_target_raw,
                                relation_type, classification, weight, source_id, metadata_json, created_at
                            ) VALUES (?, ?, ?, ?, 'wikilink', ?, 1.0, ?, ?, ?)
                            """,
                            (
                                rel_id,
                                from_eid,
                                to_eid,
                                wl.target,
                                KnowledgeStatus.ESTABLISHED_CONTEXT.value
                                if to_eid
                                else KnowledgeStatus.UNKNOWN.value,
                                source_id,
                                json.dumps(
                                    {"heading": wl.heading, "alias": wl.alias},
                                    ensure_ascii=False,
                                ),
                                now,
                            ),
                        )
                        relationships_indexed += 1

                # 4. Detect duplicate entities across active Vault notes
                duplicates = self._detect_and_mark_duplicates(conn)

                # 5. Finalize sync_state & audit log
                conn.execute(
                    """
                    UPDATE sync_state
                    SET finished_at = ?, status = 'SUCCESS',
                        files_scanned = ?, files_added = ?, files_modified = ?,
                        files_removed = ?, files_unchanged = ?,
                        duplicates_detected = ?, errors_json = ?
                    WHERE sync_id = ?
                    """,
                    (
                        now,
                        len(diff.notes),
                        len(diff.added),
                        len(diff.modified),
                        len(diff.removed),
                        len(diff.unchanged),
                        len(duplicates),
                        json.dumps(diff.parse_errors, ensure_ascii=False),
                        sync_id,
                    ),
                )

                self.db.record_audit(
                    conn,
                    actor=actor,
                    action="VAULT_SYNC",
                    target_type="obsidian_vault",
                    target_id=sync_id,
                    details={
                        "vault_path": str(self.config.vault.path),
                        "files_scanned": len(diff.notes),
                        "added": len(diff.added),
                        "modified": len(diff.modified),
                        "removed": len(diff.removed),
                        "unchanged": len(diff.unchanged),
                        "duplicates": len(duplicates),
                    },
                )

            return SyncReport(
                sync_id=sync_id,
                vault_path=str(self.config.vault.path),
                status="SUCCESS",
                files_scanned=len(diff.notes),
                files_added=len(diff.added),
                files_modified=len(diff.modified),
                files_removed=len(diff.removed),
                files_unchanged=len(diff.unchanged),
                entities_indexed=len(diff.notes),
                relationships_indexed=relationships_indexed,
                resolved_links=resolved_links,
                duplicates_detected=len(duplicates),
                parse_errors=diff.parse_errors,
            )
        except Exception as exc:
            with self.db.transaction() as conn:
                conn.execute(
                    """
                    UPDATE sync_state
                    SET finished_at = ?, status = 'FAILED', errors_json = ?
                    WHERE sync_id = ?
                    """,
                    (utc_now_iso(), json.dumps([{"error": str(exc)}]), sync_id),
                )
            raise

    def _sync_typed_projection(
        self,
        conn: sqlite3.Connection,
        *,
        entity_id: str,
        entity_type: EntityType,
        classification: KnowledgeStatus,
        note: ParsedMarkdownNote,
        now: str,
    ) -> None:
        fm = note.frontmatter
        if entity_type == EntityType.CHARACTER:
            char_id = f"char_{slugify(note.title)}"
            role = str(fm.get("rank") or fm.get("role") or "UNKNOWN")
            race = str(fm.get("race") or "UNKNOWN")
            faction = str(fm.get("guild_or_location") or fm.get("faction") or "") or None
            voice_rules = {"forging_quirk": fm.get("forging_quirk", "UNKNOWN")}
            personality = {
                "specialization": fm.get("specialization", []),
                "signature_creation": fm.get("signature_creation", "UNKNOWN"),
                "level": fm.get("level", "UNKNOWN"),
            }
            conn.execute(
                """
                INSERT INTO characters (
                    character_id, entity_id, name, role, faction_id, race_or_origin,
                    personality_json, voice_rules_json, relationships_json, sprite_manifest_json,
                    classification, source_path, created_at, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, '{}', '{}', ?, ?, ?, ?)
                ON CONFLICT(character_id) DO UPDATE SET
                    entity_id = excluded.entity_id,
                    name = excluded.name,
                    role = excluded.role,
                    faction_id = excluded.faction_id,
                    race_or_origin = excluded.race_or_origin,
                    personality_json = excluded.personality_json,
                    voice_rules_json = excluded.voice_rules_json,
                    classification = excluded.classification,
                    source_path = excluded.source_path,
                    updated_at = excluded.updated_at
                """,
                (
                    char_id,
                    entity_id,
                    note.title,
                    role,
                    faction,
                    race,
                    json.dumps(personality, ensure_ascii=False),
                    json.dumps(voice_rules, ensure_ascii=False),
                    classification.value,
                    note.relative_path,
                    now,
                    now,
                ),
            )
        elif entity_type == EntityType.LOCATION:
            loc_id = f"loc_{slugify(note.title)}"
            conn.execute(
                """
                INSERT INTO locations (
                    location_id, entity_id, name, region, biome, description,
                    classification, source_path, created_at, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT(location_id) DO UPDATE SET
                    entity_id = excluded.entity_id,
                    name = excluded.name,
                    description = excluded.description,
                    classification = excluded.classification,
                    source_path = excluded.source_path,
                    updated_at = excluded.updated_at
                """,
                (
                    loc_id,
                    entity_id,
                    note.title,
                    str(fm.get("realm") or fm.get("region") or "UNKNOWN"),
                    str(fm.get("biome") or "UNKNOWN"),
                    note.summary,
                    classification.value,
                    note.relative_path,
                    now,
                    now,
                ),
            )
        elif entity_type in {EntityType.FACTION, EntityType.ORGANIZATION}:
            fac_id = f"fac_{slugify(note.title)}"
            conn.execute(
                """
                INSERT INTO factions (
                    faction_id, entity_id, name, alignment_or_doctrine, headquarters,
                    description, classification, source_path, created_at, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT(faction_id) DO UPDATE SET
                    entity_id = excluded.entity_id,
                    name = excluded.name,
                    description = excluded.description,
                    classification = excluded.classification,
                    source_path = excluded.source_path,
                    updated_at = excluded.updated_at
                """,
                (
                    fac_id,
                    entity_id,
                    note.title,
                    str(fm.get("doctrine") or "UNKNOWN"),
                    str(fm.get("headquarters") or "UNKNOWN"),
                    note.summary,
                    classification.value,
                    note.relative_path,
                    now,
                    now,
                ),
            )

    def _detect_and_mark_duplicates(self, conn: sqlite3.Connection) -> list[DuplicateCluster]:
        """Identify duplicate entities sharing the same normalized slug or alias."""
        rows = conn.execute(
            """
            SELECT entity_id, slug, name, entity_type, source_path, aliases_json
            FROM knowledge_entities
            WHERE source_id IS NOT NULL
            ORDER BY entity_type, slug, source_path
            """
        ).fetchall()

        buckets: dict[tuple[str, str], list[dict[str, Any]]] = {}
        for r in rows:
            entry = dict(r)
            buckets.setdefault((r["entity_type"], r["slug"]), []).append(entry)

        clusters: list[DuplicateCluster] = []
        for (etype, slug_key), items in buckets.items():
            if len(items) > 1:
                group_id = _stable_id("dup", f"{etype}:{slug_key}")
                clusters.append(
                    DuplicateCluster(
                        duplicate_group_id=group_id,
                        entity_type=etype,
                        normalized_key=slug_key,
                        entities=items,
                    )
                )
                for item in items:
                    conn.execute(
                        "UPDATE knowledge_entities SET duplicate_group_id = ? WHERE entity_id = ?",
                        (group_id, item["entity_id"]),
                    )
        return clusters

    def get_backlinks(self, entity_id: str) -> list[dict[str, Any]]:
        """Return all incoming wikilinks pointing to a given entity_id."""
        with self.db.connect() as conn:
            rows = conn.execute(
                """
                SELECT r.relationship_id, r.from_entity_id, e.name AS from_name,
                       e.source_path AS from_path, r.to_target_raw, r.metadata_json
                FROM entity_relationships r
                JOIN knowledge_entities e ON e.entity_id = r.from_entity_id
                WHERE r.to_entity_id = ?
                ORDER BY e.name
                """,
                (entity_id,),
            ).fetchall()
            return [dict(r) for r in rows]

    def get_duplicates(self) -> list[DuplicateCluster]:
        with self.db.connect() as conn:
            rows = conn.execute(
                """
                SELECT entity_id, slug, name, entity_type, source_path, duplicate_group_id
                FROM knowledge_entities
                WHERE duplicate_group_id IS NOT NULL
                ORDER BY duplicate_group_id, source_path
                """
            ).fetchall()
        grouped: dict[str, DuplicateCluster] = {}
        for r in rows:
            gid = r["duplicate_group_id"]
            if gid not in grouped:
                grouped[gid] = DuplicateCluster(
                    duplicate_group_id=gid,
                    entity_type=r["entity_type"],
                    normalized_key=r["slug"],
                    entities=[],
                )
            grouped[gid].entities.append(dict(r))
        return list(grouped.values())

    def get_status_summary(self) -> dict[str, Any]:
        with self.db.connect() as conn:
            sources_active = conn.execute(
                "SELECT COUNT(*) AS c FROM knowledge_sources WHERE status = 'ACTIVE'"
            ).fetchone()["c"]
            entities_by_type = {
                r["entity_type"]: r["c"]
                for r in conn.execute(
                    "SELECT entity_type, COUNT(*) AS c FROM knowledge_entities GROUP BY entity_type ORDER BY entity_type"
                ).fetchall()
            }
            entities_by_class = {
                r["classification"]: r["c"]
                for r in conn.execute(
                    "SELECT classification, COUNT(*) AS c FROM knowledge_entities GROUP BY classification ORDER BY classification"
                ).fetchall()
            }
            rel_total = conn.execute("SELECT COUNT(*) AS c FROM entity_relationships").fetchone()["c"]
            rel_resolved = conn.execute(
                "SELECT COUNT(*) AS c FROM entity_relationships WHERE to_entity_id IS NOT NULL"
            ).fetchone()["c"]
            last_sync_row = conn.execute(
                "SELECT * FROM sync_state ORDER BY started_at DESC LIMIT 1"
            ).fetchone()
            return {
                "vault": self.connector.validate_vault(),
                "sources_active": sources_active,
                "entities_total": sum(entities_by_type.values()),
                "entities_by_type": entities_by_type,
                "entities_by_classification": entities_by_class,
                "relationships_total": rel_total,
                "relationships_resolved": rel_resolved,
                "duplicate_clusters": len(self.get_duplicates()),
                "last_sync": dict(last_sync_row) if last_sync_row else None,
            }
