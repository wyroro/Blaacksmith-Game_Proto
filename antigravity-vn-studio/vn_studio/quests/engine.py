"""Quest Management Engine supporting 8 quest categories, dependencies, consequences & rewards."""

from __future__ import annotations

import json
import re
import uuid
from typing import Any

from ..db.connection import DatabaseManager, utc_now_iso
from ..models import KnowledgeStatus
from ..obsidian.parser import slugify
from ..vn.runtime import PlaythroughState, evaluate_conditions

QUEST_TYPES: tuple[str, ...] = (
    "main",
    "side",
    "character",
    "exploration",
    "investigation",
    "hidden",
    "collection",
    "special",
)

_QUEST_REQ_RE = re.compile(r"^quest:([A-Za-z0-9_.:-]+)(?:==completed)?$")


class QuestEngine:
    """Manages narrative quests, dependency DAG validation, and live playthrough progression."""

    def __init__(self, db: DatabaseManager) -> None:
        self.db = db

    def upsert_quest(
        self,
        *,
        title: str,
        quest_type: str = "main",
        quest_id: str | None = None,
        chapter_id: str | None = None,
        narrative_context: str = "",
        objectives: list[str] | None = None,
        requirements: list[str] | None = None,
        related_characters: list[str] | None = None,
        related_locations: list[str] | None = None,
        completion_conditions: list[str] | None = None,
        consequences: list[dict[str, Any] | str] | None = None,
        rewards: dict[str, Any] | None = None,
        related_achievements: list[str] | None = None,
        classification: KnowledgeStatus = KnowledgeStatus.DRAFT,
        actor: str = "QUEST_DESIGNER",
    ) -> str:
        if quest_type not in QUEST_TYPES:
            raise ValueError(f"Unsupported quest_type '{quest_type}'. Expected one of {QUEST_TYPES}.")
        qid = quest_id or f"qst_{slugify(title)[:24]}_{uuid.uuid4().hex[:5]}"
        now = utc_now_iso()
        with self.db.transaction() as conn:
            conn.execute(
                """
                INSERT INTO quests (
                    quest_id, title, quest_type, chapter_id, narrative_context,
                    objectives_json, requirements_json, related_characters_json,
                    related_locations_json, completion_conditions_json, consequences_json,
                    rewards_json, related_achievements_json, classification, created_at, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT(quest_id) DO UPDATE SET
                    title = excluded.title,
                    quest_type = excluded.quest_type,
                    chapter_id = excluded.chapter_id,
                    narrative_context = excluded.narrative_context,
                    objectives_json = excluded.objectives_json,
                    requirements_json = excluded.requirements_json,
                    related_characters_json = excluded.related_characters_json,
                    related_locations_json = excluded.related_locations_json,
                    completion_conditions_json = excluded.completion_conditions_json,
                    consequences_json = excluded.consequences_json,
                    rewards_json = excluded.rewards_json,
                    related_achievements_json = excluded.related_achievements_json,
                    classification = excluded.classification,
                    updated_at = excluded.updated_at
                """,
                (
                    qid,
                    title,
                    quest_type,
                    chapter_id,
                    narrative_context,
                    json.dumps(objectives or [], ensure_ascii=False),
                    json.dumps(requirements or [], ensure_ascii=False),
                    json.dumps(related_characters or [], ensure_ascii=False),
                    json.dumps(related_locations or [], ensure_ascii=False),
                    json.dumps(completion_conditions or [], ensure_ascii=False),
                    json.dumps(consequences or [], ensure_ascii=False),
                    json.dumps(rewards or {}, ensure_ascii=False),
                    json.dumps(related_achievements or [], ensure_ascii=False),
                    classification.value,
                    now,
                    now,
                ),
            )
            self.db.record_audit(
                conn,
                actor=actor,
                action="QUEST_UPSERT",
                target_type="quest",
                target_id=qid,
                details={"title": title, "quest_type": quest_type},
            )
        return qid

    def list_quests(self, quest_type: str | None = None) -> list[dict[str, Any]]:
        with self.db.connect() as conn:
            if quest_type:
                rows = conn.execute(
                    "SELECT * FROM quests WHERE quest_type = ? ORDER BY quest_id", (quest_type,)
                ).fetchall()
            else:
                rows = conn.execute("SELECT * FROM quests ORDER BY quest_type, quest_id").fetchall()
        return [self._hydrate(r) for r in rows]

    def get_quest(self, quest_id: str) -> dict[str, Any] | None:
        with self.db.connect() as conn:
            row = conn.execute("SELECT * FROM quests WHERE quest_id = ?", (quest_id,)).fetchone()
        return self._hydrate(row) if row else None

    def extract_quest_dependencies(self) -> dict[str, list[str]]:
        """Return adjacency map quest_id -> list of prerequisite quest_ids."""
        deps: dict[str, list[str]] = {}
        for q in self.list_quests():
            prereqs: list[str] = []
            for req in q["requirements"]:
                m = _QUEST_REQ_RE.match(req.strip())
                if m:
                    prereqs.append(m.group(1))
            deps[q["quest_id"]] = prereqs
        return deps

    def detect_dependency_issues(self) -> dict[str, list[Any]]:
        """Detect circular quest prerequisites and missing prerequisite quest IDs."""
        deps = self.extract_quest_dependencies()
        all_ids = set(deps.keys())
        missing: list[dict[str, str]] = []
        cycles: list[list[str]] = []

        for qid, prereqs in deps.items():
            for p in prereqs:
                if p not in all_ids:
                    missing.append({"quest_id": qid, "missing_prerequisite": p})

        # Standard 3-color DFS cycle detection
        color: dict[str, int] = {qid: 0 for qid in all_ids}  # 0=white,1=gray,2=black
        stack: list[str] = []

        def dfs(node: str) -> None:
            color[node] = 1
            stack.append(node)
            for nxt in deps.get(node, []):
                if nxt not in color:
                    continue
                if color[nxt] == 1:
                    idx = stack.index(nxt)
                    cycles.append(stack[idx:] + [nxt])
                elif color[nxt] == 0:
                    dfs(nxt)
            stack.pop()
            color[node] = 2

        for qid in sorted(all_ids):
            if color[qid] == 0:
                dfs(qid)

        return {"missing_prerequisites": missing, "cycles": cycles}

    def evaluate_quests(self, state: PlaythroughState) -> list[dict[str, Any]]:
        """Evaluate every quest status (LOCKED / AVAILABLE / COMPLETABLE / COMPLETED) for a playthrough."""
        results: list[dict[str, Any]] = []
        for q in self.list_quests():
            qid = q["quest_id"]
            if qid in state.completed_quests:
                status = "COMPLETED"
            elif not evaluate_conditions(q["requirements"], state):
                status = "LOCKED"
            elif q["completion_conditions"] and evaluate_conditions(q["completion_conditions"], state):
                status = "COMPLETABLE"
            else:
                status = "AVAILABLE"
            results.append(
                {
                    "quest_id": qid,
                    "title": q["title"],
                    "quest_type": q["quest_type"],
                    "status": status,
                    "chapter_id": q["chapter_id"],
                    "requirements": q["requirements"],
                    "completion_conditions": q["completion_conditions"],
                }
            )
        return results

    def complete_quest(self, quest_id: str, state: PlaythroughState) -> dict[str, Any]:
        """Complete a quest if requirements and completion conditions are satisfied, applying consequences."""
        quest = self.get_quest(quest_id)
        if not quest:
            raise KeyError(f"Quest not found: {quest_id}")
        if quest_id in state.completed_quests:
            return {"quest_id": quest_id, "already_completed": True, "rewards": quest["rewards"]}
        if not evaluate_conditions(quest["requirements"], state):
            raise PermissionError(f"Quest '{quest_id}' requirements not met: {quest['requirements']}")
        if quest["completion_conditions"] and not evaluate_conditions(
            quest["completion_conditions"], state
        ):
            raise PermissionError(
                f"Quest '{quest_id}' completion conditions not met: {quest['completion_conditions']}"
            )

        state.completed_quests.add(quest_id)
        for cons in quest["consequences"]:
            if isinstance(cons, dict):
                if "flag" in cons:
                    state.flags[cons["flag"]] = cons.get("value", True)
                if "character_id" in cons and "affinity_delta" in cons:
                    cid = cons["character_id"]
                    state.relationships[cid] = state.relationships.get(cid, 0) + int(
                        cons["affinity_delta"]
                    )
        return {
            "quest_id": quest_id,
            "completed": True,
            "rewards": quest["rewards"],
            "consequences_applied": quest["consequences"],
        }

    def _hydrate(self, row: Any) -> dict[str, Any]:
        d = dict(row)
        d["objectives"] = json.loads(d.pop("objectives_json", "[]") or "[]")
        d["requirements"] = json.loads(d.pop("requirements_json", "[]") or "[]")
        d["related_characters"] = json.loads(d.pop("related_characters_json", "[]") or "[]")
        d["related_locations"] = json.loads(d.pop("related_locations_json", "[]") or "[]")
        d["completion_conditions"] = json.loads(d.pop("completion_conditions_json", "[]") or "[]")
        d["consequences"] = json.loads(d.pop("consequences_json", "[]") or "[]")
        d["rewards"] = json.loads(d.pop("rewards_json", "{}") or "{}")
        d["related_achievements"] = json.loads(d.pop("related_achievements_json", "[]") or "[]")
        return d
