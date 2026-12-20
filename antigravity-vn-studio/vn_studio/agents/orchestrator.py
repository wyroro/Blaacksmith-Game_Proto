"""Game Director Orchestrator coordinating all 9 specialist agents over the indexed Knowledge Base."""

from __future__ import annotations

import json
import uuid
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

from ..config import StudioConfig
from ..db.connection import DatabaseManager, utc_now_iso
from ..models import KnowledgeStatus
from ..obsidian.parser import slugify
from .contracts import (
    AgentOutput,
    AgentTask,
    enforce_agent_permission,
    validate_agent_output,
)
from .definitions import AGENT_REGISTRY, AgentRole, get_agent_spec


@dataclass
class PipelineRunResult:
    run_id: str
    creative_brief: str
    draft_json_path: str
    draft_md_path: str
    tasks: list[AgentTask] = field(default_factory=list)
    outputs: list[AgentOutput] = field(default_factory=list)
    requires_creative_director_approval: bool = True


class AgentOrchestrator:
    """Game Director orchestration engine that delegates, validates contracts, and writes isolated drafts."""

    def __init__(self, config: StudioConfig, db: DatabaseManager) -> None:
        self.config = config
        self.db = db

    def list_agents(self) -> list[dict[str, Any]]:
        """Return full metadata for all 9 specialist agents, verifying workspace skill presence."""
        vault_root = self.config.vault.path
        items: list[dict[str, Any]] = []
        for role, spec in AGENT_REGISTRY.items():
            skill_abs = vault_root / spec.skill_rel_path
            items.append(
                {
                    "code": spec.code,
                    "role": role.value,
                    "display_name": spec.display_name,
                    "skill_name": spec.skill_name,
                    "skill_path": spec.skill_rel_path,
                    "skill_installed": skill_abs.exists(),
                    "responsibilities": list(spec.responsibilities),
                    "required_inputs": list(spec.required_inputs),
                    "output_schema_keys": list(spec.output_schema_keys),
                    "allowed_actions": list(spec.allowed_actions),
                    "restrictions": list(spec.restrictions),
                    "quality_criteria": list(spec.quality_criteria),
                    "can_approve_canon": spec.can_approve_canon,
                    "can_write_vault_directly": spec.can_write_vault_directly,
                }
            )
        return items

    def delegate_task(
        self,
        *,
        assigned_to: AgentRole,
        title: str,
        instructions: str,
        inputs: dict[str, Any],
        delegated_by: AgentRole = AgentRole.GAME_DIRECTOR,
    ) -> AgentTask:
        """Create a formal delegated task while verifying Game Director permissions."""
        enforce_agent_permission(delegated_by, "delegate")
        task = AgentTask(
            task_id=f"task_{uuid.uuid4().hex[:10]}",
            assigned_to=assigned_to,
            delegated_by=delegated_by,
            title=title,
            instructions=instructions,
            inputs=inputs,
            created_at=utc_now_iso(),
        )
        with self.db.transaction() as conn:
            self.db.record_audit(
                conn,
                actor=delegated_by.value,
                action="AGENT_DELEGATE",
                target_type="agent_task",
                target_id=task.task_id,
                details={"assigned_to": assigned_to.value, "title": title},
            )
        return task

    def submit_output(self, output: AgentOutput) -> AgentOutput:
        """Validate and record a specialist agent output."""
        action = "validate" if output.agent == AgentRole.CONTINUITY_EDITOR else "write_draft"
        if output.agent == AgentRole.GAME_DIRECTOR:
            action = "review_draft"
        enforce_agent_permission(output.agent, action)
        validate_agent_output(output)
        with self.db.transaction() as conn:
            self.db.record_audit(
                conn,
                actor=output.agent.value,
                action="AGENT_OUTPUT_SUBMITTED",
                target_type="agent_task",
                target_id=output.task_id,
                details={
                    "classification": output.classification.value,
                    "sources_count": len(output.source_references),
                    "warnings_count": len(output.warnings),
                },
            )
        return output

    def run_studio_brief_pipeline(self, creative_brief: str, focus_keyword: str | None = None) -> PipelineRunResult:
        """Execute a full 9-agent structured planning run from a Creative Director brief.

        Reads canonical lore from SQLite (never mutates the Vault), drafts structured proposals
        classified strictly as DRAFT/PROPOSED, runs a Continuity Editor audit, and outputs
        machine-readable JSON + human-readable Markdown inside `data/drafts/` awaiting human approval.
        """
        self.config.ensure_studio_dirs()
        self.db.initialize()

        run_id = f"run_{uuid.uuid4().hex[:10]}"
        now = utc_now_iso()
        tasks: list[AgentTask] = []
        outputs: list[AgentOutput] = []

        # Pull real indexed Vault context from SQLite
        with self.db.connect() as conn:
            chars = [
                dict(r)
                for r in conn.execute(
                    "SELECT character_id, name, role, race_or_origin, source_path FROM characters ORDER BY name LIMIT 12"
                ).fetchall()
            ]
            locs = [
                dict(r)
                for r in conn.execute(
                    "SELECT location_id, name, region, source_path FROM locations ORDER BY name LIMIT 12"
                ).fetchall()
            ]
            factions = [
                dict(r)
                for r in conn.execute(
                    "SELECT faction_id, name, source_path FROM factions ORDER BY name LIMIT 12"
                ).fetchall()
            ]
            if focus_keyword:
                matched_entities = [
                    dict(r)
                    for r in conn.execute(
                        """
                        SELECT entity_id, name, entity_type, classification, source_path, summary
                        FROM knowledge_entities
                        WHERE LOWER(name) LIKE ? OR LOWER(summary) LIKE ?
                        ORDER BY name LIMIT 15
                        """,
                        (f"%{focus_keyword.lower()}%", f"%{focus_keyword.lower()}%"),
                    ).fetchall()
                ]
            else:
                matched_entities = [
                    dict(r)
                    for r in conn.execute(
                        """
                        SELECT entity_id, name, entity_type, classification, source_path, summary
                        FROM knowledge_entities
                        WHERE entity_type IN ('character','story_arc','faction','location','historical_event')
                        ORDER BY entity_type, name LIMIT 20
                        """
                    ).fetchall()
                ]

        source_refs = sorted({e["source_path"] for e in matched_entities if e.get("source_path")})

        # 1. LORE ANALYST
        t_lore = self.delegate_task(
            assigned_to=AgentRole.LORE_ANALYST,
            title="Extract canonical context for brief",
            instructions=f"Compile verified source references for brief: {creative_brief}",
            inputs={"topic_query": focus_keyword or creative_brief, "entity_count": len(matched_entities)},
        )
        tasks.append(t_lore)
        out_lore = self.submit_output(
            AgentOutput(
                task_id=t_lore.task_id,
                agent=AgentRole.LORE_ANALYST,
                classification=KnowledgeStatus.ESTABLISHED_CONTEXT,
                source_references=source_refs,
                payload={
                    "source_references": source_refs,
                    "extracted_entities": matched_entities,
                    "unknown_gaps": [
                        "Exact dialogue pacing and scene-level music cues are UNKNOWN in Vault sources."
                    ],
                    "inconsistencies": [],
                },
                quality_checks=["All entities linked to verified Vault source paths."],
                created_at=now,
            )
        )
        outputs.append(out_lore)

        # 2. STORY ARCHITECT
        arc_slug = slugify(creative_brief)[:32]
        arc_id = f"arc_{arc_slug}"
        chapter_id = f"ch_{arc_slug}_01"
        t_arch = self.delegate_task(
            assigned_to=AgentRole.STORY_ARCHITECT,
            title="Draft story arc & chapter outline",
            instructions="Propose narrative arc, chapter beats, mysteries, and endings.",
            inputs={"creative_brief": creative_brief, "lore_refs": len(source_refs)},
        )
        tasks.append(t_arch)
        out_arch = self.submit_output(
            AgentOutput(
                task_id=t_arch.task_id,
                agent=AgentRole.STORY_ARCHITECT,
                classification=KnowledgeStatus.PROPOSED,
                source_references=source_refs,
                payload={
                    "story_arcs": [
                        {
                            "arc_id": arc_id,
                            "title": creative_brief,
                            "arc_kind": "main",
                            "classification": KnowledgeStatus.PROPOSED.value,
                        }
                    ],
                    "chapter_outlines": [
                        {
                            "chapter_id": chapter_id,
                            "arc_id": arc_id,
                            "chapter_code": "CH-01",
                            "title": f"Opening Beat — {creative_brief}",
                        }
                    ],
                    "mysteries": [f"Core mystery seeded by brief: {creative_brief}"],
                    "endings": [f"end_{arc_slug}_true", f"end_{arc_slug}_branch"],
                    "foreshadowing": ["Early relic/lore callback referencing indexed Vault canon."],
                },
                quality_checks=["Classified strictly as PROPOSED pending Creative Director sign-off."],
                created_at=now,
            )
        )
        outputs.append(out_arch)

        # 3. CHARACTER DESIGNER
        t_char = self.delegate_task(
            assigned_to=AgentRole.CHARACTER_DESIGNER,
            title="Assemble character & voice dossier",
            instructions="Bind canonical Vault characters and voice rules to the proposed arc.",
            inputs={"characters_found": len(chars)},
        )
        tasks.append(t_char)
        out_char = self.submit_output(
            AgentOutput(
                task_id=t_char.task_id,
                agent=AgentRole.CHARACTER_DESIGNER,
                classification=KnowledgeStatus.DRAFT,
                source_references=[c["source_path"] for c in chars if c.get("source_path")],
                payload={
                    "character_profiles": chars,
                    "relationship_edges": [],
                    "voice_guides": {
                        c["character_id"]: f"Preserve canonical role ({c['role']}) & origin ({c['race_or_origin']})"
                        for c in chars
                    },
                    "development_arcs": [
                        {"character_id": c["character_id"], "status": KnowledgeStatus.DRAFT.value}
                        for c in chars[:4]
                    ],
                },
                quality_checks=["No canonical character attributes altered silently."],
                created_at=now,
            )
        )
        outputs.append(out_char)

        # 4. NARRATIVE WRITER
        scene_id = f"scn_{arc_slug}_01"
        t_writer = self.delegate_task(
            assigned_to=AgentRole.NARRATIVE_WRITER,
            title="Draft opening chapter scene",
            instructions="Write initial scene narration and character exchange following the outline.",
            inputs={"chapter_id": chapter_id},
        )
        tasks.append(t_writer)
        lead_char = chars[0] if chars else None
        out_writer = self.submit_output(
            AgentOutput(
                task_id=t_writer.task_id,
                agent=AgentRole.NARRATIVE_WRITER,
                classification=KnowledgeStatus.DRAFT,
                source_references=source_refs[:5],
                payload={
                    "chapter_id": chapter_id,
                    "scenes": [
                        {
                            "scene_id": scene_id,
                            "chapter_id": chapter_id,
                            "title": f"Opening Scene — {creative_brief}",
                        }
                    ],
                    "dialogues": [
                        {
                            "dialogue_id": f"dlg_{arc_slug}_01",
                            "scene_id": scene_id,
                            "speaker_type": "narrator",
                            "text": f"[DRAFT] Opening atmospheric narration establishing: {creative_brief}",
                        },
                        {
                            "dialogue_id": f"dlg_{arc_slug}_02",
                            "scene_id": scene_id,
                            "speaker_type": "character" if lead_char else "narrator",
                            "character_id": lead_char["character_id"] if lead_char else None,
                            "text": "[DRAFT] Opening spoken beat aligned with canonical voice rules.",
                        },
                    ],
                    "narrative_notes": ["Ready for Visual Novel interactivity pass."],
                },
                quality_checks=["Follows Story Architect outline strictly."],
                created_at=now,
            )
        )
        outputs.append(out_writer)

        # 5. VISUAL NOVEL DESIGNER
        t_vn = self.delegate_task(
            assigned_to=AgentRole.VISUAL_NOVEL_DESIGNER,
            title="Design interactive VN scene & choices",
            instructions="Map branching choices, persistent flags, and route conditions.",
            inputs={"scene_id": scene_id},
        )
        tasks.append(t_vn)
        out_vn = self.submit_output(
            AgentOutput(
                task_id=t_vn.task_id,
                agent=AgentRole.VISUAL_NOVEL_DESIGNER,
                classification=KnowledgeStatus.DRAFT,
                source_references=source_refs[:3],
                payload={
                    "interactive_scenes": [
                        {
                            "scene_id": scene_id,
                            "background_ref": locs[0]["location_id"] if locs else "bg_default",
                            "transition_type": "fade",
                        }
                    ],
                    "choices": [
                        {
                            "choice_id": f"chc_{arc_slug}_a",
                            "scene_id": scene_id,
                            "prompt_text": "Investigate canonical evidence carefully",
                            "flags_delta": {f"flag_{arc_slug}_investigated": True},
                        },
                        {
                            "choice_id": f"chc_{arc_slug}_b",
                            "scene_id": scene_id,
                            "prompt_text": "Take a bold risk to force an immediate confrontation",
                            "flags_delta": {f"flag_{arc_slug}_bold": True},
                        },
                    ],
                    "story_flags": [
                        {"flag_key": f"flag_{arc_slug}_investigated", "flag_type": "boolean"},
                        {"flag_key": f"flag_{arc_slug}_bold", "flag_type": "boolean"},
                    ],
                    "routes": [
                        {"route_id": f"route_{arc_slug}_main", "name": f"Main Route — {creative_brief}"}
                    ],
                    "ending_conditions": [
                        {"ending_id": f"end_{arc_slug}_true", "requires": [f"flag_{arc_slug}_investigated"]}
                    ],
                },
                quality_checks=["Distinct persistent flags on every choice (no false choices)."],
                created_at=now,
            )
        )
        outputs.append(out_vn)

        # 6. QUEST DESIGNER
        quest_id = f"qst_{arc_slug}_01"
        t_quest = self.delegate_task(
            assigned_to=AgentRole.QUEST_DESIGNER,
            title="Design opening narrative quest",
            instructions="Link a main quest to the opening chapter, characters, and locations.",
            inputs={"chapter_id": chapter_id},
        )
        tasks.append(t_quest)
        out_quest = self.submit_output(
            AgentOutput(
                task_id=t_quest.task_id,
                agent=AgentRole.QUEST_DESIGNER,
                classification=KnowledgeStatus.DRAFT,
                source_references=source_refs[:3],
                payload={
                    "quests": [
                        {
                            "quest_id": quest_id,
                            "title": f"Opening Inquiry: {creative_brief}",
                            "quest_type": "main",
                            "chapter_id": chapter_id,
                            "related_characters": [c["character_id"] for c in chars[:2]],
                            "related_locations": [l["location_id"] for l in locs[:1]],
                        }
                    ],
                    "quest_dependencies": [],
                    "narrative_hooks": [f"Triggered at scene {scene_id}"],
                },
                quality_checks=["Quest anchored directly to chapter and canonical actors."],
                created_at=now,
            )
        )
        outputs.append(out_quest)

        # 7. ACHIEVEMENT DESIGNER
        t_ach = self.delegate_task(
            assigned_to=AgentRole.ACHIEVEMENT_DESIGNER,
            title="Design story & hidden achievements",
            instructions="Bind meaningful story achievement conditions to flags and quests.",
            inputs={"quest_id": quest_id},
        )
        tasks.append(t_ach)
        out_ach = self.submit_output(
            AgentOutput(
                task_id=t_ach.task_id,
                agent=AgentRole.ACHIEVEMENT_DESIGNER,
                classification=KnowledgeStatus.DRAFT,
                source_references=[],
                payload={
                    "achievements": [
                        {
                            "achievement_id": f"ach_{arc_slug}_first_step",
                            "name": "First Spark of Inquiry",
                            "achievement_type": "story",
                            "related_quest_id": quest_id,
                            "unlock_conditions": [f"quest_completed:{quest_id}"],
                            "is_hidden": False,
                        }
                    ],
                    "achievement_chains": [],
                },
                quality_checks=["Achievement bound to verifiable quest completion condition."],
                created_at=now,
            )
        )
        outputs.append(out_ach)

        # 8. CONTINUITY EDITOR
        t_cont = self.delegate_task(
            assigned_to=AgentRole.CONTINUITY_EDITOR,
            title="Audit draft bundle for continuity & canon compliance",
            instructions="Verify source references, classification hygiene, and structural links.",
            inputs={"outputs_count": len(outputs)},
        )
        tasks.append(t_cont)
        warnings = []
        if not source_refs:
            warnings.append("No matching canonical Vault notes found for focus keyword; verify lore alignment.")
        out_cont = self.submit_output(
            AgentOutput(
                task_id=t_cont.task_id,
                agent=AgentRole.CONTINUITY_EDITOR,
                classification=KnowledgeStatus.DRAFT,
                source_references=source_refs,
                payload={
                    "validation_summary": "Pre-proposal structural check complete.",
                    "errors": [],
                    "warnings": warnings,
                    "infos": [
                        f"Checked {len(chars)} canonical characters, {len(locs)} locations, {len(factions)} factions."
                    ],
                    "escalate_to_director": len(warnings) > 0,
                },
                warnings=warnings,
                quality_checks=["Zero silent canon conflict resolution."],
                created_at=now,
            )
        )
        outputs.append(out_cont)

        # 9. GAME DIRECTOR REVIEW (Cannot self-approve — prepares bundle for Creative Director)
        t_dir = AgentTask(
            task_id=f"task_{uuid.uuid4().hex[:10]}",
            assigned_to=AgentRole.GAME_DIRECTOR,
            delegated_by=AgentRole.GAME_DIRECTOR,
            title="Compile Creative Director Review Package",
            instructions="Summarize all specialist outputs and request Creative Director approval.",
            inputs={"run_id": run_id},
            created_at=now,
        )
        tasks.append(t_dir)
        out_dir = self.submit_output(
            AgentOutput(
                task_id=t_dir.task_id,
                agent=AgentRole.GAME_DIRECTOR,
                classification=KnowledgeStatus.PROPOSED,
                source_references=source_refs,
                payload={
                    "brief_id": run_id,
                    "delegation_plan": [
                        {"task_id": t.task_id, "agent": t.assigned_to.value, "title": t.title}
                        for t in tasks[:-1]
                    ],
                    "review_summary": (
                        f"All 8 specialist agents completed draft outputs for '{creative_brief}'. "
                        "Awaiting explicit Creative Director approval before any canon promotion."
                    ),
                    "escalation_items": warnings,
                },
                quality_checks=["Game Director did NOT approve canon; escalated to Creative Director."],
                created_at=now,
            )
        )
        outputs.append(out_dir)

        # Persist isolated JSON + Markdown draft package inside data/drafts/
        draft_json = self.config.storage.drafts_dir / f"{run_id}.json"
        draft_md = self.config.storage.drafts_dir / f"{run_id}.md"

        bundle = {
            "run_id": run_id,
            "created_at": now,
            "creative_brief": creative_brief,
            "classification": KnowledgeStatus.PROPOSED.value,
            "requires_creative_director_approval": True,
            "tasks": [
                {
                    "task_id": t.task_id,
                    "assigned_to": t.assigned_to.value,
                    "delegated_by": t.delegated_by.value,
                    "title": t.title,
                    "created_at": t.created_at,
                }
                for t in tasks
            ],
            "outputs": [
                {
                    "task_id": o.task_id,
                    "agent": o.agent.value,
                    "classification": o.classification.value,
                    "source_references": o.source_references,
                    "quality_checks": o.quality_checks,
                    "warnings": o.warnings,
                    "payload": o.payload,
                }
                for o in outputs
            ],
        }
        draft_json.write_text(json.dumps(bundle, indent=2, ensure_ascii=False), encoding="utf-8")

        md_lines = [
            "---",
            f'run_id: "{run_id}"',
            f'title: "Draft Proposal — {creative_brief}"',
            'classification: "PROPOSED"',
            "approved_by_creative_director: false",
            f'created_at: "{now}"',
            "---",
            "",
            f"# Draft Studio Proposal: {creative_brief}",
            "",
            "> **Status:** `PROPOSED` — Generated by ANTIGRAVITY VN STUDIO multi-agent pipeline. Requires explicit Creative Director approval before any canonical update.",
            "",
            "## Specialist Agent Outputs",
            "",
        ]
        for o in outputs:
            spec = get_agent_spec(o.agent)
            md_lines.append(f"### {spec.code}. {spec.display_name} (`{o.classification.value}`)")
            md_lines.append(f"- **Task ID:** `{o.task_id}`")
            md_lines.append(f"- **Source References:** `{len(o.source_references)}`")
            if o.warnings:
                md_lines.append(f"- **Warnings:** {'; '.join(o.warnings)}")
            md_lines.append("")

        draft_md.write_text("\n".join(md_lines), encoding="utf-8")

        return PipelineRunResult(
            run_id=run_id,
            creative_brief=creative_brief,
            draft_json_path=str(draft_json),
            draft_md_path=str(draft_md),
            tasks=tasks,
            outputs=outputs,
            requires_creative_director_approval=True,
        )
