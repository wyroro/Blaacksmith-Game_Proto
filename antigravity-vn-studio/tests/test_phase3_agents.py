"""Phase 3 Agent System tests: 9 specialist specs, Antigravity skills, hard permissions & orchestration."""

from __future__ import annotations

import json
from pathlib import Path

import pytest

from vn_studio.agents import (
    AGENT_REGISTRY,
    AgentOrchestrator,
    AgentOutput,
    AgentRole,
    PermissionViolationError,
    validate_agent_output,
)
from vn_studio.agents.contracts import AgentContractError, enforce_agent_permission
from vn_studio.config import StudioConfig, StudioDefaults, StorageConfig, VaultConfig, load_config
from vn_studio.db.connection import DatabaseManager
from vn_studio.knowledge.indexer import LoreIndexer
from vn_studio.models import KnowledgeStatus


def test_all_9_specialist_agents_have_installed_antigravity_skills() -> None:
    cfg = load_config()
    db = DatabaseManager(cfg.storage.db_path)
    orch = AgentOrchestrator(cfg, db)

    agents = orch.list_agents()
    assert len(agents) == 9
    assert {a["code"] for a in agents} == {"A", "B", "C", "D", "E", "F", "G", "H", "I"}

    for agent in agents:
        assert agent["skill_installed"] is True, f"Missing skill file: {agent['skill_path']}"
        assert agent["can_approve_canon"] is False
        assert agent["can_write_vault_directly"] is False
        skill_text = (cfg.vault.path / agent["skill_path"]).read_text(encoding="utf-8")
        assert "## Responsibilities" in skill_text
        assert "## Required Inputs" in skill_text
        assert "## Structured Output Schema" in skill_text
        assert "## Access Restrictions" in skill_text
        assert "## Quality Criteria" in skill_text


def test_hard_permission_boundaries_block_self_approval_and_direct_vault_writes() -> None:
    for role in AgentRole:
        with pytest.raises(PermissionViolationError):
            enforce_agent_permission(role, "approve_canon")
        with pytest.raises(PermissionViolationError):
            enforce_agent_permission(role, "write_vault")

    # Non-director agents cannot delegate tasks
    with pytest.raises(PermissionViolationError):
        enforce_agent_permission(AgentRole.NARRATIVE_WRITER, "delegate")

    # Game Director CAN delegate
    enforce_agent_permission(AgentRole.GAME_DIRECTOR, "delegate")


def test_agent_output_contract_rejects_self_canon_and_missing_keys() -> None:
    # Story Architect cannot self-classify as CANON
    bad_canon = AgentOutput(
        task_id="t1",
        agent=AgentRole.STORY_ARCHITECT,
        classification=KnowledgeStatus.CANON,
        payload={
            "story_arcs": [],
            "chapter_outlines": [],
            "mysteries": [],
            "endings": [],
            "foreshadowing": [],
        },
    )
    with pytest.raises(AgentContractError):
        validate_agent_output(bad_canon)

    # Missing required schema keys rejected
    missing_keys = AgentOutput(
        task_id="t2",
        agent=AgentRole.QUEST_DESIGNER,
        classification=KnowledgeStatus.DRAFT,
        payload={"quests": []},
    )
    with pytest.raises(AgentContractError):
        validate_agent_output(missing_keys)


def test_full_9_agent_orchestration_pipeline_generates_drafts_and_audits(tmp_path: Path) -> None:
    vault = tmp_path / "vault"
    (vault / "npcs").mkdir(parents=True)
    (vault / "npcs" / "Borin.md").write_text(
        "---\ntitle: Borin\ntype: character\nrank: Grandmaster\n---\nMaster smith of Ironhearth.\n",
        encoding="utf-8",
    )
    studio_root = tmp_path / "studio"
    cfg = StudioConfig(
        studio_root=studio_root,
        project_name="VN STUDIO TEST",
        version="0.1.0",
        vault=VaultConfig(path=vault.resolve(), read_only=True, excluded_dirs=[]),
        storage=StorageConfig(
            db_path=studio_root / "data" / "test.db",
            drafts_dir=studio_root / "data" / "drafts",
            backups_dir=studio_root / "data" / "backups",
            exports_dir=studio_root / "data" / "exports",
        ),
        defaults=StudioDefaults(),
    )
    db = DatabaseManager(cfg.storage.db_path)
    LoreIndexer(cfg, db).sync_vault()

    orch = AgentOrchestrator(cfg, db)
    res = orch.run_studio_brief_pipeline("The Golden Seam Prologue", focus_keyword="Borin")

    assert res.requires_creative_director_approval is True
    assert len(res.tasks) == 9
    assert len(res.outputs) == 9
    assert {o.agent for o in res.outputs} == set(AGENT_REGISTRY.keys())

    # Verify both structured JSON and human-readable Markdown drafts were created in isolated drafts_dir
    json_path = Path(res.draft_json_path)
    md_path = Path(res.draft_md_path)
    assert json_path.exists()
    assert md_path.exists()
    parsed = json.loads(json_path.read_text(encoding="utf-8"))
    assert parsed["classification"] == "PROPOSED"
    assert parsed["requires_creative_director_approval"] is True

    # Verify audit log recorded delegations & outputs
    with db.connect() as conn:
        audit_count = conn.execute(
            "SELECT COUNT(*) AS c FROM audit_logs WHERE action IN ('AGENT_DELEGATE', 'AGENT_OUTPUT_SUBMITTED')"
        ).fetchone()["c"]
        assert audit_count >= 17
