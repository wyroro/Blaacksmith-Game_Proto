"""Phase 8 Full System End-to-End Test Matrix verifying all 10 required Studio capabilities together."""

from __future__ import annotations

import hashlib
import json
from pathlib import Path

import pytest

from vn_studio.achievements import AchievementEngine
from vn_studio.agents import AgentOrchestrator, AgentRole, PermissionViolationError
from vn_studio.approval import ApprovalManager, ApprovalWorkflowError, StaleProposalError
from vn_studio.characters import CharacterManager
from vn_studio.config import PathSecurityError, StudioConfig, StudioDefaults, StorageConfig, VaultConfig
from vn_studio.db.connection import DatabaseManager
from vn_studio.export import ExportManager
from vn_studio.knowledge import LoreIndexer
from vn_studio.models import KnowledgeStatus, ProposalStatus
from vn_studio.quests import QuestEngine
from vn_studio.story import StoryEngine
from vn_studio.validation import ContinuityValidator
from vn_studio.vn import VNRuntime


def test_end_to_end_full_studio_lifecycle_all_10_guarantees(tmp_path: Path) -> None:
    """Integrated E2E test covering:
    1. Obsidian parsing          6. Quest dependencies
    2. Knowledge indexing        7. Achievement unlocking (chains + hidden)
    3. Duplicate detection       8. Approval workflow (diff, review, revision, apply, audit)
    4. Story branching           9. Backup & rollback (byte-exact SHA-256)
    5. Choice persistence       10. Canon protection (read-only, no self-approve, stale invalidation, path guard)
    """
    # --- Setup isolated Obsidian Vault ---
    vault = tmp_path / "obsidian_vault"
    (vault / "npcs").mkdir(parents=True)
    (vault / "places").mkdir(parents=True)
    (vault / "duplicates").mkdir(parents=True)

    borin_file = vault / "npcs" / "Borin.md"
    borin_orig = (
        "---\ntitle: Borin Kael\ntype: character\nrank: Grandmaster\ntags: [ironbound, kintsugi]\n---\n"
        "Mentors smiths in [[Ironhearth Hold]].\n"
    )
    borin_file.write_text(borin_orig, encoding="utf-8")
    (vault / "places" / "Ironhearth Hold.md").write_text(
        "---\ntitle: Ironhearth Hold\ntype: location\n---\nHome of [[Borin Kael]].\n",
        encoding="utf-8",
    )
    dup_file = vault / "duplicates" / "Borin-Dup.md"
    dup_file.write_text(
        "---\ntitle: Borin Kael\ntype: character\nstatus: draft\n---\nDuplicate draft note.\n",
        encoding="utf-8",
    )

    studio_root = tmp_path / "vn_studio_app"
    cfg = StudioConfig(
        studio_root=studio_root,
        project_name="ANTIGRAVITY VN STUDIO E2E",
        version="0.1.0",
        vault=VaultConfig(path=vault.resolve(), read_only=True, excluded_dirs=[]),
        storage=StorageConfig(
            db_path=studio_root / "data" / "e2e.db",
            drafts_dir=studio_root / "data" / "drafts",
            backups_dir=studio_root / "data" / "backups",
            exports_dir=studio_root / "data" / "exports",
        ),
        defaults=StudioDefaults(),
    )
    db = DatabaseManager(cfg.storage.db_path)

    # [1, 2, 3, 10] Read-only sync, indexing, backlinks, duplicate detection
    before_borin_sha = hashlib.sha256(borin_file.read_bytes()).hexdigest()
    indexer = LoreIndexer(cfg, db)
    sync_rep = indexer.sync_vault()
    assert sync_rep.files_scanned == 3
    assert sync_rep.duplicates_detected == 1
    assert hashlib.sha256(borin_file.read_bytes()).hexdigest() == before_borin_sha

    # Resolve duplicate externally -> re-sync detects removal & clears duplicate cluster
    dup_file.unlink()
    sync_rep2 = indexer.sync_vault()
    assert sync_rep2.files_removed == 1
    assert sync_rep2.duplicates_detected == 0

    # [Multi-Agent] Run full 9-agent pipeline (never auto-canon)
    orch = AgentOrchestrator(cfg, db)
    pipe = orch.run_studio_brief_pipeline("The Golden Seam E2E Arc", focus_keyword="Borin")
    assert len(pipe.outputs) == 9
    assert pipe.requires_creative_director_approval is True

    # [4, 5] Build Story Arc, Chapters, Branching Scenes, Persistent Flags, Routes & Endings
    chars = CharacterManager(db)
    chars.upsert_character(
        character_id="char_borin",
        name="Borin Kael",
        role="Grandmaster",
        classification=KnowledgeStatus.DRAFT,
    )
    story = StoryEngine(db)
    story.register_flag(flag_key="oath_kintsugi", flag_type="boolean", default_value=False)
    story.register_flag(flag_key="heat_suspicion", flag_type="integer", default_value=0)
    story.create_route(route_id="route_gold", name="Golden Seam", required_flags=["oath_kintsugi"])
    arc_id = story.create_arc(arc_id="arc_e2e", title="E2E Act I")
    ch_id = story.create_chapter(
        chapter_id="ch_e2e_1", arc_id=arc_id, chapter_code="I-1", title="Toll", timeline_marker="Era V · Day 1"
    )
    story.create_scene(scene_id="scn_start", chapter_id=ch_id, scene_order=1, title="Start")
    story.create_scene(scene_id="scn_gold", chapter_id=ch_id, scene_order=2, title="Gold Branch")
    story.create_scene(scene_id="scn_shadow", chapter_id=ch_id, scene_order=3, title="Shadow Branch")
    story.add_dialogue(
        scene_id="scn_gold",
        line_order=1,
        speaker_type="character",
        character_id="char_borin",
        conditions=["flag:oath_kintsugi==true", "rel:char_borin>=10"],
        text="You chose gold over scrap.",
    )
    story.add_choice(
        choice_id="chc_gold",
        scene_id="scn_start",
        choice_order=1,
        prompt_text="Pour gold into the crack",
        flags_delta={"oath_kintsugi": True},
        relationship_deltas={"char_borin": 15},
        next_scene_id="scn_gold",
        route_id="route_gold",
    )
    story.add_choice(
        choice_id="chc_shadow",
        scene_id="scn_start",
        choice_order=2,
        prompt_text="Melt royal coins in secret",
        flags_delta={"heat_suspicion": "+30"},
        relationship_deltas={"char_borin": -10},
        next_scene_id="scn_shadow",
    )
    story.create_ending(
        ending_id="end_gold",
        route_id="route_gold",
        title="The Golden Seam",
        ending_kind="true",
        conditions=["flag:oath_kintsugi==true", "quest:qst_e2e_2"],
    )

    # [6, 7] Quests DAG + Multi-Condition Chained Hidden Achievements
    qe = QuestEngine(db)
    qe.upsert_quest(
        quest_id="qst_e2e_1",
        title="First Study",
        quest_type="main",
        chapter_id=ch_id,
        completion_conditions=["flag:oath_kintsugi==true"],
        consequences=[{"flag": "ready_for_trial", "value": True}],
    )
    story.register_flag(flag_key="ready_for_trial", flag_type="boolean", default_value=False)
    qe.upsert_quest(
        quest_id="qst_e2e_2",
        title="Borin's Trial",
        quest_type="character",
        chapter_id=ch_id,
        requirements=["quest:qst_e2e_1", "flag:ready_for_trial==true"],
        completion_conditions=["rel:char_borin>=15"],
    )

    ae = AchievementEngine(db)
    ae.upsert_achievement(
        achievement_id="ach_step1",
        name="Oath Sworn",
        description="Swore Kintsugi oath.",
        achievement_type="story",
        unlock_conditions=["quest:qst_e2e_1"],
        related_quest_id="qst_e2e_1",
        related_chapter_id=ch_id,
    )
    ae.upsert_achievement(
        achievement_id="ach_step2",
        name="Golden Master",
        description="Completed Borin's Trial on the Golden route.",
        achievement_type="hidden",
        chain_parent_id="ach_step1",
        unlock_conditions=["quest:qst_e2e_2", "route:route_gold"],
        rarity="legendary",
        is_hidden=True,
        related_quest_id="qst_e2e_2",
        related_chapter_id=ch_id,
    )

    # Simulate branching playthrough + quests + achievement chain + ending
    vn = VNRuntime(db)
    ps = vn.new_playthrough()
    vn.enter_scene("scn_start", ps)
    res = vn.choose("chc_gold", ps)
    assert res["next_scene"]["dialogues"][0]["text"] == "You chose gold over scrap."
    assert ps.flags["oath_kintsugi"] is True
    assert ps.relationships["char_borin"] == 15

    qe.complete_quest("qst_e2e_1", ps)
    qe.complete_quest("qst_e2e_2", ps)
    ach_eval = ae.evaluate_achievements(ps, mask_hidden=True)
    assert set(ach_eval["newly_unlocked"]) == {"ach_step1", "ach_step2"}
    endings = {e["ending_id"]: e["unlocked"] for e in vn.evaluate_endings(ps)}
    assert endings["end_gold"] is True

    # Continuity Validation must PASS cleanly (0 errors)
    val = ContinuityValidator(db).validate_project()
    assert val.passed is True
    assert val.error_count == 0

    # [8, 9, 10] Approval Workflow, Path Guard, No AI Self-Approve, Backup, Apply, Rollback & Stale Check
    am = ApprovalManager(cfg, db)
    with pytest.raises(PathSecurityError):
        am.create_proposal(
            title="Illegal Escape",
            proposal_type="vault_update",
            author_agent="NARRATIVE_WRITER",
            target_kind="vault_note",
            target_path="../../outside.md",
            proposed_content="blocked",
        )

    prop = am.create_proposal(
        title="Expand Borin Canon Entry",
        proposal_type="vault_update",
        author_agent="CHARACTER_DESIGNER",
        target_kind="vault_note",
        target_path="npcs/Borin.md",
        proposed_content=borin_orig + "\n## Approved VN Arc\nMentors the protagonist in Act I.\n",
    )
    assert prop["status"] == ProposalStatus.PENDING_REVIEW.value

    # AI agents blocked from approving
    with pytest.raises(PermissionViolationError):
        am.review_proposal(prop["proposal_id"], decision="APPROVED", reviewer=AgentRole.GAME_DIRECTOR.value)

    # Revision request flow works cleanly
    rev = am.review_proposal(
        prop["proposal_id"], decision="REVISION_REQUESTED", reviewer="Creative Director", notes="Tighten wording."
    )
    assert rev["status"] == ProposalStatus.REVISION_REQUESTED.value

    # Creative Director approves v2 -> backup -> apply -> verify -> rollback
    prop_v2 = am.create_proposal(
        title="Expand Borin Canon Entry (v2)",
        proposal_type="vault_update",
        author_agent="CHARACTER_DESIGNER",
        target_kind="vault_note",
        target_path="npcs/Borin.md",
        proposed_content=borin_orig + "\n## Approved VN Arc\nGuides apprentices through Kintsugi.\n",
        parent_proposal_id=prop["proposal_id"],
    )
    assert prop_v2["version_number"] == 2
    am.review_proposal(prop_v2["proposal_id"], decision="APPROVED", reviewer="Creative Director")
    applied = am.apply_proposal(prop_v2["proposal_id"])
    assert applied["status"] == ProposalStatus.APPLIED.value
    assert "Guides apprentices through Kintsugi." in borin_file.read_text(encoding="utf-8")

    # Rollback restores exact pre-apply bytes
    am.rollback_proposal(prop_v2["proposal_id"])
    assert hashlib.sha256(borin_file.read_bytes()).hexdigest() == before_borin_sha

    # Stale invalidation test
    prop_v3 = am.create_proposal(
        title="Stale Check",
        proposal_type="vault_update",
        author_agent="STORY_ARCHITECT",
        target_kind="vault_note",
        target_path="npcs/Borin.md",
        proposed_content=borin_orig + "\nDraft v3.\n",
    )
    am.review_proposal(prop_v3["proposal_id"], decision="APPROVED", reviewer="Creative Director")
    borin_file.write_bytes((borin_orig + "\nExternal Obsidian edit.\n").encode("utf-8"))
    with pytest.raises(StaleProposalError):
        am.apply_proposal(prop_v3["proposal_id"])
    assert am.get_proposal(prop_v3["proposal_id"])["status"] == ProposalStatus.STALE_INVALIDATED.value

    # Engine-agnostic exports (JSON, Markdown, Ren'Py)
    exporter = ExportManager(cfg, db)
    j_out = exporter.export("json", base_name="e2e")
    m_out = exporter.export("markdown", base_name="e2e")
    r_out = exporter.export("renpy", base_name="e2e")
    assert {q["quest_id"] for q in json.loads(j_out.read_text(encoding="utf-8"))["quests"]} == {
        "qst_e2e_1",
        "qst_e2e_2",
    }
    assert "The Golden Seam" in m_out.read_text(encoding="utf-8") or "Gold Branch" in m_out.read_text(encoding="utf-8")
    assert "menu:" in r_out.read_text(encoding="utf-8")
