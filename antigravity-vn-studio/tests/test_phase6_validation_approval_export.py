"""Phase 6 tests: Continuity Validation, Approval Workflow, SHA-256 Stale Invalidation, Backup/Rollback, Canon Protection & Export Adapters."""

from __future__ import annotations

import json
from pathlib import Path

import pytest

from vn_studio.agents import PermissionViolationError
from vn_studio.approval import ApprovalManager, ApprovalWorkflowError, StaleProposalError
from vn_studio.characters import CharacterManager
from vn_studio.config import StudioConfig, StudioDefaults, StorageConfig, VaultConfig
from vn_studio.db.connection import DatabaseManager
from vn_studio.export import ExportManager
from vn_studio.models import KnowledgeStatus, ProposalStatus
from vn_studio.quests import QuestEngine
from vn_studio.story import StoryEngine
from vn_studio.validation import ContinuityValidator


def _temp_studio(tmp_path: Path) -> tuple[StudioConfig, DatabaseManager, Path]:
    vault = tmp_path / "vault"
    vault.mkdir(parents=True)
    studio_root = tmp_path / "studio"
    cfg = StudioConfig(
        studio_root=studio_root,
        project_name="ANTIGRAVITY VN STUDIO TEST",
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
    cfg.ensure_studio_dirs()
    db = DatabaseManager(cfg.storage.db_path)
    db.initialize()
    return cfg, db, vault


def test_continuity_validator_catches_broken_scene_false_choice_and_quest_cycle(
    tmp_path: Path,
) -> None:
    _, db, _ = _temp_studio(tmp_path)
    story = StoryEngine(db)
    qe = QuestEngine(db)

    arc_id = story.create_arc(arc_id="arc_v", title="Validation Arc")
    ch_id = story.create_chapter(chapter_id="ch_v", arc_id=arc_id, chapter_code="1", title="Ch 1")
    story.create_scene(
        scene_id="scn_broken",
        chapter_id=ch_id,
        title="Broken Scene",
        next_scene_id="scn_does_not_exist",
    )
    story.add_choice(choice_id="c1", scene_id="scn_broken", choice_order=1, prompt_text="Opt A")
    story.add_choice(choice_id="c2", scene_id="scn_broken", choice_order=2, prompt_text="Opt B")

    qe.upsert_quest(quest_id="q1", title="Q1", quest_type="main", requirements=["quest:q2"])
    qe.upsert_quest(quest_id="q2", title="Q2", quest_type="main", requirements=["quest:q1"])

    report = ContinuityValidator(db).validate_project()
    assert report.passed is False
    codes = {f.code for f in report.findings}
    assert "BROKEN_NEXT_SCENE" in codes
    assert "FALSE_CHOICE_DETECTED" in codes
    assert "CIRCULAR_QUEST_DEPENDENCY" in codes
    assert report.escalate_to_director is True


def test_approval_workflow_backup_apply_verify_and_rollback(tmp_path: Path) -> None:
    cfg, db, vault = _temp_studio(tmp_path)
    target = vault / "LoreNote.md"
    original_text = "---\ntitle: Original Canon\n---\nOriginal paragraph.\n"
    target.write_text(original_text, encoding="utf-8")

    am = ApprovalManager(cfg, db)
    proposed_text = "---\ntitle: Original Canon\n---\nOriginal paragraph.\n\nApproved addendum.\n"
    prop = am.create_proposal(
        title="Add approved addendum to LoreNote",
        proposal_type="vault_update",
        author_agent="NARRATIVE_WRITER",
        target_kind="vault_note",
        target_path="LoreNote.md",
        proposed_content=proposed_text,
    )
    assert prop["status"] == ProposalStatus.PENDING_REVIEW.value
    assert "+Approved addendum." in prop["diff_preview"]

    # Canon Protection: Game Director AI CANNOT approve!
    with pytest.raises(PermissionViolationError):
        am.review_proposal(prop["proposal_id"], decision="APPROVED", reviewer="GAME_DIRECTOR")

    # Canon Protection: Cannot apply before Creative Director approves!
    with pytest.raises(ApprovalWorkflowError):
        am.apply_proposal(prop["proposal_id"])
    assert target.read_text(encoding="utf-8") == original_text

    # Creative Director approves -> backup -> apply -> verify
    approved = am.review_proposal(
        prop["proposal_id"],
        decision="APPROVED",
        reviewer="Creative Director",
        notes="Matches world canon.",
    )
    assert approved["status"] == ProposalStatus.APPROVED.value

    applied = am.apply_proposal(prop["proposal_id"])
    assert applied["status"] == ProposalStatus.APPLIED.value
    assert applied["backup_path"] is not None
    assert Path(applied["backup_path"]).exists()
    assert target.read_text(encoding="utf-8") == proposed_text

    # Rollback restores EXACT original Vault file
    rolled = am.rollback_proposal(prop["proposal_id"])
    assert rolled["status"] == ProposalStatus.ROLLED_BACK.value
    assert target.read_text(encoding="utf-8") == original_text


def test_stale_target_modification_invalidates_approval_and_protects_vault(tmp_path: Path) -> None:
    cfg, db, vault = _temp_studio(tmp_path)
    target = vault / "CanonRule.md"
    target.write_text("Version 1 canon.\n", encoding="utf-8")

    am = ApprovalManager(cfg, db)
    prop = am.create_proposal(
        title="Update CanonRule",
        proposal_type="vault_update",
        author_agent="STORY_ARCHITECT",
        target_kind="vault_note",
        target_path="CanonRule.md",
        proposed_content="Version 2 proposed.\n",
    )
    am.review_proposal(prop["proposal_id"], decision="APPROVED", reviewer="Creative Director")

    # External edit modifies target file AFTER review!
    target.write_text("Version 1.5 edited externally in Obsidian!\n", encoding="utf-8")

    with pytest.raises(StaleProposalError):
        am.apply_proposal(prop["proposal_id"])

    refreshed = am.get_proposal(prop["proposal_id"])
    assert refreshed is not None
    assert refreshed["status"] == ProposalStatus.STALE_INVALIDATED.value
    # External Vault edit was NOT overwritten!
    assert target.read_text(encoding="utf-8") == "Version 1.5 edited externally in Obsidian!\n"


def test_export_adapters_json_markdown_and_renpy(tmp_path: Path) -> None:
    cfg, db, _ = _temp_studio(tmp_path)
    CharacterManager(db).upsert_character(
        character_id="char_borin",
        name="Borin Kael",
        role="Grandmaster",
        classification=KnowledgeStatus.DRAFT,
    )
    story = StoryEngine(db)
    story.register_flag(flag_key="oath_taken", flag_type="boolean", default_value=False)
    arc_id = story.create_arc(arc_id="arc_1", title="Act I")
    ch_id = story.create_chapter(
        chapter_id="ch_1", arc_id=arc_id, chapter_code="I-1", title="Opening", timeline_marker="Day 1"
    )
    story.create_scene(
        scene_id="scn_open",
        chapter_id=ch_id,
        title="Smithy Dawn",
        background_ref="bg_smithy",
        narration="Embers glow softly.",
    )
    story.add_dialogue(
        scene_id="scn_open",
        line_order=1,
        speaker_type="character",
        character_id="char_borin",
        text="Pick up your hammer.",
    )
    story.add_choice(
        choice_id="c_oath",
        scene_id="scn_open",
        choice_order=1,
        prompt_text="Swear the oath",
        flags_delta={"oath_taken": True},
    )

    exporter = ExportManager(cfg, db)
    p_json = exporter.export("json", base_name="test_bundle")
    p_md = exporter.export("markdown", base_name="test_bundle")
    p_rpy = exporter.export("renpy", base_name="test_bundle")

    assert p_json.exists() and json.loads(p_json.read_text(encoding="utf-8"))["meta"]["engine_agnostic_schema"]
    assert "# ANTIGRAVITY VN STUDIO TEST" in p_md.read_text(encoding="utf-8")
    rpy_text = p_rpy.read_text(encoding="utf-8")
    assert 'define char_borin = Character("Borin Kael")' in rpy_text
    assert "default oath_taken = False" in rpy_text
    assert "label scn_open:" in rpy_text
    assert "$ oath_taken = True" in rpy_text
