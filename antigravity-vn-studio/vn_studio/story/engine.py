"""Hierarchical Story Development Engine with unique IDs and false-choice auditing."""

from __future__ import annotations

import json
import uuid
from typing import Any

from ..db.connection import DatabaseManager, utc_now_iso
from ..models import KnowledgeStatus
from ..obsidian.parser import slugify


class StoryEngine:
    """Manages Story Arcs, Chapters, Scenes, Dialogues, Choices, Flags, Routes, and Endings."""

    def __init__(self, db: DatabaseManager) -> None:
        self.db = db

    def create_arc(
        self,
        *,
        title: str,
        arc_id: str | None = None,
        universe_id: str = "khor_vael",
        story_id: str = "main_chronicle",
        arc_kind: str = "main",
        sequence_order: int = 1,
        premise: str = "",
        central_conflict: str = "",
        foreshadowing: list[str] | None = None,
        unlock_conditions: list[str] | None = None,
        classification: KnowledgeStatus = KnowledgeStatus.DRAFT,
        source_path: str | None = None,
        actor: str = "STORY_ARCHITECT",
    ) -> str:
        aid = arc_id or f"arc_{slugify(title)}_{uuid.uuid4().hex[:6]}"
        now = utc_now_iso()
        with self.db.transaction() as conn:
            conn.execute(
                """
                INSERT INTO story_arcs (
                    arc_id, universe_id, story_id, title, arc_kind, sequence_order,
                    premise, central_conflict, foreshadowing_json, unlock_conditions_json,
                    classification, source_path, created_at, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT(arc_id) DO UPDATE SET
                    title = excluded.title,
                    arc_kind = excluded.arc_kind,
                    sequence_order = excluded.sequence_order,
                    premise = excluded.premise,
                    central_conflict = excluded.central_conflict,
                    foreshadowing_json = excluded.foreshadowing_json,
                    unlock_conditions_json = excluded.unlock_conditions_json,
                    classification = excluded.classification,
                    updated_at = excluded.updated_at
                """,
                (
                    aid,
                    universe_id,
                    story_id,
                    title,
                    arc_kind,
                    sequence_order,
                    premise,
                    central_conflict,
                    json.dumps(foreshadowing or [], ensure_ascii=False),
                    json.dumps(unlock_conditions or [], ensure_ascii=False),
                    classification.value,
                    source_path,
                    now,
                    now,
                ),
            )
            self.db.record_audit(
                conn,
                actor=actor,
                action="STORY_ARC_UPSERT",
                target_type="story_arc",
                target_id=aid,
                details={"title": title, "arc_kind": arc_kind},
            )
        return aid

    def create_chapter(
        self,
        *,
        arc_id: str,
        chapter_code: str,
        title: str,
        chapter_id: str | None = None,
        chapter_order: int = 1,
        summary: str = "",
        timeline_marker: str = "UNKNOWN",
        unlock_requirements: list[str] | None = None,
        classification: KnowledgeStatus = KnowledgeStatus.DRAFT,
        actor: str = "STORY_ARCHITECT",
    ) -> str:
        cid = chapter_id or f"ch_{slugify(chapter_code)}_{slugify(title)[:20]}"
        now = utc_now_iso()
        with self.db.transaction() as conn:
            conn.execute(
                """
                INSERT INTO chapters (
                    chapter_id, arc_id, chapter_code, title, chapter_order,
                    summary, timeline_marker, unlock_requirements_json,
                    classification, created_at, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT(chapter_id) DO UPDATE SET
                    arc_id = excluded.arc_id,
                    chapter_code = excluded.chapter_code,
                    title = excluded.title,
                    chapter_order = excluded.chapter_order,
                    summary = excluded.summary,
                    timeline_marker = excluded.timeline_marker,
                    unlock_requirements_json = excluded.unlock_requirements_json,
                    classification = excluded.classification,
                    updated_at = excluded.updated_at
                """,
                (
                    cid,
                    arc_id,
                    chapter_code,
                    title,
                    chapter_order,
                    summary,
                    timeline_marker,
                    json.dumps(unlock_requirements or [], ensure_ascii=False),
                    classification.value,
                    now,
                    now,
                ),
            )
            self.db.record_audit(
                conn,
                actor=actor,
                action="CHAPTER_UPSERT",
                target_type="chapter",
                target_id=cid,
                details={"arc_id": arc_id, "title": title},
            )
        return cid

    def create_scene(
        self,
        *,
        chapter_id: str,
        title: str,
        scene_id: str | None = None,
        scene_order: int = 1,
        scene_kind: str = "standard",
        location_id: str | None = None,
        background_ref: str | None = None,
        sprites: list[dict[str, Any]] | None = None,
        expressions: dict[str, str] | None = None,
        music_ref: str | None = None,
        sfx_refs: list[str] | None = None,
        narration: str = "",
        conditions: list[str] | None = None,
        flags_set: list[dict[str, Any]] | None = None,
        transition_type: str = "fade",
        next_scene_id: str | None = None,
        unlock_requirements: list[str] | None = None,
        classification: KnowledgeStatus = KnowledgeStatus.DRAFT,
        actor: str = "VISUAL_NOVEL_DESIGNER",
    ) -> str:
        sid = scene_id or f"scn_{slugify(title)[:24]}_{uuid.uuid4().hex[:5]}"
        now = utc_now_iso()
        with self.db.transaction() as conn:
            conn.execute(
                """
                INSERT INTO scenes (
                    scene_id, chapter_id, scene_order, title, scene_kind, location_id,
                    background_ref, sprites_json, expressions_json, music_ref, sfx_refs_json,
                    narration, conditions_json, flags_set_json, transition_type, next_scene_id,
                    unlock_requirements_json, classification, created_at, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT(scene_id) DO UPDATE SET
                    chapter_id = excluded.chapter_id,
                    scene_order = excluded.scene_order,
                    title = excluded.title,
                    scene_kind = excluded.scene_kind,
                    location_id = excluded.location_id,
                    background_ref = excluded.background_ref,
                    sprites_json = excluded.sprites_json,
                    expressions_json = excluded.expressions_json,
                    music_ref = excluded.music_ref,
                    sfx_refs_json = excluded.sfx_refs_json,
                    narration = excluded.narration,
                    conditions_json = excluded.conditions_json,
                    flags_set_json = excluded.flags_set_json,
                    transition_type = excluded.transition_type,
                    next_scene_id = excluded.next_scene_id,
                    unlock_requirements_json = excluded.unlock_requirements_json,
                    classification = excluded.classification,
                    updated_at = excluded.updated_at
                """,
                (
                    sid,
                    chapter_id,
                    scene_order,
                    title,
                    scene_kind,
                    location_id,
                    background_ref,
                    json.dumps(sprites or [], ensure_ascii=False),
                    json.dumps(expressions or {}, ensure_ascii=False),
                    music_ref,
                    json.dumps(sfx_refs or [], ensure_ascii=False),
                    narration,
                    json.dumps(conditions or [], ensure_ascii=False),
                    json.dumps(flags_set or [], ensure_ascii=False),
                    transition_type,
                    next_scene_id,
                    json.dumps(unlock_requirements or [], ensure_ascii=False),
                    classification.value,
                    now,
                    now,
                ),
            )
            self.db.record_audit(
                conn,
                actor=actor,
                action="SCENE_UPSERT",
                target_type="scene",
                target_id=sid,
                details={"chapter_id": chapter_id, "title": title, "kind": scene_kind},
            )
        return sid

    def add_dialogue(
        self,
        *,
        scene_id: str,
        line_order: int,
        speaker_type: str,
        text: str,
        dialogue_id: str | None = None,
        character_id: str | None = None,
        expression: str | None = None,
        conditions: list[str] | None = None,
        sfx_ref: str | None = None,
        classification: KnowledgeStatus = KnowledgeStatus.DRAFT,
    ) -> str:
        did = dialogue_id or f"dlg_{scene_id}_{line_order:02d}_{uuid.uuid4().hex[:4]}"
        with self.db.transaction() as conn:
            conn.execute(
                """
                INSERT INTO dialogues (
                    dialogue_id, scene_id, line_order, speaker_type, character_id,
                    expression, text, conditions_json, sfx_ref, classification, created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT(dialogue_id) DO UPDATE SET
                    line_order = excluded.line_order,
                    speaker_type = excluded.speaker_type,
                    character_id = excluded.character_id,
                    expression = excluded.expression,
                    text = excluded.text,
                    conditions_json = excluded.conditions_json,
                    sfx_ref = excluded.sfx_ref,
                    classification = excluded.classification
                """,
                (
                    did,
                    scene_id,
                    line_order,
                    speaker_type,
                    character_id,
                    expression,
                    text,
                    json.dumps(conditions or [], ensure_ascii=False),
                    sfx_ref,
                    classification.value,
                    utc_now_iso(),
                ),
            )
        return did

    def register_flag(
        self,
        *,
        flag_key: str,
        flag_type: str = "boolean",
        default_value: Any = False,
        description: str = "",
        scope: str = "global",
        classification: KnowledgeStatus = KnowledgeStatus.DRAFT,
    ) -> str:
        with self.db.transaction() as conn:
            conn.execute(
                """
                INSERT INTO story_flags (
                    flag_key, flag_type, default_value_json, description, scope, classification, created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT(flag_key) DO UPDATE SET
                    flag_type = excluded.flag_type,
                    default_value_json = excluded.default_value_json,
                    description = excluded.description,
                    scope = excluded.scope,
                    classification = excluded.classification
                """,
                (
                    flag_key,
                    flag_type,
                    json.dumps(default_value, ensure_ascii=False),
                    description,
                    scope,
                    classification.value,
                    utc_now_iso(),
                ),
            )
        return flag_key

    def add_choice(
        self,
        *,
        scene_id: str,
        choice_order: int,
        prompt_text: str,
        choice_id: str | None = None,
        sublabel: str = "",
        conditions: list[str] | None = None,
        flags_delta: dict[str, Any] | None = None,
        relationship_deltas: dict[str, int] | None = None,
        consequences: list[str] | None = None,
        next_scene_id: str | None = None,
        route_id: str | None = None,
        is_intentional_misdirection: bool = False,
        classification: KnowledgeStatus = KnowledgeStatus.DRAFT,
    ) -> str:
        cid = choice_id or f"chc_{scene_id}_{choice_order:02d}_{uuid.uuid4().hex[:4]}"
        with self.db.transaction() as conn:
            conn.execute(
                """
                INSERT INTO choices (
                    choice_id, scene_id, choice_order, prompt_text, sublabel,
                    conditions_json, flags_delta_json, relationship_deltas_json,
                    consequences_json, next_scene_id, route_id, is_intentional_misdirection,
                    classification, created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT(choice_id) DO UPDATE SET
                    choice_order = excluded.choice_order,
                    prompt_text = excluded.prompt_text,
                    sublabel = excluded.sublabel,
                    conditions_json = excluded.conditions_json,
                    flags_delta_json = excluded.flags_delta_json,
                    relationship_deltas_json = excluded.relationship_deltas_json,
                    consequences_json = excluded.consequences_json,
                    next_scene_id = excluded.next_scene_id,
                    route_id = excluded.route_id,
                    is_intentional_misdirection = excluded.is_intentional_misdirection,
                    classification = excluded.classification
                """,
                (
                    cid,
                    scene_id,
                    choice_order,
                    prompt_text,
                    sublabel,
                    json.dumps(conditions or [], ensure_ascii=False),
                    json.dumps(flags_delta or {}, ensure_ascii=False),
                    json.dumps(relationship_deltas or {}, ensure_ascii=False),
                    json.dumps(consequences or [], ensure_ascii=False),
                    next_scene_id,
                    route_id,
                    1 if is_intentional_misdirection else 0,
                    classification.value,
                    utc_now_iso(),
                ),
            )
        return cid

    def create_route(
        self,
        *,
        route_id: str,
        name: str,
        route_kind: str = "main",
        lead_character_id: str | None = None,
        entry_conditions: list[str] | None = None,
        required_flags: list[str] | None = None,
        description: str = "",
        classification: KnowledgeStatus = KnowledgeStatus.DRAFT,
    ) -> str:
        now = utc_now_iso()
        with self.db.transaction() as conn:
            conn.execute(
                """
                INSERT INTO routes (
                    route_id, name, route_kind, lead_character_id,
                    entry_conditions_json, required_flags_json, description,
                    classification, created_at, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT(route_id) DO UPDATE SET
                    name = excluded.name,
                    route_kind = excluded.route_kind,
                    lead_character_id = excluded.lead_character_id,
                    entry_conditions_json = excluded.entry_conditions_json,
                    required_flags_json = excluded.required_flags_json,
                    description = excluded.description,
                    classification = excluded.classification,
                    updated_at = excluded.updated_at
                """,
                (
                    route_id,
                    name,
                    route_kind,
                    lead_character_id,
                    json.dumps(entry_conditions or [], ensure_ascii=False),
                    json.dumps(required_flags or [], ensure_ascii=False),
                    description,
                    classification.value,
                    now,
                    now,
                ),
            )
        return route_id

    def create_ending(
        self,
        *,
        ending_id: str,
        title: str,
        route_id: str | None = None,
        ending_kind: str = "standard",
        conditions: list[str] | None = None,
        epilogue_summary: str = "",
        scene_id: str | None = None,
        classification: KnowledgeStatus = KnowledgeStatus.DRAFT,
    ) -> str:
        now = utc_now_iso()
        with self.db.transaction() as conn:
            conn.execute(
                """
                INSERT INTO endings (
                    ending_id, route_id, title, ending_kind, conditions_json,
                    epilogue_summary, scene_id, classification, created_at, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT(ending_id) DO UPDATE SET
                    route_id = excluded.route_id,
                    title = excluded.title,
                    ending_kind = excluded.ending_kind,
                    conditions_json = excluded.conditions_json,
                    epilogue_summary = excluded.epilogue_summary,
                    scene_id = excluded.scene_id,
                    classification = excluded.classification,
                    updated_at = excluded.updated_at
                """,
                (
                    ending_id,
                    route_id,
                    title,
                    ending_kind,
                    json.dumps(conditions or [], ensure_ascii=False),
                    epilogue_summary,
                    scene_id,
                    classification.value,
                    now,
                    now,
                ),
            )
        return ending_id

    def detect_false_choices(self, scene_id: str | None = None) -> list[dict[str, Any]]:
        """Detect scenes where multiple choices produce identical outcomes without intentional misdirection."""
        with self.db.connect() as conn:
            if scene_id:
                rows = conn.execute(
                    "SELECT * FROM choices WHERE scene_id = ? ORDER BY choice_order", (scene_id,)
                ).fetchall()
            else:
                rows = conn.execute("SELECT * FROM choices ORDER BY scene_id, choice_order").fetchall()

        by_scene: dict[str, list[dict[str, Any]]] = {}
        for r in rows:
            by_scene.setdefault(r["scene_id"], []).append(dict(r))

        findings: list[dict[str, Any]] = []
        for sid, choice_list in by_scene.items():
            if len(choice_list) < 2:
                continue
            signatures: dict[tuple[Any, ...], list[str]] = {}
            for ch in choice_list:
                if ch["is_intentional_misdirection"]:
                    continue
                sig = (
                    ch["next_scene_id"],
                    ch["route_id"],
                    ch["flags_delta_json"],
                    ch["relationship_deltas_json"],
                    ch["consequences_json"],
                )
                signatures.setdefault(sig, []).append(ch["choice_id"])
            for sig, cids in signatures.items():
                if len(cids) > 1:
                    findings.append(
                        {
                            "scene_id": sid,
                            "choice_ids": cids,
                            "reason": "Choices lead to identical next scene, flags, relationships, and consequences without is_intentional_misdirection=true.",
                        }
                    )
        return findings

    def get_story_tree(self) -> dict[str, Any]:
        """Return full hierarchical story structure from SQLite for UI and Export."""
        with self.db.connect() as conn:
            arcs = [dict(r) for r in conn.execute("SELECT * FROM story_arcs ORDER BY sequence_order, title").fetchall()]
            chapters = [dict(r) for r in conn.execute("SELECT * FROM chapters ORDER BY chapter_order, chapter_code").fetchall()]
            scenes = [dict(r) for r in conn.execute("SELECT * FROM scenes ORDER BY scene_order, scene_id").fetchall()]
            dialogues = [dict(r) for r in conn.execute("SELECT * FROM dialogues ORDER BY line_order").fetchall()]
            choices = [dict(r) for r in conn.execute("SELECT * FROM choices ORDER BY choice_order").fetchall()]
            flags = [dict(r) for r in conn.execute("SELECT * FROM story_flags ORDER BY flag_key").fetchall()]
            routes = [dict(r) for r in conn.execute("SELECT * FROM routes ORDER BY route_id").fetchall()]
            endings = [dict(r) for r in conn.execute("SELECT * FROM endings ORDER BY ending_id").fetchall()]

        dlg_by_scene: dict[str, list[dict[str, Any]]] = {}
        for d in dialogues:
            d["conditions"] = json.loads(d.pop("conditions_json", "[]") or "[]")
            dlg_by_scene.setdefault(d["scene_id"], []).append(d)

        chc_by_scene: dict[str, list[dict[str, Any]]] = {}
        for c in choices:
            c["conditions"] = json.loads(c.pop("conditions_json", "[]") or "[]")
            c["flags_delta"] = json.loads(c.pop("flags_delta_json", "{}") or "{}")
            c["relationship_deltas"] = json.loads(c.pop("relationship_deltas_json", "{}") or "{}")
            c["consequences"] = json.loads(c.pop("consequences_json", "[]") or "[]")
            chc_by_scene.setdefault(c["scene_id"], []).append(c)

        scn_by_ch: dict[str, list[dict[str, Any]]] = {}
        for s in scenes:
            s["sprites"] = json.loads(s.pop("sprites_json", "[]") or "[]")
            s["expressions"] = json.loads(s.pop("expressions_json", "{}") or "{}")
            s["sfx_refs"] = json.loads(s.pop("sfx_refs_json", "[]") or "[]")
            s["conditions"] = json.loads(s.pop("conditions_json", "[]") or "[]")
            s["flags_set"] = json.loads(s.pop("flags_set_json", "[]") or "[]")
            s["unlock_requirements"] = json.loads(s.pop("unlock_requirements_json", "[]") or "[]")
            s["dialogues"] = dlg_by_scene.get(s["scene_id"], [])
            s["choices"] = chc_by_scene.get(s["scene_id"], [])
            scn_by_ch.setdefault(s["chapter_id"], []).append(s)

        ch_by_arc: dict[str, list[dict[str, Any]]] = {}
        for ch in chapters:
            ch["unlock_requirements"] = json.loads(ch.pop("unlock_requirements_json", "[]") or "[]")
            ch["scenes"] = scn_by_ch.get(ch["chapter_id"], [])
            ch_by_arc.setdefault(ch["arc_id"], []).append(ch)

        for a in arcs:
            a["foreshadowing"] = json.loads(a.pop("foreshadowing_json", "[]") or "[]")
            a["unlock_conditions"] = json.loads(a.pop("unlock_conditions_json", "[]") or "[]")
            a["chapters"] = ch_by_arc.get(a["arc_id"], [])

        for f in flags:
            f["default_value"] = json.loads(f.pop("default_value_json", "false") or "false")
        for r in routes:
            r["entry_conditions"] = json.loads(r.pop("entry_conditions_json", "[]") or "[]")
            r["required_flags"] = json.loads(r.pop("required_flags_json", "[]") or "[]")
        for e in endings:
            e["conditions"] = json.loads(e.pop("conditions_json", "[]") or "[]")

        return {
            "arcs": arcs,
            "story_flags": flags,
            "routes": routes,
            "endings": endings,
        }
