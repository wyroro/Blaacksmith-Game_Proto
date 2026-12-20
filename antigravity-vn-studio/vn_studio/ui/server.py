"""FastAPI backend powering all 8 functional views of ANTIGRAVITY VN STUDIO."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from ..achievements import AchievementEngine
from ..agents import AgentOrchestrator, PermissionViolationError
from ..approval import ApprovalManager, ApprovalWorkflowError, StaleProposalError
from ..characters import CharacterManager
from ..config import PathSecurityError, StudioConfig, load_config
from ..db.connection import DatabaseManager
from ..export import ExportManager
from ..knowledge import LoreIndexer
from ..models import KnowledgeStatus
from ..quests import QuestEngine
from ..story import StoryEngine
from ..validation import ContinuityValidator
from ..vn import VNRuntime

STATIC_DIR = Path(__file__).resolve().parent / "static"


class ArcCreateReq(BaseModel):
    title: str
    arc_id: str | None = None
    arc_kind: str = "main"
    sequence_order: int = 1
    premise: str = ""
    central_conflict: str = ""
    foreshadowing: list[str] = Field(default_factory=list)


class ChapterCreateReq(BaseModel):
    arc_id: str
    chapter_code: str
    title: str
    chapter_id: str | None = None
    chapter_order: int = 1
    summary: str = ""
    timeline_marker: str = "UNKNOWN"


class SceneCreateReq(BaseModel):
    chapter_id: str
    title: str
    scene_id: str | None = None
    scene_order: int = 1
    scene_kind: str = "standard"
    background_ref: str | None = None
    music_ref: str | None = None
    narration: str = ""
    transition_type: str = "fade"
    next_scene_id: str | None = None
    unlock_requirements: list[str] = Field(default_factory=list)


class DialogueCreateReq(BaseModel):
    scene_id: str
    line_order: int = 1
    speaker_type: str = "narrator"
    character_id: str | None = None
    expression: str | None = None
    text: str
    conditions: list[str] = Field(default_factory=list)


class FlagCreateReq(BaseModel):
    flag_key: str
    flag_type: str = "boolean"
    default_value: Any = False
    description: str = ""


class RouteCreateReq(BaseModel):
    route_id: str
    name: str
    route_kind: str = "main"
    lead_character_id: str | None = None
    required_flags: list[str] = Field(default_factory=list)
    description: str = ""


class ChoiceCreateReq(BaseModel):
    scene_id: str
    choice_order: int = 1
    prompt_text: str
    sublabel: str = ""
    conditions: list[str] = Field(default_factory=list)
    flags_delta: dict[str, Any] = Field(default_factory=dict)
    relationship_deltas: dict[str, int] = Field(default_factory=dict)
    consequences: list[str] = Field(default_factory=list)
    next_scene_id: str | None = None
    route_id: str | None = None
    is_intentional_misdirection: bool = False


class EndingCreateReq(BaseModel):
    ending_id: str
    title: str
    route_id: str | None = None
    ending_kind: str = "standard"
    conditions: list[str] = Field(default_factory=list)
    epilogue_summary: str = ""
    scene_id: str | None = None


class QuestCreateReq(BaseModel):
    title: str
    quest_type: str = "main"
    quest_id: str | None = None
    chapter_id: str | None = None
    narrative_context: str = ""
    objectives: list[str] = Field(default_factory=list)
    requirements: list[str] = Field(default_factory=list)
    completion_conditions: list[str] = Field(default_factory=list)
    rewards: dict[str, Any] = Field(default_factory=dict)


class AchievementCreateReq(BaseModel):
    name: str
    description: str
    achievement_type: str = "story"
    achievement_id: str | None = None
    unlock_conditions: list[str] = Field(default_factory=list)
    chain_parent_id: str | None = None
    rarity: str = "common"
    is_hidden: bool = False
    related_quest_id: str | None = None
    related_chapter_id: str | None = None


class BriefRunReq(BaseModel):
    brief: str
    focus: str | None = None


class ProposalCreateReq(BaseModel):
    title: str
    proposal_type: str = "vault_update"
    author_agent: str = "GAME_DIRECTOR"
    target_kind: str = "vault_note"
    target_path: str | None = None
    proposed_content: str


class ProposalReviewReq(BaseModel):
    decision: str
    reviewer: str = "Creative Director"
    notes: str = ""


class SimulateReq(BaseModel):
    start_scene_id: str
    choice_ids: list[str] = Field(default_factory=list)


class ExportReq(BaseModel):
    adapter: str = "json"
    base_name: str = "vn_export"


def create_app(config: StudioConfig | None = None) -> FastAPI:
    cfg = config or load_config()
    cfg.ensure_studio_dirs()
    db = DatabaseManager(cfg.storage.db_path)
    db.initialize()

    app = FastAPI(title=cfg.project_name, version=cfg.version)
    app.state.config = cfg
    app.state.db = db

    if STATIC_DIR.exists():
        app.mount("/static", StaticFiles(directory=str(STATIC_DIR)), name="static")

    @app.get("/")
    def serve_index() -> FileResponse:
        return FileResponse(STATIC_DIR / "index.html")

    # ------------------------------------------------------------------
    # 1. DASHBOARD & OVERVIEW
    # ------------------------------------------------------------------
    @app.get("/api/dashboard")
    def get_dashboard() -> dict[str, Any]:
        indexer = LoreIndexer(cfg, db)
        status = indexer.get_status_summary()
        with db.connect() as conn:
            counts = {
                "characters": conn.execute("SELECT COUNT(*) AS c FROM characters").fetchone()["c"],
                "locations": conn.execute("SELECT COUNT(*) AS c FROM locations").fetchone()["c"],
                "factions": conn.execute("SELECT COUNT(*) AS c FROM factions").fetchone()["c"],
                "arcs": conn.execute("SELECT COUNT(*) AS c FROM story_arcs").fetchone()["c"],
                "chapters": conn.execute("SELECT COUNT(*) AS c FROM chapters").fetchone()["c"],
                "scenes": conn.execute("SELECT COUNT(*) AS c FROM scenes").fetchone()["c"],
                "dialogues": conn.execute("SELECT COUNT(*) AS c FROM dialogues").fetchone()["c"],
                "choices": conn.execute("SELECT COUNT(*) AS c FROM choices").fetchone()["c"],
                "routes": conn.execute("SELECT COUNT(*) AS c FROM routes").fetchone()["c"],
                "endings": conn.execute("SELECT COUNT(*) AS c FROM endings").fetchone()["c"],
                "quests": conn.execute("SELECT COUNT(*) AS c FROM quests").fetchone()["c"],
                "achievements": conn.execute("SELECT COUNT(*) AS c FROM achievements").fetchone()["c"],
                "pending_proposals": conn.execute(
                    "SELECT COUNT(*) AS c FROM proposals WHERE status IN ('PENDING_REVIEW','DRAFT')"
                ).fetchone()["c"],
            }
            latest_val = conn.execute(
                "SELECT * FROM validation_reports ORDER BY created_at DESC LIMIT 1"
            ).fetchone()
            recent_audits = [
                dict(r)
                for r in conn.execute(
                    "SELECT * FROM audit_logs ORDER BY timestamp DESC LIMIT 12"
                ).fetchall()
            ]

        val_dict = None
        if latest_val:
            val_dict = dict(latest_val)
            val_dict["passed"] = bool(val_dict["passed"])
            val_dict["findings"] = json.loads(val_dict.pop("findings_json", "[]") or "[]")

        return {
            "project_name": cfg.project_name,
            "version": cfg.version,
            "knowledge": status,
            "counts": counts,
            "latest_validation": val_dict,
            "recent_audits": recent_audits,
        }

    # ------------------------------------------------------------------
    # 2. WORLD BIBLE & KNOWLEDGE SYNC
    # ------------------------------------------------------------------
    @app.get("/api/entities")
    def list_entities(entity_type: str | None = None, search: str | None = None, limit: int = 200) -> list[dict[str, Any]]:
        clauses = []
        params: list[Any] = []
        if entity_type and entity_type != "all":
            clauses.append("entity_type = ?")
            params.append(entity_type)
        if search:
            clauses.append("(LOWER(name) LIKE ? OR LOWER(summary) LIKE ? OR LOWER(source_path) LIKE ?)")
            term = f"%{search.lower()}%"
            params.extend([term, term, term])
        where = f"WHERE {' AND '.join(clauses)}" if clauses else ""
        with db.connect() as conn:
            rows = conn.execute(
                f"SELECT * FROM knowledge_entities {where} ORDER BY entity_type, name LIMIT ?",
                (*params, limit),
            ).fetchall()
        out = []
        for r in rows:
            d = dict(r)
            d["tags"] = json.loads(d.pop("tags_json", "[]") or "[]")
            d["aliases"] = json.loads(d.pop("aliases_json", "[]") or "[]")
            d["attributes"] = json.loads(d.pop("attributes_json", "{}") or "{}")
            out.append(d)
        return out

    @app.get("/api/entities/{entity_id}/backlinks")
    def get_entity_backlinks(entity_id: str) -> dict[str, Any]:
        indexer = LoreIndexer(cfg, db)
        with db.connect() as conn:
            out_links = [
                dict(r)
                for r in conn.execute(
                    """
                    SELECT r.to_target_raw, r.to_entity_id, e.name AS to_name, e.source_path AS to_path
                    FROM entity_relationships r
                    LEFT JOIN knowledge_entities e ON e.entity_id = r.to_entity_id
                    WHERE r.from_entity_id = ?
                    ORDER BY r.to_target_raw
                    """,
                    (entity_id,),
                ).fetchall()
            ]
        return {"entity_id": entity_id, "backlinks": indexer.get_backlinks(entity_id), "outgoing": out_links}

    @app.get("/api/characters")
    def list_characters() -> list[dict[str, Any]]:
        return CharacterManager(db).list_characters()

    @app.post("/api/sync")
    def trigger_sync() -> dict[str, Any]:
        report = LoreIndexer(cfg, db).sync_vault(actor="CREATIVE_DIRECTOR_UI")
        return report.__dict__

    @app.get("/api/sync/history")
    def get_sync_history() -> dict[str, Any]:
        indexer = LoreIndexer(cfg, db)
        with db.connect() as conn:
            runs = [dict(r) for r in conn.execute("SELECT * FROM sync_state ORDER BY started_at DESC LIMIT 15").fetchall()]
            audits = [dict(r) for r in conn.execute("SELECT * FROM audit_logs ORDER BY timestamp DESC LIMIT 25").fetchall()]
        for run in runs:
            run["errors"] = json.loads(run.pop("errors_json", "[]") or "[]")
        return {
            "vault": indexer.connector.validate_vault(),
            "duplicates": [d.__dict__ for d in indexer.get_duplicates()],
            "runs": runs,
            "audits": audits,
        }

    # ------------------------------------------------------------------
    # 3. STORY STUDIO & VISUAL NOVEL DESIGNER
    # ------------------------------------------------------------------
    @app.get("/api/story")
    def get_story_tree() -> dict[str, Any]:
        story = StoryEngine(db)
        tree = story.get_story_tree()
        tree["false_choices"] = story.detect_false_choices()
        return tree

    @app.post("/api/story/arcs")
    def create_arc(req: ArcCreateReq) -> dict[str, Any]:
        aid = StoryEngine(db).create_arc(
            title=req.title,
            arc_id=req.arc_id,
            arc_kind=req.arc_kind,
            sequence_order=req.sequence_order,
            premise=req.premise,
            central_conflict=req.central_conflict,
            foreshadowing=req.foreshadowing,
            classification=KnowledgeStatus.DRAFT,
        )
        return {"arc_id": aid}

    @app.post("/api/story/chapters")
    def create_chapter(req: ChapterCreateReq) -> dict[str, Any]:
        cid = StoryEngine(db).create_chapter(
            arc_id=req.arc_id,
            chapter_code=req.chapter_code,
            title=req.title,
            chapter_id=req.chapter_id,
            chapter_order=req.chapter_order,
            summary=req.summary,
            timeline_marker=req.timeline_marker,
            classification=KnowledgeStatus.DRAFT,
        )
        return {"chapter_id": cid}

    @app.post("/api/story/scenes")
    def create_scene(req: SceneCreateReq) -> dict[str, Any]:
        sid = StoryEngine(db).create_scene(
            chapter_id=req.chapter_id,
            title=req.title,
            scene_id=req.scene_id,
            scene_order=req.scene_order,
            scene_kind=req.scene_kind,
            background_ref=req.background_ref,
            music_ref=req.music_ref,
            narration=req.narration,
            transition_type=req.transition_type,
            next_scene_id=req.next_scene_id,
            unlock_requirements=req.unlock_requirements,
            classification=KnowledgeStatus.DRAFT,
        )
        return {"scene_id": sid}

    @app.post("/api/story/dialogues")
    def add_dialogue(req: DialogueCreateReq) -> dict[str, Any]:
        did = StoryEngine(db).add_dialogue(
            scene_id=req.scene_id,
            line_order=req.line_order,
            speaker_type=req.speaker_type,
            character_id=req.character_id or None,
            expression=req.expression,
            text=req.text,
            conditions=req.conditions,
            classification=KnowledgeStatus.DRAFT,
        )
        return {"dialogue_id": did}

    @app.post("/api/story/flags")
    def register_flag(req: FlagCreateReq) -> dict[str, Any]:
        fk = StoryEngine(db).register_flag(
            flag_key=req.flag_key,
            flag_type=req.flag_type,
            default_value=req.default_value,
            description=req.description,
        )
        return {"flag_key": fk}

    @app.post("/api/story/routes")
    def create_route(req: RouteCreateReq) -> dict[str, Any]:
        rid = StoryEngine(db).create_route(
            route_id=req.route_id,
            name=req.name,
            route_kind=req.route_kind,
            lead_character_id=req.lead_character_id or None,
            required_flags=req.required_flags,
            description=req.description,
        )
        return {"route_id": rid}

    @app.post("/api/story/choices")
    def add_choice(req: ChoiceCreateReq) -> dict[str, Any]:
        cid = StoryEngine(db).add_choice(
            scene_id=req.scene_id,
            choice_order=req.choice_order,
            prompt_text=req.prompt_text,
            sublabel=req.sublabel,
            conditions=req.conditions,
            flags_delta=req.flags_delta,
            relationship_deltas=req.relationship_deltas,
            consequences=req.consequences,
            next_scene_id=req.next_scene_id or None,
            route_id=req.route_id or None,
            is_intentional_misdirection=req.is_intentional_misdirection,
        )
        return {"choice_id": cid}

    @app.post("/api/story/endings")
    def create_ending(req: EndingCreateReq) -> dict[str, Any]:
        eid = StoryEngine(db).create_ending(
            ending_id=req.ending_id,
            title=req.title,
            route_id=req.route_id or None,
            ending_kind=req.ending_kind,
            conditions=req.conditions,
            epilogue_summary=req.epilogue_summary,
            scene_id=req.scene_id or None,
        )
        return {"ending_id": eid}

    @app.post("/api/vn/simulate")
    def simulate_vn(req: SimulateReq) -> dict[str, Any]:
        vn = VNRuntime(db)
        state = vn.new_playthrough()
        try:
            current_frame = vn.enter_scene(req.start_scene_id, state)
            for cid in req.choice_ids:
                if cid.startswith("__next__:"):
                    current_frame = vn.enter_scene(cid.split(":", 1)[1], state)
                else:
                    res = vn.choose(cid, state)
                    if res["next_scene"] is not None:
                        current_frame = res["next_scene"]
        except (KeyError, ValueError, PermissionError) as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc

        return {
            "current_scene": current_frame,
            "flags": state.flags,
            "relationships": state.relationships,
            "active_route_id": state.active_route_id,
            "visited_scenes": state.visited_scenes,
            "choice_history": state.choice_history,
            "routes": vn.evaluate_routes(state),
            "endings": vn.evaluate_endings(state),
        }

    # ------------------------------------------------------------------
    # 4. QUESTS & ACHIEVEMENTS
    # ------------------------------------------------------------------
    @app.get("/api/quests")
    def list_quests() -> dict[str, Any]:
        qe = QuestEngine(db)
        return {
            "quests": qe.list_quests(),
            "dependency_issues": qe.detect_dependency_issues(),
        }

    @app.post("/api/quests")
    def create_quest(req: QuestCreateReq) -> dict[str, Any]:
        try:
            qid = QuestEngine(db).upsert_quest(
                title=req.title,
                quest_type=req.quest_type,
                quest_id=req.quest_id,
                chapter_id=req.chapter_id or None,
                narrative_context=req.narrative_context,
                objectives=req.objectives,
                requirements=req.requirements,
                completion_conditions=req.completion_conditions,
                rewards=req.rewards,
            )
            return {"quest_id": qid}
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc

    @app.get("/api/achievements")
    def list_achievements() -> dict[str, Any]:
        ae = AchievementEngine(db)
        return {
            "achievements": ae.list_achievements(),
            "chain_cycles": ae.detect_chain_cycles(),
        }

    @app.post("/api/achievements")
    def create_achievement(req: AchievementCreateReq) -> dict[str, Any]:
        try:
            aid = AchievementEngine(db).upsert_achievement(
                name=req.name,
                description=req.description,
                achievement_type=req.achievement_type,
                achievement_id=req.achievement_id,
                unlock_conditions=req.unlock_conditions,
                chain_parent_id=req.chain_parent_id or None,
                rarity=req.rarity,
                is_hidden=req.is_hidden,
                related_quest_id=req.related_quest_id or None,
                related_chapter_id=req.related_chapter_id or None,
            )
            return {"achievement_id": aid}
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc

    # ------------------------------------------------------------------
    # 5. AGENT CONTROL
    # ------------------------------------------------------------------
    @app.get("/api/agents")
    def list_agents() -> dict[str, Any]:
        orch = AgentOrchestrator(cfg, db)
        drafts = sorted(
            [
                {
                    "name": p.name,
                    "path": str(p),
                    "size_bytes": p.stat().st_size,
                }
                for p in cfg.storage.drafts_dir.glob("run_*.json")
            ],
            key=lambda x: x["name"],
            reverse=True,
        )[:12]
        return {"agents": orch.list_agents(), "recent_runs": drafts}

    @app.post("/api/agents/plan-brief")
    def run_agent_brief(req: BriefRunReq) -> dict[str, Any]:
        orch = AgentOrchestrator(cfg, db)
        res = orch.run_studio_brief_pipeline(req.brief, focus_keyword=req.focus)
        return {
            "run_id": res.run_id,
            "creative_brief": res.creative_brief,
            "tasks_executed": len(res.tasks),
            "outputs_validated": len(res.outputs),
            "draft_json_path": res.draft_json_path,
            "draft_md_path": res.draft_md_path,
            "requires_creative_director_approval": res.requires_creative_director_approval,
        }

    # ------------------------------------------------------------------
    # 6. VALIDATION, APPROVAL CENTER & EXPORT
    # ------------------------------------------------------------------
    @app.post("/api/validate")
    def run_validation() -> dict[str, Any]:
        return ContinuityValidator(db).validate_project().to_dict()

    @app.get("/api/proposals")
    def list_proposals(status: str | None = None) -> list[dict[str, Any]]:
        am = ApprovalManager(cfg, db)
        items = am.list_proposals(status=status)
        # Attach approval records
        return [am.get_proposal(p["proposal_id"]) or p for p in items]

    @app.post("/api/proposals")
    def create_proposal(req: ProposalCreateReq) -> dict[str, Any]:
        try:
            return ApprovalManager(cfg, db).create_proposal(
                title=req.title,
                proposal_type=req.proposal_type,
                author_agent=req.author_agent,
                target_kind=req.target_kind,
                target_path=req.target_path,
                proposed_content=req.proposed_content,
            )
        except (ValueError, PathSecurityError) as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc

    @app.post("/api/proposals/{proposal_id}/review")
    def review_proposal(proposal_id: str, req: ProposalReviewReq) -> dict[str, Any]:
        try:
            return ApprovalManager(cfg, db).review_proposal(
                proposal_id,
                decision=req.decision,
                reviewer=req.reviewer,
                notes=req.notes,
            )
        except (PermissionViolationError, StaleProposalError, ApprovalWorkflowError, ValueError, KeyError) as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc

    @app.post("/api/proposals/{proposal_id}/apply")
    def apply_proposal(proposal_id: str) -> dict[str, Any]:
        try:
            return ApprovalManager(cfg, db).apply_proposal(proposal_id, executor="Creative Director")
        except (StaleProposalError, ApprovalWorkflowError, PathSecurityError, KeyError) as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc

    @app.post("/api/proposals/{proposal_id}/rollback")
    def rollback_proposal(proposal_id: str) -> dict[str, Any]:
        try:
            return ApprovalManager(cfg, db).rollback_proposal(proposal_id, executor="Creative Director")
        except (ApprovalWorkflowError, FileNotFoundError, KeyError) as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc

    @app.post("/api/export")
    def export_bundle(req: ExportReq) -> dict[str, Any]:
        try:
            out_path = ExportManager(cfg, db).export(req.adapter, base_name=req.base_name)
            return {
                "adapter": req.adapter,
                "output_path": str(out_path),
                "preview": out_path.read_text(encoding="utf-8")[:1600],
            }
        except KeyError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc

    return app
