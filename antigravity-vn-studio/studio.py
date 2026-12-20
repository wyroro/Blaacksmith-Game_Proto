"""CLI Entrypoint for ANTIGRAVITY VN STUDIO."""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

from vn_studio.agents.orchestrator import AgentOrchestrator
from vn_studio.approval.manager import ApprovalManager
from vn_studio.config import load_config
from vn_studio.db.connection import DatabaseManager
from vn_studio.export.adapters import ExportManager
from vn_studio.knowledge.indexer import LoreIndexer
from vn_studio.story.engine import StoryEngine
from vn_studio.validation.checker import ContinuityValidator


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="studio.py",
        description="ANTIGRAVITY VN STUDIO — AI Visual Novel Development Studio CLI",
    )
    parser.add_argument("--config", type=str, default=None, help="Path to studio_config.json")
    parser.add_argument("--vault", type=str, default=None, help="Override Obsidian Vault path")
    parser.add_argument("--db", type=str, default=None, help="Override SQLite DB path")

    sub = parser.add_subparsers(dest="command", required=True)
    sub.add_parser("init", help="Initialize Studio directories and 21-table SQLite schema")
    sub.add_parser("sync", help="Perform read-only incremental sync of the Obsidian Vault")
    sub.add_parser("status", help="Show Vault, index, and sync summary")

    p_ent = sub.add_parser("entities", help="Query indexed knowledge entities")
    p_ent.add_argument("--type", dest="entity_type", default=None, help="Filter by entity type")
    p_ent.add_argument("--search", default=None, help="Case-insensitive substring search")
    p_ent.add_argument("--limit", type=int, default=25, help="Max results to return")

    sub.add_parser("duplicates", help="List detected duplicate entity clusters")
    sub.add_parser("agents", help="List all 9 specialist agents, skills, and access boundaries")

    p_brief = sub.add_parser("plan-brief", help="Run Game Director 9-agent planning pipeline on a brief")
    p_brief.add_argument("brief", type=str, help="Creative direction brief from the Creative Director")
    p_brief.add_argument("--focus", type=str, default=None, help="Optional lore focus keyword")

    sub.add_parser("story-tree", help="Print the full hierarchical Story & VN structure from SQLite")
    sub.add_parser("validate", help="Run Continuity Editor canon, graph, quest & achievement validation")
    sub.add_parser("proposals", help="List pending and historical Creative Director proposals")

    p_exp = sub.add_parser("export", help="Export engine-agnostic VN bundle via adapter")
    p_exp.add_argument("--adapter", choices=["json", "markdown", "renpy"], default="json")
    p_exp.add_argument("--name", default="vn_export")

    p_srv = sub.add_parser("serve", help="Launch the local dark-themed Studio Web Dashboard")
    p_srv.add_argument("--host", default="127.0.0.1")
    p_srv.add_argument("--port", type=int, default=8765)
    return parser


def main(argv: list[str] | None = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)

    cfg = load_config(args.config, vault_path_override=args.vault, db_path_override=args.db)
    cfg.ensure_studio_dirs()
    db = DatabaseManager(cfg.storage.db_path)

    if args.command == "init":
        tables = db.initialize()
        print(
            json.dumps(
                {
                    "status": "OK",
                    "project": cfg.project_name,
                    "db_path": str(cfg.storage.db_path),
                    "tables_count": len(tables),
                    "tables": tables,
                },
                indent=2,
            )
        )
        return 0

    if args.command == "sync":
        indexer = LoreIndexer(cfg, db)
        report = indexer.sync_vault()
        print(json.dumps(report.__dict__, indent=2, ensure_ascii=False))
        return 0

    if args.command == "status":
        db.initialize()
        indexer = LoreIndexer(cfg, db)
        print(json.dumps(indexer.get_status_summary(), indent=2, ensure_ascii=False))
        return 0

    if args.command == "entities":
        db.initialize()
        clauses = []
        params: list[object] = []
        if args.entity_type:
            clauses.append("entity_type = ?")
            params.append(args.entity_type)
        if args.search:
            clauses.append("(LOWER(name) LIKE ? OR LOWER(summary) LIKE ?)")
            term = f"%{args.search.lower()}%"
            params.extend([term, term])
        where = f"WHERE {' AND '.join(clauses)}" if clauses else ""
        with db.connect() as conn:
            rows = conn.execute(
                f"""
                SELECT entity_id, name, entity_type, classification, source_path, duplicate_group_id
                FROM knowledge_entities
                {where}
                ORDER BY entity_type, name
                LIMIT ?
                """,
                (*params, args.limit),
            ).fetchall()
        print(json.dumps([dict(r) for r in rows], indent=2, ensure_ascii=False))
        return 0

    if args.command == "duplicates":
        db.initialize()
        indexer = LoreIndexer(cfg, db)
        dups = [d.__dict__ for d in indexer.get_duplicates()]
        print(json.dumps(dups, indent=2, ensure_ascii=False))
        return 0

    if args.command == "agents":
        db.initialize()
        orch = AgentOrchestrator(cfg, db)
        print(json.dumps(orch.list_agents(), indent=2, ensure_ascii=False))
        return 0

    if args.command == "plan-brief":
        db.initialize()
        orch = AgentOrchestrator(cfg, db)
        result = orch.run_studio_brief_pipeline(args.brief, focus_keyword=args.focus)
        print(
            json.dumps(
                {
                    "run_id": result.run_id,
                    "creative_brief": result.creative_brief,
                    "tasks_executed": len(result.tasks),
                    "outputs_validated": len(result.outputs),
                    "draft_json_path": result.draft_json_path,
                    "draft_md_path": result.draft_md_path,
                    "requires_creative_director_approval": result.requires_creative_director_approval,
                },
                indent=2,
                ensure_ascii=False,
            )
        )
        return 0

    if args.command == "story-tree":
        db.initialize()
        print(json.dumps(StoryEngine(db).get_story_tree(), indent=2, ensure_ascii=False))
        return 0

    if args.command == "validate":
        db.initialize()
        report = ContinuityValidator(db).validate_project()
        print(json.dumps(report.to_dict(), indent=2, ensure_ascii=False))
        return 0

    if args.command == "proposals":
        db.initialize()
        print(json.dumps(ApprovalManager(cfg, db).list_proposals(), indent=2, ensure_ascii=False))
        return 0

    if args.command == "export":
        db.initialize()
        out_path = ExportManager(cfg, db).export(args.adapter, base_name=args.name)
        print(json.dumps({"adapter": args.adapter, "output_path": str(out_path)}, indent=2))
        return 0

    if args.command == "serve":
        import uvicorn
        from vn_studio.ui.server import create_app

        app = create_app(cfg)
        uvicorn.run(app, host=args.host, port=args.port, log_level="info")
        return 0

    return 1


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
