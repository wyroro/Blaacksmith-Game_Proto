"""Phase 5 Gameplay Content tests: 8 quest types, DAG dependency checks, 7 achievement types & multi-condition chains."""

from __future__ import annotations

from pathlib import Path

import pytest

from vn_studio.achievements import ACHIEVEMENT_TYPES, AchievementEngine
from vn_studio.db.connection import DatabaseManager
from vn_studio.quests import QUEST_TYPES, QuestEngine
from vn_studio.vn import PlaythroughState


def test_quest_dependencies_completion_consequences_and_cycle_detection(tmp_path: Path) -> None:
    db = DatabaseManager(tmp_path / "quests.db")
    db.initialize()
    qe = QuestEngine(db)

    assert len(QUEST_TYPES) == 8

    # Chain: q1 (main) -> q2 (investigation)
    qe.upsert_quest(
        quest_id="qst_first_toll",
        title="Investigate the First Fracture Toll",
        quest_type="main",
        objectives=["Inspect the cracked heirloom anvil"],
        requirements=[],
        completion_conditions=["flag:inspected_anvil==true"],
        consequences=[
            {"flag": "borin_briefing_unlocked", "value": True},
            {"character_id": "char_borin", "affinity_delta": 10},
        ],
        rewards={"coins": 100, "xp": 50},
    )
    qe.upsert_quest(
        quest_id="qst_void_shard",
        title="Trace the Violet Shard",
        quest_type="investigation",
        requirements=["quest:qst_first_toll", "flag:borin_briefing_unlocked==true"],
        completion_conditions=["flag:analyzed_shard==true"],
        rewards={"mana_stones": 3},
    )

    state = PlaythroughState(flags={"inspected_anvil": False, "analyzed_shard": False})
    statuses = {q["quest_id"]: q["status"] for q in qe.evaluate_quests(state)}
    assert statuses["qst_first_toll"] == "AVAILABLE"
    assert statuses["qst_void_shard"] == "LOCKED"

    # Cannot complete q2 before q1
    with pytest.raises(PermissionError):
        qe.complete_quest("qst_void_shard", state)

    # Satisfy q1 and complete it
    state.flags["inspected_anvil"] = True
    assert {q["quest_id"]: q["status"] for q in qe.evaluate_quests(state)}["qst_first_toll"] == "COMPLETABLE"
    res = qe.complete_quest("qst_first_toll", state)
    assert res["completed"] is True
    assert state.flags["borin_briefing_unlocked"] is True
    assert state.relationships["char_borin"] == 10

    # q2 is now AVAILABLE
    statuses2 = {q["quest_id"]: q["status"] for q in qe.evaluate_quests(state)}
    assert statuses2["qst_first_toll"] == "COMPLETED"
    assert statuses2["qst_void_shard"] == "AVAILABLE"

    # Introduce circular dependency q_a <-> q_b and verify detector catches it
    qe.upsert_quest(quest_id="q_a", title="Loop A", quest_type="hidden", requirements=["quest:q_b"])
    qe.upsert_quest(quest_id="q_b", title="Loop B", quest_type="hidden", requirements=["quest:q_a"])
    issues = qe.detect_dependency_issues()
    assert len(issues["cycles"]) >= 1


def test_achievement_multi_condition_chains_and_hidden_masking(tmp_path: Path) -> None:
    db = DatabaseManager(tmp_path / "achievements.db")
    db.initialize()
    ae = AchievementEngine(db)

    assert len(ACHIEVEMENT_TYPES) == 7

    ae.upsert_achievement(
        achievement_id="ach_kintsugi_initiate",
        name="Golden Scar Initiate",
        description="Complete Borin's first Kintsugi trial.",
        achievement_type="story",
        unlock_conditions=["quest:qst_first_toll", "flag:kintsugi_oath==true"],
        rarity="uncommon",
    )
    ae.upsert_achievement(
        achievement_id="ach_kintsugi_master",
        name="Heir of the Golden Seam",
        description="Earn Borin's utmost trust while upholding Kintsugi.",
        achievement_type="relationship",
        chain_parent_id="ach_kintsugi_initiate",
        unlock_conditions=["rel:char_borin>=25"],
        rarity="legendary",
        is_hidden=True,
    )

    state = PlaythroughState()
    ev0 = ae.evaluate_achievements(state, mask_hidden=True)
    assert ev0["total_unlocked"] == 0
    hidden_view = next(a for a in ev0["achievements"] if a["achievement_id"] == "ach_kintsugi_master")
    assert hidden_view["name"] == "???"

    # Even if relationship is 30, child CANNOT unlock before parent!
    state.relationships["char_borin"] = 30
    ev1 = ae.evaluate_achievements(state, mask_hidden=True)
    assert ev1["total_unlocked"] == 0

    # Satisfy parent conditions -> BOTH parent AND chained child unlock cleanly in fixed-point pass!
    state.completed_quests.add("qst_first_toll")
    state.flags["kintsugi_oath"] = True
    ev2 = ae.evaluate_achievements(state, mask_hidden=True)
    assert set(ev2["newly_unlocked"]) == {"ach_kintsugi_initiate", "ach_kintsugi_master"}
    revealed = next(a for a in ev2["achievements"] if a["achievement_id"] == "ach_kintsugi_master")
    assert revealed["name"] == "Heir of the Golden Seam"
    assert revealed["unlocked"] is True
