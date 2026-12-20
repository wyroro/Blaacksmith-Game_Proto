"""Achievement Engine supporting 7 types, multi-condition chains, hidden visibility, and playthrough evaluation."""

from __future__ import annotations

import json
import uuid
from typing import Any

from ..db.connection import DatabaseManager, utc_now_iso
from ..models import KnowledgeStatus
from ..obsidian.parser import slugify
from ..vn.runtime import PlaythroughState, evaluate_conditions

ACHIEVEMENT_TYPES: tuple[str, ...] = (
    "story",
    "character",
    "relationship",
    "exploration",
    "hidden",
    "completionist",
    "special",
)

ACHIEVEMENT_RARITIES: tuple[str, ...] = (
    "common",
    "uncommon",
    "rare",
    "epic",
    "legendary",
    "mythic",
)


class AchievementEngine:
    """Manages narrative achievements, multi-condition chains, and unlock evaluation."""

    def __init__(self, db: DatabaseManager) -> None:
        self.db = db

    def upsert_achievement(
        self,
        *,
        name: str,
        description: str,
        achievement_type: str = "story",
        achievement_id: str | None = None,
        unlock_conditions: list[str] | None = None,
        chain_parent_id: str | None = None,
        rarity: str = "common",
        rewards: dict[str, Any] | None = None,
        related_chapter_id: str | None = None,
        related_quest_id: str | None = None,
        related_character_id: str | None = None,
        is_hidden: bool = False,
        classification: KnowledgeStatus = KnowledgeStatus.DRAFT,
        actor: str = "ACHIEVEMENT_DESIGNER",
    ) -> str:
        if achievement_type not in ACHIEVEMENT_TYPES:
            raise ValueError(
                f"Unsupported achievement_type '{achievement_type}'. Expected one of {ACHIEVEMENT_TYPES}."
            )
        if rarity not in ACHIEVEMENT_RARITIES:
            raise ValueError(f"Unsupported rarity '{rarity}'. Expected one of {ACHIEVEMENT_RARITIES}.")

        aid = achievement_id or f"ach_{slugify(name)[:24]}_{uuid.uuid4().hex[:5]}"
        now = utc_now_iso()
        with self.db.transaction() as conn:
            conn.execute(
                """
                INSERT INTO achievements (
                    achievement_id, name, description, achievement_type, unlock_conditions_json,
                    chain_parent_id, rarity, rewards_json, related_chapter_id, related_quest_id,
                    related_character_id, is_hidden, classification, created_at, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT(achievement_id) DO UPDATE SET
                    name = excluded.name,
                    description = excluded.description,
                    achievement_type = excluded.achievement_type,
                    unlock_conditions_json = excluded.unlock_conditions_json,
                    chain_parent_id = excluded.chain_parent_id,
                    rarity = excluded.rarity,
                    rewards_json = excluded.rewards_json,
                    related_chapter_id = excluded.related_chapter_id,
                    related_quest_id = excluded.related_quest_id,
                    related_character_id = excluded.related_character_id,
                    is_hidden = excluded.is_hidden,
                    classification = excluded.classification,
                    updated_at = excluded.updated_at
                """,
                (
                    aid,
                    name,
                    description,
                    achievement_type,
                    json.dumps(unlock_conditions or [], ensure_ascii=False),
                    chain_parent_id,
                    rarity,
                    json.dumps(rewards or {}, ensure_ascii=False),
                    related_chapter_id,
                    related_quest_id,
                    related_character_id,
                    1 if is_hidden else 0,
                    classification.value,
                    now,
                    now,
                ),
            )
            self.db.record_audit(
                conn,
                actor=actor,
                action="ACHIEVEMENT_UPSERT",
                target_type="achievement",
                target_id=aid,
                details={"name": name, "type": achievement_type, "rarity": rarity},
            )
        return aid

    def list_achievements(self) -> list[dict[str, Any]]:
        with self.db.connect() as conn:
            rows = conn.execute(
                "SELECT * FROM achievements ORDER BY achievement_type, achievement_id"
            ).fetchall()
        return [self._hydrate(r) for r in rows]

    def detect_chain_cycles(self) -> list[list[str]]:
        """Detect circular parent chains in achievements."""
        items = {a["achievement_id"]: a["chain_parent_id"] for a in self.list_achievements()}
        cycles: list[list[str]] = []
        for start in sorted(items.keys()):
            seen: list[str] = []
            cur: str | None = start
            while cur is not None and cur in items:
                if cur in seen:
                    cycle = seen[seen.index(cur) :] + [cur]
                    if cycle not in cycles:
                        cycles.append(cycle)
                    break
                seen.append(cur)
                cur = items[cur]
        return cycles

    def evaluate_achievements(
        self,
        state: PlaythroughState,
        *,
        mask_hidden: bool = True,
    ) -> dict[str, Any]:
        """Iteratively evaluate multi-condition achievement chains against PlaythroughState."""
        all_items = self.list_achievements()
        newly_unlocked: list[str] = []

        # Fixed-point loop so unlocking a parent unlocks eligible children in the same pass
        changed = True
        while changed:
            changed = False
            for ach in all_items:
                aid = ach["achievement_id"]
                if aid in state.unlocked_achievements:
                    continue
                parent_id = ach["chain_parent_id"]
                if parent_id and parent_id not in state.unlocked_achievements:
                    continue
                conds = ach["unlock_conditions"]
                if conds and evaluate_conditions(conds, state):
                    state.unlocked_achievements.add(aid)
                    newly_unlocked.append(aid)
                    changed = True

        rendered: list[dict[str, Any]] = []
        for ach in all_items:
            unlocked = ach["achievement_id"] in state.unlocked_achievements
            hidden_locked = mask_hidden and ach["is_hidden"] and not unlocked
            rendered.append(
                {
                    "achievement_id": ach["achievement_id"],
                    "name": "???" if hidden_locked else ach["name"],
                    "description": "Hidden achievement — discover through play."
                    if hidden_locked
                    else ach["description"],
                    "achievement_type": ach["achievement_type"],
                    "rarity": ach["rarity"],
                    "is_hidden": ach["is_hidden"],
                    "chain_parent_id": ach["chain_parent_id"],
                    "unlocked": unlocked,
                    "rewards": ach["rewards"],
                }
            )

        return {
            "newly_unlocked": newly_unlocked,
            "total_unlocked": len(state.unlocked_achievements),
            "total_achievements": len(all_items),
            "achievements": rendered,
        }

    def _hydrate(self, row: Any) -> dict[str, Any]:
        d = dict(row)
        d["unlock_conditions"] = json.loads(d.pop("unlock_conditions_json", "[]") or "[]")
        d["rewards"] = json.loads(d.pop("rewards_json", "{}") or "{}")
        d["is_hidden"] = bool(d["is_hidden"])
        return d
