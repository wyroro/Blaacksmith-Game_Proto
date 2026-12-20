"""Engine-agnostic Visual Novel branching runtime with persistent flags, relationships, routes & endings."""

from __future__ import annotations

import json
import re
from dataclasses import dataclass, field
from typing import Any

from ..db.connection import DatabaseManager

_CMP_RE = re.compile(r"^(flag|rel|quest|route|visited|chapter|achievement):([A-Za-z0-9_.:-]+)(?:(==|!=|>=|<=|>|<)(.+))?$")


def _coerce_literal(raw: str) -> Any:
    s = raw.strip()
    if s.lower() == "true":
        return True
    if s.lower() == "false":
        return False
    if s.lower() == "null" or s.lower() == "none":
        return None
    try:
        return int(s)
    except ValueError:
        try:
            return float(s)
        except ValueError:
            return s.strip("\"'")


@dataclass
class PlaythroughState:
    """Persistent runtime state for testing/simulating a Visual Novel playthrough."""

    current_scene_id: str | None = None
    active_route_id: str | None = None
    flags: dict[str, Any] = field(default_factory=dict)
    relationships: dict[str, int] = field(default_factory=dict)
    visited_scenes: list[str] = field(default_factory=list)
    completed_chapters: set[str] = field(default_factory=set)
    completed_quests: set[str] = field(default_factory=set)
    unlocked_achievements: set[str] = field(default_factory=set)
    choice_history: list[dict[str, Any]] = field(default_factory=list)


def evaluate_condition(expr: str, state: PlaythroughState) -> bool:
    """Evaluate a single declarative VN predicate against current PlaythroughState.

    Supported formats:
      - flag:<key>                    (truthy check)
      - flag:<key>==true / >=3 / !=x  (typed comparison)
      - rel:<char_id>>=15             (relationship affinity check)
      - route:<route_id>              (active route match)
      - visited:<scene_id>            (scene visited)
      - chapter:<chapter_id>          (chapter completed)
      - quest:<quest_id>              (quest completed)
      - achievement:<ach_id>          (achievement unlocked)
    """
    m = _CMP_RE.match(expr.strip())
    if not m:
        return False
    kind, key, op, rhs_raw = m.group(1), m.group(2), m.group(3), m.group(4)

    if kind == "visited":
        return key in state.visited_scenes
    if kind == "route":
        return state.active_route_id == key
    if kind == "chapter":
        return key in state.completed_chapters
    if kind == "quest":
        if op == "==" and rhs_raw is not None:
            want = rhs_raw.strip().lower() == "completed"
            return (key in state.completed_quests) == want
        return key in state.completed_quests
    if kind == "achievement":
        return key in state.unlocked_achievements

    if kind == "flag":
        lhs = state.flags.get(key)
        if op is None:
            return bool(lhs)
        rhs = _coerce_literal(rhs_raw or "")
        return _compare(lhs, op, rhs)

    if kind == "rel":
        lhs = state.relationships.get(key, 0)
        if op is None:
            return lhs > 0
        rhs = _coerce_literal(rhs_raw or "0")
        return _compare(lhs, op, rhs)

    return False


def _compare(lhs: Any, op: str, rhs: Any) -> bool:
    if op == "==":
        return lhs == rhs
    if op == "!=":
        return lhs != rhs
    try:
        if op == ">=":
            return lhs >= rhs
        if op == "<=":
            return lhs <= rhs
        if op == ">":
            return lhs > rhs
        if op == "<":
            return lhs < rhs
    except TypeError:
        return False
    return False


def evaluate_conditions(conditions: list[str], state: PlaythroughState) -> bool:
    return all(evaluate_condition(c, state) for c in conditions)


class VNRuntime:
    """Stateful Visual Novel scene runner, conditional dialogue filter, and route/ending evaluator."""

    def __init__(self, db: DatabaseManager) -> None:
        self.db = db

    def new_playthrough(self) -> PlaythroughState:
        """Create a fresh PlaythroughState seeded with all registered story_flags defaults."""
        state = PlaythroughState()
        with self.db.connect() as conn:
            for row in conn.execute("SELECT flag_key, default_value_json FROM story_flags").fetchall():
                state.flags[row["flag_key"]] = json.loads(row["default_value_json"] or "false")
        return state

    def enter_scene(self, scene_id: str, state: PlaythroughState) -> dict[str, Any]:
        """Enter a scene, enforce unlock conditions, apply scene flags, and return visible dialogue & choices."""
        with self.db.connect() as conn:
            srow = conn.execute("SELECT * FROM scenes WHERE scene_id = ?", (scene_id,)).fetchone()
            if not srow:
                raise KeyError(f"Scene not found: {scene_id}")
            scene = dict(srow)
            unlock_reqs = json.loads(scene["unlock_requirements_json"] or "[]")
            scene_conds = json.loads(scene["conditions_json"] or "[]")
            if not evaluate_conditions(unlock_reqs + scene_conds, state):
                raise PermissionError(
                    f"Scene '{scene_id}' unlock requirements not met: {unlock_reqs + scene_conds}"
                )

            # Apply scene-entry flags
            for flag_entry in json.loads(scene["flags_set_json"] or "[]"):
                if isinstance(flag_entry, dict) and "key" in flag_entry:
                    state.flags[flag_entry["key"]] = flag_entry.get("value", True)

            state.current_scene_id = scene_id
            if scene_id not in state.visited_scenes:
                state.visited_scenes.append(scene_id)

            # Conditional dialogues
            drows = conn.execute(
                "SELECT * FROM dialogues WHERE scene_id = ? ORDER BY line_order", (scene_id,)
            ).fetchall()
            visible_dialogues = []
            for dr in drows:
                d = dict(dr)
                conds = json.loads(d.pop("conditions_json", "[]") or "[]")
                if evaluate_conditions(conds, state):
                    d["conditions"] = conds
                    visible_dialogues.append(d)

            # Conditional choices
            crows = conn.execute(
                "SELECT * FROM choices WHERE scene_id = ? ORDER BY choice_order", (scene_id,)
            ).fetchall()
            visible_choices = []
            for cr in crows:
                c = dict(cr)
                conds = json.loads(c.pop("conditions_json", "[]") or "[]")
                if evaluate_conditions(conds, state):
                    c["conditions"] = conds
                    c["flags_delta"] = json.loads(c.pop("flags_delta_json", "{}") or "{}")
                    c["relationship_deltas"] = json.loads(
                        c.pop("relationship_deltas_json", "{}") or "{}"
                    )
                    c["consequences"] = json.loads(c.pop("consequences_json", "[]") or "[]")
                    visible_choices.append(c)

        return {
            "scene_id": scene["scene_id"],
            "chapter_id": scene["chapter_id"],
            "title": scene["title"],
            "scene_kind": scene["scene_kind"],
            "background_ref": scene["background_ref"],
            "sprites": json.loads(scene["sprites_json"] or "[]"),
            "expressions": json.loads(scene["expressions_json"] or "{}"),
            "music_ref": scene["music_ref"],
            "sfx_refs": json.loads(scene["sfx_refs_json"] or "[]"),
            "narration": scene["narration"],
            "transition_type": scene["transition_type"],
            "next_scene_id": scene["next_scene_id"],
            "dialogues": visible_dialogues,
            "choices": visible_choices,
        }

    def choose(self, choice_id: str, state: PlaythroughState) -> dict[str, Any]:
        """Execute a player choice, persisting flags, relationship deltas, route lock, and returning next scene."""
        with self.db.connect() as conn:
            crow = conn.execute("SELECT * FROM choices WHERE choice_id = ?", (choice_id,)).fetchone()
        if not crow:
            raise KeyError(f"Choice not found: {choice_id}")
        choice = dict(crow)

        if state.current_scene_id and choice["scene_id"] != state.current_scene_id:
            raise ValueError(
                f"Choice '{choice_id}' belongs to scene '{choice['scene_id']}', "
                f"not current scene '{state.current_scene_id}'."
            )

        conds = json.loads(choice["conditions_json"] or "[]")
        if not evaluate_conditions(conds, state):
            raise PermissionError(f"Choice '{choice_id}' conditions not met: {conds}")

        flags_delta: dict[str, Any] = json.loads(choice["flags_delta_json"] or "{}")
        rel_deltas: dict[str, int] = json.loads(choice["relationship_deltas_json"] or "{}")
        consequences: list[str] = json.loads(choice["consequences_json"] or "[]")

        # Apply persistent flags (support numeric "+N"/"-N" increments or direct assignment)
        for k, v in flags_delta.items():
            if isinstance(v, str) and (v.startswith("+") or v.startswith("-")):
                try:
                    state.flags[k] = int(state.flags.get(k, 0)) + int(v)
                    continue
                except ValueError:
                    pass
            state.flags[k] = v

        # Apply persistent character relationship deltas
        for char_id, delta in rel_deltas.items():
            state.relationships[char_id] = state.relationships.get(char_id, 0) + int(delta)

        # Route lock if defined
        if choice["route_id"]:
            state.active_route_id = choice["route_id"]

        state.choice_history.append(
            {
                "scene_id": choice["scene_id"],
                "choice_id": choice_id,
                "prompt_text": choice["prompt_text"],
                "flags_delta": flags_delta,
                "relationship_deltas": rel_deltas,
                "consequences": consequences,
                "next_scene_id": choice["next_scene_id"],
            }
        )

        next_frame = None
        if choice["next_scene_id"]:
            next_frame = self.enter_scene(choice["next_scene_id"], state)

        return {
            "choice_id": choice_id,
            "consequences": consequences,
            "next_scene_id": choice["next_scene_id"],
            "active_route_id": state.active_route_id,
            "next_scene": next_frame,
        }

    def evaluate_routes(self, state: PlaythroughState) -> list[dict[str, Any]]:
        """Evaluate all routes and report which ones are currently unlocked."""
        with self.db.connect() as conn:
            rows = conn.execute("SELECT * FROM routes ORDER BY route_id").fetchall()
        results = []
        for r in rows:
            entry = json.loads(r["entry_conditions_json"] or "[]")
            req_flags = [f"flag:{fk}" for fk in json.loads(r["required_flags_json"] or "[]")]
            unlocked = evaluate_conditions(entry + req_flags, state)
            results.append(
                {
                    "route_id": r["route_id"],
                    "name": r["name"],
                    "route_kind": r["route_kind"],
                    "unlocked": unlocked,
                    "active": state.active_route_id == r["route_id"],
                }
            )
        return results

    def evaluate_endings(self, state: PlaythroughState) -> list[dict[str, Any]]:
        """Evaluate all endings against current playthrough flags, routes, and relationships."""
        with self.db.connect() as conn:
            rows = conn.execute("SELECT * FROM endings ORDER BY ending_id").fetchall()
        results = []
        for r in rows:
            conds = json.loads(r["conditions_json"] or "[]")
            route_ok = (r["route_id"] is None) or (state.active_route_id == r["route_id"])
            unlocked = route_ok and evaluate_conditions(conds, state)
            results.append(
                {
                    "ending_id": r["ending_id"],
                    "title": r["title"],
                    "ending_kind": r["ending_kind"],
                    "route_id": r["route_id"],
                    "unlocked": unlocked,
                    "epilogue_summary": r["epilogue_summary"],
                }
            )
        return results
